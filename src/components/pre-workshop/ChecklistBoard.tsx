"use client";

import { ChecklistItem, ChecklistRole } from "@/types";
import { Check, ClipboardList, Plus, User } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

interface ChecklistBoardProps {
  items: ChecklistItem[];
  onToggleItem: (id: string) => void;
  onAddItem: (item: Omit<ChecklistItem, "id" | "completed">) => void;
}

const ROLES: Array<"Tất cả" | ChecklistRole> = [
  "Tất cả",
  "Host",
  "Mentor",
  "Truyền thông",
  "Hậu cần",
];

const ROLE_BADGE_STYLE: Record<ChecklistRole, string> = {
  Host: "bg-blue-50 text-[#0071E3] border-blue-200/70",
  Mentor: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  "Truyền thông": "bg-purple-50 text-purple-700 border-purple-200/70",
  "Hậu cần": "bg-amber-50 text-amber-700 border-amber-200/70",
};

export function ChecklistBoard({
  items,
  onToggleItem,
  onAddItem,
}: ChecklistBoardProps) {
  const [roleFilter, setRoleFilter] = useState<"Tất cả" | ChecklistRole>("Tất cả");
  const [title, setTitle] = useState("");
  const [role, setRole] = useState<ChecklistRole>("Host");
  const [assignee, setAssignee] = useState("");
  const [dueLabel, setDueLabel] = useState("Trước giờ G");

  const filtered = useMemo(() => {
    if (roleFilter === "Tất cả") return items;
    return items.filter((item) => item.role === roleFilter);
  }, [items, roleFilter]);

  const doneCount = items.filter((i) => i.completed).length;
  const percent = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddItem({
      title: title.trim(),
      role,
      assignee: assignee.trim() || `${role}_ITSC`,
      dueLabel: dueLabel.trim() || "Trước buổi học",
    });
    setTitle("");
    setAssignee("");
  };

  return (
    <section className="apple-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-[#0071E3]" />
            <h2 className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
              Bảng phân công Role & Checklist chuẩn bị
            </h2>
          </div>
          <p className="mt-1 text-sm text-[#6E6E73]">
            Theo dõi đầu việc giữa Host, Mentor, Truyền thông và Hậu cần trước giờ mở cửa.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-semibold text-[#1D1D1F]">
              {doneCount}/{items.length} hoàn thành
            </p>
            <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-black/[0.07]">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            {percent}%
          </span>
        </div>
      </div>

      {/* Role Filter */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {ROLES.map((r) => {
          const active = roleFilter === r;
          return (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                active
                  ? "bg-[#1D1D1F] text-white"
                  : "bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F]"
              }`}
            >
              {r}
            </button>
          );
        })}
      </div>

      {/* Checklist Rows */}
      <div className="mt-4 divide-y divide-black/[0.05] rounded-2xl border border-black/[0.06] bg-white">
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => onToggleItem(item.id)}
            className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[#F5F5F7]/60"
          >
            <div className="flex items-start gap-3">
              <button
                type="button"
                aria-label={`Đánh dấu ${item.title}`}
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${
                  item.completed
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-black/20 bg-white hover:border-[#0071E3]"
                }`}
              >
                {item.completed && <Check className="h-3 w-3 stroke-[3]" />}
              </button>
              <div>
                <p
                  className={`text-sm font-medium transition-colors ${
                    item.completed
                      ? "text-[#86868B] line-through"
                      : "text-[#1D1D1F]"
                  }`}
                >
                  {item.title}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#6E6E73]">
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3 w-3" />
                    {item.assignee}
                  </span>
                  <span>·</span>
                  <span>Hạn: {item.dueLabel}</span>
                </div>
              </div>
            </div>

            <span
              className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${ROLE_BADGE_STYLE[item.role]}`}
            >
              {item.role}
            </span>
          </div>
        ))}
      </div>

      {/* Add Task Inline Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-4 grid grid-cols-1 gap-2.5 rounded-2xl bg-[#F5F5F7]/75 p-3.5 sm:grid-cols-[1fr_auto_auto_auto]"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Thêm đầu việc mới (VD: In QR điểm danh đặt tại cửa hội trường)..."
          className="apple-input bg-white"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as ChecklistRole)}
          className="apple-input bg-white sm:w-36"
        >
          <option value="Host">Host</option>
          <option value="Mentor">Mentor</option>
          <option value="Truyền thông">Truyền thông</option>
          <option value="Hậu cần">Hậu cần</option>
        </select>
        <input
          type="text"
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          placeholder="Người phụ trách"
          className="apple-input bg-white sm:w-36"
        />
        <button type="submit" disabled={!title.trim()} className="apple-btn-primary text-xs">
          <Plus className="h-3.5 w-3.5" />
          <span>Thêm task</span>
        </button>
      </form>
    </section>
  );
}
