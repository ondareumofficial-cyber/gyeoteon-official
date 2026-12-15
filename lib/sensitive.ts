import { isKoreanPhone } from "./phone";

export type SensitiveKind = "rrn" | "card" | "account" | "password";

export type SensitiveFinding = {
  kind: SensitiveKind;
  message: string;
};

const WHY =
  "온다름 아카이브는 비밀번호 원문, 주민등록번호, 계좌번호, 카드번호를 보관하지 않습니다.";

const MESSAGES: Record<SensitiveKind, string> = {
  rrn: `${WHY} 주민등록번호로 보이는 숫자가 있어 저장하거나 보내지 않습니다. 해당 숫자를 지워 주세요.`,
  card: `${WHY} 카드번호로 보이는 숫자가 있습니다. 카드 이름만 적고, 번호는 지워 주세요.`,
  account: `${WHY} 계좌번호로 보이는 숫자가 있습니다. 은행·보험사 이름만 적고, 번호는 지워 주세요.`,
  password: `${WHY} 비밀번호로 보이는 내용이 있습니다. 원문 대신, 어디에 보관되어 있는지만 힌트로 적어 주세요. 비밀번호로 보이는 부분은 지워 주세요.`,
};

const PRIORITY: SensitiveKind[] = ["rrn", "card", "password", "account"];

const LABELED_SECRET =
  /(?:비밀번호|패스워드|암호|비번|password|passwd|pwd|핀\s*번호|pin)(?:은|는|이|가|을|를)?\s*[:：=\-]?\s*(\S{4,64})/i;

const DIGIT_RUN_SOURCE = "\\d(?:[\\s.\\-‐–—−]?\\d){9,}";

const CREDENTIAL_TOKEN =
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9])[^\s가-힣]{8,64}$/;

const SHORT_PASSWORD = /^(?:password|passwd|pwd|pw)\d{2,}$/i;

function normalizeWidth(value: string): string {
  return value
    .replace(/[\uFF10-\uFF19]/g, (char) =>
      String.fromCharCode(char.charCodeAt(0) - 0xff10 + 0x30),
    )
    .replace(/\uFF0D/g, "-");
}

function finding(kind: SensitiveKind): SensitiveFinding {
  return { kind, message: MESSAGES[kind] };
}

function isPlausibleBirth(yyMMdd: string): boolean {
  if (!/^\d{6}$/.test(yyMMdd)) {
    return false;
  }
  const month = Number(yyMMdd.slice(2, 4));
  const day = Number(yyMMdd.slice(4, 6));
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  if ([4, 6, 9, 11].includes(month) && day > 30) {
    return false;
  }
  if (month === 2 && day > 29) {
    return false;
  }
  return true;
}

function isRrnDigits(digits: string): boolean {
  if (!/^\d{13}$/.test(digits)) {
    return false;
  }
  return isPlausibleBirth(digits.slice(0, 6));
}

export function passesLuhn(digits: string): boolean {
  if (!/^\d+$/.test(digits)) {
    return false;
  }
  let sum = 0;
  let alternate = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let current = digits.charCodeAt(index) - 48;
    if (alternate) {
      current *= 2;
      if (current > 9) {
        current -= 9;
      }
    }
    sum += current;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

function numericKind(digits: string): SensitiveKind | null {
  if (isRrnDigits(digits)) {
    return "rrn";
  }
  if (isKoreanPhone(digits) || /^010\d{7}$/.test(digits)) {
    return null;
  }
  if (digits.length >= 15 && digits.length <= 19) {
    return "card";
  }
  if (
    (digits.length === 13 || digits.length === 14) &&
    passesLuhn(digits)
  ) {
    return "card";
  }
  if (digits.length >= 10 && digits.length <= 14) {
    return "account";
  }
  return null;
}

function looksLikeSecret(token: string): boolean {
  if (/[가-힣]/.test(token) && !/[A-Za-z]/.test(token) && !/\d{4,}/.test(token)) {
    return false;
  }
  if (/\d{4,}/.test(token)) {
    return true;
  }
  if (/[A-Za-z]/.test(token) && /\d/.test(token)) {
    return true;
  }
  if (/[A-Za-z]/.test(token) && /[^A-Za-z0-9가-힣]/.test(token) && token.length >= 8) {
    return true;
  }
  return false;
}

function findPassword(value: string): boolean {
  const labeled = new RegExp(LABELED_SECRET.source, "gi");
  let match: RegExpExecArray | null;
  while ((match = labeled.exec(value)) !== null) {
    const secret = match[1] ?? "";
    if (looksLikeSecret(secret)) {
      return true;
    }
    if (labeled.lastIndex === match.index) {
      labeled.lastIndex += 1;
    }
  }

  const tokens = value.split(/\s+/);
  for (const token of tokens) {
    const cleaned = token.replace(/^[("'“]+|[)"'”.,。]+$/g, "");
    if (cleaned.length === 0 || isEmailLike(cleaned)) {
      continue;
    }
    if (SHORT_PASSWORD.test(cleaned) || CREDENTIAL_TOKEN.test(cleaned)) {
      return true;
    }
  }
  return false;
}

function isEmailLike(token: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(token);
}

function findNumeric(value: string): SensitiveKind | null {
  const kinds = new Set<SensitiveKind>();
  const runs = value.match(new RegExp(DIGIT_RUN_SOURCE, "g")) ?? [];
  for (const run of runs) {
    const digits = run.replace(/\D/g, "");
    const kind = numericKind(digits);
    if (kind) {
      kinds.add(kind);
    }
  }
  for (const kind of PRIORITY) {
    if (kinds.has(kind)) {
      return kind;
    }
  }
  return null;
}

export function findSensitiveData(value: string): SensitiveFinding | null {
  const text = normalizeWidth(value);
  if (text.trim().length === 0) {
    return null;
  }

  const password = findPassword(text);
  const numeric = findNumeric(text);
  const kinds = new Set<SensitiveKind>();
  if (password) {
    kinds.add("password");
  }
  if (numeric) {
    kinds.add(numeric);
  }
  for (const kind of PRIORITY) {
    if (kinds.has(kind)) {
      return finding(kind);
    }
  }
  return null;
}

export function findDraftSensitive(
  draft: Record<string, string>,
): SensitiveFinding | null {
  for (const value of Object.values(draft)) {
    const found = findSensitiveData(value);
    if (found) {
      return found;
    }
  }
  return null;
}
