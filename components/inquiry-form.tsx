"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { GROUP_ENGLISH, GROUP_NAME, INQUIRY_TYPES } from "@/lib/constants";
import { findSensitiveData } from "@/lib/sensitive";
import { submitInquiry, SUCCESS_MESSAGE } from "@/lib/submit-inquiry";
import { submitBlockState } from "@/lib/throttle";
import {
  getThrottleServerSnapshot,
  getThrottleSnapshot,
  refreshThrottle,
  subscribeThrottle,
} from "@/lib/throttle-store";
import type { FieldErrors } from "@/lib/inquiry";

const EMPTY_ERRORS: FieldErrors = {};

export function InquiryForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>(EMPTY_ERRORS);
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const throttle = useSyncExternalStore(
    subscribeThrottle,
    getThrottleSnapshot,
    getThrottleServerSnapshot,
  );
  const block =
    throttle.now > 0 ? submitBlockState(throttle.now, throttle.last) : submitBlockState(0, null);
  const locked = pending || block.disabled;

  const liveName = findSensitiveData(name);
  const livePhone = findSensitiveData(phone);
  const liveEmail = findSensitiveData(email);
  const liveMessage = findSensitiveData(message);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) {
      return;
    }
    const formData = new FormData(event.currentTarget);
    setPending(true);
    setStatus("");
    try {
      const result = await submitInquiry(
        {
          name,
          phone,
          email,
          inquiryType,
          message,
          privacyConsent: consent,
        },
        {
          honeypot: String(formData.get("leave_blank") ?? ""),
          storage: window.localStorage,
          sourcePage: window.location.href,
        },
      );
      refreshThrottle();
      if (result.ok) {
        setErrors(EMPTY_ERRORS);
        setStatus(SUCCESS_MESSAGE);
        setName("");
        setPhone("");
        setEmail("");
        setInquiryType("");
        setMessage("");
        setConsent(false);
        formRef.current?.reset();
        return;
      }
      if ("fieldErrors" in result) {
        setErrors(result.fieldErrors);
        setStatus("표시된 항목을 다시 확인해 주세요.");
        const order: Array<[keyof FieldErrors, { current: HTMLElement | null }]> = [
          ["name", nameRef],
          ["phone", phoneRef],
          ["email", emailRef],
          ["message", messageRef],
        ];
        const first = order.find(([key]) => result.fieldErrors[key]);
        first?.[1].current?.focus();
        return;
      }
      setErrors(EMPTY_ERRORS);
      setStatus(result.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <section id="inquiry" className="section no-print bg-white" aria-labelledby="inquiry-title">
      <div className="wrap">
        <p className="m-0 font-bold text-forest">
          {GROUP_NAME}({GROUP_ENGLISH})
        </p>
        <h2 id="inquiry-title" className="mt-2">
          상담·제휴 문의
        </h2>
        <p className="mt-4 max-w-3xl">
          {GROUP_NAME}({GROUP_ENGLISH})의 1인 가구·시니어 정리 플랫폼 온다름 아카이브입니다. 가족
          상담이나 기관 제휴가 필요하시면 아래 내용을 남겨 주세요. 주민등록번호, 계좌번호, 카드번호,
          비밀번호는 적지 말아 주세요. 그 내용은 보내지 않습니다.
        </p>
        <p className="max-w-3xl">
          보내는 정보는 이름, 연락처, 이메일, 문의 유형, 내용, 동의 여부, 보낸 시각, 이 페이지
          주소입니다. 정리 체험에 적으신 내용은 포함되지 않습니다.
        </p>

        <form ref={formRef} className="relative mt-6 grid max-w-3xl gap-5" noValidate onSubmit={onSubmit}>
          <div className="honeypot" aria-hidden="true">
            <label htmlFor="leave_blank">이 칸은 비워 두세요</label>
            <input id="leave_blank" name="leave_blank" type="text" tabIndex={-1} autoComplete="off" />
          </div>

          <div>
            <label className="font-bold" htmlFor="inquiry-name">
              이름
            </label>
            <input
              ref={nameRef}
              id="inquiry-name"
              className={errors.name || liveName ? "field field-error mt-2" : "field mt-2"}
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              maxLength={40}
              aria-invalid={Boolean(errors.name || liveName)}
              aria-describedby="inquiry-name-error"
              onChange={(event) => {
                setName(event.target.value);
                setErrors((current) => ({ ...current, name: undefined }));
              }}
            />
            {liveName || errors.name ? (
              <p id="inquiry-name-error" className="alert mt-3" role="alert">
                {liveName?.message ?? errors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label className="font-bold" htmlFor="inquiry-phone">
              연락처
            </label>
            <input
              ref={phoneRef}
              id="inquiry-phone"
              className={errors.phone || livePhone ? "field field-error mt-2" : "field mt-2"}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="010-1234-5678"
              value={phone}
              maxLength={20}
              aria-invalid={Boolean(errors.phone || livePhone)}
              onChange={(event) => {
                setPhone(event.target.value);
                setErrors((current) => ({ ...current, phone: undefined }));
              }}
            />
            {livePhone || errors.phone ? (
              <p className="alert mt-3" role="alert">
                {livePhone?.message ?? errors.phone}
              </p>
            ) : null}
          </div>

          <div>
            <label className="font-bold" htmlFor="inquiry-email">
              이메일
            </label>
            <input
              ref={emailRef}
              id="inquiry-email"
              className={errors.email || liveEmail ? "field field-error mt-2" : "field mt-2"}
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="name@example.com"
              value={email}
              maxLength={80}
              aria-invalid={Boolean(errors.email || liveEmail)}
              onChange={(event) => {
                setEmail(event.target.value);
                setErrors((current) => ({ ...current, email: undefined }));
              }}
            />
            {liveEmail || errors.email ? (
              <p className="alert mt-3" role="alert">
                {liveEmail?.message ?? errors.email}
              </p>
            ) : null}
          </div>

          <fieldset className="m-0 border-0 p-0">
            <legend className="font-bold">문의 유형</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {INQUIRY_TYPES.map((type) => (
                <label key={type} className="choice">
                  <input
                    type="radio"
                    name="inquiryType"
                    value={type}
                    checked={inquiryType === type}
                    onChange={() => {
                      setInquiryType(type);
                      setErrors((current) => ({ ...current, inquiryType: undefined }));
                    }}
                  />
                  {type}
                </label>
              ))}
            </div>
            {errors.inquiryType ? (
              <p className="alert mt-3" role="alert">
                {errors.inquiryType}
              </p>
            ) : null}
          </fieldset>

          <div>
            <label className="font-bold" htmlFor="inquiry-message">
              내용
            </label>
            <textarea
              ref={messageRef}
              id="inquiry-message"
              className={errors.message || liveMessage ? "field field-error mt-2" : "field mt-2"}
              name="message"
              value={message}
              maxLength={1000}
              autoComplete="off"
              placeholder="예: 어머니 보험 서류 정리를 자녀와 함께 상담받고 싶습니다."
              aria-invalid={Boolean(errors.message || liveMessage)}
              onChange={(event) => {
                setMessage(event.target.value);
                setErrors((current) => ({ ...current, message: undefined }));
              }}
            />
            {liveMessage || errors.message ? (
              <p className="alert mt-3" role="alert">
                {liveMessage?.message ?? errors.message}
              </p>
            ) : null}
          </div>

          <label className="check-row">
            <input
              type="checkbox"
              name="privacyConsent"
              checked={consent}
              onChange={(event) => {
                setConsent(event.target.checked);
                setErrors((current) => ({ ...current, privacyConsent: undefined }));
              }}
            />
            <span>
              개인정보 수집·이용에 동의합니다. 이름, 연락처, 이메일, 문의 내용을 상담·제휴 회신에만
              사용합니다. 동의하지 않으시면 문의를 보낼 수 없습니다.
            </span>
          </label>
          {errors.privacyConsent ? (
            <p className="alert" role="alert">
              {errors.privacyConsent}
            </p>
          ) : null}

          <button type="submit" className="btn btn-primary" disabled={locked}>
            {pending ? "보내는 중입니다" : block.disabled ? block.message : "문의 보내기"}
          </button>
          <p className="m-0">
            보내기 버튼을 누른 뒤 10초 동안은 같은 브라우저에서 다시 보내지 않습니다. 페이지를
            새로고침해도 이 시간은 유지됩니다.
          </p>
          {status ? (
            <p className={status === SUCCESS_MESSAGE ? "note m-0 font-bold" : "alert m-0"} role="status">
              {status}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  );
}
