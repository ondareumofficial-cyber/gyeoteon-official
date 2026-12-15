import { BRAND_ENGLISH, BRAND_NAME, ORGANIZE_ITEMS, SLOGAN } from "@/lib/constants";

export function HomeSections() {
  return (
    <>
      <section className="hero no-print" aria-labelledby="hero-title">
        <div className="wrap">
          <p className="kicker">
            {BRAND_NAME} {BRAND_ENGLISH}
          </p>
          <h1 id="hero-title" className="mt-4 max-w-3xl">
            {SLOGAN}
          </h1>
          <div className="actions">
            <a className="btn btn-primary" href="#builder">
              지금 바로 정리표 만들기
            </a>
            <a className="btn btn-line" href="#inquiry">
              도입·상담 문의
            </a>
          </div>
        </div>
      </section>

      <section id="organize" className="section band no-print" aria-labelledby="organize-title">
        <div className="wrap">
          <h2 id="organize-title">정리하는 네 가지</h2>
          <p className="lede">비밀번호와 계좌번호는 적지 않습니다. 이름과 위치, 당부만 남깁니다.</p>
          <ol className="item-grid">
            {ORGANIZE_ITEMS.map((item) => (
              <li key={item.index} className="item-card">
                <p className="item-index">{item.index}</p>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
