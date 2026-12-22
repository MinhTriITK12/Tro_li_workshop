import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import {
  buildFallbackRagAnswer,
  buildFallbackRecap,
  retrieveRelevantDocuments,
} from "@/services/aiService";
import {
  AiAnswerResponse,
  FeedbackItem,
  HelpTicket,
  RecapDraft,
  RecapTone,
  WorkshopDocument,
} from "@/types";

interface AiRequestBody {
  action: "rag_search" | "helpqueue_ai" | "generate_recap";
  query?: string;
  documents?: WorkshopDocument[];
  workshopName?: string;
  workshopDate?: string;
  tickets?: HelpTicket[];
  feedbacks?: FeedbackItem[];
  checkInCount?: number;
  tone?: RecapTone;
}

const GEMINI_MODEL = "gemini-2.5-flash";

function safeParseJson<T>(rawText: string): T | null {
  try {
    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  let body: AiRequestBody;
  try {
    body = (await request.json()) as AiRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Payload không hợp lệ" },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const documents = Array.isArray(body.documents) ? body.documents : [];

  // 1) Xử lý truy vấn RAG mini (Tab 1 & Tab 2)
  if (body.action === "rag_search" || body.action === "helpqueue_ai") {
    const query = (body.query ?? "").trim();
    if (!query) {
      return NextResponse.json<AiAnswerResponse>({
        answer: "Vui lòng nhập câu hỏi hoặc mô tả lỗi để trợ lý AI tra cứu.",
        sources: [],
        isFallback: true,
        fallbackReason: "Chưa nhập nội dung truy vấn",
      });
    }

    const retrievedSources = retrieveRelevantDocuments(query, documents, 3);

    if (!apiKey) {
      return NextResponse.json<AiAnswerResponse>(
        buildFallbackRagAnswer(
          query,
          documents,
          body.action,
          "Chưa cấu hình GEMINI_API_KEY trong .env.local"
        )
      );
    }

    if (retrievedSources.length === 0) {
      return NextResponse.json<AiAnswerResponse>({
        answer:
          body.action === "helpqueue_ai"
            ? "Trong kho tài liệu hiện tại của CLB ITSC chưa có mục đề cập trực tiếp tới lỗi này. Bạn hãy bấm 'Chuyển cho Mentor' để Ban chuyên môn kiểm tra trực tiếp cho bạn nhé!"
            : "Trong kho tài liệu hiện tại chưa tìm thấy nguồn khớp với câu hỏi của bạn. Hãy thử từ khóa khác hoặc thêm tài liệu mới vào kho.",
        sources: [],
        isFallback: false,
        model: GEMINI_MODEL,
      });
    }

    const contextText = retrievedSources
      .map((src, idx) => {
        const fullDoc = documents.find((d) => d.id === src.id);
        return [
          `[Nguồn ${idx + 1}]`,
          `ID: ${src.id}`,
          `Tên file: ${src.title}`,
          `Chủ đề: ${src.topic}`,
          `Diễn giả: ${src.speaker}`,
          `Link Drive: ${src.driveUrl}`,
          `Tóm tắt: ${fullDoc?.summary ?? src.snippet}`,
          `Nội dung chi tiết: ${fullDoc?.content ?? src.snippet}`,
        ].join("\n");
      })
      .join("\n\n---\n\n");

    const systemInstruction =
      body.action === "helpqueue_ai"
        ? `Bạn là Trợ lý Kỹ thuật Workshop của CLB ITSC (ITSC Hub).
Hãy hỗ trợ Newbie sửa lỗi hoặc giải đáp câu hỏi CHỈ DỰA TRÊN các nguồn tài liệu được cung cấp bên dưới.
Không bịa đặt thông tin ngoài nguồn. Trả lời tiếng Việt ngắn gọn, rõ ràng, thân thiện.
Bắt buộc trả về đúng định dạng JSON hợp lệ:
{
  "answer": "Câu trả lời ngắn gọn, bám sát tài liệu",
  "suggestedSteps": ["Bước 1...", "Bước 2...", "Bước 3..."],
  "usedSourceIds": ["id-nguon-1"]
}`
        : `Bạn là Trợ lý Tra cứu Tài liệu nội bộ CLB ITSC (ITSC Hub).
Hãy trả lời câu hỏi của người dùng CHỈ DỰA TRÊN các nguồn tài liệu được cung cấp bên dưới.
Không bịa đặt thông tin ngoài tài liệu. Trả lời tiếng Việt súc tích, dễ đọc.
Bắt buộc trả về đúng định dạng JSON hợp lệ:
{
  "answer": "Câu trả lời ngắn gọn, rõ ràng, nêu rõ tên tài liệu/diễn giả nếu có",
  "usedSourceIds": ["id-nguon-1"]
}`;

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `CÂU HỎI NGƯỜI DÙNG:\n${query}\n\nNGUỒN TÀI LIỆU NỘI BỘ:\n${contextText}`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });

      const rawText = response.text ?? "";
      const parsed = safeParseJson<{
        answer?: string;
        suggestedSteps?: string[];
        usedSourceIds?: string[];
      }>(rawText);

      if (!parsed?.answer) {
        return NextResponse.json<AiAnswerResponse>(
          buildFallbackRagAnswer(
            query,
            documents,
            body.action,
            "Phản hồi Gemini không đúng định dạng — đã tự động chuyển sang Demo Fallback"
          )
        );
      }

      const usedIds = Array.isArray(parsed.usedSourceIds)
        ? parsed.usedSourceIds
        : [];
      const citedSources =
        usedIds.length > 0
          ? retrievedSources.filter((s) => usedIds.includes(s.id))
          : retrievedSources;

      return NextResponse.json<AiAnswerResponse>({
        answer: parsed.answer,
        sources: citedSources.length > 0 ? citedSources : retrievedSources,
        suggestedSteps: Array.isArray(parsed.suggestedSteps)
          ? parsed.suggestedSteps
          : undefined,
        isFallback: false,
        model: GEMINI_MODEL,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Lỗi gọi Gemini API";
      return NextResponse.json<AiAnswerResponse>(
        buildFallbackRagAnswer(
          query,
          documents,
          body.action,
          `Gemini tạm gián đoạn (${message.slice(0, 80)}) — đã kích hoạt Demo Fallback`
        )
      );
    }
  }

  // 2) Xử lý tạo bản nháp Recap 1-Click (Tab 3)
  if (body.action === "generate_recap") {
    const workshopName = body.workshopName ?? "Workshop CLB ITSC";
    const workshopDate = body.workshopDate ?? "Hôm nay";
    const tickets = Array.isArray(body.tickets) ? body.tickets : [];
    const feedbacks = Array.isArray(body.feedbacks) ? body.feedbacks : [];
    const checkInCount = typeof body.checkInCount === "number" ? body.checkInCount : 0;
    const tone: RecapTone = body.tone ?? "friendly";

    if (!apiKey) {
      return NextResponse.json<RecapDraft>(
        buildFallbackRecap({
          workshopName,
          workshopDate,
          documents,
          tickets,
          feedbacks,
          checkInCount,
          tone,
          reason: "Chưa cấu hình GEMINI_API_KEY trong .env.local",
        })
      );
    }

    const toneLabel =
      tone === "professional"
        ? "Chuyên nghiệp, trang trọng, mạch lạc"
        : tone === "genz"
          ? "Gen Z năng động, trẻ trung, bắt trend nhẹ nhàng nhưng vẫn văn minh"
          : "Thân thiện, gần gũi, truyền cảm hứng cộng đồng sinh viên IT";

    const promptData = [
      `Tên sự kiện: ${workshopName}`,
      `Thời gian: ${workshopDate}`,
      `Số người điểm danh: ${checkInCount}`,
      `Giọng văn yêu cầu: ${toneLabel}`,
      `\nDanh sách tài liệu (${documents.length}):`,
      ...documents.map((d) => `- ${d.title} (${d.topic}, ${d.speaker}): ${d.summary}`),
      `\nCác lỗi / câu hỏi Newbie gặp nhiều nhất trong HelpQueue (${tickets.length}):`,
      ...tickets.slice(0, 6).map((t) => `- [${t.topic}] ${t.title} (${t.status})`),
      `\nFeedback nổi bật từ học viên (${feedbacks.length}):`,
      ...feedbacks
        .slice(0, 5)
        .map((f) => `- ${f.authorName} (${f.rating}/5⭐): "${f.comment}"`),
    ].join("\n");

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: promptData,
        config: {
          systemInstruction: `Bạn là Biên tập viên Truyền thông của CLB ITSC.
Hãy tổng hợp toàn bộ dữ liệu buổi workshop được cung cấp thành một bài đăng Recap Fanpage hoàn chỉnh bằng tiếng Việt.
Bám sát đúng số liệu, tài liệu, câu hỏi thực tế và feedback đã cho.
Trả về đúng định dạng JSON hợp lệ:
{
  "headline": "Tiêu đề hấp dẫn",
  "highlights": ["Ý chính 1", "Ý chính 2", "Ý chính 3", "Ý chính 4"],
  "caption": "Nội dung caption hoàn chỉnh sẵn sàng đăng Fanpage (có xuống dòng thoáng đẹp)",
  "hashtags": ["#ITSC", "#ITSCWorkshop", "..."]
}`,
          responseMimeType: "application/json",
          temperature: 0.65,
        },
      });

      const parsed = safeParseJson<{
        headline?: string;
        highlights?: string[];
        caption?: string;
        hashtags?: string[];
      }>(response.text ?? "");

      if (!parsed?.headline || !parsed?.caption) {
        return NextResponse.json<RecapDraft>(
          buildFallbackRecap({
            workshopName,
            workshopDate,
            documents,
            tickets,
            feedbacks,
            checkInCount,
            tone,
            reason:
              "Phản hồi Gemini không đúng định dạng — đã tự động chuyển sang Demo Fallback",
          })
        );
      }

      return NextResponse.json<RecapDraft>({
        headline: parsed.headline,
        highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
        caption: parsed.caption,
        hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : ["#ITSC"],
        tone,
        generatedAt: new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        isFallback: false,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Lỗi gọi Gemini API";
      return NextResponse.json<RecapDraft>(
        buildFallbackRecap({
          workshopName,
          workshopDate,
          documents,
          tickets,
          feedbacks,
          checkInCount,
          tone,
          reason: `Gemini tạm gián đoạn (${message.slice(0, 80)}) — đã kích hoạt Demo Fallback`,
        })
      );
    }
  }

  return NextResponse.json({ error: "Action không được hỗ trợ" }, { status: 400 });
}
