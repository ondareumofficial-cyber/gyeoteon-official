import { describe, expect, it } from "vitest";
import { readChecklist, writeChecklist } from "./checklist";
import { SLOGAN } from "./constants";
import { createMemoryStorage } from "./storage";

describe("checklist storage", () => {
  it("drops a resident registration number that was written into local storage", () => {
    const storage = createMemoryStorage();
    writeChecklist(storage, {
      finance: "900101-1000006",
      subscriptions: "신문",
      locations: "안방 서랍",
      message: "편히 보내 주세요",
    });

    const loaded = readChecklist(storage);
    expect(loaded.finance).toBe("");
    expect(loaded.subscriptions).toBe("신문");
    expect(readChecklist(storage).finance).toBe("");
  });
});

describe("brand slogan", () => {
  it("keeps the official slogan exact", () => {
    expect(SLOGAN).toBe(
      "소중한 사람의 내일이 당황스럽지 않도록, 오늘 미리 정리해 두는 따뜻한 준비 — 곁에온",
    );
  });
});
