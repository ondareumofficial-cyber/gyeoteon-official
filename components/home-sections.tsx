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

export function HomeSections() {
  return (
    <>
      <section className="hero no-print" aria-labelledby="hero-title">
        <div className="wrap py-8 md:py-16">
          <p className="m-0 font-bold">
            {GROUP_NAME}({GROUP_ENGLISH}) 시니어 돌봄 브랜드
          </p>
          <h1 id="hero-title" className="mt-3 text-ivory">
            곁에온
          </h1>
          <p className="m-0 mt-1 font-bold tracking-wide">GYEOTEON</p>
          <p className="slogan m-0 mt-4 max-w-4xl md:mt-6">{SLOGAN}</p>
          <p className="m-0 mt-4 max-w-3xl md:mt-6">
            갑작스러운 입원이나 이별 앞에서 가족은 통장, 보험, 자동이체, 휴대폰, 반려동물 밥그릇을
            한꺼번에 찾게 됩니다. 곁에온은 50~70대와 그 자녀가 오늘 차분히 적어 두도록 곁에서
            돕습니다.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a className="btn btn-gold" href="#checklist">
              정리 체험하기
            </a>
            <a className="btn btn-line" href="#inquiry">
              상담·제휴 문의
            </a>
          </div>
        </div>
      </section>

      <section className="no-print border-b-4 border-gold bg-ivory" aria-label="곁에온이 지키는 약속">
        <ul className="wrap grid list-none gap-4 px-0 py-8 md:grid-cols-3">
          <li className="m-0 font-bold">비밀번호 원문은 받지 않습니다</li>
          <li className="m-0 font-bold">정리 체험은 이 기기에만 저장됩니다</li>
          <li className="m-0 font-bold">가족에게 남기는 따뜻한 준비입니다</li>
        </ul>
      </section>

      <section id="story" className="no-print py-14" aria-labelledby="story-title">
        <div className="wrap grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-start">
          <h2 id="story-title">브랜드 이야기</h2>
          <div className="grid gap-4">
            <p className="m-0">
              곁에온은 {GROUP_NAME}({GROUP_ENGLISH})이 만든 시니어 케어 브랜드입니다. 잘 사는 일만큼,
              남겨진 사람이 당황하지 않도록 미리 곁을 정리하는 일을 소중히 여깁니다.
            </p>
            <p className="m-0">
              부모님과 함께할 수도 있고, 나 자신을 위해 오늘 한 걸음만 적어 둘 수도 있습니다. 거창한
              유언 대신, 가족이 내일 당장 찾을 정보와 마음 당부를 따뜻한 말로 남깁니다.
            </p>
            <p className="m-0">
              주민등록번호, 계좌번호, 카드번호, 비밀번호 원문은 적지 않습니다. 어느 기관인지, 서류와
              기기가 어느 서랍에 있는지만 힌트로 남기면 충분합니다.
            </p>
          </div>
        </div>
      </section>

      <section id="services" className="no-print bg-white py-14" aria-labelledby="services-title">
        <div className="wrap">
          <h2 id="services-title">세 가지 돌봄</h2>
          <p className="mt-4 max-w-3xl">
            곁에온의 준비는 세 갈래입니다. 생전에 정리하는 목록, 떠난 뒤 디지털과 돌봄을 잇는 가이드,
            가족에게 남기는 말입니다.
          </p>
          <ol className="mt-8 grid list-none gap-5 p-0 md:grid-cols-3">
            {SERVICES.map((service, index) => (
              <li key={service.title} className="card m-0">
                <span className="step-index" aria-hidden="true">
                  {index + 1}
                </span>
                <h3 className="mt-4">{service.title}</h3>
                <p className="mb-0 mt-3">{service.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
