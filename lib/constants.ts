export const BRAND_NAME = "온다름 아카이브";
export const BRAND_ENGLISH = "ONDAREUM ARCHIVE";
export const GROUP_NAME = "온곁그룹";
export const GROUP_ENGLISH = "ONGYEOT GROUP";
export const OFFICIAL_EMAIL = "ongyeot.official@gmail.com";

export function officialMailHref(): string {
  return `mailto:${OFFICIAL_EMAIL}`;
}

/** One-line definition shown in the hero. Do not paraphrase. */
export const SLOGAN =
  "남겨진 가족이 당황하지 않도록, 생전의 중요 기록을 한 권으로 정리합니다.";

export const SITE_TITLE = "온다름 아카이브 ONDAREUM ARCHIVE | 온곁그룹";
export const SITE_DESCRIPTION =
  "온곁그룹의 온다름 아카이브. 1인 가구와 시니어의 생전 중요 기록, 구독·자산 위치, 웰다잉 안심 정리를 한 권으로 남깁니다.";

export const NAV_ITEMS = [
  { href: "#organize", label: "정리 항목" },
  { href: "#builder", label: "정리표 작성" },
  { href: "#inquiry", label: "도입 문의" },
] as const;

export const ORGANIZE_ITEMS = [
  {
    index: "01",
    title: "금융·보험 위치",
    body: "계좌번호·비밀번호 없이 이용 중인 은행·보험사 이름과 서류 보관 위치만 기록",
  },
  {
    index: "02",
    title: "정기구독·자동이체",
    body: "통신사, OTT, 멤버십 등 해지가 필요한 정기 결제 목록",
  },
  {
    index: "03",
    title: "디지털·반려동물 인계",
    body: "휴대폰·클라우드 정리 방식 및 반려동물 돌봄·병원 정보",
  },
  {
    index: "04",
    title: "가족에게 남기는 당부",
    body: "장례 의향 및 가족에게 전하는 마지막 메시지",
  },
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
