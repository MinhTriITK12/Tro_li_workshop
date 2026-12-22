"use client";

import { ROLE_META } from "@/data/mockData";
import { UserRole } from "@/types";
import { GraduationCap, Megaphone, ShieldCheck } from "lucide-react";

interface RoleSwitcherProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
}

const ROLE_ORDER: UserRole[] = ["newbie", "mentor", "media"];

export function RoleSwitcher({ currentRole, onChangeRole }: RoleSwitcherProps) {
  const renderIcon = (role: UserRole) => {
    switch (role) {
      case "newbie":
        return <GraduationCap className="h-3.5 w-3.5" />;
      case "mentor":
        return <ShieldCheck className="h-3.5 w-3.5" />;
      case "media":
        return <Megaphone className="h-3.5 w-3.5" />;
    }
  };

  return (
    <div
      className="inline-flex items-center rounded-full bg-black/[0.05] p-1"
      role="radiogroup"
      aria-label="Chuyển đổi vai trò demo"
    >
      {ROLE_ORDER.map((roleId) => {
        const meta = ROLE_META[roleId];
        const isActive = currentRole === roleId;
        return (
          <button
            key={roleId}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChangeRole(roleId)}
            title={`${meta.label} (${meta.subtitle})`}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
              isActive
                ? "bg-white text-[#1D1D1F] shadow-sm"
                : "text-[#6E6E73] hover:text-[#1D1D1F]"
            }`}
          >
            {renderIcon(roleId)}
            <span>{meta.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
