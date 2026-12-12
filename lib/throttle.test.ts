import { describe, expect, it } from "vitest";
import { createMemoryStorage } from "./storage";
import {
  readLastSubmitAt,
  remainingThrottleMs,
  submitBlockState,
  THROTTLE_MS,
  writeLastSubmitAt,
} from "./throttle";

describe("duplicate submission guard", () => {
  it("disables submit for 10 seconds and allows it again after the window", () => {
    const start = 1_700_000_000_000;
    expect(submitBlockState(start, null).disabled).toBe(false);

    const inside = submitBlockState(start + 1_000, start);
    expect(inside.disabled).toBe(true);
    expect(inside.remainingMs).toBe(9_000);
    expect(inside.message).toContain("9초");

    const edge = submitBlockState(start + THROTTLE_MS, start);
    expect(edge.disabled).toBe(false);
    expect(edge.remainingMs).toBe(0);
  });

  it("keeps the timestamp in storage so a reload cannot skip the wait", () => {
    const storage = createMemoryStorage();
    const start = 1_700_000_000_000;
    writeLastSubmitAt(storage, start);

    const reloaded = readLastSubmitAt(storage);
    expect(reloaded).toBe(start);
    expect(remainingThrottleMs(start + 3_000, reloaded)).toBe(7_000);
    expect(submitBlockState(start + 3_000, reloaded).disabled).toBe(true);
  });

  it("does not lock longer than 10 seconds when the saved time is in the future", () => {
    const now = 1_700_000_000_000;
    expect(remainingThrottleMs(now, now + 60_000)).toBe(THROTTLE_MS);
  });

  it("ignores a corrupt stored value", () => {
    const storage = createMemoryStorage();
    storage.setItem("gyeoteon.inquiry.lastSubmitAt", "not-a-time");
    expect(readLastSubmitAt(storage)).toBeNull();
    expect(submitBlockState(Date.now(), readLastSubmitAt(storage)).disabled).toBe(false);
  });
});
