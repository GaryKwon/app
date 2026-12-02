# QA 검증 보고서

## 2026년 12월 2일 디자인 변경 회귀

Node.js 24.14.0에서 깨끗하게 의존성을 설치한 뒤 lint, TypeScript, 통합·영속성 테스트 19개, 장소 공급자 테스트 3개, 클라이언트와 Vercel 배포 패키지 빌드를 실행했다. npm audit 결과는 알려진 취약점 0건이었다.

| 검사 | 이번 실행 결과 |
| --- | --- |
| Chromium, Firefox, WebKit | 엔진마다 6개 너비와 5개 주요 화면 조합을 확인했다. 320px부터 1440px까지 문서 가로 넘침이 없었다. 브라우저 오류와 크래시는 0건이었다. 실제 휴대폰 검증은 미실행이다. |
| 모바일 전체 메뉴 | 11개 링크, 키보드 열기와 닫기, Escape 후 버튼 포커스 복귀, 페이지 이동 후 제목 포커스를 검증했다. |
| 접종·건강수첩 | 공개 프로필에서도 보호자 전용 상태가 표시됐다. 오늘 일정 필터를 켰다 해제하면 기존 목록이 복원됐다. 체중표에서 세 측정값의 날짜 순서와 kg 단위를 확인했다. |
| 주변 시설 | 서울 마포구의 공개 지도 중심에서 실시간 동물병원 검색 결과 10곳을 받았다. 익명 데모에서 지도를 열 때 로그인 창이 겹치는 문제를 고쳤다. 별도로 모의 위치 승인·거부와 지역 검색·즐겨찾기를 검증했다. |
| 디자인·접근성 | 1280×800과 360×800, 각 30개 상태에서 가로 넘침, 열려 있는 양식의 저장 버튼 잘림, 적용한 axe 규칙 위반이 각각 0건이었다. |
| 메모리·성능 | Chromium에서 지도와 홈을 30회 왕복했다. GC 후 리스너는 각 표본에서 21개였다. 10→30회 JS 힙은 3.11→3.15MB였다. 150ms 지연·1.6Mbit/s 실험실 환경에서 첫 콘텐츠 표시는 1.07초였다. |

[디자인 적용 근거](DESIGN_REVIEW.md) · [데스크톱·모바일 캡처](screenshots/) · [화면별 검사](evidence/design-checks.json) · [Chromium](evidence/browser-chromium.json) · [Firefox](evidence/browser-firefox.json) · [WebKit](evidence/browser-webkit.json) · [기록 작성·수정·삭제 등 사용자 시나리오](evidence/workflows.json)

**2026년 11월 29–30일, 미국 태평양 시간.** Windows x64, Node.js 26.13.0, npm 11.20.0에서 검증했습니다. 로컬 PostgreSQL 두 구성, 실제 브라우저 세 엔진, 빈 운영 모드 서버에서 검증한 결과입니다. 아래는 초기 검증 기록입니다. 후속 수정과 PostgreSQL 재검증은 [배포 전 보안 및 회귀 재검증](SECURITY_REVIEW.md)에, 확정한 배포 대상과 운영 자격 증명 설정은 [Vercel 배포 안내](VERCEL_RELEASE.md)에 기록했습니다.

## 빌드와 데이터베이스

| 환경·명령 | 결과 | 확인 사항 |
| --- | --- | --- |
| 깨끗한 작업 폴더에서 npm ci → npm run lint → npm run typecheck → npm test → npm run build | PASS, 종료 코드 0 | .env, 기존 DB, node_modules, 이전 빌드 없이 의존성을 설치하고 재빌드했습니다. [운영 모드 기록](evidence/clean-production.txt) |
| npm test, PGlite 0.6.1 / PostgreSQL 19.0 WASM | PASS 18, 실패·건너뜀 0 | 통합 하위 케이스 16개, 이를 감싼 상위 테스트 1개와 독립 프로세스 재시작 테스트 1개를 Node 러너가 집계했습니다. [실행 로그](evidence/local-tests.txt) |
| PETWORLD_TEST_DATABASE로 지정한 전용 DB에 node --test tests/integration.test.ts, PostgreSQL 19.0 x86_64 | PASS 17, 실패·건너뜀 0 | 동일 통합 하위 케이스 16개와 상위 테스트 1개. 네이티브 PostgreSQL에서 권한, 참조 관계, 원자적 쓰기를 실제 실행했습니다. [실행 로그](evidence/postgres-tests.txt) |
| npm audit --json | PASS, 종료 코드 0 | 249개 의존성 항목. 조회 시점에 알려진 취약점 0건. [레지스트리 결과](evidence/npm-audit.json) |
| 빈 운영 모드 인스턴스 | PASS | 홈·데모·JS·아이콘·룸 이미지 HTTP 200, 마이그레이션 1–3 적용, 익명 펫 요청 401, 체험 계정 생성 요청 404. 개발 DB에서 가져온 기존 체험 세션도 거부했습니다. [운영 모드 기록](evidence/clean-production.txt) |

마이그레이션은 테스트용 데이터베이스에 적용했습니다. 권한 테스트에는 별도 소유자 두 명, 각자의 펫, 소유자가 아닌 PostgreSQL 역할, 인증되지 않은 API 호출이 포함됩니다. 펫·일정 연결의 교차 참조, 직접 SQL 쓰기, 비공개 사진 및 증명서 접근을 검증했습니다. 계정 내보내기·삭제가 다른 계정에 미치는 영향, 파일 형식 불일치의 롤백, 접종 등록 재시도 및 일정 중복 방지도 검사했습니다. [통합 테스트](../tests/integration.test.ts) · [디스크 재시작 테스트](../tests/durability.test.ts)

## 브라우저 회귀 및 화면

| 엔진 | 검사 단계 | 뷰포트 × 화면 | axe 자동 검사 | 예외·크래시 |
| --- | ---: | ---: | --- | ---: |
| Chromium 158.0.8127.88 | 14 통과 | 20 통과 | 화면 5개, 위반 0 | 0 |
| Firefox 159.0 | 11 통과 | 20 통과 | 화면 5개, 위반 0 | 0 |
| WebKit 27.2 | 11 통과 | 20 통과 | 화면 5개, 위반 0 | 0 |

각 엔진에서 1440×900, 1280×800, 390×844, 360×800으로 홈·접종·미니룸·지도·설정을 열어 총 60개 조합의 가로 넘침 여부를 확인했습니다. 온보딩, 실제 파일 업로드, 다음 접종 일정과 새로고침, 펫 전환, 방 저장·복원, 지역 검색 흐름, 거부된 위치 권한의 대안, 키보드 대화상자의 포커스 복귀를 검증했습니다. axe는 홈, 접종 입력, 보호자 홈, 미니룸, 설정에서 WCAG 2.0/2.1 A·AA 태그를 검사했습니다. [Chromium 증거](evidence/browser-chromium.json) · [Firefox 증거](evidence/browser-firefox.json) · [WebKit 증거](evidence/browser-webkit.json)

Chromium에서 **필수 화면 19장**을 캡처했습니다. 데스크톱 14장은 로그인·온보딩부터 공개 홈까지, 모바일 뷰포트 5장은 홈·접종수첩·접종 입력·지도·미니룸 편집기입니다. 접종 입력창 두 장은 실제 뷰포트 크기이며, 나머지 화면은 전체 페이지 캡처라서 세로 길이가 뷰포트보다 길 수 있습니다. 체험 계정과 가상의 입력값을 사용했고 실제 Google 계정·증명서·GPS 정보는 포함하지 않았습니다. [스크린샷 전체](screenshots) · [데스크톱 미니홈피](screenshots/desktop-04-minihome.png) · [모바일 접종 입력](screenshots/mobile-03-vaccine-form.png)

**장소 검색은 실제 응답과 모의 응답을 따로 검증했습니다.** Chromium의 지정 지도 중심 검색에서 실제 시설 10개가 목록과 마커로 나타났고 로드된 타일 15개를 세었습니다. 이후에는 예측 가능한 테스트 응답과 브라우저 모의 위치를 사용해 허용·거부, 지역 선택, 즐겨찾기 흐름을 반복했습니다. API 테스트는 캐시 적중, 빈 결과, 429 및 503 응답을 별도로 검사했습니다. 실제 GPS 센서, 모든 지역의 시설 수, 실시간 영업 상태는 검증 범위 밖입니다. [브라우저 테스트](../tests/browser.mjs) · [실제 지도 캡처](screenshots/desktop-11-nearby-places.png)

## 성능과 메모리

| 엔진 | 홈 탐색 | 첫 콘텐츠 표시(FCP) |
| --- | ---: | ---: |
| chromium | 41.8 ms | 52.0 ms |
| firefox | 110.0 ms | 110.0 ms |
| webkit | 48.0 ms | 79.0 ms |

Chromium의 캐시 없는 1.6 Mbit/s·150 ms 지연 조건에서 홈 탐색은 1026.6 ms, FCP는 1016.0 ms였습니다. 측정 당시 app.js 전송량은 43,473 bytes였습니다. 300개 기록을 정렬·분리하는 DB 테스트도 통과했습니다.

지도 생성과 해제를 30번 반복해 강제 GC 후 힙을 측정했습니다. 측정값(시작·10·20·30회)은 2,206,976, 3,119,692, 3,138,528, 3,160,324 bytes였습니다. 같은 지점의 이벤트 리스너 개수는 17, 17, 17, 17입니다. 장기 누수와 실사용자 LCP·CLS·INP는 추가 관찰이 필요합니다. [측정 원자료](evidence/browser-chromium.json)

## 최종 화면·사용성 검토

30개 상태를 두 화면 크기로 검토하고, 반복 영문 라벨, 작은 화면의 브랜드 줄바꿈, 저장 버튼 노출과 링크 구분을 개선했습니다. 추가 사용자 흐름 6개도 통과했습니다. 지도 공용 서버의 일시적 응답 지연을 관찰했고, 실제 재조회에서는 시설 10곳을 받았습니다. [디자인 검토와 캡처](DESIGN_REVIEW.md) · [사용자 흐름 기록](evidence/workflows.json)

## 수정 후 재검증

| 발견 사항 | 조치 | 재검증 |
| --- | --- | --- |
| 지명 조회를 마치고 곧바로 시설을 검색하면 서로 다른 제공자의 호출이 한 제한을 공유할 수 있었습니다. | 제공자별 요청 간격을 분리하고 같은 요청의 중복 호출을 합쳤습니다. | 지명→시설 선택 브라우저 경로, 캐시·API 429·503 통합 테스트 통과. |
| WebKit에서 대화상자 닫기와 포커스 복귀의 타이밍이 달랐습니다. | 닫힌 상태와 실제 트리거에 포커스가 돌아왔는지를 명시적으로 확인하도록 수정했습니다. | 최종 3개 엔진에서 Escape 복귀, 5개 화면 axe, 예외 검사 통과. |
| 개발 DB를 운영 모드로 전환할 때 기존 체험 세션도 배제할 필요가 있었습니다. | 운영 모드에서 체험용 세션 사용과 신규 발급을 차단했습니다. | 기존 개발 체험 쿠키를 운영 서버에서 거부하는지 별도 스모크 검사했습니다. |

## 다시 실행하기

프로젝트 루트에서 Node.js 24.12 이상과 npm이 필요합니다. 아래 브라우저 명령은 PowerShell 예시입니다. 테스트 서버와 계정은 실행 시 격리된 상태로 생성됩니다.

```powershell
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit
$env:QA_CHANNEL = ''
$env:QA_BROWSER = 'chromium'
npm run e2e
$env:QA_BROWSER = 'firefox'
npm run e2e
$env:QA_BROWSER = 'webkit'
npm run e2e
npm audit
```

실제 Overpass 스모크를 재현할 때만 Chromium 실행 직전 QA_LIVE_MAP을 1로 설정합니다. 네이티브 DB 실행 시 PETWORLD_TEST_DATABASE에 **이름이 _test 또는 _tests로 끝나는 전용 빈 데이터베이스** 연결 문자열을 설정한 후 node --test tests/integration.test.ts를 실행합니다. API와 SQL 테스트가 테스트용 데이터를 쓰므로 운영 DB를 사용하지 않습니다. [환경설정](DEPLOYMENT.md)

## 남은 검증

- **BLOCKED** — Google 동의, 정상 콜백, 실계정 재로그인, 다른 실기기의 동일 계정 복원. 실제 Google OAuth 웹 클라이언트가 필요합니다.
- **BLOCKED** — 외부 도메인 HTTPS, 운영 프록시, 관리형 Supabase DB 및 운영 환경 백업 복구. 로컬 HTTP와 네이티브 DB 결과는 위 표에만 반영했습니다.
- **NOT RUN** — 실물 iOS/Android 위치·파일 선택기, 수동 스크린리더·200% 확대·OS 큰 글꼴, 실제 사용자 장기 부하. WebKit 자동화는 iPhone Safari 실기기 테스트와 다른 환경입니다.
- **범위** — 서버와 UI의 일부 동적 JSON 경계에는 TypeScript의 any가 남아 있습니다. strict 타입 검사와 적용된 린트 규칙 통과는 모든 런타임 자료 구조의 정적 보증을 의미하지 않습니다. P2와 전체 영어판은 제공 범위에 포함되지 않았습니다.

[요구사항별 판정](REQUIREMENTS_TRACEABILITY.md) · [운영 전 확인할 설정](DEPLOYMENT.md)
