const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Drop characters that do not belong in stored or printed text. Keeps newlines and tabs. */
export function stripControlChars(value: string): string {
  return value.replace(CONTROL_CHARS, "");
}

/**
 * Escape text for HTML body and attributes.
 * Replace "&" first so the entities this function writes are not double-encoded.
 */
export function escapeHtml(value: string): string {
  return stripControlChars(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Remove tags and angle brackets before a value is sent onward. */
export function stripTags(value: string): string {
  return stripControlChars(value).replace(/<[^>]*>/g, "").replace(/[<>]/g, "");
}
