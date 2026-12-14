import type { ChecklistDraft } from "./checklist";
import { escapeHtml, stripControlChars } from "./escape";

export type SummaryRow = {
  label: string;
  value: string;
};

const EMPTY_CELL = "적지 않음";

export function summaryRows(draft: ChecklistDraft): SummaryRow[] {
  const pet = [
    draft.petName.trim() ? `이름: ${draft.petName.trim()}` : "",
    draft.petSpecies.trim() ? `종류: ${draft.petSpecies.trim()}` : "",
    draft.petCarePerson.trim() ? `돌봄: ${draft.petCarePerson.trim()}` : "",
    draft.vetClinic.trim() ? `동물병원: ${draft.vetClinic.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return [
    { label: "01 금융·보험 위치", value: draft.finance },
    { label: "02 정기구독·자동이체", value: draft.subscriptions },
    { label: "03 디지털 인계", value: draft.digital },
    { label: "03 반려동물", value: pet },
    { label: "04 가족에게 남기는 당부", value: draft.message },
  ];
}

export function displayCell(value: string): string {
  const trimmed = stripControlChars(value).trim();
  return trimmed.length > 0 ? trimmed : EMPTY_CELL;
}

export function buildSummaryHtml(draft: ChecklistDraft, generatedAtLabel: string): string {
  const rows = summaryRows(draft)
    .map((row) => {
      const label = escapeHtml(row.label);
      const value = escapeHtml(displayCell(row.value));
      return `<tr><th scope="row">${label}</th><td>${value}</td></tr>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>가족 안심 인계 정리표</title>
<style>
  body { font-family: sans-serif; color: #0f172a; font-size: 18px; line-height: 1.7; margin: 24px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid #0f172a; padding: 12px; vertical-align: top; text-align: left; white-space: pre-wrap; }
</style>
</head>
<body>
<h1>가족 안심 인계 정리표</h1>
<p>작성일: ${escapeHtml(generatedAtLabel)}</p>
<table><tbody>${rows}</tbody></table>
</body>
</html>`;
}

export function buildSummaryText(draft: ChecklistDraft, generatedAtLabel: string): string {
  const lines = [
    "가족 안심 인계 정리표",
    `작성일: ${stripControlChars(generatedAtLabel)}`,
    "",
  ];
  for (const row of summaryRows(draft)) {
    lines.push(`[${row.label}]`);
    lines.push(displayCell(row.value));
    lines.push("");
  }
  return `\uFEFF${lines.join("\n")}`;
}
