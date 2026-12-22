"use client";

import { RecapGenerator } from "@/components/post-workshop/RecapGenerator";
import { RecapDraft, UserRole, WorkshopState } from "@/types";

interface PostWorkshopViewProps {
  currentRole: UserRole;
  state: WorkshopState;
  onUpdateRecapDraft: (draft: RecapDraft | null) => void;
}

export function PostWorkshopView({
  currentRole,
  state,
  onUpdateRecapDraft,
}: PostWorkshopViewProps) {
  return (
    <RecapGenerator
      currentRole={currentRole}
      workshopName={state.workshopName}
      workshopDate={state.workshopDate}
      documents={state.documents}
      tickets={state.tickets}
      feedbacks={state.feedbacks}
      checkInCount={state.checkIns.length}
      recapDraft={state.recapDraft}
      onUpdateRecapDraft={onUpdateRecapDraft}
    />
  );
}
