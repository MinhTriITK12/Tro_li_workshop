"use client";

import { RoleSwitcher } from "@/components/layout/RoleSwitcher";
import { UserRole } from "@/types";
import { RotateCcw, Sparkles } from "lucide-react";

interface HeaderProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  onResetDemo: () => void;
  resetDone: boolean;
}

export function Header({
  currentRole,
  onChangeRole,
  onResetDemo,
  resetDone,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 apple-glass">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D1D1F] text-white shadow-sm">
            <Sparkles className="h-4 w-4 text-[#60A5FA]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-semibold tracking-tight text-[#1D1D1F]">
                ITSC Hub
              </span>
              <span className="rounded-full bg-[#0071E3]/10 px-2 py-0.5 text-[11px] font-medium text-[#0071E3]">
                MVP
              </span>
            </div>
            <p className="text-xs text-[#6E6E73]">
              Trợ lý Workshop · Trước – Trong – Sau
            </p>
          </div>
        </div>

        {/* Right Controls: Role Switcher + Reset */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="hidden items-center gap-1.5 text-xs text-[#6E6E73] lg:flex">
            <span>Vai trò:</span>
          </div>
          <RoleSwitcher currentRole={currentRole} onChangeRole={onChangeRole} />
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-xs font-medium text-[#6E6E73] transition-all duration-150 hover:bg-[#F5F5F7] hover:text-[#1D1D1F] active:scale-[0.98]"
            title="Khôi phục toàn bộ dữ liệu mẫu ban đầu"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{resetDone ? "Đã reset mẫu" : "Reset dữ liệu mẫu"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
