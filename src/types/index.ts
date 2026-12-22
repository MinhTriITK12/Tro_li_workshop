export type UserRole = "newbie" | "mentor" | "media";

export type WorkshopTab = "overview" | "pre" | "live" | "post";

export type ChecklistRole = "Host" | "Mentor" | "Truyền thông" | "Hậu cần";

export type TicketStatus = "waiting" | "in_progress" | "resolved";

export type RecapTone = "friendly" | "professional" | "genz";

export interface WorkshopDocument {
  id: string;
  title: string;
  topic: string;
  speaker: string;
  driveUrl: string;
  summary: string;
  content: string;
  fileType: "Slides" | "PDF" | "Doc" | "Guide";
  updatedAt: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  role: ChecklistRole;
  assignee: string;
  dueLabel: string;
  completed: boolean;
}

export interface HelpTicket {
  id: string;
  title: string;
  description: string;
  topic: string;
  authorName: string;
  status: TicketStatus;
  mentorName?: string;
  resolutionNote?: string;
  fromAiEscalation?: boolean;
  createdAt: string;
}

export interface CheckInRecord {
  id: string;
  studentCode: string;
  note?: string;
  checkedInAt: string;
}

export interface FeedbackItem {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CitedSource {
  id: string;
  title: string;
  topic: string;
  speaker: string;
  driveUrl: string;
  snippet: string;
  relevanceScore: number;
}

export interface AiAnswerResponse {
  answer: string;
  sources: CitedSource[];
  suggestedSteps?: string[];
  isFallback: boolean;
  fallbackReason?: string;
  model?: string;
}

export interface RecapDraft {
  headline: string;
  highlights: string[];
  caption: string;
  hashtags: string[];
  tone: RecapTone;
  generatedAt: string;
  isFallback: boolean;
  fallbackReason?: string;
}

export interface WorkshopState {
  workshopName: string;
  workshopDate: string;
  workshopLocation: string;
  documents: WorkshopDocument[];
  checklist: ChecklistItem[];
  tickets: HelpTicket[];
  checkIns: CheckInRecord[];
  feedbacks: FeedbackItem[];
  recapDraft: RecapDraft | null;
}

export interface RoleMeta {
  id: UserRole;
  label: string;
  shortLabel: string;
  subtitle: string;
  badgeColor: string;
}
