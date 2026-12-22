"use client";

import { aiService } from "@/services/aiService";
import {
  AiAnswerResponse,
  HelpTicket,
  TicketStatus,
  UserRole,
  WorkshopDocument,
} from "@/types";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  ExternalLink,
  Headphones,
  Loader2,
  Plus,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

interface HelpQueueSectionProps {
  currentRole: UserRole;
  documents: WorkshopDocument[];
  tickets: HelpTicket[];
  onSwitchToMentorRole: () => void;
  onCreateTicket: (
    ticket: Omit<HelpTicket, "id" | "status" | "createdAt">
  ) => void;
  onUpdateTicketStatus: (id: string, status: TicketStatus) => void;
  onSaveResolutionNote: (id: string, note: string) => void;
}

const QUICK_AI_ISSUES = [
  "useEffect bị lặp vô hạn khi gọi setState phải sửa sao?",
  "Deploy lên Vercel bị lỗi Module not found nhưng local vẫn chạy",
  "Chạy git push origin main bị báo Updates were rejected",
];

const STATUS_META: Record<
  TicketStatus,
  { label: string; badge: string; dot: string }
> = {
  waiting: {
    label: "Đang chờ",
    badge: "bg-slate-100 text-slate-700 border-slate-200/80",
    dot: "bg-slate-400",
  },
  in_progress: {
    label: "Đang hỗ trợ",
    badge: "bg-amber-50 text-amber-800 border-amber-200/80",
    dot: "bg-amber-500",
  },
  resolved: {
    label: "Đã xong",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dot: "bg-emerald-500",
  },
};

export function HelpQueueSection({
  currentRole,
  documents,
  tickets,
  onSwitchToMentorRole,
  onCreateTicket,
  onUpdateTicketStatus,
  onSaveResolutionNote,
}: HelpQueueSectionProps) {
  const [mode, setMode] = useState<"ai" | "mentor">("ai");

  // Mode 1: AI Help state
  const [aiQuery, setAiQuery] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiAnswerResponse | null>(null);
  const [lastAiQuery, setLastAiQuery] = useState("");
  const [escalatedNotice, setEscalatedNotice] = useState<string | null>(null);

  // Mode 2: Mentor Queue state
  const [statusFilter, setStatusFilter] = useState<"all" | TicketStatus>("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [ticketTitle, setTicketTitle] = useState("");
  const [ticketDesc, setTicketDesc] = useState("");
  const [ticketTopic, setTicketTopic] = useState("React");
  const [ticketAuthor, setTicketAuthor] = useState("Newbie_05");

  // Mentor note draft map
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);

  const isMentor = currentRole === "mentor";

  const counts = useMemo(
    () => ({
      all: tickets.length,
      waiting: tickets.filter((t) => t.status === "waiting").length,
      in_progress: tickets.filter((t) => t.status === "in_progress").length,
      resolved: tickets.filter((t) => t.status === "resolved").length,
    }),
    [tickets]
  );

  const visibleTickets = useMemo(() => {
    if (statusFilter === "all") return tickets;
    return tickets.filter((t) => t.status === statusFilter);
  }, [tickets, statusFilter]);

  const askAi = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setAiLoading(true);
    setLastAiQuery(trimmed);
    const res = await aiService.queryDocuments(trimmed, documents, "helpqueue_ai");
    setAiResult(res);
    setAiLoading(false);
  };

  const handleAskSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await askAi(aiQuery);
  };

  const handleEscalateToMentor = () => {
    const inferredTopic = aiResult?.sources[0]?.topic ?? "Thực hành";
    const summaryTitle =
      lastAiQuery.length > 90 ? `${lastAiQuery.slice(0, 87)}...` : lastAiQuery;

    onCreateTicket({
      title: summaryTitle || "Cần Mentor hỗ trợ gỡ lỗi trực tiếp",
      description: `Câu hỏi chuyển từ Trợ lý AI: "${lastAiQuery}". Newbie đã xem gợi ý tài liệu nhưng cần Mentor hỗ trợ trực tiếp tại bàn.`,
      topic: inferredTopic,
      authorName: "Newbie_05",
      fromAiEscalation: true,
    });

    setEscalatedNotice(summaryTitle);
    setMode("mentor");
    setStatusFilter("waiting");
    setTimeout(() => setEscalatedNotice(null), 5000);
  };

  const handleCreateManualTicket = (e: FormEvent) => {
    e.preventDefault();
    if (!ticketTitle.trim()) return;
    onCreateTicket({
      title: ticketTitle.trim(),
      description:
        ticketDesc.trim() || "Nhờ Host/Mentor hỗ trợ kiểm tra lỗi thực hành.",
      topic: ticketTopic,
      authorName: ticketAuthor.trim() || "Newbie_Demo",
      fromAiEscalation: false,
    });
    setTicketTitle("");
    setTicketDesc("");
    setShowCreateForm(false);
    setStatusFilter("waiting");
  };

  const handleSaveNote = (ticket: HelpTicket) => {
    const val = (noteDrafts[ticket.id] ?? ticket.resolutionNote ?? "").trim();
    onSaveResolutionNote(ticket.id, val);
    setSavedNoteId(ticket.id);
    setTimeout(() => setSavedNoteId(null), 2500);
  };

  const renderTicketCard = (ticket: HelpTicket) => {
    const meta = STATUS_META[ticket.status];
    const currentNoteValue =
      noteDrafts[ticket.id] !== undefined
        ? noteDrafts[ticket.id]
        : (ticket.resolutionNote ?? "");

    return (
      <article
        key={ticket.id}
        className="flex flex-col justify-between rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm transition-all duration-200 hover:border-black/[0.11] hover:shadow-apple"
      >
        <div>
          {/* Top badges */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${meta.badge}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                {meta.label}
              </span>
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-[#0071E3]">
                {ticket.topic}
              </span>
              {ticket.fromAiEscalation && (
                <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-medium text-purple-700">
                  <Sparkles className="h-2.5 w-2.5" />
                  Từ AI chuyển lên
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#86868B]">
              <Clock className="h-3 w-3" />
              {ticket.createdAt}
            </span>
          </div>

          {/* Content */}
          <h4 className="mt-2.5 text-sm font-semibold leading-snug text-[#1D1D1F]">
            {ticket.title}
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-[#6E6E73]">
            {ticket.description}
          </p>

          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-[#6E6E73]">
            <span>
              Học viên: <strong className="text-[#1D1D1F]">{ticket.authorName}</strong>
            </span>
            {ticket.mentorName && (
              <>
                <span>·</span>
                <span>
                  Phụ trách:{" "}
                  <strong className="text-emerald-700">{ticket.mentorName}</strong>
                </span>
              </>
            )}
          </div>

          {/* Resolution note preview (for non-mentor or saved note) */}
          {!isMentor && ticket.resolutionNote && (
            <div className="mt-3 rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
                <Wrench className="h-3 w-3" />
                Ghi chú cách sửa từ Mentor
              </p>
              <p className="mt-1 text-xs leading-relaxed text-emerald-950">
                {ticket.resolutionNote}
              </p>
            </div>
          )}
        </div>

        {/* Mentor Controls */}
        {isMentor && (
          <div className="mt-4 space-y-3 border-t border-black/[0.06] pt-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {ticket.status !== "waiting" && (
                <button
                  type="button"
                  onClick={() => onUpdateTicketStatus(ticket.id, "waiting")}
                  className="rounded-full border border-black/[0.08] bg-[#F5F5F7] px-2.5 py-1 text-[11px] font-medium text-[#6E6E73] hover:text-[#1D1D1F]"
                >
                  Đưa về chờ
                </button>
              )}
              {ticket.status !== "in_progress" && (
                <button
                  type="button"
                  onClick={() => onUpdateTicketStatus(ticket.id, "in_progress")}
                  className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-800 hover:bg-amber-100"
                >
                  Nhận hỗ trợ
                </button>
              )}
              {ticket.status !== "resolved" && (
                <button
                  type="button"
                  onClick={() => onUpdateTicketStatus(ticket.id, "resolved")}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100"
                >
                  Đánh dấu đã xong
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium text-[#6E6E73]">
                Ghi chú cách sửa lỗi (lưu cho kho kinh nghiệm & Recap)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={currentNoteValue}
                  onChange={(e) =>
                    setNoteDrafts((prev) => ({
                      ...prev,
                      [ticket.id]: e.target.value,
                    }))
                  }
                  placeholder="Nhập hướng dẫn fix lỗi ngắn gọn..."
                  className="apple-input py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleSaveNote(ticket)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#1D1D1F] px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-black/80"
                >
                  {savedNoteId === ticket.id ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Đã lưu</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-3.5 w-3.5" />
                      <span>Lưu</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </article>
    );
  };

  return (
    <section className="apple-card p-6">
      {/* Header + 2-Mode Segmented Control */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
            HelpQueue thông minh
          </h2>
          <p className="mt-1 text-sm text-[#6E6E73]">
            Giải quyết câu hỏi thực hành không bị trôi tin nhắn: lọc nhanh qua AI trước, cần thiết đẩy thẳng lên hàng đợi Mentor.
          </p>
        </div>

        {/* Segmented Control */}
        <div
          className="inline-flex self-start rounded-full bg-black/[0.05] p-1 sm:self-auto"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "ai"}
            onClick={() => setMode("ai")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 ${
              mode === "ai"
                ? "bg-white text-[#1D1D1F] shadow-sm"
                : "text-[#6E6E73] hover:text-[#1D1D1F]"
            }`}
          >
            <Bot className="h-3.5 w-3.5 text-[#0071E3]" />
            <span>Hỏi AI ngay</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "mentor"}
            onClick={() => setMode("mentor")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 ${
              mode === "mentor"
                ? "bg-white text-[#1D1D1F] shadow-sm"
                : "text-[#6E6E73] hover:text-[#1D1D1F]"
            }`}
          >
            <Headphones className="h-3.5 w-3.5 text-amber-600" />
            <span>Hàng đợi Mentor</span>
            <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
              {counts.waiting + counts.in_progress}
            </span>
          </button>
        </div>
      </div>

      {/* MODE 1: ASK AI FIRST */}
      {mode === "ai" && (
        <div className="mt-6 space-y-5">
          <form onSubmit={handleAskSubmit} className="space-y-3">
            <label className="block text-xs font-semibold text-[#6E6E73]">
              Mô tả lỗi code hoặc câu hỏi bạn đang gặp phải
            </label>
            <textarea
              rows={3}
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              placeholder="Ví dụ: Em deploy Next.js lên Vercel bị lỗi Module not found nhưng chạy ở máy local vẫn bình thường..."
              className="apple-input"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-[#86868B]">Lỗi thường gặp:</span>
                {QUICK_AI_ISSUES.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setAiQuery(sample);
                      void askAi(sample);
                    }}
                    className="rounded-full border border-black/[0.07] bg-[#F5F5F7] px-2.5 py-1 text-[11px] text-[#1D1D1F] transition-colors hover:border-[#0071E3]/40 hover:bg-white hover:text-[#0071E3]"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={aiLoading || !aiQuery.trim()}
                className="apple-btn-primary text-xs"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Đang phân tích...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>Gợi ý cách sửa từ kho CLB</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {aiResult && (
            <div className="rounded-2xl border border-black/[0.07] bg-[#F5F5F7]/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D1D1F]">
                  <Bot className="h-4 w-4 text-[#0071E3]" />
                  Gợi ý xử lý từ kho tài liệu ITSC
                </span>
                {aiResult.isFallback ? (
                  <span
                    className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800"
                    title={aiResult.fallbackReason}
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
              </div>

              <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#1D1D1F]">
                {aiResult.answer}
              </div>

              {aiResult.suggestedSteps && aiResult.suggestedSteps.length > 0 && (
                <div className="mt-4 rounded-xl bg-white p-4 border border-black/[0.05]">
                  <p className="text-xs font-semibold text-[#1D1D1F]">
                    Các bước kiểm tra nhanh:
                  </p>
                  <ol className="mt-2 space-y-1.5 text-xs text-[#6E6E73]">
                    {aiResult.suggestedSteps.map((step, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#0071E3]/10 text-[10px] font-semibold text-[#0071E3]">
                          {index + 1}
                        </span>
                        <span className="text-[#1D1D1F]">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {aiResult.sources.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-[#6E6E73]">
                    Tài liệu CLB liên quan:
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {aiResult.sources.map((src) => (
                      <a
                        key={src.id}
                        href={src.driveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-xs font-medium text-[#0071E3] shadow-sm hover:border-[#0071E3]/40"
                      >
                        <span>{src.title}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Escalation CTA */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.07] pt-4">
                <p className="text-xs text-[#6E6E73]">
                  Vẫn chưa sửa được lỗi sau khi thử gợi ý trên?
                </p>
                <button
                  type="button"
                  onClick={handleEscalateToMentor}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1D1D1F] px-4 py-2 text-xs font-medium text-white transition-all hover:bg-black/85 active:scale-[0.98]"
                >
                  <span>Chưa giải quyết được? Chuyển cho Mentor</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: MENTOR TICKET QUEUE */}
      {mode === "mentor" && (
        <div className="mt-6 space-y-4">
          {escalatedNotice && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Đã chuyển câu hỏi &ldquo;{escalatedNotice}&rdquo; thành ticket mới vào hàng đợi Mentor!
              </span>
            </div>
          )}

          {/* Contextual Role Hint */}
          {!isMentor ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200/70 bg-blue-50/60 px-4 py-3 text-xs text-[#1D1D1F]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#0071E3]" />
                <span>
                  Bạn đang ở vai trò xem/gửi câu hỏi. Chuyển sang{" "}
                  <strong>Host / Mentor</strong> để thử nhận ticket, đổi trạng thái và ghi chú cách sửa lỗi.
                </span>
              </div>
              <button
                type="button"
                onClick={onSwitchToMentorRole}
                className="rounded-full bg-[#0071E3] px-3 py-1 text-xs font-medium text-white hover:bg-[#0077ED]"
              >
                Chuyển sang Host / Mentor
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-200/70 bg-emerald-50/70 px-4 py-2.5 text-xs font-medium text-emerald-800">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Chế độ Host / Mentor đang bật: bạn có thể chuyển trạng thái ticket và lưu ghi chú sửa lỗi trực tiếp trên từng thẻ.
              </span>
            </div>
          )}

          {/* Filter Bar + New Ticket Button */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: `Tất cả (${counts.all})` },
                  { id: "waiting", label: `Đang chờ (${counts.waiting})` },
                  { id: "in_progress", label: `Đang hỗ trợ (${counts.in_progress})` },
                  { id: "resolved", label: `Đã xong (${counts.resolved})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                    statusFilter === tab.id
                      ? "bg-[#1D1D1F] text-white"
                      : "bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowCreateForm((prev) => !prev)}
              className="apple-btn-primary text-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{showCreateForm ? "Đóng form" : "Tạo ticket mới"}</span>
            </button>
          </div>

          {/* Create Ticket Form */}
          {showCreateForm && (
            <form
              onSubmit={handleCreateManualTicket}
              className="rounded-2xl border border-black/[0.08] bg-[#F5F5F7]/70 p-4 space-y-3"
            >
              <h3 className="text-sm font-semibold text-[#1D1D1F]">
                Gửi yêu cầu hỗ trợ mới cho Host / Mentor
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={ticketTitle}
                  onChange={(e) => setTicketTitle(e.target.value)}
                  placeholder="Tiêu đề lỗi / câu hỏi ngắn gọn *"
                  className="apple-input bg-white sm:col-span-2"
                />
                <select
                  value={ticketTopic}
                  onChange={(e) => setTicketTopic(e.target.value)}
                  className="apple-input bg-white"
                >
                  <option value="React">React</option>
                  <option value="Deploy">Deploy</option>
                  <option value="Git">Git</option>
                  <option value="HTML/CSS">HTML/CSS</option>
                  <option value="API & Security">API & Security</option>
                </select>
                <input
                  type="text"
                  value={ticketAuthor}
                  onChange={(e) => setTicketAuthor(e.target.value)}
                  placeholder="Mã / tên học viên"
                  className="apple-input bg-white"
                />
                <input
                  type="text"
                  value={ticketDesc}
                  onChange={(e) => setTicketDesc(e.target.value)}
                  placeholder="Mô tả chi tiết lỗi hoặc vị trí ngồi..."
                  className="apple-input bg-white sm:col-span-2"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="apple-btn-secondary text-xs"
                >
                  Hủy
                </button>
                <button type="submit" className="apple-btn-primary text-xs">
                  Gửi vào hàng đợi
                </button>
              </div>
            </form>
          )}

          {/* Ticket Board: 3-column Kanban when viewing All, responsive grid when filtered */}
          {statusFilter === "all" ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {(["waiting", "in_progress", "resolved"] as TicketStatus[]).map(
                (statusCol) => {
                  const colTickets = tickets.filter((t) => t.status === statusCol);
                  const colMeta = STATUS_META[statusCol];
                  return (
                    <div
                      key={statusCol}
                      className="rounded-2xl border border-black/[0.05] bg-[#F5F5F7]/75 p-3.5"
                    >
                      <div className="mb-3 flex items-center justify-between px-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full ${colMeta.dot}`}
                          />
                          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#1D1D1F]">
                            {colMeta.label}
                          </h3>
                        </div>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#6E6E73] shadow-sm">
                          {colTickets.length}
                        </span>
                      </div>
                      <div className="space-y-3">
                        {colTickets.length > 0 ? (
                          colTickets.map(renderTicketCard)
                        ) : (
                          <div className="rounded-xl border border-dashed border-black/10 p-4 text-center text-xs text-[#86868B]">
                            Chưa có ticket nào ở cột này
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {visibleTickets.length > 0 ? (
                visibleTickets.map(renderTicketCard)
              ) : (
                <div className="col-span-full rounded-2xl border border-dashed border-black/10 p-8 text-center text-sm text-[#86868B]">
                  Không có ticket nào ở trạng thái này.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
