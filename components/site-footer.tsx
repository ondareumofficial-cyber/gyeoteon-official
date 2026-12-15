import { LogoLockup } from "@/components/logo";
import { GROUP_ENGLISH, GROUP_NAME, NAV_ITEMS, OFFICIAL_EMAIL, officialMailHref } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="site-footer no-print">
      <div className="wrap grid gap-8 py-12 md:grid-cols-[1.4fr_0.8fr] md:py-16">
        <div>
          <LogoLockup variant="footer" />
          <p className="mt-5 font-bold">
            {GROUP_NAME} ({GROUP_ENGLISH})
          </p>
          <p className="mt-3 max-w-xl text-muted">
            {GROUP_NAME}의 시니어 정리 브랜드 곁에온입니다. 남겨진 가족이 생전의 중요 기록을 한 권으로
            확인하도록 돕습니다.
          </p>
          <a className="mail-link" href={officialMailHref()}>
            <span className="mail-label">공식 이메일</span>
            <span className="mail-address">{OFFICIAL_EMAIL}</span>
          </a>
        </div>
        <nav aria-label="하단 메뉴">
          <ul className="m-0 flex list-none flex-col p-0">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a className="footer-link" href={item.href}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="wrap py-5 text-muted">
          © {GROUP_NAME}. 곁에온은 비밀번호 원문을 받지 않습니다.
        </p>
      </div>
    </footer>
  );
}
