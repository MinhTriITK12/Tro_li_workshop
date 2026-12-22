"use client";

import { CheckInRecord, FeedbackItem } from "@/types";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MessageSquareHeart,
  Star,
  UserCheck,
} from "lucide-react";
import { FormEvent, useState } from "react";

interface CheckInFeedbackBarProps {
  checkIns: CheckInRecord[];
  feedbacks: FeedbackItem[];
  onAddCheckIn: (studentCode: string, note?: string) => void;
  onAddFeedback: (authorName: string, rating: number, comment: string) => void;
}

export function CheckInFeedbackBar({
  checkIns,
  feedbacks,
  onAddCheckIn,
  onAddFeedback,
}: CheckInFeedbackBarProps) {
  const [openPanel, setOpenPanel] = useState<"none" | "checkin" | "feedback">("none");

  // Check-in form state
  const [studentCode, setStudentCode] = useState("");
  const [checkInNote, setCheckInNote] = useState("");
  const [checkInToast, setCheckInToast] = useState<string | null>(null);

  // Feedback form state
  const [fbAuthor, setFbAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [fbToast, setFbToast] = useState(false);

  const avgRating =
    feedbacks.length > 0
      ? (
          feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length
        ).toFixed(1)
      : "5.0";

  const handleCheckIn = (e: FormEvent) => {
    e.preventDefault();
    if (!studentCode.trim()) return;
    onAddCheckIn(studentCode.trim(), checkInNote.trim() || undefined);
    setCheckInToast(studentCode.trim());
    setStudentCode("");
    setCheckInNote("");
    setTimeout(() => setCheckInToast(null), 3500);
  };

  const handleFeedback = (e: FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    onAddFeedback(fbAuthor.trim() || "Newbie_ẨnDanh", rating, comment.trim());
    setFbToast(true);
    setFbAuthor("");
    setRating(5);
    setComment("");
    setTimeout(() => setFbToast(false), 3500);
  };

  const togglePanel = (target: "checkin" | "feedback") => {
    setOpenPanel((prev) => (prev === target ? "none" : target));
  };

  return (
    <section className="apple-card overflow-hidden">
      {/* Compact Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#0071E3]">
              <UserCheck className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#1D1D1F]">
                {checkIns.length} lượt điểm danh
              </p>
              <p className="text-[11px] text-[#6E6E73]">Check-in đầu giờ</p>
            </div>
          </div>

          <div className="hidden h-7 w-px bg-black/[0.06] sm:block" />

          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <MessageSquareHeart className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#1D1D1F]">
                {feedbacks.length} feedback · {avgRating}/5.0 ★
              </p>
              <p className="text-[11px] text-[#6E6E73]">
                Tự động đồng bộ sang Recap Tab 3
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => togglePanel("checkin")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-all ${
              openPanel === "checkin"
                ? "bg-[#1D1D1F] text-white"
                : "border border-black/[0.08] bg-[#F5F5F7] text-[#1D1D1F] hover:bg-black/[0.07]"
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>Điểm danh nhanh</span>
            {openPanel === "checkin" ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => togglePanel("feedback")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-all ${
              openPanel === "feedback"
                ? "bg-[#0071E3] text-white"
                : "border border-black/[0.08] bg-[#F5F5F7] text-[#1D1D1F] hover:bg-black/[0.07]"
            }`}
          >
            <Star className="h-3.5 w-3.5" />
            <span>Gửi Feedback cuối buổi</span>
            {openPanel === "feedback" ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Check-In Drawer */}
      {openPanel === "checkin" && (
        <div className="border-t border-black/[0.06] bg-[#F5F5F7]/65 px-5 py-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <form onSubmit={handleCheckIn} className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-[#1D1D1F]">
                  Điểm danh đầu giờ (1 chạm)
                </h3>
                <p className="text-xs text-[#6E6E73]">
                  Nhập mã thành viên hoặc biệt danh mẫu (vd: Newbie_05) để xác nhận có mặt.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value)}
                  placeholder="Mã / Biệt danh (VD: Newbie_24)"
                  className="apple-input bg-white"
                />
                <input
                  type="text"
                  value={checkInNote}
                  onChange={(e) => setCheckInNote(e.target.value)}
                  placeholder="Mục tiêu buổi học (tùy chọn)"
                  className="apple-input bg-white"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={!studentCode.trim()}
                  className="apple-btn-primary text-xs"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Xác nhận điểm danh</span>
                </button>
                {checkInToast && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Đã check-in cho {checkInToast}!
                  </span>
                )}
              </div>
            </form>

            <div>
              <p className="text-xs font-semibold text-[#6E6E73]">
                Danh sách đã điểm danh gần nhất ({checkIns.length})
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {checkIns.slice(0, 12).map((record) => (
                  <span
                    key={record.id}
                    title={record.note ?? `Check-in lúc ${record.checkedInAt}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-white px-2.5 py-1 text-xs text-[#1D1D1F]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span className="font-medium">{record.studentCode}</span>
                    <span className="text-[10px] text-[#86868B]">
                      {record.checkedInAt}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Feedback Drawer */}
      {openPanel === "feedback" && (
        <div className="border-t border-black/[0.06] bg-[#F5F5F7]/65 px-5 py-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <form onSubmit={handleFeedback} className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-[#1D1D1F]">
                  Đánh giá nhanh cuối buổi Workshop
                </h3>
                <p className="text-xs text-[#6E6E73]">
                  Nhận xét của bạn sẽ được AI tổng hợp tự động vào bài Recap ở Tab 3.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1" role="group" aria-label="Chấm sao">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="rounded-lg p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-black/20"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-1.5 text-xs font-semibold text-[#1D1D1F]">
                    {rating}/5 sao
                  </span>
                </div>

                <input
                  type="text"
                  value={fbAuthor}
                  onChange={(e) => setFbAuthor(e.target.value)}
                  placeholder="Tên / Mã (VD: Newbie_05)"
                  className="apple-input bg-white sm:w-48"
                />
              </div>

              <textarea
                required
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Điều bạn thích nhất hôm nay hoặc góp ý cho buổi sau..."
                className="apple-input bg-white"
              />

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={!comment.trim()}
                  className="apple-btn-primary text-xs"
                >
                  <MessageSquareHeart className="h-3.5 w-3.5" />
                  <span>Gửi Feedback</span>
                </button>
                {fbToast && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Cảm ơn bạn! Feedback đã đồng bộ sang Tab Sau Workshop.
                  </span>
                )}
              </div>
            </form>

            <div>
              <p className="text-xs font-semibold text-[#6E6E73]">
                Feedback mới nhất ({feedbacks.length})
              </p>
              <div className="mt-2.5 max-h-44 space-y-2 overflow-y-auto pr-1">
                {feedbacks.slice(0, 4).map((fb) => (
                  <div
                    key={fb.id}
                    className="rounded-xl border border-black/[0.06] bg-white p-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#1D1D1F]">
                        {fb.authorName}
                      </span>
                      <span className="text-amber-500">
                        {"★".repeat(fb.rating)}
                        {"☆".repeat(5 - fb.rating)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#6E6E73]">{fb.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
