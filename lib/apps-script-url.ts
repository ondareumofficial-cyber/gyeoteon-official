/**
 * Same Google Apps Script web app used by ondareum-agency
 * (lib/inquiry-payload.ts APPS_SCRIPT_URL_DEFAULT).
 */
export const APPS_SCRIPT_URL_DEFAULT =
  "https://script.google.com/macros/s/AKfycbxU5lLimgT29TudXhRYYYtUvy0Mz01H2vdSpvssjMaOOLNlYQno2vCNv6AdRx5k0qB2/exec";

const ALLOWED_PREFIX = "https://script.google.com/";

export function resolveAppsScriptUrl(envValue: string | undefined): string {
  const trimmed = envValue?.trim() ?? "";
  if (trimmed.startsWith(ALLOWED_PREFIX)) {
    return trimmed;
  }
  return APPS_SCRIPT_URL_DEFAULT;
}

export function appsScriptUrl(): string {
  return resolveAppsScriptUrl(process.env.NEXT_PUBLIC_APPS_SCRIPT_URL);
}
