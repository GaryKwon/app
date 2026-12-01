# PetWorld의 Vercel 배포

지정 저장소는 [GaryKwon/app](https://github.com/GaryKwon/app), Vercel 프로젝트는 [your-team/petworld](https://vercel.com/your-team/petworld)이다. 계정에서 Hobby 플랜과 프로젝트 도메인 `example.com`을 확인했다. 도메인 할당과 실제 서비스 공개는 별도 단계다.

## 운영 설정

| Production 변수 | 설정 |
| --- | --- |
| APP_ORIGIN | `https://example.com` |
| GOOGLE_CLIENT_ID | Google Auth Platform 웹 애플리케이션용 OAuth 클라이언트 ID |
| GOOGLE_CLIENT_SECRET | 같은 클라이언트의 Secret. Vercel Production의 Secret으로 저장한다. |
| DATABASE_URL | 이 앱 전용 UTF-8 PostgreSQL의 TLS 연결 문자열. PgBouncer를 사용하면 세션 또는 트랜잭션 풀을 사용한다. DB 소유 역할은 스키마, 제한된 멤버 역할 생성 및 역할 부여 권한이 필요하다. |
| MAP_USER_AGENT | 운영 연락 경로를 포함한 앱 식별자. 이 프로젝트의 GitHub Issues 주소로 설정했다. |

Google의 승인된 리디렉션 URI는 `https://example.com/auth/callback`이다. `openid profile`을 요청하며 앱은 Google의 계정 식별자만 보관한다. 앱이 Google Testing 상태이면 OAuth 동의 화면의 테스트 사용자에 사용할 계정을 등록한다. [Google 설정](https://developers.google.com/identity/openid-connect/openid-connect) · [환경변수 설정](https://vercel.com/your-team/petworld/settings/environment-variables)

이 프로젝트용 Neon 통합은 Vercel Marketplace에서 `free_v3` 플랜, 미국 동부 리전, Production 전용으로 구성한다. 설치 시 표시되는 Neon·Marketplace 약관 검토는 계정 소유자가 진행한다. 동의 후 연결하면 Vercel이 DB 접속 정보를 주입한다. 별도 PostgreSQL을 연결할 때는 운영 계정에 전용 빈 DB를 만들고 `DATABASE_URL`을 설정한다. [Neon 무료 플랜](https://neon.com/docs/introduction/plans) · [Neon 통합](https://vercel.com/marketplace/neon) · [Vercel Hobby](https://vercel.com/docs/plans/hobby)

## 빌드와 공개

1. 저장소 루트에서 `npm ci`, `npm run verify`, `npm run build:vercel`을 실행한다. 플랫폼 빌드는 Node.js 24.x와 npm 잠금 파일을 사용한다.
2. Vercel 프로젝트의 Root Directory는 저장소 루트, 프레임워크는 Other다. `vercel.json`의 빌드가 HTML·CSS·브라우저 자산과 Node 서버 함수를 Build Output API v3 형식으로 생성한다. Sharp 네이티브 모듈은 운영용 Linux 빌드에서 설치된다. Windows에서 만든 함수 디렉터리를 운영으로 업로드하지 않는다. [Build Output API](https://vercel.com/docs/build-output-api)
3. Git 통합은 `GaryKwon/app`의 `main`만 Production에 연결한다. Preview에는 별도 DB와 별도 OAuth 원점을 사용한다. Git 연결 시 Vercel GitHub 앱의 접근 범위는 이 저장소만 선택한다.
4. 운영 키가 설정된 후 같은 Git 커밋의 운영 빌드를 스테이징하고 페이지와 API를 확인한다. 도메인에서 로그인 → 펫 등록 → 접종과 첨부 저장 → 로그아웃 → 같은 계정의 새 브라우저에서 다시 로그인하여 조회 → 다른 계정의 비공개 기록 접근 차단까지 확인한다. 브라우저 위치 요청 거부 후 직접 지역 입력도 확인한다.
5. 롤백은 Vercel Deployments에서 이미 검증한 이전 배포를 복원한다. 함수 롤백으로 DB 변경이 되돌아가지는 않는다. 새 마이그레이션 전에는 보호된 위치에 DB 백업을 저장하고 별도 DB에서 복원 검증을 한다. [배포와 롤백](https://vercel.com/docs/deployments)

## 서버리스 환경 차이

Vercel Functions 요청 본문 한도 안에서 base64 파일과 폼을 함께 보낼 수 있도록 Vercel 사진 업로드 상한은 3 MiB, 로컬은 10 MiB로 표시한다. 여러 사진이 있는 계정 내보내기는 인증된 요청으로 사진을 하나씩 받아 브라우저에서 JSON을 완성한다. 공개 크롤러가 민감한 페이지에 접근하지 않도록 API는 요청마다 세션과 공개 범위를 검증한다. 지도 공급자 호출은 운영 DB에서 호출 간격을 조정한다. 해당 테이블에는 제공자 이름과 마지막 호출 시각만 저장한다. [Vercel Functions 한도](https://vercel.com/docs/functions/limitations) · [Nominatim 정책](https://operations.osmfoundation.org/policies/nominatim/)

운영 함수는 지속형 DB·HTTPS 원점·Google 클라이언트 설정을 요구한다. 조건이 충족되지 않으면 시작 단계에서 종료한다. 로컬 체험 계정은 Vercel에서 비활성화한다.

