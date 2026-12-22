"use client";

import { ROLE_META } from "@/data/mockData";
import { UserRole, WorkshopState, WorkshopTab } from "@/types";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Headphones,
  MapPin,
  MessageSquareHeart,
  Sparkles,
  Users,
} from "lucide-react";

interface OverviewDashboardProps {
  state: WorkshopState;
  currentRole: UserRole;
  onNavigateTab: (tab: WorkshopTab) => void;
}

export function OverviewDashboard({
  state,
  currentRole,
  onNavigateTab,
}: OverviewDashboardProps) {
  const completedChecklist = state.checklist.filter((c) => c.completed).length;
  const checklistPercent =
    state.checklist.length > 0
      ? Math.round((completedChecklist / state.checklist.length) * 100)
      : 0;

  const waitingTickets = state.tickets.filter((t) => t.status === "waiting").length;
  const inProgressTickets = state.tickets.filter(
    (t) => t.status === "in_progress"
  ).length;
  const resolvedTickets = state.tickets.filter((t) => t.status === "resolved").length;

  const avgRating =
    state.feedbacks.length > 0
      ? (
          state.feedbacks.reduce((sum, f) => sum + f.rating, 0) /
          state.feedbacks.length
        ).toFixed(1)
      : "—";

  const roleMeta = ROLE_META[currentRole];

  const roleGuidance: Record<UserRole, string> = {
    newbie:
      "Bạn đang xem với vai trò Học viên (Newbie): tra cứu kho tài liệu bằng AI ở Tab 1, check-in, hỏi AI sửa lỗi & gửi ticket Mentor ở Tab 2.",
    mentor:
      "Bạn đang xem với vai trò Host / Mentor: cập nhật kho tài liệu & checklist ở Tab 1, nhận ticket, chuyển trạng thái và ghi chú cách sửa lỗi ở Tab 2.",
    media:
      "Bạn đang xem với vai trò Ban Truyền thông: theo dõi đầu việc truyền thông ở Tab 1, xem phản hồi thực tế và bấm Tạo bản nháp Recap 1-Click ở Tab 3.",
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="apple-card relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#0071E3]/[0.06] blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${roleMeta.badgeColor}`}
              >
                Đang trải nghiệm: {roleMeta.label} · {roleMeta.subtitle}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F5F7] px-2.5 py-1 text-xs text-[#6E6E73]">
                <Calendar className="h-3.5 w-3.5" />
                {state.workshopDate}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F5F7] px-2.5 py-1 text-xs text-[#6E6E73]">
                <MapPin className="h-3.5 w-3.5" />
                {state.workshopLocation}
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F] sm:text-3xl">
              {state.workshopName}
            </h1>
            <p className="text-sm leading-relaxed text-[#6E6E73]">
              {roleGuidance[currentRole]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateTab("pre")}
              className="apple-btn-primary"
            >
              <span>Bắt đầu từ Giai đoạn 1</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab("post")}
              className="apple-btn-secondary"
            >
              <Sparkles className="h-4 w-4 text-[#0071E3]" />
              <span>Xem Recap 1-Click</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="apple-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E6E73]">
              Kho tài liệu RAG
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#0071E3]">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
            {state.documents.length}
          </p>
          <p className="mt-1 text-xs text-[#6E6E73]">
            Tài liệu đã đồng bộ cho Trợ lý AI
          </p>
        </div>

        <div className="apple-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E6E73]">
              Tiến độ Checklist
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ClipboardCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">
              {completedChecklist}/{state.checklist.length}
            </p>
            <span className="text-xs font-medium text-emerald-600">
              {checklistPercent}%
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06]">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${checklistPercent}%` }}
            />
          </div>
        </div>

        <div className="apple-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E6E73]">
              HelpQueue trực tiếp
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Headphones className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
            {state.tickets.length}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">
              {waitingTickets} chờ
            </span>
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-700">
              {inProgressTickets} đang hỗ trợ
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">
              {resolvedTickets} xong
            </span>
          </div>
        </div>

        <div className="apple-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6E6E73]">
              Điểm danh & Feedback
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <MessageSquareHeart className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="text-3xl font-semibold tracking-tight text-[#1D1D1F]">
              {state.checkIns.length}
            </p>
            <span className="text-xs text-[#6E6E73]">lượt check-in</span>
          </div>
          <p className="mt-1 text-xs text-[#6E6E73]">
            {state.feedbacks.length} feedback · Trung bình{" "}
            <span className="font-semibold text-[#1D1D1F]">{avgRating}/5.0 ★</span>
          </p>
        </div>
      </section>

      {/* 3-Phase Connected Flow Diagram */}
      <section className="apple-card p-6 sm:p-7">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
              Sơ đồ luồng vận hành 3 giai đoạn
            </h2>
            <p className="text-sm text-[#6E6E73]">
              Dữ liệu liên thông tự động từ kho tài liệu → hỗ trợ thực hành → bài tổng kết truyền thông.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3 py-1 text-xs font-medium text-[#6E6E73]">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Tự động lưu localStorage
          </span>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {/* Step 1 */}
          <div className="flex flex-col justify-between rounded-2xl border border-black/[0.06] bg-[#F5F5F7]/60 p-5 transition-all duration-200 hover:bg-white hover:shadow-apple">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#0071E3]/10 px-2.5 py-1 text-[11px] font-semibold text-[#0071E3]">
                  GIAI ĐOẠN 01
                </span>
                <BookOpen className="h-4 w-4 text-[#0071E3]" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-[#1D1D1F]">
                Trước Workshop
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6E6E73]">
                Gom toàn bộ slide, kế hoạch, link Drive về 1 kho duy nhất. Trợ lý AI RAG mini giúp tra cứu tức thì kèm trích dẫn nguồn.
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-[#1D1D1F]">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0071E3]" />
                  {state.documents.length} tài liệu sẵn sàng cho AI
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Checklist chuẩn bị ({completedChecklist}/{state.checklist.length})
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("pre")}
              className="mt-5 inline-flex w-full items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs font-medium text-[#1D1D1F] shadow-sm border border-black/[0.06] transition-all hover:border-[#0071E3]/40 hover:text-[#0071E3]"
            >
              <span>Mở Kho tài liệu & Checklist</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Connector 1 */}
          <div className="hidden items-center justify-center lg:flex">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F5F7] text-[#86868B]">
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col justify-between rounded-2xl border border-black/[0.06] bg-[#F5F5F7]/60 p-5 transition-all duration-200 hover:bg-white hover:shadow-apple">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                  GIAI ĐOẠN 02
                </span>
                <Headphones className="h-4 w-4 text-amber-600" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-[#1D1D1F]">
                Trong Workshop
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6E6E73]">
                Newbie hỏi AI sửa lỗi bám sát kho Tab 1 trước; nếu chưa xong chuyển ngay thành Ticket vào hàng đợi Mentor xử lý 3 trạng thái.
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-[#1D1D1F]">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  {waitingTickets + inProgressTickets} ticket đang mở · {resolvedTickets} đã xử lý
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0071E3]" />
                  {state.checkIns.length} check-in & {state.feedbacks.length} feedback
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("live")}
              className="mt-5 inline-flex w-full items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs font-medium text-[#1D1D1F] shadow-sm border border-black/[0.06] transition-all hover:border-[#0071E3]/40 hover:text-[#0071E3]"
            >
              <span>Mở HelpQueue & Điểm danh</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Connector 2 */}
          <div className="hidden items-center justify-center lg:flex">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F5F7] text-[#86868B]">
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col justify-between rounded-2xl border border-black/[0.06] bg-[#F5F5F7]/60 p-5 transition-all duration-200 hover:bg-white hover:shadow-apple">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-purple-100 px-2.5 py-1 text-[11px] font-semibold text-purple-700">
                  GIAI ĐOẠN 03
                </span>
                <Sparkles className="h-4 w-4 text-purple-600" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-[#1D1D1F]">
                Sau Workshop
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6E6E73]">
                Ban Truyền thông tổng hợp tự động Tài liệu + Top lỗi thực hành + Feedback thành bài Recap Fanpage hoàn chỉnh chỉ với 1 cú bấm.
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-[#1D1D1F]">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-purple-500" />
                  3 giọng văn: Thân thiện, Chuyên nghiệp, Gen Z
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Chỉnh sửa trực tiếp & Copy nhanh 1 chạm
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("post")}
              className="mt-5 inline-flex w-full items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs font-medium text-[#1D1D1F] shadow-sm border border-black/[0.06] transition-all hover:border-[#0071E3]/40 hover:text-[#0071E3]"
            >
              <span>Mở Recap 1-Click</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Live Preview Strip */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="apple-card p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#1D1D1F]">
              Ticket mới nhất trên HelpQueue
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab("live")}
              className="text-xs font-medium text-[#0071E3] hover:underline"
            >
              Xem tất cả
            </button>
          </div>
          <div className="mt-3 divide-y divide-black/[0.05]">
            {state.tickets.slice(0, 3).map((ticket) => (
              <div key={ticket.id} className="flex items-start justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#1D1D1F]">
                    {ticket.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6E6E73]">
                    {ticket.authorName} · {ticket.topic} · {ticket.createdAt}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    ticket.status === "resolved"
                      ? "bg-emerald-50 text-emerald-700"
                      : ticket.status === "in_progress"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {ticket.status === "resolved"
                    ? "Đã xong"
                    : ticket.status === "in_progress"
                      ? "Đang hỗ trợ"
                      : "Đang chờ"}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="apple-card p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#1D1D1F]">
              Cảm nhận học viên nổi bật
            </h3>
            <div className="inline-flex items-center gap-1 text-xs text-[#6E6E73]">
              <Users className="h-3.5 w-3.5" />
              <span>{state.feedbacks.length} đánh giá</span>
            </div>
          </div>
          <div className="mt-3 space-y-2.5">
            {state.feedbacks.slice(0, 2).map((fb) => (
              <div
                key={fb.id}
                className="rounded-xl border border-black/[0.05] bg-[#F5F5F7]/70 p-3.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1D1D1F]">
                    {fb.authorName}
                  </span>
                  <span className="font-medium text-amber-500">
                    {"★".repeat(fb.rating)}
                    {"☆".repeat(5 - fb.rating)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6E6E73]">
                  &ldquo;{fb.comment}&rdquo;
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
