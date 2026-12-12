import { readLastSubmitAt, submitBlockState } from "./throttle";

export type ThrottleSnap = {
  now: number;
  last: number | null;
};

const SERVER_SNAP: ThrottleSnap = { now: 0, last: null };
const listeners = new Set<() => void>();
let snap: ThrottleSnap | null = null;
let timer: number | null = null;

function readSnap(): ThrottleSnap {
  let last: number | null = null;
  try {
    last = readLastSubmitAt(window.localStorage);
  } catch {
    last = null;
  }
  return { now: Date.now(), last };
}

function viewKey(value: ThrottleSnap): string {
  if (value.now <= 0) {
    return "unknown";
  }
  const block = submitBlockState(value.now, value.last);
  return `${value.last ?? "none"}|${block.message ?? "open"}`;
}

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeThrottle(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined" && timer === null) {
    timer = window.setInterval(() => {
      const next = readSnap();
      if (snap && viewKey(snap) === viewKey(next)) {
        return;
      }
      snap = next;
      emit();
    }, 250);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };
}

export function getThrottleSnapshot(): ThrottleSnap {
  if (typeof window === "undefined") {
    return SERVER_SNAP;
  }
  if (snap === null) {
    snap = readSnap();
  }
  return snap;
}

export function getThrottleServerSnapshot(): ThrottleSnap {
  return SERVER_SNAP;
}

export function refreshThrottle(): void {
  if (typeof window === "undefined") {
    return;
  }
  snap = readSnap();
  emit();
}
