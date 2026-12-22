"use client";

import { AiDocSearch } from "@/components/pre-workshop/AiDocSearch";
import { ChecklistBoard } from "@/components/pre-workshop/ChecklistBoard";
import { DocumentVault } from "@/components/pre-workshop/DocumentVault";
import { ChecklistItem, WorkshopDocument } from "@/types";
import { useState } from "react";

interface PreWorkshopViewProps {
  documents: WorkshopDocument[];
  checklist: ChecklistItem[];
  onAddDocument: (doc: Omit<WorkshopDocument, "id" | "updatedAt">) => void;
  onToggleChecklist: (id: string) => void;
  onAddChecklist: (item: Omit<ChecklistItem, "id" | "completed">) => void;
}

export function PreWorkshopView({
  documents,
  checklist,
  onAddDocument,
  onToggleChecklist,
  onAddChecklist,
}: PreWorkshopViewProps) {
  const [previewDoc, setPreviewDoc] = useState<WorkshopDocument | null>(null);

  return (
    <div className="space-y-6">
      <AiDocSearch documents={documents} onPreviewDoc={setPreviewDoc} />
      <DocumentVault
        documents={documents}
        onAddDocument={onAddDocument}
        previewDoc={previewDoc}
        onSetPreviewDoc={setPreviewDoc}
      />
      <ChecklistBoard
        items={checklist}
        onToggleItem={onToggleChecklist}
        onAddItem={onAddChecklist}
      />
    </div>
  );
}
