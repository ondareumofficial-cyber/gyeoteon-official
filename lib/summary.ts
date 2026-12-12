import type { ChecklistDraft } from "./checklist";
import { escapeHtml, stripControlChars } from "./escape";

export type SummaryRow = {
  label: string;
  value: string;
};

const EMPTY_CELL = "적지 않음";

export function summaryRows(draft: ChecklistDraft): SummaryRow[] {
  return [
    { label: "금융·보험 기관 목록", value: draft.finance },
    { label: "정기구독·자동이체 목록", value: draft.subscriptions },
    { label: "중요 서류·디지털 기기 보관 위치 힌트", value: draft.locations },
    { label: "가족에게 남기는 당부 메시지", value: draft.message },
  ];
}

export function displayCell(value: string): string {
  const trimmed = stripControlChars(value).trim();
  return trimmed.length > 0 ? trimmed : EMPTY_CELL;
}

/**
 * Standalone HTML file. Every user-controlled string goes through escapeHtml.
 * Do not inject this string with dangerouslySetInnerHTML.
 */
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
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>곁에온 정리 요약</title>
<style>
  body { font-family: "Apple SD Gothic Neo", "Malgun Gothic", sans-serif; background: #faf8f5; color: #1c1917; font-size: 18px; line-height: 1.7; margin: 24px; }
  h1 { color: #14532d; font-size: 32px; }
  p { font-size: 18px; }
  table { width: 100%; border-collapse: collapse; background: #fff; }
  th, td { border: 2px solid #14532d; padding: 12px 14px; vertical-align: top; text-align: left; white-space: pre-wrap; overflow-wrap: anywhere; }
  th { width: 34%; background: #14532d; color: #faf8f5; }
</style>
</head>
<body>
<h1>곁에온 웰다잉·중요 정보 정리 요약</h1>
<p>만든 시각: ${escapeHtml(generatedAtLabel)}</p>
<p>이 파일은 이 기기에서만 만들어졌습니다. 서버로 전송되지 않았습니다. 비밀번호 원문, 주민등록번호, 계좌번호, 카드번호는 적지 않습니다.</p>
<table>
<thead><tr><th scope="col">구분</th><th scope="col">적어 둔 내용</th></tr></thead>
<tbody>${rows}</tbody>
</table>
</body>
</html>`;
}

export function buildSummaryText(draft: ChecklistDraft, generatedAtLabel: string): string {
  const lines = [
    "곁에온 웰다잉·중요 정보 정리 요약",
    `만든 시각: ${stripControlChars(generatedAtLabel)}`,
    "이 파일은 이 기기에서만 만들어졌습니다. 서버로 전송되지 않았습니다.",
    "비밀번호 원문, 주민등록번호, 계좌번호, 카드번호는 적지 않습니다.",
    "",
  ];
  for (const row of summaryRows(draft)) {
    lines.push(`[${row.label}]`);
    lines.push(displayCell(row.value));
    lines.push("");
  }
  return `\uFEFF${lines.join("\n")}`;
}
