# PetWorld · 펫월드

반려동물의 미니홈피에 일기와 사진을 남기고, 건강 기록과 수의사가 정한 접종 날짜를 관리하는 한국어 웹 앱입니다. 데스크톱에서는 책 속 두 페이지를, 휴대폰에서는 가로 탭과 한 페이지를 사용합니다.

![실행 중인 데모 홈](docs/screenshots/desktop-01-landing.png)

## 실행

Node.js **24 LTS(24.12 이상)**과 npm이 필요합니다. Windows에서는 압축을 푼 `petworld` 폴더에서 실행하세요. 검증 환경은 Node 26.13과 npm 11.20입니다.

```powershell
Copy-Item .env.example .env
npm.cmd ci
npm.cmd run build
npm.cmd start
```

macOS/Linux에서는 첫 줄을 `cp .env.example .env`로, `npm.cmd`를 `npm`으로 바꿉니다. 브라우저에서 [미니홈피](http://127.0.0.1:4173/)를 엽니다. 첫 실행은 서버의 `.data`에 PostgreSQL 데이터 디렉터리와 스키마를 만듭니다. 이후 실행은 같은 디렉터리를 사용합니다.

- **둘러보기**에서는 보리의 가상 프로필을 열 수 있습니다. 기록과 사진은 데모로 표시합니다.
- **로그인 → 로컬 체험 계정으로 시작**은 자기 컴퓨터에서 실제 서버 저장을 시험하는 방법입니다. 닉네임 → 첫 펫 등록 → 접종 기록 추가 → 수의사 지정 다음 예정일 → 캘린더 순서로 확인하세요. 세션이 만료되거나 로그아웃하면 기존 체험 계정으로 돌아갈 수 없습니다. 중요한 기록에는 Google 계정을 사용하세요.
- **Google 로그인**은 실제 OpenID Connect 인증입니다. Google Cloud에서 Web application 유형 OAuth 클라이언트를 만들고 승인된 리디렉션 URI를 `http://127.0.0.1:4173/auth/callback`으로 등록합니다. 테스트 상태의 외부 앱은 로그인할 계정을 테스트 사용자에 추가합니다. 서버의 `.env`에 `GOOGLE_CLIENT_ID`와 `GOOGLE_CLIENT_SECRET`을 채운 뒤 재시작하세요. 브라우저에는 비밀키를 넣지 않습니다. 서버의 `APP_ORIGIN`과 실제 접속 주소가 같아야 합니다. [Google 공식 설정](https://developers.google.com/identity/openid-connect/openid-connect)
- **서버 PostgreSQL 또는 Supabase**를 사용하려면 UTF8 전용 빈 데이터베이스의 직접 연결 또는 session pooler 연결 문자열을 서버의 `DATABASE_URL`에 지정하세요. 같은 앱과 SQL을 사용합니다. 이 구성은 앱 서버에서 Google 콜백을 처리하고 사진도 PostgreSQL에 저장하므로 Supabase Auth provider 설정이나 Storage bucket 생성은 필요하지 않습니다. 운영 전 복구 연습, TLS, DB 권한 등 세부 절차는 [배포 가이드](docs/DEPLOYMENT.md)에 있습니다.

## 사용 가능한 기능

| 화면 | 할 수 있는 일 |
| --- | --- |
| 미니홈피·설정 | 펫 등록·전환·수정·보관·삭제, 프로필 사진, 공개 범위와 미리보기, 계정 시간대, 인앱 알림 기간 |
| 다이어리·사진첩 | 일기 및 초안, 사진과 태그, 날짜·제목 검색, 앨범 생성·이름 변경·삭제, 사진 확대·다운로드, 공개 범위 |
| 건강·산책 | 체중 kg/lb와 추이, 진료·처치·비용, 투약 지시 및 투여, 알레르기, 수동 산책 시간·거리 |
| 예방접종·캘린더 | 실제 접종일과 병원·제품·차수·로트, 비공개 증빙, 다음 일정·D-day·오늘·기한 초과, 완료·취소, CSV·인쇄 |
| 주변 탐색 | 동의 기반 위치, 지역명 또는 지도 중심 검색, 반경·유형, 거리순 시설·지도 마커, 즐겨찾기, 오류와 재시도 |
| 미니룸 | 직접 그린 방 3종·소품 12종, 캐릭터, 5색 표지, 포인터 또는 좌표 입력, 뒤집기·실행 취소·재실행·저장 |
| 친구펫 | 정확한 공개 펫 이름·slug 검색, 친구 요청·수락·해제·차단, 방명록 수정·삭제·신고, 하루 방문 집계 |
| 내 데이터 | 자기 펫·기록·일정·사진 JSON 내보내기, 계정 영구 삭제 |

접종 이력 삭제 시 그 이력이 만든 미완료 다음 일정은 취소됩니다. 그 이력으로 완료 처리했던 일정은 다시 예정 상태가 됩니다. 모든 수정은 한 DB 트랜잭션에서 수행됩니다. 건강·접종·위치 데이터는 공개 미니홈피의 조회 목록에서 제외됩니다.

## 검증

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run e2e
npm.cmd run workflows
npm.cmd run design
```

E2E 기본값은 설치된 Google Chrome입니다. Chrome이 없으면 `npx.cmd playwright install chromium` 후 PowerShell에서 `$env:QA_CHANNEL=''`을 설정하세요. 다른 엔진 및 라이브 지도 요청의 실행법은 [QA 보고서](docs/QA_REPORT.md)에 있습니다. 통합 테스트는 메모리 DB와 별도 임시 디렉터리를 사용합니다.

## 산출물

[제품 요구사항](docs/PRD.md) · [아키텍처와 권한](docs/ARCHITECTURE.md) · [SQL 마이그레이션](supabase/migrations/) · [개발 결정](docs/DECISIONS.md) · [구현 현황](docs/IMPLEMENTATION_PLAN.md) · [요구사항 추적표](docs/REQUIREMENTS_TRACEABILITY.md) · [연구 기록](docs/REPOSITORY_RESEARCH.md) · [라이선스](THIRD_PARTY_NOTICES.md) · [비용·한도](docs/COST_AND_LIMITS.md) · [실제 스크린샷](docs/screenshots/) · [검증 원자료](docs/evidence/)

Vercel 운영 대상은 무료 Hobby의 your-team/petworld입니다. 운영용 Google 클라이언트 및 전용 PostgreSQL 연결 방법, 비용 범위와 검증 절차를 제공합니다. [Vercel 배포 안내](docs/VERCEL_RELEASE.md) · [저장소 전체 재검증](docs/REPOSITORY_REAUDIT.md) · [보안 수정 및 검증](docs/SECURITY_REVIEW.md)

