import { MAX_CHECKLIST_LENGTH } from "./constants";
import { findSensitiveData } from "./sensitive";
import type { KeyValueStorage } from "./storage";

export const CHECKLIST_STORAGE_KEY = "gyeoteon.checklist.v2";
export const LEGACY_CHECKLIST_STORAGE_KEY = "gyeoteon.checklist.v1";

export const CHECKLIST_FIELDS = [
  "finance",
  "subscriptions",
  "digital",
  "petName",
  "petSpecies",
  "petCarePerson",
  "vetClinic",
  "message",
] as const;

export type ChecklistField = (typeof CHECKLIST_FIELDS)[number];

export type ChecklistDraft = Record<ChecklistField, string>;

export const EMPTY_CHECKLIST: ChecklistDraft = {
  finance: "",
  subscriptions: "",
  digital: "",
  petName: "",
  petSpecies: "",
  petCarePerson: "",
  vetClinic: "",
  message: "",
};

function clip(value: string): string {
  return value.slice(0, MAX_CHECKLIST_LENGTH);
}

export function clipDraft(draft: ChecklistDraft): ChecklistDraft {
  const next = { ...EMPTY_CHECKLIST };
  for (const key of CHECKLIST_FIELDS) {
    next[key] = clip(draft[key] ?? "");
  }
  return next;
}

function readString(record: Record<string, unknown>, key: string): string {
  return typeof record[key] === "string" ? record[key] : "";
}

/** Older saves kept device-location notes in `locations`. Those become the digital field. */
export function migrateChecklistRecord(value: unknown): ChecklistDraft {
  if (typeof value !== "object" || value === null) {
    return { ...EMPTY_CHECKLIST };
  }
  const record = value as Record<string, unknown>;
  const digital = readString(record, "digital") || readString(record, "locations");
  return clipDraft({
    finance: readString(record, "finance"),
    subscriptions: readString(record, "subscriptions"),
    digital,
    petName: readString(record, "petName"),
    petSpecies: readString(record, "petSpecies"),
    petCarePerson: readString(record, "petCarePerson"),
    vetClinic: readString(record, "vetClinic"),
    message: readString(record, "message"),
  });
}

export function scrubSensitiveDraft(draft: ChecklistDraft): {
  draft: ChecklistDraft;
  removed: boolean;
} {
  const next = { ...draft };
  let removed = false;
  for (const key of CHECKLIST_FIELDS) {
    if (findSensitiveData(next[key])) {
      next[key] = "";
      removed = true;
    }
  }
  return { draft: next, removed };
}

function parseStored(raw: string): ChecklistDraft | null {
  try {
    return migrateChecklistRecord(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export function readChecklist(storage: KeyValueStorage): ChecklistDraft {
  const current = storage.getItem(CHECKLIST_STORAGE_KEY);
  if (current) {
    const parsed = parseStored(current);
    if (!parsed) {
      return { ...EMPTY_CHECKLIST };
    }
    const scrubbed = scrubSensitiveDraft(parsed);
    if (scrubbed.removed) {
      writeChecklist(storage, scrubbed.draft);
    }
    return scrubbed.draft;
  }

  const legacy = storage.getItem(LEGACY_CHECKLIST_STORAGE_KEY);
  if (!legacy) {
    return { ...EMPTY_CHECKLIST };
  }
  const migrated = parseStored(legacy);
  if (!migrated) {
    return { ...EMPTY_CHECKLIST };
  }
  const scrubbed = scrubSensitiveDraft(migrated);
  writeChecklist(storage, scrubbed.draft);
  return scrubbed.draft;
}

export function writeChecklist(storage: KeyValueStorage, draft: ChecklistDraft): void {
  const clipped = clipDraft(draft);
  const payload: ChecklistDraft = { ...EMPTY_CHECKLIST };
  for (const key of CHECKLIST_FIELDS) {
    payload[key] = clipped[key];
  }
  storage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(payload));
}

export function clearChecklist(storage: KeyValueStorage): void {
  storage.removeItem(CHECKLIST_STORAGE_KEY);
  storage.removeItem(LEGACY_CHECKLIST_STORAGE_KEY);
}
