import type { GyeoteonInquiryPayload } from "./inquiry";
import { appsScriptUrl } from "./apps-script-url";

/** Mirrors the ondareum-agency Apps Script POST, from the browser (no-cors). */
export function appsScriptRequestInit(body: string): RequestInit {
  return {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body,
    redirect: "follow",
    cache: "no-store",
    credentials: "omit",
  };
}

export async function postGyeoteonInquiry(
  payload: GyeoteonInquiryPayload,
): Promise<{ ok: boolean }> {
  try {
    await fetch(appsScriptUrl(), {
      ...appsScriptRequestInit(JSON.stringify(payload)),
      signal: AbortSignal.timeout(15_000),
    });
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
