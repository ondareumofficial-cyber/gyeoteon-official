import { describe, expect, it } from "vitest";
import { EMPTY_CHECKLIST, type ChecklistDraft } from "./checklist";
import { escapeHtml } from "./escape";
import { buildSummaryHtml, buildSummaryText } from "./summary";

const PAYLOAD = `<img src=x onerror="alert(1)">`;

describe("escapeHtml", () => {
  it("escapes HTML special characters once", () => {
    expect(escapeHtml(`A&B`)).toBe("A&amp;B");
    expect(escapeHtml(`<script>`)).toBe("&lt;script&gt;");
    expect(escapeHtml(`"quote"`)).toBe("&quot;quote&quot;");
    expect(escapeHtml(`it's`)).toBe("it&#39;s");
    expect(escapeHtml(`A&B`)).not.toContain("&amp;amp;");
  });

  it("strips control characters and keeps newlines", () => {
    expect(escapeHtml("첫째\n둘째\u0000")).toBe("첫째\n둘째");
  });
});

describe("summary output", () => {
  const keys = [
    "finance",
    "subscriptions",
    "digital",
    "petName",
    "petSpecies",
    "petCarePerson",
    "vetClinic",
    "message",
  ] as const;

  it("escapes user text in the generated HTML for every checklist field", () => {
    for (const key of keys) {
      const draft: ChecklistDraft = { ...EMPTY_CHECKLIST, [key]: PAYLOAD };
      const html = buildSummaryHtml(draft, `시각 "오늘"`);
      expect(html).not.toContain("<img");
      expect(html).not.toContain("<script");
      expect(html).toContain("&lt;img");
      expect(html).toContain("&quot;");
      expect(html).not.toContain("dangerouslySetInnerHTML");
    }
  });

  it("keeps the plain-text download readable and marks it as a text file", () => {
    const draft: ChecklistDraft = {
      ...EMPTY_CHECKLIST,
      message: "첫 줄\n<script>alert(1)</script>",
    };
    const text = buildSummaryText(draft, "2026년 12월 12일");
    expect(text.startsWith("\uFEFF")).toBe(true);
    expect(text).toContain("첫 줄\n<script>alert(1)</script>");
    expect(text).toContain("가족 안심 인계 정리표");
  });
});
