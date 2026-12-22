"use client";

import { aiService } from "@/services/aiService";
import { AiAnswerResponse, WorkshopDocument } from "@/types";
import {
  AlertCircle,
  ExternalLink,
  FileText,
  Loader2,
  Search,
  Sparkles,
  User,
} from "lucide-react";
import { FormEvent, useState } from "react";

interface AiDocSearchProps {
  documents: WorkshopDocument[];
  onPreviewDoc: (doc: WorkshopDocument) => void;
}

const SAMPLE_QUESTIONS = [
  "Tài liệu nào hướng dẫn deploy Vercel?",
  "Ai là diễn giả buổi React Hooks?",
  "Cách xử lý lỗi git push bị rejected?",
  "Timeline tổ chức Workshop #02 như thế nào?",
];

export function AiDocSearch({ documents, onPreviewDoc }: AiDocSearchProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiAnswerResponse | null>(null);
  const [lastQuery, setLastQuery] = useState("");

  const executeSearch = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setLoading(true);
    setLastQuery(trimmed);
    const res = await aiService.queryDocuments(trimmed, documents, "rag_search");
    setResult(res);
    setLoading(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await executeSearch(query);
  };

  return (
    <section className="apple-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0071E3]/10 px-2.5 py-1 text-[11px] font-semibold text-[#0071E3]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI RAG Mini · Kho tài liệu ITSC</span>
          </div>
          <h2 className="mt-2.5 text-lg font-semibold tracking-tight text-[#1D1D1F]">
            Tra cứu nhanh kho tài liệu kiểu Spotlight
          </h2>
          <p className="mt-1 text-sm text-[#6E6E73]">
            Hỏi bất kỳ nội dung nào từ {documents.length} tài liệu hiện có — AI chỉ trả lời bám sát nguồn và đính kèm link Drive gốc.
          </p>
        </div>
      </div>

      {/* Spotlight Search Form */}
      <form onSubmit={handleSubmit} className="mt-4">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-4 h-4 w-4 text-[#86868B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ví dụ: Tài liệu nào hướng dẫn deploy Vercel? hoặc Ai là diễn giả buổi React Hooks?"
            className="w-full rounded-2xl border border-black/[0.1] bg-[#F5F5F7]/80 py-3.5 pl-11 pr-28 text-sm text-[#1D1D1F] placeholder:text-[#86868B] transition-all duration-150 focus:border-[#0071E3] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0071E3]/10"
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="apple-btn-primary absolute right-2 py-2 text-xs"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Đang tìm...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Hỏi AI</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Quick Chips */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-[#86868B]">Thử hỏi nhanh:</span>
        {SAMPLE_QUESTIONS.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => {
              setQuery(sample);
              void executeSearch(sample);
            }}
            className="rounded-full border border-black/[0.07] bg-[#F5F5F7] px-3 py-1 text-xs text-[#1D1D1F] transition-all hover:border-[#0071E3]/40 hover:bg-white hover:text-[#0071E3]"
          >
            {sample}
          </button>
        ))}
      </div>

      {/* Answer Result */}
      {result && (
        <div className="mt-5 rounded-2xl border border-black/[0.07] bg-[#F5F5F7]/65 p-5 transition-all">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#6E6E73]">
              Kết quả cho: <span className="text-[#1D1D1F]">&ldquo;{lastQuery}&rdquo;</span>
            </p>
            {result.isFallback ? (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800"
                title={result.fallbackReason}
              >
                <AlertCircle className="h-3 w-3" />
                <span>Chế độ Demo Fallback</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                <Sparkles className="h-3 w-3" />
                <span>Gemini AI Live</span>
              </span>
            )}
          </div>

          {result.isFallback && result.fallbackReason && (
            <p className="mt-2 text-[11px] text-amber-700/90">
              {result.fallbackReason}. Hệ thống vẫn truy xuất chính xác từ kho tài liệu hiện tại để bạn trải nghiệm trọn vẹn.
            </p>
          )}

          <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#1D1D1F]">
            {result.answer}
          </div>

          {/* Cited Sources */}
          {result.sources.length > 0 && (
            <div className="mt-4 border-t border-black/[0.06] pt-4">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-[#6E6E73]">
                Nguồn trích dẫn ({result.sources.length})
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {result.sources.map((src) => {
                  const fullDoc = documents.find((d) => d.id === src.id);
                  return (
                    <div
                      key={src.id}
                      className="flex flex-col justify-between rounded-xl border border-black/[0.06] bg-white p-3.5 shadow-sm transition-all hover:border-[#0071E3]/30"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#0071E3]">
                            {src.topic}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#6E6E73]">
                            <User className="h-3 w-3" />
                            {src.speaker}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-2 text-xs font-semibold text-[#1D1D1F]">
                          {src.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#6E6E73]">
                          {src.snippet}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/[0.05] pt-2.5">
                        {fullDoc && (
                          <button
                            type="button"
                            onClick={() => onPreviewDoc(fullDoc)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D1D1F] hover:text-[#0071E3]"
                          >
                            <FileText className="h-3 w-3" />
                            <span>Xem nhanh</span>
                          </button>
                        )}
                        <a
                          href={src.driveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0071E3] hover:underline"
                        >
                          <span>Mở Drive</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
