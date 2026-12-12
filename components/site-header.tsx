import { BRAND_ENGLISH, BRAND_NAME, GROUP_ENGLISH, GROUP_NAME, NAV_ITEMS } from "@/lib/constants";

export function SiteHeader() {
  return (
    <header className="site-header no-print">
      <div className="gold-bar" />
      <div className="wrap flex flex-col gap-3 py-3 md:gap-4 md:py-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <a href="#main" className="inline-flex min-h-14 items-center gap-3 no-underline">
            <svg width="48" height="48" viewBox="0 0 64 64" aria-hidden="true">
              <rect width="64" height="64" rx="14" fill="#14532D" />
              <circle cx="24" cy="26" r="8" fill="#FAF8F5" />
              <circle cx="40" cy="26" r="8" fill="#D97706" />
              <path
                d="M14 46c2.2-7 8-11 18-11s15.8 4 18 11"
                fill="none"
                stroke="#FAF8F5"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
            <span>
              <span className="block text-[1.75rem] font-bold leading-none text-forest">
                {BRAND_NAME}
              </span>
              <span className="mt-1 block font-bold tracking-wide text-forest">{BRAND_ENGLISH}</span>
            </span>
          </a>
          <p className="m-0 max-w-xl font-bold text-ink">
            {GROUP_NAME}({GROUP_ENGLISH})의 시니어·웰다잉 돌봄 브랜드
          </p>
        </div>
        <nav aria-label="주요 메뉴">
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a className="nav-link" href={item.href}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
