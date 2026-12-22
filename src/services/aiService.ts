import {
  AiAnswerResponse,
  CitedSource,
  FeedbackItem,
  HelpTicket,
  RecapDraft,
  RecapTone,
  WorkshopDocument,
} from "@/types";

const STOP_WORDS = new Set([
  "la",
  "cua",
  "nao",
  "cho",
  "voi",
  "cac",
  "nhung",
  "mot",
  "trong",
  "khi",
  "thi",
  "duoc",
  "khong",
  "toi",
  "minh",
  "em",
  "anh",
  "chi",
  "ve",
  "co",
  "bi",
  "de",
  "va",
  "hay",
  "sao",
  "nhu",
  "the",
  "tai",
  "lieu",
  "huong",
  "dan",
  "gi",
  "oi",
  "nhe",
  "nha",
  "a",
  "in",
  "on",
  "to",
  "of",
  "for",
  "and",
  "how",
  "what",
  "who",
  "is",
  "are",
]);

export function normalizeVietnamese(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9_\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractKeywords(query: string): string[] {
  const normalized = normalizeVietnamese(query);
  if (!normalized) return [];
  const rawTokens = normalized.split(" ").filter((t) => t.length >= 2);
  const meaningful = rawTokens.filter((t) => !STOP_WORDS.has(t));
  return meaningful.length > 0 ? meaningful : rawTokens;
}

function buildBestSnippet(doc: WorkshopDocument, keywords: string[]): string {
  const sentences = doc.content
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length === 0) return doc.summary;

  let bestSentence = sentences[0];
  let bestHits = -1;

  for (const sentence of sentences) {
    const norm = normalizeVietnamese(sentence);
    const hits = keywords.reduce((acc, kw) => acc + (norm.includes(kw) ? 1 : 0), 0);
    if (hits > bestHits) {
      bestHits = hits;
      bestSentence = sentence;
    }
  }

  return bestHits > 0 ? bestSentence : doc.summary;
}

/**
 * RAG mini: chấm điểm và truy xuất top tài liệu liên quan nhất từ kho hiện tại
 */
export function retrieveRelevantDocuments(
  query: string,
  documents: WorkshopDocument[],
  topK = 3
): CitedSource[] {
  const normalizedQuery = normalizeVietnamese(query);
  const keywords = extractKeywords(query);

  if (documents.length === 0) return [];

  // Tạo bigrams từ từ khóa để tăng độ chính xác cho cụm như "react hooks", "deploy vercel", "merge conflict"
  const bigrams: string[] = [];
  for (let i = 0; i < keywords.length - 1; i++) {
    bigrams.push(`${keywords[i]} ${keywords[i + 1]}`);
  }

  const scored = documents.map((doc) => {
    const titleNorm = normalizeVietnamese(doc.title);
    const topicNorm = normalizeVietnamese(doc.topic);
    const speakerNorm = normalizeVietnamese(doc.speaker);
    const summaryNorm = normalizeVietnamese(doc.summary);
    const contentNorm = normalizeVietnamese(doc.content);

    let score = 0;

    if (normalizedQuery.length >= 4) {
      if (titleNorm.includes(normalizedQuery)) score += 14;
      if (topicNorm.includes(normalizedQuery)) score += 10;
      if (contentNorm.includes(normalizedQuery)) score += 8;
    }

    for (const bg of bigrams) {
      if (titleNorm.includes(bg)) score += 8;
      if (topicNorm.includes(bg)) score += 7;
      if (summaryNorm.includes(bg)) score += 5;
      if (contentNorm.includes(bg)) score += 4;
    }

    for (const kw of keywords) {
      if (titleNorm.includes(kw)) score += 5;
      if (topicNorm.includes(kw)) score += 5;
      if (speakerNorm.includes(kw)) score += 6;
      if (summaryNorm.includes(kw)) score += 3;
      if (contentNorm.includes(kw)) score += 2;
    }

    return {
      doc,
      score,
    };
  });

  const matched = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  // Nếu người dùng hỏi tổng quát (vd: "danh sách tài liệu", "có những gì"), trả về top tài liệu mới nhất
  const isOverviewQuery =
    /tat ca|danh sach|tong hop|co nhung|kho tai lieu|dien gia|lich trinh/.test(
      normalizedQuery
    );

  const selected =
    matched.length > 0
      ? matched
      : isOverviewQuery
        ? scored.slice(0, topK).map((item) => ({ ...item, score: 1 }))
        : [];

  return selected.map(({ doc, score }) => ({
    id: doc.id,
    title: doc.title,
    topic: doc.topic,
    speaker: doc.speaker,
    driveUrl: doc.driveUrl,
    snippet: buildBestSnippet(doc, keywords),
    relevanceScore: score,
  }));
}

/**
 * Tạo phản hồi Demo Fallback thông minh khi chưa cấu hình GEMINI_API_KEY hoặc lỗi mạng
 */
export function buildFallbackRagAnswer(
  query: string,
  documents: WorkshopDocument[],
  mode: "rag_search" | "helpqueue_ai",
  reason = "Chưa cấu hình GEMINI_API_KEY"
): AiAnswerResponse {
  const sources = retrieveRelevantDocuments(query, documents, 3);
  const normQuery = normalizeVietnamese(query);

  if (sources.length === 0) {
    return {
      answer:
        mode === "helpqueue_ai"
          ? "Mình chưa tìm thấy lỗi này khớp trực tiếp trong kho tài liệu hiện tại của CLB ITSC. Bạn hãy bấm nút 'Chuyển cho Mentor' bên dưới để Ban chuyên môn hỗ trợ trực tiếp ngay tại buổi học nhé!"
          : "Mình chưa tìm thấy tài liệu khớp trực tiếp với từ khóa bạn vừa hỏi trong kho hiện tại. Bạn có thể thử từ khóa ngắn hơn (ví dụ: 'Vercel', 'React Hooks', 'Git', 'Flexbox') hoặc thêm tài liệu mới vào kho để AI học ngay.",
      sources: [],
      suggestedSteps:
        mode === "helpqueue_ai"
          ? [
              "Chụp lại dòng báo lỗi chính xác trong Terminal hoặc Console trình duyệt.",
              "Kiểm tra tên file import và biến môi trường (.env.local).",
              "Chuyển ticket sang hàng đợi Mentor nếu lỗi vẫn còn.",
            ]
          : undefined,
      isFallback: true,
      fallbackReason: reason,
      model: "demo-fallback-rag",
    };
  }

  const primary = sources[0];
  const isSpeakerQuestion = /ai la|dien gia|phu trach|mentor nao|nguoi trinh bay/.test(
    normQuery
  );

  let answer = "";
  if (isSpeakerQuestion) {
    answer = `Theo kho tài liệu nội bộ ITSC, phần "${primary.title}" (chủ đề ${primary.topic}) do ${primary.speaker} phụ trách trình bày.\n\nTóm tắt nội dung: ${primary.snippet}`;
  } else if (mode === "helpqueue_ai") {
    answer = `Dựa trên tài liệu "${primary.title}" (${primary.speaker}) trong kho CLB ITSC, bạn có thể kiểm tra và xử lý theo hướng sau:\n\n${primary.snippet}`;
  } else {
    answer = `Mình tìm thấy ${sources.length} tài liệu phù hợp nhất trong kho ITSC. Nổi bật nhất là "${primary.title}" (Chủ đề: ${primary.topic} · Diễn giả: ${primary.speaker}):\n\n${primary.snippet}`;
  }

  if (sources.length > 1) {
    const others = sources
      .slice(1)
      .map((s) => `• ${s.title} (${s.speaker})`)
      .join("\n");
    answer += `\n\nTài liệu liên quan khác bạn có thể xem thêm:\n${others}`;
  }

  const suggestedSteps =
    mode === "helpqueue_ai"
      ? [
          `Mở nhanh tài liệu "${primary.title}" để đối chiếu ví dụ chuẩn của ${primary.speaker}.`,
          "Chạy lại `npm run build` hoặc kiểm tra Console sau khi chỉnh sửa.",
          "Nếu lỗi vẫn chưa biến mất, bấm 'Chuyển cho Mentor' để tạo ticket hỗ trợ 1-1.",
        ]
      : undefined;

  return {
    answer,
    sources,
    suggestedSteps,
    isFallback: true,
    fallbackReason: reason,
    model: "demo-fallback-rag",
  };
}

/**
 * Tạo bản nháp Recap Demo Fallback dựa trên dữ liệu live từ Tab 1 & Tab 2
 */
export function buildFallbackRecap(params: {
  workshopName: string;
  workshopDate: string;
  documents: WorkshopDocument[];
  tickets: HelpTicket[];
  feedbacks: FeedbackItem[];
  checkInCount: number;
  tone: RecapTone;
  reason?: string;
}): RecapDraft {
  const {
    workshopName,
    workshopDate,
    documents,
    tickets,
    feedbacks,
    checkInCount,
    tone,
    reason = "Chưa cấu hình GEMINI_API_KEY",
  } = params;

  const topics = Array.from(new Set(documents.map((d) => d.topic))).slice(0, 4);
  const topTickets = tickets.slice(0, 3);
  const avgRating =
    feedbacks.length > 0
      ? (
          feedbacks.reduce((sum, item) => sum + item.rating, 0) / feedbacks.length
        ).toFixed(1)
      : "5.0";
  const highlightFeedback =
    feedbacks.find((f) => f.rating >= 5) ?? feedbacks[0] ?? null;

  const toneConfig: Record<
    RecapTone,
    {
      headline: string;
      opening: string;
      closing: string;
      extraTags: string[];
    }
  > = {
    friendly: {
      headline: `✨ [RECAP] ${workshopName} — Trọn vẹn kiến thức, gỡ lỗi siêu tốc cùng ITSC!`,
      opening: `Vậy là buổi ${workshopName} (${workshopDate}) đã khép lại với sự góp mặt đầy nhiệt huyết của ${checkInCount} thành viên cùng đội ngũ Host/Mentor CLB ITSC! 💙`,
      closing: `Cảm ơn tất cả các bạn Newbie đã cháy hết mình và đội ngũ Mentor đã hỗ trợ tận tâm. Toàn bộ ${documents.length} tài liệu đã được lưu gọn gàng trên ITSC Hub — hẹn gặp lại cả nhà ở buổi Workshop tiếp theo nhé! 🚀`,
      extraTags: ["#ITSCFamily", "#HocCungITSC"],
    },
    professional: {
      headline: `[TỔNG KẾT] ${workshopName} — Nâng cao năng lực thực chiến Web Development`,
      opening: `CLB ITSC trân trọng gửi đến cộng đồng bản tổng kết chương trình ${workshopName} diễn ra vào ${workshopDate} với sự tham dự của ${checkInCount} học viên và mức đánh giá trung bình ${avgRating}/5.0 sao.`,
      closing: `Ban Chuyên môn đã hệ thống hóa đầy đủ ${documents.length} tài liệu học tập và giải đáp ${tickets.length} tình huống thực tế qua hệ thống HelpQueue. Kính mời các thành viên tiếp tục ôn tập và theo dõi thông báo cho chuyên đề tiếp theo.`,
      extraTags: ["#ITSCProfessional", "#WebEngineering"],
    },
    genz: {
      headline: `🔥 [RECAP CỰC CHÁY] ${workshopName} — Code tới đâu, deploy xanh tới đó!`,
      opening: `Alo alo cả nhà yêu của ITSC ơi! Sáng nay (${workshopDate}) hội trường đúng nghĩa "nóng máy" với ${checkInCount} chiếc Newbie cực chiến và dàn Mentor gánh team hết nấc! ⚡`,
      closing: `Đánh giá trung bình ${avgRating}/5 sao là đủ hiểu độ cuốn rồi nha! Full ${documents.length} bộ slide & cẩm nang đã nằm sẵn trong ITSC Hub, ai lỡ quên bước nào cứ hỏi AI là ra ngay. Hẹn kèo Workshop tới còn bùng nổ hơn nữa! 💻✨`,
      extraTags: ["#CodeKhongNgu", "#ITSCGenZ", "#DeployXanhMuot"],
    },
  };

  const preset = toneConfig[tone];

  const highlights = [
    `Hệ thống hóa ${documents.length} tài liệu cốt lõi xoay quanh: ${topics.join(", ")}.`,
    `Ghi nhận ${checkInCount} lượt check-in trực tiếp và xử lý ${tickets.filter((t) => t.status === "resolved").length}/${tickets.length} câu hỏi thực hành trên HelpQueue.`,
    ...(topTickets.length > 0
      ? [
          `Gỡ rối trực tiếp các lỗi Newbie hay gặp nhất: ${topTickets
            .map((t) => t.title)
            .slice(0, 2)
            .join("; ")}.`,
        ]
      : []),
    `Đạt điểm hài lòng trung bình ${avgRating}/5.0 từ ${feedbacks.length} lượt phản hồi cuối buổi.`,
  ];

  const quoteBlock = highlightFeedback
    ? `\n\n💬 Cảm nhận nổi bật từ ${highlightFeedback.authorName}:\n"${highlightFeedback.comment}"`
    : "";

  const caption = `${preset.opening}\n\n📌 Những điểm sáng của buổi Workshop:\n${highlights
    .map((h) => `• ${h}`)
    .join("\n")}${quoteBlock}\n\n${preset.closing}`;

  const hashtags = [
    "#ITSC",
    "#ITSCWorkshop",
    "#WebBootcamp",
    "#ReactHooks",
    "#VercelDeploy",
    ...preset.extraTags,
  ];

  return {
    headline: preset.headline,
    highlights,
    caption,
    hashtags,
    tone,
    generatedAt: new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    isFallback: true,
    fallbackReason: reason,
  };
}

/**
 * Client-side service gọi /api/ai với xử lý lỗi an toàn tuyệt đối
 */
export const aiService = {
  async queryDocuments(
    query: string,
    documents: WorkshopDocument[],
    mode: "rag_search" | "helpqueue_ai" = "rag_search"
  ): Promise<AiAnswerResponse> {
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: mode,
          query,
          documents,
        }),
      });

      if (!response.ok) {
        return buildFallbackRagAnswer(
          query,
          documents,
          mode,
          `API trả về mã ${response.status} — chuyển sang Chế độ Demo Fallback`
        );
      }

      const data = (await response.json()) as AiAnswerResponse;
      return data;
    } catch {
      return buildFallbackRagAnswer(
        query,
        documents,
        mode,
        "Không thể kết nối máy chủ AI — đang dùng Chế độ Demo Fallback"
      );
    }
  },

  async generateRecap(params: {
    workshopName: string;
    workshopDate: string;
    documents: WorkshopDocument[];
    tickets: HelpTicket[];
    feedbacks: FeedbackItem[];
    checkInCount: number;
    tone: RecapTone;
  }): Promise<RecapDraft> {
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_recap",
          ...params,
        }),
      });

      if (!response.ok) {
        return buildFallbackRecap({
          ...params,
          reason: `API trả về mã ${response.status} — chuyển sang Chế độ Demo Fallback`,
        });
      }

      const data = (await response.json()) as RecapDraft;
      return data;
    } catch {
      return buildFallbackRecap({
        ...params,
        reason: "Không thể kết nối máy chủ AI — đang dùng Chế độ Demo Fallback",
      });
    }
  },
};
