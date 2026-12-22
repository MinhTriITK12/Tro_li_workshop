"use client";

import { CheckInFeedbackBar } from "@/components/live-workshop/CheckInFeedbackBar";
import { HelpQueueSection } from "@/components/live-workshop/HelpQueueSection";
import {
  CheckInRecord,
  FeedbackItem,
  HelpTicket,
  TicketStatus,
  UserRole,
  WorkshopDocument,
} from "@/types";

interface LiveWorkshopViewProps {
  currentRole: UserRole;
  documents: WorkshopDocument[];
  tickets: HelpTicket[];
  checkIns: CheckInRecord[];
  feedbacks: FeedbackItem[];
  onSwitchToMentorRole: () => void;
  onAddCheckIn: (studentCode: string, note?: string) => void;
  onAddFeedback: (authorName: string, rating: number, comment: string) => void;
  onCreateTicket: (
    ticket: Omit<HelpTicket, "id" | "status" | "createdAt">
  ) => void;
  onUpdateTicketStatus: (id: string, status: TicketStatus) => void;
  onSaveResolutionNote: (id: string, note: string) => void;
}

export function LiveWorkshopView({
  currentRole,
  documents,
  tickets,
  checkIns,
  feedbacks,
  onSwitchToMentorRole,
  onAddCheckIn,
  onAddFeedback,
  onCreateTicket,
  onUpdateTicketStatus,
  onSaveResolutionNote,
}: LiveWorkshopViewProps) {
  return (
    <div className="space-y-6">
      <CheckInFeedbackBar
        checkIns={checkIns}
        feedbacks={feedbacks}
        onAddCheckIn={onAddCheckIn}
        onAddFeedback={onAddFeedback}
      />

      <HelpQueueSection
        currentRole={currentRole}
        documents={documents}
        tickets={tickets}
        onSwitchToMentorRole={onSwitchToMentorRole}
        onCreateTicket={onCreateTicket}
        onUpdateTicketStatus={onUpdateTicketStatus}
        onSaveResolutionNote={onSaveResolutionNote}
      />
    </div>
  );
}
