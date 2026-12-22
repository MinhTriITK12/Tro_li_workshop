"use client";

import { Header } from "@/components/layout/Header";
import { PhaseNavigation } from "@/components/layout/PhaseNavigation";
import { LiveWorkshopView } from "@/components/live-workshop/LiveWorkshopView";
import { OverviewDashboard } from "@/components/overview/OverviewDashboard";
import { PostWorkshopView } from "@/components/post-workshop/PostWorkshopView";
import { PreWorkshopView } from "@/components/pre-workshop/PreWorkshopView";
import { INITIAL_WORKSHOP_STATE } from "@/data/mockData";
import { storageService } from "@/services/storageService";
import {
  ChecklistItem,
  HelpTicket,
  RecapDraft,
  TicketStatus,
  UserRole,
  WorkshopDocument,
  WorkshopState,
  WorkshopTab,
} from "@/types";
import { useEffect, useState } from "react";

function getCurrentTimeLabel(): string {
  return new Date().toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getCurrentDateLabel(): string {
  return new Date().toLocaleDateString("vi-VN");
}

export default function HomePage() {
  const [state, setState] = useState<WorkshopState>(() =>
    structuredClone(INITIAL_WORKSHOP_STATE)
  );
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkshopTab>("overview");
  const [currentRole, setCurrentRole] = useState<UserRole>("newbie");
  const [resetDone, setResetDone] = useState(false);

  // Nạp dữ liệu đã lưu từ localStorage sau khi client mount (tránh lỗi hydration)
  useEffect(() => {
    const saved = storageService.loadState();
    setState(saved);
    setHydrated(true);
  }, []);

  // Tự động đồng bộ mỗi khi state thay đổi
  useEffect(() => {
    if (!hydrated) return;
    storageService.saveState(state);
  }, [state, hydrated]);

  const handleResetDemo = () => {
    const fresh = storageService.resetState();
    setState(fresh);
    setResetDone(true);
    setTimeout(() => setResetDone(false), 2500);
  };

  // --- Tab 1 Handlers ---
  const handleAddDocument = (
    docInput: Omit<WorkshopDocument, "id" | "updatedAt">
  ) => {
    const newDoc: WorkshopDocument = {
      ...docInput,
      id: `doc-${Date.now()}`,
      updatedAt: getCurrentDateLabel(),
    };
    setState((prev) => ({
      ...prev,
      documents: [newDoc, ...prev.documents],
    }));
  };

  const handleToggleChecklist = (id: string) => {
    setState((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      ),
    }));
  };

  const handleAddChecklist = (
    itemInput: Omit<ChecklistItem, "id" | "completed">
  ) => {
    const newItem: ChecklistItem = {
      ...itemInput,
      id: `chk-${Date.now()}`,
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      checklist: [newItem, ...prev.checklist],
    }));
  };

  // --- Tab 2 Handlers ---
  const handleAddCheckIn = (studentCode: string, note?: string) => {
    setState((prev) => ({
      ...prev,
      checkIns: [
        {
          id: `ci-${Date.now()}`,
          studentCode,
          note,
          checkedInAt: getCurrentTimeLabel(),
        },
        ...prev.checkIns,
      ],
    }));
  };

  const handleAddFeedback = (
    authorName: string,
    rating: number,
    comment: string
  ) => {
    setState((prev) => ({
      ...prev,
      feedbacks: [
        {
          id: `fb-${Date.now()}`,
          authorName,
          rating,
          comment,
          createdAt: getCurrentTimeLabel(),
        },
        ...prev.feedbacks,
      ],
    }));
  };

  const handleCreateTicket = (
    ticketInput: Omit<HelpTicket, "id" | "status" | "createdAt">
  ) => {
    const newTicket: HelpTicket = {
      ...ticketInput,
      id: `tkt-${Date.now()}`,
      status: "waiting",
      createdAt: getCurrentTimeLabel(),
    };
    setState((prev) => ({
      ...prev,
      tickets: [newTicket, ...prev.tickets],
    }));
  };

  const handleUpdateTicketStatus = (id: string, status: TicketStatus) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              mentorName:
                status === "waiting" ? t.mentorName : (t.mentorName ?? "Mentor_A"),
            }
          : t
      ),
    }));
  };

  const handleSaveResolutionNote = (id: string, note: string) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === id
          ? {
              ...t,
              resolutionNote: note,
              mentorName: t.mentorName ?? "Mentor_A",
            }
          : t
      ),
    }));
  };

  // --- Tab 3 Handlers ---
  const handleUpdateRecapDraft = (draft: RecapDraft | null) => {
    setState((prev) => ({
      ...prev,
      recapDraft: draft,
    }));
  };

  const waitingTicketsCount = state.tickets.filter(
    (t) => t.status === "waiting" || t.status === "in_progress"
  ).length;

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
      <Header
        currentRole={currentRole}
        onChangeRole={setCurrentRole}
        onResetDemo={handleResetDemo}
        resetDone={resetDone}
      />

      <PhaseNavigation
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        counts={{
          documents: state.documents.length,
          waitingTickets: waitingTicketsCount,
          feedbacks: state.feedbacks.length,
        }}
      />

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">
        {activeTab === "overview" && (
          <OverviewDashboard
            state={state}
            currentRole={currentRole}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === "pre" && (
          <PreWorkshopView
            documents={state.documents}
            checklist={state.checklist}
            onAddDocument={handleAddDocument}
            onToggleChecklist={handleToggleChecklist}
            onAddChecklist={handleAddChecklist}
          />
        )}

        {activeTab === "live" && (
          <LiveWorkshopView
            currentRole={currentRole}
            documents={state.documents}
            tickets={state.tickets}
            checkIns={state.checkIns}
            feedbacks={state.feedbacks}
            onSwitchToMentorRole={() => setCurrentRole("mentor")}
            onAddCheckIn={handleAddCheckIn}
            onAddFeedback={handleAddFeedback}
            onCreateTicket={handleCreateTicket}
            onUpdateTicketStatus={handleUpdateTicketStatus}
            onSaveResolutionNote={handleSaveResolutionNote}
          />
        )}

        {activeTab === "post" && (
          <PostWorkshopView
            currentRole={currentRole}
            state={state}
            onUpdateRecapDraft={handleUpdateRecapDraft}
          />
        )}
      </main>

      <footer className="border-t border-black/[0.05] bg-white/60 py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 text-xs text-[#86868B] sm:px-6">
          <span>ITSC Hub — Trợ lý Workshop (Trước – Trong – Sau)</span>
          <span>
            Thiết kế tối giản · Mock Data + localStorage · Gemini API + Safe Fallback
          </span>
        </div>
      </footer>
    </div>
  );
}
