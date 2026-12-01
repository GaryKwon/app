# 배포 전 보안 및 회귀 재검증

2026-11-30, 미국 태평양 시간. 소스·SQL·브라우저와 배포 패키지를 검사했다.

| 검토 영역 | 반영한 변경과 검증 |
| --- | --- |
| 소유권과 친구 공개 | 수락 대기 중인 상대의 친구 전용 미니홈피 주소를 숨긴다. 요청, 차단과 수락이 동시에 처리되어도 동일한 사용자 쌍에 대한 서버 트랜잭션을 직렬화한다. 독립 계정과 비공개 미디어 접근을 PostgreSQL에서 검사했다. |
| 입력과 미디어 | 일반 JSON 요청을 64 KiB로 제한하고 소유자 전용 사진 입력 경로만 상향했다. 인증 확인이 사진 본문 파싱에 앞선다. 확장자·MIME·파일 서명을 대조한 뒤 정지 이미지만 제한된 해상도로 WebP 변환한다. 숫자 필드는 불리언과 빈 배열을 거부한다. |
| 지도 검색 | 외부 서버의 리디렉션을 따르지 않는다. 시간 제한, 압축 해제된 응답 2 MiB 한도, 좌표 범위와 응답 수 검사를 적용했다. 서버리스 복제본 사이의 외부 요청 간격을 PostgreSQL에서 조정한다. |
| 인증과 복원 | Google의 코드 교환, PKCE S256, state·nonce 검증, 서명 검사를 사용한다. 브라우저 뒤로 가기로 복원된 화면은 세션을 다시 조회한다. 운영 함수는 로컬 체험 세션을 허용하지 않는다. |
| 지속성과 배포 | 동시 콜드 스타트의 초기 마이그레이션을 DB 잠금으로 직렬화했다. Vercel에서는 로컬 파일 DB로 대체하지 않는다. 운영 함수 패키지와 독립 PostgreSQL 19로 마이그레이션 및 HTTP 응답을 확인했다. |
| 공급망 | npm audit에 보고된 취약점 0건. 잠금 항목 249개를 레지스트리 배포 해시와 대조했다. 설치된 패키지 197개 서명, 81개 출처 증명을 검증했다. OSV에 조회한 249개 버전에서도 보고된 취약점은 0건이었다. |

[서비스 통합 검사](evidence/local-reaudit.txt) · [실제 PostgreSQL 검사](evidence/postgres-reaudit.txt) · [운영 함수 검사](evidence/vercel-runtime.txt) · [Linux x64 Vercel CLI 빌드](evidence/vercel-linux-build.txt) · [npm audit](evidence/npm-reaudit.json) · [서명 검증](evidence/npm-signature-reaudit.txt) · [레지스트리 및 OSV 응답](evidence/reaudit-registry-osv.json) · [저장소 재검증](REPOSITORY_REAUDIT.md)

실제 Google 계정 왕복 인증에는 운영 OAuth 설정과 계정 소유자의 동의가 필요하다. 지도의 공개 데이터 범위, 실물 휴대전화의 권한 UI, 장기간 운영 중의 메모리 사용 추세는 로컬 자동화가 검증한 범위를 벗어난다.


