import { ChecklistWidget } from "@/components/checklist-widget";
import { HomeSections } from "@/components/home-sections";
import { InquiryForm } from "@/components/inquiry-form";
import { Reveal } from "@/components/reveal";

export default function HomePage() {
  return (
    <main id="main">
      <noscript>
        <div className="wrap py-4">
          <p className="note">
            정리 체험과 문의 보내기는 자바스크립트가 필요합니다. 페이지의 안내 글은 그대로 읽으실 수
            있습니다.
          </p>
        </div>
      </noscript>
      <HomeSections />
      <Reveal>
        <ChecklistWidget />
      </Reveal>
      <Reveal>
        <InquiryForm />
      </Reveal>
    </main>
  );
}
