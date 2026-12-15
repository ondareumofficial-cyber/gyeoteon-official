import { postGyeoteonInquiry } from "./apps-script";
import {
  buildInquiryPayload,
  validateInquiry,
  type FieldErrors,
  type GyeoteonInquiryPayload,
  type InquiryInput,
} from "./inquiry";
import type { KeyValueStorage } from "./storage";
import {
  readLastSubmitAt,
  remainingThrottleMs,
  throttleMessage,
  writeLastSubmitAt,
} from "./throttle";

export const SUCCESS_MESSAGE =
  "문의가 접수되었습니다. 온곁그룹 온다름 아카이브에서 확인한 뒤 연락드리겠습니다.";

export const FAILURE_MESSAGE =
  "문의를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.";

export type SubmitResult =
  | { ok: true; message: string }
  | { ok: false; message: string; remainingMs?: number }
  | { ok: false; fieldErrors: FieldErrors };

export type InquiryTransport = (
  payload: GyeoteonInquiryPayload,
) => Promise<{ ok: boolean }>;

export type SubmitInquiryOptions = {
  honeypot?: string;
  now?: number;
  timestamp?: string;
  sourcePage?: string;
  storage?: KeyValueStorage | null;
  send?: InquiryTransport;
};

export async function submitInquiry(
  input: InquiryInput,
  options: SubmitInquiryOptions = {},
): Promise<SubmitResult> {
  if ((options.honeypot ?? "").trim() !== "") {
    return { ok: false, message: FAILURE_MESSAGE };
  }

  const now = options.now ?? Date.now();
  const storage = options.storage ?? null;
  const lastSubmitAt = storage ? readLastSubmitAt(storage) : null;
  const wait = remainingThrottleMs(now, lastSubmitAt);
  if (wait > 0) {
    return { ok: false, message: throttleMessage(wait), remainingMs: wait };
  }

  const validated = validateInquiry(input);
  if (!validated.ok) {
    return validated;
  }

  const payload = buildInquiryPayload(
    validated.data,
    options.timestamp ?? new Date(now).toISOString(),
    options.sourcePage ?? "gyeoteon-official",
  );

  if (storage) {
    try {
      writeLastSubmitAt(storage, now);
    } catch {
      // Private mode can reject storage. The send still proceeds.
    }
  }

  try {
    const sent = await (options.send ?? postGyeoteonInquiry)(payload);
    if (!sent.ok) {
      return { ok: false, message: FAILURE_MESSAGE };
    }
  } catch {
    return { ok: false, message: FAILURE_MESSAGE };
  }

  return { ok: true, message: SUCCESS_MESSAGE };
}
