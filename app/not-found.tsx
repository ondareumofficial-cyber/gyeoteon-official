import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap py-16">
      <h1>페이지를 찾지 못했습니다</h1>
      <p className="mt-4">주소가 바뀌었거나 잘못 입력하신 것 같습니다.</p>
      <Link className="btn btn-primary mt-6" href="/">
        온다름 아카이브 첫 화면으로
      </Link>
    </main>
  );
}
