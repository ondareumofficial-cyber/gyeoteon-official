import { MAX_CHECKLIST_LENGTH } from "./constants";
import { findSensitiveData } from "./sensitive";
import type { KeyValueStorage } from "./storage";

export const CHECKLIST_STORAGE_KEY = "gyeoteon.checklist.v1";

export type ChecklistDraft = {
  finance: string;
  subscriptions: string;
  locations: string;
  message: string;
};

export const EMPTY_CHECKLIST: ChecklistDraft = {
  finance: "",
  subscriptions: "",
  locations: "",
  message: "",
};

const KEYS = ["finance", "subscriptions", "locations", "message"] as const;

function clip(value: string): string {
  return value.slice(0, MAX_CHECKLIST_LENGTH);
}

export function clipDraft(draft: ChecklistDraft): ChecklistDraft {
  return {
    finance: clip(draft.finance),
    subscriptions: clip(draft.subscriptions),
    locations: clip(draft.locations),
    message: clip(draft.message),
  };
}

function asDraft(value: unknown): ChecklistDraft {
  if (typeof value !== "object" || value === null) {
    return { ...EMPTY_CHECKLIST };
  }
  const record = value as Record<string, unknown>;
  const draft = { ...EMPTY_CHECKLIST };
  for (const key of KEYS) {
    draft[key] = typeof record[key] === "string" ? record[key] : "";
  }
  return clipDraft(draft);
}

export function scrubSensitiveDraft(draft: ChecklistDraft): {
  draft: ChecklistDraft;
  removed: boolean;
} {
  const next = { ...draft };
  let removed = false;
  for (const key of KEYS) {
    if (findSensitiveData(next[key])) {
      next[key] = "";
      removed = true;
    }
  }
  return { draft: next, removed };
}

export function readChecklist(storage: KeyValueStorage): ChecklistDraft {
  const raw = storage.getItem(CHECKLIST_STORAGE_KEY);
  if (!raw) {
    return { ...EMPTY_CHECKLIST };
  }
  try {
    const parsed = asDraft(JSON.parse(raw) as unknown);
    const scrubbed = scrubSensitiveDraft(parsed);
    if (scrubbed.removed) {
      writeChecklist(storage, scrubbed.draft);
    }
    return scrubbed.draft;
  } catch {
    return { ...EMPTY_CHECKLIST };
  }
}

export function writeChecklist(storage: KeyValueStorage, draft: ChecklistDraft): void {
  const clipped = clipDraft(draft);
  storage.setItem(
    CHECKLIST_STORAGE_KEY,
    JSON.stringify({
      finance: clipped.finance,
      subscriptions: clipped.subscriptions,
      locations: clipped.locations,
      message: clipped.message,
    }),
  );
}

export function clearChecklist(storage: KeyValueStorage): void {
  storage.removeItem(CHECKLIST_STORAGE_KEY);
}
