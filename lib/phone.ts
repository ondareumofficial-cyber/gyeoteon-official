export function normalizeKoreanPhone(raw: string): string {
  const compact = raw.trim().replace(/[\s\-().]/g, "");

  if (compact.startsWith("+82")) {
    const rest = compact.slice(3).replace(/\D/g, "");
    return rest.startsWith("0") ? rest : `0${rest}`;
  }

  const digits = compact.replace(/\D/g, "");
  if (digits.startsWith("82") && digits.length >= 11 && digits.length <= 13) {
    const rest = digits.slice(2);
    return rest.startsWith("0") ? rest : `0${rest}`;
  }

  return digits;
}

export function isKoreanPhone(raw: string): boolean {
  const digits = normalizeKoreanPhone(raw);
  if (!/^\d{9,12}$/.test(digits)) {
    return false;
  }

  return (
    /^010\d{8}$/.test(digits) ||
    /^01[16789]\d{7,8}$/.test(digits) ||
    /^02\d{7,8}$/.test(digits) ||
    /^0(?:3[1-3]|4[1-4]|5[1-5]|6[1-4])\d{7,8}$/.test(digits) ||
    /^070\d{8}$/.test(digits) ||
    /^050\d{8,9}$/.test(digits) ||
    /^080\d{7,8}$/.test(digits)
  );
}
