export const BRAND_NAME = "곁에온";
export const BRAND_ENGLISH = "GYEOTEON";
export const GROUP_NAME = "온곁그룹";
export const GROUP_ENGLISH = "ONGYEOT GROUP";

/** Exact brand slogan. Do not paraphrase. */
export const SLOGAN =
  "소중한 사람의 내일이 당황스럽지 않도록, 오늘 미리 정리해 두는 따뜻한 준비 — 곁에온";

export const SITE_TITLE = "곁에온 GYEOTEON | 온곁그룹 시니어 웰다잉 정리";

export const NAV_ITEMS = [
  { href: "#compare", label: "준비의 차이" },
  { href: "#story", label: "브랜드 이야기" },
  { href: "#services", label: "세 가지 돌봄" },
  { href: "#checklist", label: "정리 체험" },
  { href: "#inquiry", label: "상담·제휴" },
] as const;

export const INQUIRY_TYPES = ["상담", "제휴"] as const;
export type InquiryType = (typeof INQUIRY_TYPES)[number];

export const MAX_NAME_LENGTH = 40;
export const MAX_PHONE_LENGTH = 20;
export const MAX_EMAIL_LENGTH = 80;
export const MAX_MESSAGE_LENGTH = 1000;
export const MIN_MESSAGE_LENGTH = 10;
export const MAX_CHECKLIST_LENGTH = 2000;
export const MAX_SOURCE_PAGE_LENGTH = 300;
