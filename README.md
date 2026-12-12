# 곁에온 GYEOTEON

온곁그룹(ONGYEOT GROUP)의 시니어·웰다잉·사후 디지털 정리 브랜드 공식 웹사이트입니다.

슬로건: 소중한 사람의 내일이 당황스럽지 않도록, 오늘 미리 정리해 두는 따뜻한 준비 — 곁에온

## 기술 스택

- Next.js 16.5.1 (App Router) + TypeScript
- Tailwind CSS 4
- 글꼴: Noto Sans KR (`next/font`)
- 검사: ESLint, Vitest

환경 변수 없이도 문의 폼이 동작합니다. 접수 주소를 바꾸려면 `NEXT_PUBLIC_APPS_SCRIPT_URL`만 넣으면 되고, 값이 없거나 `https://script.google.com/`으로 시작하지 않으면 코드에 있는 기본 주소를 사용합니다.

기본 주소는 [ondareum-agency](https://github.com/ondareumofficial-cyber/ondareum-agency)의 `lib/inquiry-payload.ts`와 같은 Google Apps Script 웹 앱입니다.

```
https://script.google.com/macros/s/AKfycbxU5lLimgT29TudXhRYYYtUvy0Mz01H2vdSpvssjMaOOLNlYQno2vCNv6AdRx5k0qB2/exec
```

## 로컬 실행

```bash
npm install
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 을 엽니다.

## 빌드와 검사

```bash
npm run lint
npm test
npm run build
```

## 배포

이 저장소는 Vercel에 직접 배포하지 않습니다. GitHub `main` 브랜치를 Vercel 프로젝트에 연결하면 추가 환경 변수 없이 배포할 수 있습니다. 프레임워크는 Next.js입니다.

Apps Script 주소를 바꿀 때만 Vercel 환경 변수 `NEXT_PUBLIC_APPS_SCRIPT_URL`에 `https://script.google.com/...` 주소를 넣습니다. 다른 호스트는 무시됩니다. 콘텐츠 보안 정책의 `connect-src`도 `script.google.com`과 `script.googleusercontent.com`만 허용합니다.

## 화면

한 페이지입니다.

- 온곁그룹 소개가 있는 머리글과 바닥글
- 브랜드 이야기와 슬로건
- 세 가지 돌봄
- 나만의 웰다잉·중요 정보 정리 체험 (4단계)
- 상담·제휴 문의

## 정리 체험

금융·보험, 정기구독·자동이체, 서류·기기 보관 위치 힌트, 가족에게 남기는 당부를 적습니다. 값은 브라우저 `localStorage` 키 `gyeoteon.checklist.v1`에만 저장되고 서버로 전송되지 않습니다. 요약표는 화면의 텍스트 노드로 그려지고, 저장 파일은 클라이언트에서 HTML 또는 텍스트로 만들어집니다. 사용자 문자는 HTML로 저장할 때 이스케이프합니다. 인쇄 스타일은 요약표만 남깁니다. 삭제 버튼이 기기의 저장 내용을 지웁니다.

## 상담·제휴 폼

브라우저가 Google Apps Script 웹 앱으로 직접 POST합니다.

- `Content-Type: text/plain;charset=utf-8`
- `mode: no-cors`
- `redirect: follow`
- `cache: no-store`
- `credentials: omit`
- 15초 제한

본문 JSON에는 `type`(`gyeoteon_inquiry`), `name`, `phone`, `category`(`상담` 또는 `제휴`), `message`가 들어갑니다. 함께 보내는 키는 `email`, `privacyConsent`(`동의`), `timestamp`, `sourcePage`입니다.

숨은 칸(honeypot, `leave_blank`)에 값이 있으면 보내지 않습니다. 같은 브라우저에서는 10초 안에 다시 보내지 못하며, 시각은 `localStorage` 키 `gyeoteon.inquiry.lastSubmitAt`에 남아 새로고침으로 우회되지 않습니다. 그 사이 보내기 버튼은 비활성화됩니다.

## 보안

주민등록번호 형태, 카드번호, 계좌번호처럼 보이는 숫자, 비밀번호처럼 보이는 입력을 정리 체험과 문의 폼에서 거절하고 이유를 안내합니다. 한국 전화번호 형식은 연락처로 허용합니다. `dangerouslySetInnerHTML`은 사용하지 않습니다. `next.config.ts`에 CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `frame-ancestors`를 넣었습니다.

## 알아 둘 점

- `no-cors`라서 응답 본문을 읽을 수 없습니다. 온다름 에이전시 사이트는 서버에서 `{"status":"saved"}`를 확인하지만, 이 사이트는 브라우저에서 보내므로 네트워크 오류가 없을 때를 접수 성공으로 봅니다. 시트에 행이 쌓이지 않으면 Apps Script가 `gyeoteon_inquiry` 타입을 저장하는지 배포 쪽을 확인해야 합니다. 스크립트 원문은 저장소에 없고 배포된 웹 앱 URL만 확인했습니다.
- 민감정보 검사는 형식 휴리스틱입니다. 쉼표로만 끊긴 긴 숫자는 금액으로 보고 계좌로 잡지 않을 수 있습니다. 전화번호 모양의 숫자는 계좌로 보지 않습니다.
- 검사는 브라우저에서 이루어집니다. 개발자 도구로 우회한 전송까지 막지는 못합니다.
