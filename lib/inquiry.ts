import {
  INQUIRY_TYPES,
  MAX_EMAIL_LENGTH,
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  MAX_PHONE_LENGTH,
  MAX_SOURCE_PAGE_LENGTH,
  MIN_MESSAGE_LENGTH,
  type InquiryType,
} from "./constants";
import { stripTags } from "./escape";
import { isKoreanPhone } from "./phone";
import { findSensitiveData, type SensitiveFinding } from "./sensitive";

export type InquiryInput = {
  name: string;
  phone: string;
  email: string;
  inquiryType: string;
  message: string;
  privacyConsent: boolean;
};

export type InquiryField = keyof InquiryInput;

export type FieldErrors = Partial<Record<InquiryField, string>>;

export type ValidInquiry = {
  name: string;
  phone: string;
  email: string;
  inquiryType: InquiryType;
  message: string;
  privacyConsent: true;
};

export type GyeoteonInquiryPayload = {
  type: "gyeoteon_inquiry";
  name: string;
  phone: string;
  category: InquiryType;
  message: string;
  email: string;
  privacyConsent: "동의";
  timestamp: string;
  sourcePage: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value: string, max: number): string {
  return stripTags(value).trim().slice(0, max);
}

function sensitiveMessage(value: string): string | null {
  const found: SensitiveFinding | null = findSensitiveData(value);
  return found ? found.message : null;
}

export function validateInquiry(
  input: InquiryInput,
): { ok: true; data: ValidInquiry } | { ok: false; fieldErrors: FieldErrors } {
  const fieldErrors: FieldErrors = {};
  const name = clean(input.name, MAX_NAME_LENGTH);
  const phone = clean(input.phone, MAX_PHONE_LENGTH);
  const email = clean(input.email, MAX_EMAIL_LENGTH);
  const message = clean(input.message, MAX_MESSAGE_LENGTH);
  const inquiryType = clean(input.inquiryType, 10);

  if (name.length === 0) {
    fieldErrors.name = "이름을 입력해 주세요.";
  } else if (name.length < 2) {
    fieldErrors.name = "이름은 두 글자 이상으로 적어 주세요.";
  } else {
    const blocked = sensitiveMessage(input.name);
    if (blocked) {
      fieldErrors.name = blocked;
    }
  }

  if (phone.length === 0) {
    fieldErrors.phone = "연락처를 입력해 주세요.";
  } else {
    const blocked = sensitiveMessage(input.phone);
    if (blocked) {
      fieldErrors.phone = blocked;
    } else if (!isKoreanPhone(phone)) {
      fieldErrors.phone = "010-1234-5678처럼 연락 가능한 한국 번호로 적어 주세요.";
    }
  }

  if (email.length === 0) {
    fieldErrors.email = "이메일을 입력해 주세요.";
  } else if (!EMAIL_PATTERN.test(email) || email.length > MAX_EMAIL_LENGTH) {
    fieldErrors.email = "이메일 주소를 다시 확인해 주세요. 예: name@example.com";
  } else {
    const blocked = sensitiveMessage(input.email);
    if (blocked) {
      fieldErrors.email = blocked;
    }
  }

  if (!(INQUIRY_TYPES as readonly string[]).includes(inquiryType)) {
    fieldErrors.inquiryType = "상담 또는 제휴 중 하나를 선택해 주세요.";
  }

  if (message.length === 0) {
    fieldErrors.message = "문의 내용을 입력해 주세요.";
  } else if (message.length < MIN_MESSAGE_LENGTH) {
    fieldErrors.message = "문의 내용을 10자 이상 적어 주세요.";
  } else {
    const blocked = sensitiveMessage(input.message);
    if (blocked) {
      fieldErrors.message = blocked;
    }
  }

  if (input.privacyConsent !== true) {
    fieldErrors.privacyConsent = "개인정보 수집·이용에 동의해 주세요.";
  }

  if (
    fieldErrors.name ||
    fieldErrors.phone ||
    fieldErrors.email ||
    fieldErrors.inquiryType ||
    fieldErrors.message ||
    fieldErrors.privacyConsent
  ) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    data: {
      name,
      phone,
      email,
      inquiryType: inquiryType as InquiryType,
      message,
      privacyConsent: true,
    },
  };
}

export function buildInquiryPayload(
  data: ValidInquiry,
  timestamp: string,
  sourcePage: string,
): GyeoteonInquiryPayload {
  const page = stripTags(sourcePage).trim().slice(0, MAX_SOURCE_PAGE_LENGTH);
  return {
    type: "gyeoteon_inquiry",
    name: data.name,
    phone: data.phone,
    category: data.inquiryType,
    message: data.message,
    email: data.email,
    privacyConsent: "동의",
    timestamp,
    sourcePage: page || "gyeoteon-official",
  };
}
