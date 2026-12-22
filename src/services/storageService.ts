import { INITIAL_WORKSHOP_STATE } from "@/data/mockData";
import { WorkshopState } from "@/types";

const STORAGE_KEY = "itsc_hub_workshop_state_v1";

/**
 * Tầng lưu trữ dữ liệu trừu tượng hóa (Repository Pattern).
 * Hiện tại dùng localStorage + Mock Data cho bản MVP.
 * Khi nâng cấp sản xuất, chỉ cần thay phần implement bên trong bằng Supabase / Firebase SDK.
 */
export const storageService = {
  loadState(): WorkshopState {
    if (typeof window === "undefined") {
      return structuredClone(INITIAL_WORKSHOP_STATE);
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return structuredClone(INITIAL_WORKSHOP_STATE);
      }

      const parsed = JSON.parse(raw) as Partial<WorkshopState>;
      return {
        ...structuredClone(INITIAL_WORKSHOP_STATE),
        ...parsed,
        documents: Array.isArray(parsed.documents)
          ? parsed.documents
          : structuredClone(INITIAL_WORKSHOP_STATE.documents),
        checklist: Array.isArray(parsed.checklist)
          ? parsed.checklist
          : structuredClone(INITIAL_WORKSHOP_STATE.checklist),
        tickets: Array.isArray(parsed.tickets)
          ? parsed.tickets
          : structuredClone(INITIAL_WORKSHOP_STATE.tickets),
        checkIns: Array.isArray(parsed.checkIns)
          ? parsed.checkIns
          : structuredClone(INITIAL_WORKSHOP_STATE.checkIns),
        feedbacks: Array.isArray(parsed.feedbacks)
          ? parsed.feedbacks
          : structuredClone(INITIAL_WORKSHOP_STATE.feedbacks),
      };
    } catch {
      return structuredClone(INITIAL_WORKSHOP_STATE);
    }
  },

  saveState(state: WorkshopState): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Bỏ qua lỗi quota của localStorage để không làm gián đoạn trải nghiệm demo
    }
  },

  resetState(): WorkshopState {
    const fresh = structuredClone(INITIAL_WORKSHOP_STATE);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    return fresh;
  },
};
