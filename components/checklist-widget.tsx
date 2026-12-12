"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { MAX_CHECKLIST_LENGTH } from "@/lib/constants";
import type { ChecklistDraft } from "@/lib/checklist";
import {
  deleteChecklist,
  getChecklistServerSnapshot,
  getChecklistSnapshot,
  saveChecklist,
  subscribeChecklist,
} from "@/lib/checklist-store";
import { findDraftSensitive, findSensitiveData } from "@/lib/sensitive";
import { buildSummaryHtml, buildSummaryText, displayCell, summaryRows } from "@/lib/summary";

const STEPS: Array<{
  key: keyof ChecklistDraft;
  title: string;
  short: string;
  guide: string;
  placeholder: string;
}> = [
  {
    key: "finance",
    title: "금융·보험 기관 목록",
    short: "금융·보험",
    guide: "거래하는 은행, 보험사, 연금 이름을 한 줄에 하나씩 적어 주세요. 계좌번호와 주민등록번호는 적지 마세요.",
    placeholder: "예: 국민은행\n예: 삼성생명\n예: 국민연금",
  },
  {
    key: "subscriptions",
    title: "정기구독·자동이체 목록",
    short: "구독·이체",
    guide: "매달 빠지는 요금의 이름만 적어 주세요. 카드번호는 적지 마세요.",
    placeholder: "예: 휴대폰 요금\n예: 넷플릭스\n예: 신문 구독",
  },
  {
    key: "locations",
    title: "중요 서류·디지털 기기 보관 위치 힌트",
    short: "보관 위치",
    guide: "서류와 기기가 어디에 있는지만 적어 주세요. 비밀번호 원문 대신 보관 위치 힌트만 남깁니다.",
    placeholder: "예: 등기 서류는 안방 서랍 오른쪽\n예: 휴대폰은 거실 서랍, 잠금 힌트는 수첩 첫 페이지",
  },
  {
    key: "message",
    title: "가족에게 남기는 당부 메시지",
    short: "당부 메시지",
    guide: "장례의 바람, 전하고 싶은 말, 부탁을 편하게 적어 주세요.",
    placeholder: "예: 장례는 조용히 해 주세요.\n예: 반려묘 나비는 동생에게 부탁합니다.",
  },
];

function formatSeoul(date: Date): string {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function ChecklistWidget() {
  const draft = useSyncExternalStore(
    subscribeChecklist,
    getChecklistSnapshot,
    getChecklistServerSnapshot,
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [summary, setSummary] = useState<ChecklistDraft | null>(null);
  const [madeAt, setMadeAt] = useState("");
  const [status, setStatus] = useState("");
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const step = STEPS[stepIndex];
  const warning = findSensitiveData(draft[step.key]);

  function update(key: keyof ChecklistDraft, value: string) {
    saveChecklist({ ...getChecklistSnapshot(), [key]: value });
    setSummary(null);
    setStatus("");
  }

  function go(next: number) {
    if (warning) {
      fieldRef.current?.focus();
      return;
    }
    setStepIndex(next);
    window.requestAnimationFrame(() => fieldRef.current?.focus());
  }

  function generate() {
    const current = getChecklistSnapshot();
    const blocked = findDraftSensitive(current);
    if (blocked) {
      const index = STEPS.findIndex((item) => findSensitiveData(current[item.key]));
      if (index >= 0) {
        setStepIndex(index);
      }
      setStatus("민감한 정보를 지운 뒤에 요약표를 만들 수 있습니다.");
      return;
    }
    if (STEPS.every((item) => current[item.key].trim().length === 0)) {
      setStatus("한 곳이라도 적어 주시면 요약표를 만들어 드립니다.");
      return;
    }
    setSummary(current);
    setMadeAt(formatSeoul(new Date()));
    setStatus("요약표를 만들었습니다. 인쇄하거나 이 기기에 저장할 수 있습니다.");
  }

  function reset() {
    const confirmed = window.confirm(
      "이 기기에 저장된 정리 내용을 삭제할까요? 삭제하면 되돌릴 수 없습니다.",
    );
    if (!confirmed) {
      return;
    }
    deleteChecklist();
    setSummary(null);
    setMadeAt("");
    setStepIndex(0);
    setStatus("이 기기의 정리 내용을 삭제했습니다.");
  }

  const rows = summary ? summaryRows(summary) : [];

  return (
    <section id="checklist" className="section" aria-labelledby="checklist-title">
      <div className="wrap">
        <div className="no-print">
          <h2 id="checklist-title">나만의 웰다잉·중요 정보 정리 체험하기</h2>
          <div className="note mt-5">
            <p className="m-0 font-bold">이 내용은 이 기기에만 저장됩니다.</p>
            <p className="mb-0 mt-2">
              입력하신 내용은 지금 쓰는 기기의 브라우저(localStorage)에만 남습니다. 곁에온 서버로
              전송되지 않습니다. 다른 기기와 공유되지 않으며, 브라우저 기록을 지우면 함께 사라집니다.
              공용 컴퓨터라면 마치신 뒤 반드시 아래 삭제 버튼을 눌러 주세요.
            </p>
          </div>

          <ol className="mt-6 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item, index) => (
              <li key={item.key} className="m-0">
                <button
                  type="button"
                  className={index === stepIndex ? "btn btn-forest w-full" : "btn btn-line w-full"}
                  aria-current={index === stepIndex ? "step" : undefined}
                  onClick={() => go(index)}
                >
                  {index + 1}. {item.short}
                </button>
              </li>
            ))}
          </ol>

          <div className="card mt-5">
            <p className="m-0 font-bold text-forest">
              {stepIndex + 1} / 4 단계
            </p>
            <h3 className="mt-2">{step.title}</h3>
            <p className="mt-3">{step.guide}</p>
            <label className="mt-4 block font-bold" htmlFor={`checklist-${step.key}`}>
              {step.title}
            </label>
            <textarea
              ref={fieldRef}
              id={`checklist-${step.key}`}
              className={warning ? "field field-error mt-2" : "field mt-2"}
              name={`gyeoteon-${step.key}-hint`}
              value={draft[step.key]}
              placeholder={step.placeholder}
              autoComplete="off"
              spellCheck
              maxLength={MAX_CHECKLIST_LENGTH}
              aria-invalid={warning ? true : false}
              aria-describedby={warning ? `checklist-${step.key}-warn` : undefined}
              onChange={(event) => update(step.key, event.target.value)}
            />
            {warning ? (
              <p id={`checklist-${step.key}-warn`} className="alert mt-3" role="alert">
                {warning.message}
              </p>
            ) : null}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                className="btn btn-line"
                onClick={() => go(Math.max(0, stepIndex - 1))}
                disabled={stepIndex === 0}
              >
                이전
              </button>
              {stepIndex < STEPS.length - 1 ? (
                <button type="button" className="btn btn-forest" onClick={() => go(stepIndex + 1)}>
                  다음
                </button>
              ) : (
                <button type="button" className="btn btn-gold" onClick={generate}>
                  요약표 만들기
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button type="button" className="btn btn-gold" onClick={generate}>
              요약표 만들기
            </button>
            <button type="button" className="btn btn-danger" onClick={reset}>
              이 기기의 정리 내용 삭제
            </button>
          </div>
          {status ? (
            <p className="mt-4 font-bold" role="status">
              {status}
            </p>
          ) : null}
        </div>

        {summary ? (
          <div className="print-sheet card mt-6" id="print-summary">
            <h2>정리 요약표</h2>
            <p className="mt-3">만든 시각: {madeAt}</p>
            <p>
              이 표는 이 기기에서만 만들어졌습니다. 서버로 전송되지 않았습니다. 비밀번호 원문,
              주민등록번호, 계좌번호, 카드번호는 적지 않습니다.
            </p>
            <table className="summary-table">
              <caption className="sr-only">곁에온 웰다잉·중요 정보 정리 요약</caption>
              <thead>
                <tr>
                  <th scope="col">구분</th>
                  <th scope="col">적어 둔 내용</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    <td className="user-text">{displayCell(row.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="no-print mt-5 flex flex-col gap-3 sm:flex-row">
              <button type="button" className="btn btn-forest" onClick={() => window.print()}>
                인쇄하기
              </button>
              <button
                type="button"
                className="btn btn-gold"
                onClick={() =>
                  downloadFile(
                    "gyeoteon-summary.html",
                    buildSummaryHtml(summary, madeAt),
                    "text/html;charset=utf-8",
                  )
                }
              >
                HTML로 저장
              </button>
              <button
                type="button"
                className="btn btn-line"
                onClick={() =>
                  downloadFile(
                    "gyeoteon-summary.txt",
                    buildSummaryText(summary, madeAt),
                    "text/plain;charset=utf-8",
                  )
                }
              >
                텍스트로 저장
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
