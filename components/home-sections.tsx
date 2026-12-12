import { Reveal } from "@/components/reveal";
import { GROUP_ENGLISH, GROUP_NAME, SLOGAN } from "@/lib/constants";

const SERVICES = [
  {
    title: "생전 중요 행정·구독·자산 목록 체크리스트 정리",
    body: "금융, 보험, 정기구독, 중요 서류가 어디에 있는지 가족 기준으로 정리합니다. 비밀번호 원문은 절대 수집하지 않고, 어디에 보관되어 있는지 힌트와 위치만 안전하게 기록합니다.",
  },
  {
    title: "사후 디지털 계정·추모 정리 가이드",
    body: "통신사, SNS, 클라우드 계정을 어떻게 정리할지, 반려동물 돌봄을 누구에게 맡길지 가족이 따라갈 수 있는 인계 매뉴얼로 남깁니다.",
  },
  {
    title: "가족에게 남기는 마지막 편지 & 당부 보관함",
    body: "장례의 바람, 전하고 싶은 말, 부탁하고 싶은 일을 편지처럼 보관합니다. 남기는 사람의 목소리로, 받는 사람이 덜 당황하도록 돕습니다.",
  },
] as const;

const BADGES = [
  "비밀번호 원문은 받지 않습니다",
  "정리 내용은 이 기기에만 남습니다",
  "가족이 10분 만에 확인합니다",
] as const;

const BEFORE = [
  "통장이 어느 은행인지, 보험 증권이 어느 서랍인지 아무도 모릅니다.",
  "정기구독과 자동이체가 그대로 빠져 나가 가족이 하나씩 찾아 헤맵니다.",
  "반려동물 밥과 약, 돌봐 줄 사람을 급히 물어야 합니다.",
] as const;

const AFTER = [
  "금융·보험 위치가 한 장에 있어 가족이 10분 만에 확인합니다.",
  "구독과 자동이체 목록이 정리되어 있어 불필요한 결제를 바로 멈출 수 있습니다.",
  "당부 편지가 봉인되어 있어 마음과 돌봄을 함께 건넵니다.",
] as const;

export function HomeSections() {
  return (
    <>
      <section className="hero no-print" aria-labelledby="hero-title">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">
              {GROUP_NAME}({GROUP_ENGLISH}) 시니어 돌봄 브랜드
            </p>
            <h1 id="hero-title" className="slogan">
              {SLOGAN}
            </h1>
            <p className="hero-lead">
              갑작스러운 입원이나 이별 앞에서 가족은 통장, 보험, 자동이체, 휴대폰, 반려동물 밥그릇을
              한꺼번에 찾게 됩니다. 곁에온은 50~70대와 그 자녀가 오늘 차분히 적어 두도록 곁에서
              돕습니다.
            </p>
            <ul className="badge-row">
              {BADGES.map((badge) => (
                <li key={badge}>{badge}</li>
              ))}
            </ul>
            <div className="hero-actions">
              <a className="btn btn-gold" href="#checklist">
                정리 체험하기
              </a>
              <a className="btn btn-line" href="#inquiry">
                상담·제휴 문의
              </a>
            </div>
          </div>
          <ReportPreview />
        </div>
      </section>

      <Reveal>
        <section id="compare" className="section no-print bg-white" aria-labelledby="compare-title">
          <div className="wrap">
            <p className="eyebrow">준비의 차이</p>
            <h2 id="compare-title" className="mt-3">
              갑작스러운 하루, 미리 정리해 두면 다릅니다
            </h2>
            <p className="section-lead">
              같은 상황도 기록이 있으면 가족이 덜 당황합니다. 번호 대신 위치와 당부만 남겨 두는
              차이입니다.
            </p>
            <div className="compare-grid">
              <article className="compare-before">
                <h3>아무 준비 없이 갑작스러운 상황을 맞았을 때</h3>
                <p className="compare-kicker">통장·구독·반려동물 혼란</p>
                <ul>
                  {BEFORE.map((item) => (
                    <li key={item}>
                      <span aria-hidden="true">–</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
              <article className="compare-after">
                <h3>곁에온으로 미리 정리해 두었을 때</h3>
                <p className="compare-kicker">가족이 10분 만에 확인 가능한 따뜻한 인계</p>
                <ul>
                  {AFTER.map((item) => (
                    <li key={item}>
                      <span aria-hidden="true">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section id="story" className="section no-print" aria-labelledby="story-title">
          <div className="wrap story-grid">
            <div>
              <p className="eyebrow">브랜드 이야기</p>
              <h2 id="story-title" className="mt-3">
                잘 사는 일만큼, 곁을 미리 정리하는 일
              </h2>
            </div>
            <div className="story-copy">
              <p>
                곁에온은 {GROUP_NAME}({GROUP_ENGLISH})이 만든 시니어 케어 브랜드입니다. 남겨진 사람이
                당황하지 않도록, 오늘 따뜻한 준비를 곁에 둡니다.
              </p>
              <p>
                부모님과 함께할 수도 있고, 나 자신을 위해 한 걸음만 적어 둘 수도 있습니다. 거창한 유언
                대신, 가족이 내일 찾을 정보와 마음 당부를 남깁니다.
              </p>
              <p className="quote-card">
                주민등록번호, 계좌번호, 카드번호, 비밀번호 원문은 적지 않습니다. 어느 기관인지, 서류와
                기기가 어느 서랍에 있는지만 힌트로 남기면 충분합니다.
              </p>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section id="services" className="section no-print bg-white" aria-labelledby="services-title">
          <div className="wrap">
            <p className="eyebrow">세 가지 돌봄</p>
            <h2 id="services-title" className="mt-3">
              목록, 인계, 그리고 남기는 말
            </h2>
            <p className="section-lead">
              생전에 정리하는 목록, 떠난 뒤 디지털과 돌봄을 잇는 가이드, 가족에게 남기는 말입니다.
            </p>
            <ol className="service-grid">
              {SERVICES.map((service, index) => (
                <li key={service.title} className="service-card">
                  <span className="step-index" aria-hidden="true">
                    {index + 1}
                  </span>
                  <h3>{service.title}</h3>
                  <p>{service.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </Reveal>
    </>
  );
}

function ReportPreview() {
  return (
    <figure className="report-stage">
      <figcaption className="sr-only">
        곁에온 안심 인계 리포트 미리보기. 예시 화면이며 실제 개인정보가 아닙니다.
      </figcaption>
      <div className="report-card">
        <div className="report-top">
          <div>
            <p className="report-kicker">곁에온 안심 인계 리포트 미리보기</p>
            <p className="report-title">가족 확인용 예시</p>
          </div>
          <span className="chip">예시</span>
        </div>
        <div className="meter" role="img" aria-label="예시 준비 3가지 모두 완료">
          <span />
        </div>
        <p className="meter-label">3 / 3 준비 완료</p>
        <ul className="report-list">
          <li>
            <span className="chip chip-done">정리 완료</span>
            <strong>금융기관 3곳 정리 완료</strong>
            <p>주거래 은행, 생명보험, 연금. 번호는 적지 않은 예시입니다.</p>
          </li>
          <li>
            <span className="chip chip-done">정리 완료</span>
            <strong>정기구독 4건 정리 완료</strong>
            <p>통신 요금, 신문, 영상, 보험료 이체 이름만 적은 예시입니다.</p>
          </li>
          <li>
            <span className="chip chip-seal">봉인 완료</span>
            <strong>가족 당부 편지 봉인 완료</strong>
            <p>조용한 작별과 반려동물 부탁이 봉인된 예시 문장입니다.</p>
          </li>
        </ul>
      </div>
    </figure>
  );
}
