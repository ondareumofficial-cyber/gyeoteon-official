import { describe, expect, it, vi } from "vitest";
import { APPS_SCRIPT_URL_DEFAULT, resolveAppsScriptUrl } from "./apps-script-url";
import { appsScriptRequestInit } from "./apps-script";
import type { GyeoteonInquiryPayload } from "./inquiry";
import { createMemoryStorage } from "./storage";
import { FAILURE_MESSAGE, submitInquiry } from "./submit-inquiry";
import { THROTTLE_STORAGE_KEY } from "./throttle";

const validInput = {
  name: "김순자",
  phone: "010-1234-5678",
  email: "soonja@example.com",
  inquiryType: "상담",
  message: "어머니 보험 서류 정리를 함께 상담받고 싶습니다.",
  privacyConsent: true,
};

function mockSend() {
  return vi.fn(async (payload: GyeoteonInquiryPayload) => ({
    ok: payload.type === "gyeoteon_inquiry",
  }));
}

describe("submitInquiry", () => {
  it("sends a gyeoteon_inquiry payload and records the timestamp", async () => {
    const storage = createMemoryStorage();
    const send = mockSend();
    const now = 1_700_000_000_000;

    const result = await submitInquiry(validInput, {
      now,
      storage,
      send,
      timestamp: "2026-12-12T00:00:00.000Z",
      sourcePage: "https://gyeoteon.example/",
    });

    expect(result.ok).toBe(true);
    expect(send).toHaveBeenCalledOnce();
    const payload = send.mock.calls[0][0];
    expect(payload).toEqual({
      type: "gyeoteon_inquiry",
      name: "김순자",
      phone: "010-1234-5678",
      category: "상담",
      message: "어머니 보험 서류 정리를 함께 상담받고 싶습니다.",
      email: "soonja@example.com",
      privacyConsent: "동의",
      timestamp: "2026-12-12T00:00:00.000Z",
      sourcePage: "https://gyeoteon.example/",
    });
    expect(payload.type).toBe("gyeoteon_inquiry");
    expect(payload).toHaveProperty("name");
    expect(payload).toHaveProperty("phone");
    expect(payload).toHaveProperty("category");
    expect(payload).toHaveProperty("message");
    expect(storage.dump()[THROTTLE_STORAGE_KEY]).toBe(String(now));
  });

  it("blocks a second submit inside 10 seconds without calling send again", async () => {
    const storage = createMemoryStorage();
    const send = mockSend();
    const now = 1_700_000_000_000;
    await submitInquiry(validInput, { now, storage, send });

    const again = await submitInquiry(validInput, {
      now: now + 4_000,
      storage,
      send,
    });

    expect(again.ok).toBe(false);
    if ("message" in again) {
      expect(again.message).toContain("초");
    }
    expect(send).toHaveBeenCalledOnce();
  });

  it("allows another submit after 10 seconds", async () => {
    const storage = createMemoryStorage();
    const send = mockSend();
    const now = 1_700_000_000_000;
    await submitInquiry(validInput, { now, storage, send });
    const later = await submitInquiry(
      { ...validInput, inquiryType: "제휴" },
      { now: now + 10_000, storage, send },
    );
    expect(later.ok).toBe(true);
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[1][0].category).toBe("제휴");
    expect(send.mock.calls[1][0].type).toBe("gyeoteon_inquiry");
  });

  it("does not send when the honeypot is filled and does not start the timer", async () => {
    const storage = createMemoryStorage();
    const send = mockSend();
    const result = await submitInquiry(validInput, {
      honeypot: "https://spam.example",
      storage,
      send,
      now: 1_700_000_000_000,
    });
    expect(result).toEqual({ ok: false, message: FAILURE_MESSAGE });
    expect(send).not.toHaveBeenCalled();
    expect(storage.dump()[THROTTLE_STORAGE_KEY]).toBeUndefined();
  });

  it("does not send or start the timer when a field contains a resident number", async () => {
    const storage = createMemoryStorage();
    const send = mockSend();
    const result = await submitInquiry(
      { ...validInput, message: "번호 900101-1000006 입니다. 상담 부탁합니다." },
      { storage, send, now: 1_700_000_000_000 },
    );
    expect(result.ok).toBe(false);
    if ("fieldErrors" in result) {
      expect(result.fieldErrors.message).toContain("주민등록번호");
    }
    expect(send).not.toHaveBeenCalled();
    expect(storage.dump()[THROTTLE_STORAGE_KEY]).toBeUndefined();
  });

  it("refuses a card number and a password in the message", async () => {
    const send = mockSend();
    const card = await submitInquiry(
      { ...validInput, message: "카드 4111111111111111 로 결제 문의입니다." },
      { send, storage: null },
    );
    const password = await submitInquiry(
      { ...validInput, message: "비밀번호는 abc123!@ 입니다. 확인 부탁해요." },
      { send, storage: null },
    );
    expect(card.ok).toBe(false);
    expect(password.ok).toBe(false);
    expect(send).not.toHaveBeenCalled();
  });
});

describe("Apps Script request", () => {
  it("uses the ondareum-agency web app URL unless a script.google.com URL is configured", () => {
    expect(APPS_SCRIPT_URL_DEFAULT).toBe(
      "https://script.google.com/macros/s/AKfycbxU5lLimgT29TudXhRYYYtUvy0Mz01H2vdSpvssjMaOOLNlYQno2vCNv6AdRx5k0qB2/exec",
    );
    expect(resolveAppsScriptUrl(undefined)).toBe(APPS_SCRIPT_URL_DEFAULT);
    expect(resolveAppsScriptUrl("  ")).toBe(APPS_SCRIPT_URL_DEFAULT);
    expect(resolveAppsScriptUrl("https://evil.example/exec")).toBe(APPS_SCRIPT_URL_DEFAULT);
    expect(resolveAppsScriptUrl("https://script.google.com/macros/s/abc/exec")).toBe(
      "https://script.google.com/macros/s/abc/exec",
    );
  });

  it("posts text/plain JSON with no-cors, matching the agency web app call", () => {
    const init = appsScriptRequestInit('{"type":"gyeoteon_inquiry"}');
    expect(init.method).toBe("POST");
    expect(init.mode).toBe("no-cors");
    expect(init.redirect).toBe("follow");
    expect(init.cache).toBe("no-store");
    expect(init.credentials).toBe("omit");
    expect(new Headers(init.headers).get("content-type")).toBe("text/plain;charset=utf-8");
  });
});
