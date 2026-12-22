"use client";

import { WorkshopTab } from "@/types";
import { BookOpen, Compass, Headphones, Sparkles } from "lucide-react";

interface PhaseNavigationProps {
  activeTab: WorkshopTab;
  onChangeTab: (tab: WorkshopTab) => void;
  counts: {
    documents: number;
    waitingTickets: number;
    feedbacks: number;
  };
}

const TABS: Array<{
  id: WorkshopTab;
  label: string;
  shortLabel: string;
  stepTag?: string;
}> = [
  { id: "overview", label: "Tổng quan", shortLabel: "Tổng quan" },
  { id: "pre", label: "Trước Workshop", shortLabel: "Trước", stepTag: "01" },
  { id: "live", label: "Trong Workshop", shortLabel: "Trong", stepTag: "02" },
  { id: "post", label: "Sau Workshop", shortLabel: "Sau", stepTag: "03" },
];

export function PhaseNavigation({
  activeTab,
  onChangeTab,
  counts,
}: PhaseNavigationProps) {
  const renderIcon = (id: WorkshopTab) => {
    switch (id) {
      case "overview":
        return <Compass className="h-4 w-4" />;
      case "pre":
        return <BookOpen className="h-4 w-4" />;
      case "live":
        return <Headphones className="h-4 w-4" />;
      case "post":
        return <Sparkles className="h-4 w-4" />;
    }
  };

  const renderBadge = (id: WorkshopTab) => {
    if (id === "pre") {
      return (
        <span className="rounded-full bg-black/[0.06] px-1.5 py-0.5 text-[11px] font-medium text-[#6E6E73]">
          {counts.documents}
        </span>
      );
    }
    if (id === "live" && counts.waitingTickets > 0) {
      return (
        <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700">
          {counts.waitingTickets}
        </span>
      );
    }
    if (id === "post") {
      return (
        <span className="rounded-full bg-[#0071E3]/10 px-1.5 py-0.5 text-[11px] font-medium text-[#0071E3]">
          1-Click
        </span>
      );
    }
    return null;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
      <nav
        className="flex items-center gap-1 overflow-x-auto rounded-2xl bg-black/[0.045] p-1.5"
        aria-label="Điều hướng giai đoạn Workshop"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`flex flex-1 min-w-fit items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-white text-[#1D1D1F] shadow-sm"
                  : "text-[#6E6E73] hover:text-[#1D1D1F]"
              }`}
            >
              <span className={isActive ? "text-[#0071E3]" : "text-[#86868B]"}>
                {renderIcon(tab.id)}
              </span>
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.shortLabel}</span>
              {renderBadge(tab.id)}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
