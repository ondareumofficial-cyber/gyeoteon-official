import {
  BRAND_ENGLISH,
  BRAND_NAME,
  GROUP_ENGLISH,
  GROUP_NAME,
  NAV_ITEMS,
  SLOGAN,
} from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="no-print border-t-4 border-forest bg-forest text-ivory">
      <div className="wrap grid gap-8 py-12 md:grid-cols-[1.4fr_0.8fr]">
        <div>
          <p className="m-0 font-bold text-ivory">
            {GROUP_NAME} ({GROUP_ENGLISH})
          </p>
          <h2 className="mt-3 text-ivory">
            {BRAND_NAME} {BRAND_ENGLISH}
          </h2>
          <p className="mt-4 text-ivory">
            {GROUP_NAME}({GROUP_ENGLISH})은 사람의 곁을 살피는 케어 그룹입니다. {BRAND_NAME}(
            {BRAND_ENGLISH})은 그 안에서 50~70대와 자녀가 생전의 중요 정보, 디지털 계정, 마지막
            당부를 미리 정리하도록 돕는 웰다잉 브랜드입니다.
          </p>
          <p className="mt-4 text-ivory">{SLOGAN}</p>
        </div>
        <nav aria-label="하단 메뉴">
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a className="font-bold text-ivory underline" href={item.href}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-ivory/30">
        <p className="wrap py-5 text-ivory">© {GROUP_NAME}. {BRAND_NAME}은 비밀번호 원문을 받지 않습니다.</p>
      </div>
    </footer>
  );
}
