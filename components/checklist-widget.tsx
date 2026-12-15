"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import type { ChecklistDraft, ChecklistField } from "@/lib/checklist";
import {
  deleteChecklist,
  getChecklistServerSnapshot,
  getChecklistSnapshot,
  saveChecklist,
  subscribeChecklist,
} from "@/lib/checklist-store";
import { findDraftSensitive, findSensitiveData, type SensitiveFinding } from "@/lib/sensitive";
import { displayCell, summaryRows } from "@/lib/summary";

const STEPS: Array<{
  tab: string;
  title: string;
  guide: string;
  fields: ChecklistField[];
}> = [
  {
    tab: "1단계 금융·보험",
    title: "금융·보험",
    guide: "이용 중인 은행·보험사 이름과 서류가 있는 위치만 적어 주세요. 계좌번호와 비밀번호는 적지 않습니다.",
    fields: ["finance"],
  },
  {
    tab: "2단계 구독·자동이체",
    title: "구독·자동이체",
    guide: "해지가 필요한 정기 결제의 이름만 적어 주세요. 카드번호는 적지 않습니다.",
    fields: ["subscriptions"],
  },
  {
    tab: "3단계 디지털·반려동물",
    title: "디지털·반려동물",
    guide: "휴대폰과 클라우드를 어떻게 정리할지, 반려동물을 누가 돌볼지만 적어 주세요.",
    fields: ["digital", "petName", "petSpecies", "petCarePerson", "vetClinic"],
  },
  {
    tab: "4단계 가족 당부",
    title: "가족 당부",
    guide: "장례 의향과 가족에게 전할 말을 적어 주세요.",
    fields: ["message"],
  },
];

function formatSeoul(date: Date): string {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    dateStyle: "long",
  }).format(date);
}

function findingIn(draft: ChecklistDraft, fields: readonly ChecklistField[]): SensitiveFinding | null {
  for (const field of fields) {
    const found = findSensitiveData(draft[field]);
    if (found) {
      return found;
    }
  }
  return null;
}

export function ChecklistWidget() {
  const draft = useSyncExternalStore(
    subscribeChecklist,
    getChecklistSnapshot,
    getChecklistServerSnapshot,
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [documentDraft, setDocumentDraft] = useState<ChecklistDraft | null>(null);
  const [madeAt, setMadeAt] = useState("");
  const [status, setStatus] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const step = STEPS[stepIndex];
  const warning = findingIn(draft, step.fields);

  function update(key: ChecklistField, value: string) {
    saveChecklist({ ...getChecklistSnapshot(), [key]: value });
    setDocumentDraft(null);
    setStatus("");
  }

  function go(next: number) {
    if (warning) {
      const field = panelRef.current?.querySelector("textarea, input");
      if (field instanceof HTMLElement) {
        field.focus();
      }
      return;
    }
    setStepIndex(next);
  }

  function complete() {
    const current = getChecklistSnapshot();
    const blocked = findDraftSensitive(current);
    if (blocked) {
      const index = STEPS.findIndex((item) => findingIn(current, item.fields));
      if (index >= 0) {
        setStepIndex(index);
      }
      setStatus("민감한 정보를 지운 뒤에 정리표를 만들 수 있습니다.");
      return;
    }
    const hasText = Object.values(current).some((value) => value.trim().length > 0);
    if (!hasText) {
      setStatus("한 곳이라도 적어 주시면 정리표를 만들어 드립니다.");
      return;
    }
    setDocumentDraft(current);
    setMadeAt(formatSeoul(new Date()));
    setStatus("가족 안심 인계 정리표를 만들었습니다. 인쇄하거나 PDF로 저장할 수 있습니다.");
  }

  function reset() {
    const confirmed = window.confirm(
      "이 기기에 저장된 정리표를 모두 지울까요? 지운 뒤에는 되돌릴 수 없습니다.",
    );
    if (!confirmed) {
      return;
    }
    deleteChecklist();
    setDocumentDraft(null);
    setMadeAt("");
    setStepIndex(0);
    setStatus("정리표를 초기화했습니다.");
  }

  return (
    <section id="builder" className="section" aria-labelledby="builder-title">
      <div className="wrap no-print">
        <h2 id="builder-title">나만의 안심 정리표 작성기</h2>
        <p className="lede">
          입력은 이 브라우저의 localStorage에만 남습니다. 서버로 전송되지 않습니다.
        </p>
        <p className="m-0 mt-3 font-bold" aria-live="polite">
          {stepIndex + 1} / {STEPS.length}
        </p>
        <ol className="progress" aria-hidden="true">
          {STEPS.map((item, index) => (
            <li key={item.tab} className={index <= stepIndex ? "is-on" : ""} />
          ))}
        </ol>
        <div className="step-tabs" role="tablist" aria-label="작성 단계">
          {STEPS.map((item, index) => (
            <button
              key={item.tab}
              type="button"
              role="tab"
              className={index === stepIndex ? "btn btn-primary" : "btn btn-quiet"}
              aria-selected={index === stepIndex}
              onClick={() => go(index)}
            >
              {item.tab}
            </button>
          ))}
        </div>

        <div className="panel" ref={panelRef}>
          <h3>{step.title}</h3>
          <p className="mt-2 text-muted">{step.guide}</p>
          {step.fields.includes("finance") ? (
            <Field
              id="field-finance"
              label="은행·보험사와 서류 위치"
              value={draft.finance}
              placeholder={"예: 국민은행, 서류는 안방 서랍"}
              multiline
              onChange={(value) => update("finance", value)}
            />
          ) : null}
          {step.fields.includes("subscriptions") ? (
            <Field
              id="field-subscriptions"
              label="정기구독·자동이체"
              value={draft.subscriptions}
              placeholder={"예: 통신 요금\n예: 영상 구독"}
              multiline
              onChange={(value) => update("subscriptions", value)}
            />
          ) : null}
          {step.fields.includes("digital") ? (
            <>
              <Field
                id="field-digital"
                label="휴대폰·클라우드 정리 방식"
                value={draft.digital}
                placeholder="예: 휴대폰은 거실 서랍. 잠금 힌트는 수첩 첫 페이지. 클라우드 안내는 책상 서랍."
                multiline
                onChange={(value) => update("digital", value)}
              />
              <Field
                id="field-pet-name"
                label="반려동물 이름"
                value={draft.petName}
                onChange={(value) => update("petName", value)}
              />
              <Field
                id="field-pet-species"
                label="종류"
                value={draft.petSpecies}
                placeholder="예: 고양이"
                onChange={(value) => update("petSpecies", value)}
              />
              <Field
                id="field-pet-care"
                label="돌봐 줄 사람"
                value={draft.petCarePerson}
                placeholder="예: 동생"
                onChange={(value) => update("petCarePerson", value)}
              />
              <Field
                id="field-vet"
                label="동물병원 이름"
                value={draft.vetClinic}
                placeholder="예: 동네 동물병원"
                onChange={(value) => update("vetClinic", value)}
              />
            </>
          ) : null}
          {step.fields.includes("message") ? (
            <Field
              id="field-message"
              label="가족에게 남기는 당부"
              value={draft.message}
              placeholder="예: 장례는 조용히 해 주세요."
              multiline
              onChange={(value) => update("message", value)}
            />
          ) : null}
          {warning ? (
            <p className="alert" role="alert">
              {warning.message}
            </p>
          ) : null}
          <div className="actions">
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => go(Math.max(0, stepIndex - 1))}
              disabled={stepIndex === 0}
            >
              이전
            </button>
            {stepIndex < STEPS.length - 1 ? (
              <button type="button" className="btn btn-primary" onClick={() => go(stepIndex + 1)}>
                다음
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={complete}>
                작성 완료
              </button>
            )}
            <button type="button" className="btn btn-line" onClick={reset}>
              전체 초기화
            </button>
          </div>
          {status ? (
            <p className="mt-4 font-bold" role="status">
              {status}
            </p>
          ) : null}
        </div>
      </div>
      {documentDraft ? <HandoverDocument draft={documentDraft} madeAt={madeAt} /> : null}
    </section>
  );
}

function Field({
  id,
  label,
  value,
  placeholder,
  multiline = false,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  multiline?: boolean;
  onChange: (value: string) => void;
}) {
  const invalid = Boolean(findSensitiveData(value));
  return (
    <div className="mt-4">
      <label className="font-bold" htmlFor={id}>
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          className={invalid ? "field field-error" : "field"}
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          aria-invalid={invalid}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          id={id}
          className={invalid ? "field field-error" : "field"}
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          aria-invalid={invalid}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}

function HandoverDocument({ draft, madeAt }: { draft: ChecklistDraft; madeAt: string }) {
  const rows = summaryRows(draft);
  return (
    <article className="handover-doc wrap" id="handover-doc" aria-labelledby="handover-title">
      <p className="kicker">온다름 아카이브</p>
      <h2 id="handover-title">가족 안심 인계 정리표</h2>
      <p className="mt-3">작성일: {madeAt}</p>
      <p>
        이 문서는 이 브라우저에서만 만들어졌습니다. 서버로 전송되지 않았습니다. 비밀번호 원문,
        주민등록번호, 계좌번호, 카드번호는 적지 않습니다.
      </p>
      <table className="doc-table">
        <caption className="sr-only">가족 안심 인계 정리표</caption>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td className="user-text">{displayCell(row.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="sign-line">
        <span>확인</span>
        <span>이름 ____________________</span>
        <span>서명 ____________________</span>
        <span>날짜 ____________________</span>
      </div>
      <div className="no-print actions">
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          인쇄 / PDF로 저장
        </button>
      </div>
    </article>
  );
}
