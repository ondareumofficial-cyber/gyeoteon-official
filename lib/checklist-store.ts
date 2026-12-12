import {
  clearChecklist,
  clipDraft,
  EMPTY_CHECKLIST,
  readChecklist,
  writeChecklist,
  type ChecklistDraft,
} from "./checklist";
import { findDraftSensitive } from "./sensitive";

const listeners = new Set<() => void>();
let snapshot: ChecklistDraft | null = null;

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeChecklist(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getChecklistSnapshot(): ChecklistDraft {
  if (typeof window === "undefined") {
    return EMPTY_CHECKLIST;
  }
  if (snapshot === null) {
    snapshot = readChecklist(window.localStorage);
  }
  return snapshot;
}

export function getChecklistServerSnapshot(): ChecklistDraft {
  return EMPTY_CHECKLIST;
}

export function saveChecklist(next: ChecklistDraft): void {
  const clipped = clipDraft(next);
  snapshot = clipped;
  if (typeof window !== "undefined" && !findDraftSensitive(clipped)) {
    try {
      writeChecklist(window.localStorage, clipped);
    } catch {
      // Private browsing can reject localStorage. The text stays on screen.
    }
  }
  emit();
}

export function deleteChecklist(): void {
  snapshot = { ...EMPTY_CHECKLIST };
  if (typeof window !== "undefined") {
    try {
      clearChecklist(window.localStorage);
    } catch {
      // Nothing else to clear.
    }
  }
  emit();
}
