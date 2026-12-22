"use client";

import { aiService } from "@/services/aiService";
import {
  FeedbackItem,
  HelpTicket,
  RecapDraft,
  RecapTone,
  UserRole,
  WorkshopDocument,
} from "@/types";
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  Headphones,
  Loader2,
  MessageSquareHeart,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useState } from "react";

interface RecapGeneratorProps {
  currentRole: UserRole;
  workshopName: string;
  workshopDate: string;
  documents: WorkshopDocument[];
  tickets: HelpTicket[];
  feedbacks: FeedbackItem[];
  checkInCount: number;
  recapDraft: RecapDraft | null;
  onUpdateRecapDraft: (draft: RecapDraft | null) => void;
}

const TONE_OPTIONS: Array<{ id: RecapTone; label: string; desc: string }> = [
  { id: "friendly", label: "Thân thiện", desc: "Ấm áp, cộng đồng" },
  { id: "professional", label: "Chuyên nghiệp", desc: "Trang trọng, mạch lạc" },
  { id: "genz", label: "Gen Z", desc: "Năng động, trẻ trung" },
];

export function RecapGenerator({
  currentRole,
  workshopName,
  workshopDate,
  documents,
  tickets,
  feedbacks,
  checkInCount,
  recapDraft,
  onUpdateRecapDraft,
}: RecapGeneratorProps) {
  const [tone, setTone] = useState<RecapTone>(recapDraft?.tone ?? "friendly");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const avgRating =
    feedbacks.length > 0
      ? (
          feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length
        ).toFixed(1)
      : "5.0";

  const handleGenerate = async (selectedTone: RecapTone = tone) => {
    setLoading(true);
    const draft = await aiService.generateRecap({
      workshopName,
      workshopDate,
      documents,
      tickets,
      feedbacks,
      checkInCount,
      tone: selectedTone,
    });
    onUpdateRecapDraft(draft);
    setLoading(false);
  };

  const handleCopyFullPost = async () => {
    if (!recapDraft) return;
    const fullText = [
      recapDraft.headline,
      "",
      recapDraft.caption,
      "",
      recapDraft.hashtags.join(" "),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback copy nếu trình duyệt hạn chế clipboard API
      const textarea = document.createElement("textarea");
      textarea.value = fullText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const updateHighlight = (index: number, value: string) => {
    if (!recapDraft) return;
    const next = [...recapDraft.highlights];
    next[index] = value;
    onUpdateRecapDraft({ ...recapDraft, highlights: next });
  };

  const addHighlight = () => {
    if (!recapDraft) return;
    onUpdateRecapDraft({
      ...recapDraft,
      highlights: [...recapDraft.highlights, ""],
    });
  };

  const removeHighlight = (index: number) => {
    if (!recapDraft) return;
    onUpdateRecapDraft({
      ...recapDraft,
      highlights: recapDraft.highlights.filter((_, idx) => idx !== index),
    });
  };

  return (
    <div className="space-y-6">
      {/* Live Input Data Snapshot from Tab 1 & Tab 2 */}
      <section className="apple-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-2.5 py-1 text-[11px] font-semibold text-purple-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Dữ liệu đầu vào tự động từ Tab 1 & Tab 2</span>
            </span>
            <h2 className="mt-2.5 text-lg font-semibold tracking-tight text-[#1D1D1F]">
              Tổng hợp tư liệu buổi Workshop
            </h2>
            <p className="mt-1 text-sm text-[#6E6E73]">
              AI tự động gom tài liệu, lỗi thực hành phổ biến và cảm nhận học viên — Ban Truyền thông không cần dò lại từng tin nhắn.
            </p>
          </div>
          {currentRole === "media" && (
            <span className="rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700">
              Không gian làm việc Ban Truyền thông
            </span>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Source 1: Docs */}
          <div className="rounded-2xl border border-black/[0.06] bg-[#F5F5F7]/70 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D1D1F]">
                <BookOpen className="h-4 w-4 text-[#0071E3]" />
                Tài liệu buổi học
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#0071E3]">
                {documents.length} file
              </span>
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-[#6E6E73]">
              {documents.slice(0, 4).map((doc) => (
                <li key={doc.id} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0071E3]" />
                  <span className="line-clamp-1 text-[#1D1D1F]">{doc.title}</span>
                </li>
              ))}
              {documents.length > 4 && (
                <li className="text-[11px] text-[#86868B]">
                  + {documents.length - 4} tài liệu khác trong kho
                </li>
              )}
            </ul>
          </div>

          {/* Source 2: Top HelpQueue Tickets */}
          <div className="rounded-2xl border border-black/[0.06] bg-[#F5F5F7]/70 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D1D1F]">
                <Headphones className="h-4 w-4 text-amber-600" />
                Top câu hỏi / lỗi Newbie
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                {tickets.length} ticket
              </span>
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-[#6E6E73]">
              {tickets.slice(0, 4).map((ticket) => (
                <li key={ticket.id} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  <span className="line-clamp-1 text-[#1D1D1F]">
                    [{ticket.topic}] {ticket.title}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Source 3: Feedbacks */}
          <div className="rounded-2xl border border-black/[0.06] bg-[#F5F5F7]/70 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D1D1F]">
                <MessageSquareHeart className="h-4 w-4 text-purple-600" />
                Feedback nổi bật
              </span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-amber-600">
                {avgRating}/5.0 ★
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {feedbacks.slice(0, 2).map((fb) => (
                <p
                  key={fb.id}
                  className="line-clamp-2 rounded-xl bg-white p-2.5 text-[11px] leading-relaxed text-[#6E6E73] border border-black/[0.04]"
                >
                  <strong className="text-[#1D1D1F]">{fb.authorName}:</strong>{" "}
                  &ldquo;{fb.comment}&rdquo;
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Tone Selector + 1-Click Primary CTA */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-black/[0.06] pt-5 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#6E6E73]">
              Chọn giọng văn Fanpage
            </p>
            <div className="inline-flex rounded-full bg-black/[0.05] p-1">
              {TONE_OPTIONS.map((opt) => {
                const active = tone === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTone(opt.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                      active
                        ? "bg-white text-[#1D1D1F] shadow-sm"
                        : "text-[#6E6E73] hover:text-[#1D1D1F]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGenerate(tone)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0071E3] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#0071E3]/20 transition-all duration-200 hover:bg-[#0077ED] active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>AI đang tổng hợp bản nháp...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>✨ Tạo bản nháp Recap (1-Click)</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Editable Recap Output */}
      {recapDraft ? (
        <section className="apple-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-base font-semibold text-[#1D1D1F]">
                Bản nháp bài đăng Fanpage (Chỉnh sửa trực tiếp)
              </h3>
              {recapDraft.isFallback ? (
                <span
                  className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800"
                  title={recapDraft.fallbackReason}
                >
                  <AlertCircle className="h-3 w-3" />
                  Chế độ Demo Fallback
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                  <Sparkles className="h-3 w-3" />
                  Gemini AI Live
                </span>
              )}
              <span className="text-xs text-[#86868B]">
                Tạo lúc {recapDraft.generatedAt}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleGenerate(tone)}
                className="apple-btn-secondary text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                <span>Tạo lại theo giọng {TONE_OPTIONS.find((t) => t.id === tone)?.label}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopyFullPost()}
                className="apple-btn-primary text-xs"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Đã copy bài đăng!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy nhanh</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {recapDraft.isFallback && recapDraft.fallbackReason && (
            <p className="rounded-xl bg-amber-50/70 px-3.5 py-2 text-xs text-amber-800 border border-amber-200/60">
              {recapDraft.fallbackReason}. Bản nháp vẫn được dựng tự động từ toàn bộ số liệu live của Tab 1 & Tab 2.
            </p>
          )}

          {/* Headline */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6E6E73]">
              1. Tiêu đề hấp dẫn
            </label>
            <input
              type="text"
              value={recapDraft.headline}
              onChange={(e) =>
                onUpdateRecapDraft({ ...recapDraft, headline: e.target.value })
              }
              className="apple-input font-semibold text-[#1D1D1F]"
            />
          </div>

          {/* Highlights */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wide text-[#6E6E73]">
                2. Ý chính buổi học
              </label>
              <button
                type="button"
                onClick={addHighlight}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0071E3] hover:underline"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm ý chính</span>
              </button>
            </div>
            <div className="space-y-2">
              {recapDraft.highlights.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0071E3]/10 text-[11px] font-semibold text-[#0071E3]">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateHighlight(idx, e.target.value)}
                    className="apple-input py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeHighlight(idx)}
                    className="rounded-lg p-2 text-[#86868B] hover:bg-red-50 hover:text-red-600"
                    title="Xóa ý này"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Full Caption */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6E6E73]">
              3. Caption hoàn chỉnh
            </label>
            <textarea
              rows={9}
              value={recapDraft.caption}
              onChange={(e) =>
                onUpdateRecapDraft({ ...recapDraft, caption: e.target.value })
              }
              className="apple-input leading-relaxed"
            />
          </div>

          {/* Hashtags */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#6E6E73]">
              4. Gợi ý Hashtag (phân cách bằng dấu cách)
            </label>
            <input
              type="text"
              value={recapDraft.hashtags.join(" ")}
              onChange={(e) =>
                onUpdateRecapDraft({
                  ...recapDraft,
                  hashtags: e.target.value
                    .split(/\s+/)
                    .map((t) => t.trim())
                    .filter(Boolean),
                })
              }
              className="apple-input text-[#0071E3]"
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {recapDraft.hashtags.map((tag, i) => (
                <span
                  key={`${tag}-${i}`}
                  className="rounded-full bg-[#0071E3]/10 px-2.5 py-0.5 text-xs font-medium text-[#0071E3]"
                >
                  {tag.startsWith("#") ? tag : `#${tag}`}
                </span>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className="apple-card flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0071E3]/10 text-[#0071E3]">
            <Sparkles className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-[#1D1D1F]">
            Sẵn sàng tạo bài Recap Fanpage chỉ trong 1 cú bấm
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-[#6E6E73]">
            Chọn giọng văn phù hợp bên trên và bấm{" "}
            <strong className="text-[#1D1D1F]">
              Tạo bản nháp Recap (1-Click)
            </strong>{" "}
            để AI tổng hợp trọn bộ dữ liệu từ buổi workshop.
          </p>
        </section>
      )}
    </div>
  );
}
