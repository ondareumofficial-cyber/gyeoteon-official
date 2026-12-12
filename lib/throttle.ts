import type { KeyValueStorage } from "./storage";

export const THROTTLE_MS = 10_000;
export const THROTTLE_STORAGE_KEY = "gyeoteon.inquiry.lastSubmitAt";

export function remainingThrottleMs(
  now: number,
  lastSubmitAt: number | null,
  windowMs: number = THROTTLE_MS,
): number {
  if (lastSubmitAt === null || !Number.isFinite(lastSubmitAt) || !Number.isFinite(now)) {
    return 0;
  }
  const remaining = lastSubmitAt + windowMs - now;
  if (remaining > windowMs) {
    return windowMs;
  }
  return Math.max(0, remaining);
}

export function throttleMessage(remainingMs: number): string {
  const seconds = Math.max(1, Math.ceil(remainingMs / 1000));
  return `같은 문의가 겹치지 않도록 ${seconds}초 후에 다시 보낼 수 있습니다.`;
}

export function submitBlockState(
  now: number,
  lastSubmitAt: number | null,
): { disabled: boolean; message: string | null; remainingMs: number } {
  const remainingMs = remainingThrottleMs(now, lastSubmitAt);
  if (remainingMs <= 0) {
    return { disabled: false, message: null, remainingMs: 0 };
  }
  return {
    disabled: true,
    message: throttleMessage(remainingMs),
    remainingMs,
  };
}

export function readLastSubmitAt(storage: KeyValueStorage): number | null {
  const raw = storage.getItem(THROTTLE_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

export function writeLastSubmitAt(storage: KeyValueStorage, at: number): void {
  storage.setItem(THROTTLE_STORAGE_KEY, String(at));
}
