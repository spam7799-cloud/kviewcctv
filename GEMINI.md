# Gangwon Live CCTV & Weather (`gangwon-cctv`) 프로젝트 규칙

이 문서는 강원도 겨울 도로·설경·스키장·산악·해안 실시간 CCTV 지도 & 날씨 웹서비스(KO/EN)의 설계 원칙과 운영 기준을 정의합니다.

## 1. 핵심 아키텍처 원칙
- **월 0원 무료 인프라:** Cloudflare Pages(정적 호스팅) + GitHub Actions(정기 수집·헬스체크·기상 갱신)만으로 운영한다.
- **제로 외부 빌드 의존성 지향:** Node.js 20+ 내장 ESM(`fetch`, `fs/promises`, `http`)을 활용해 빠르고 안정적인 정적 사이트 생성(`dist/`)을 유지한다.
- **전국 확장 가능한 평탄한 스키마:** 초기 MVP는 강원도 핵심 겨울 거점 중심이지만, `data/cameras.json`은 전국 시/도 확장이 가능한 평탄한 배열 구조를 유지한다.

## 2. 비목표 (구현 금지)
- 자체 비디오 프록시 또는 리트랜스코딩/스트리밍 서버 구축 금지
- 백엔드 데이터베이스(RDS/MongoDB/Supabase 등) 및 사용자 로그인/커뮤니티 기능 구현 금지
- 유료 쿼터 리스크가 있는 카카오/네이버 지도 API 사용 금지 (Leaflet + OSM/지형/VWorld 무료 타일만 사용)

## 3. 성능 및 재생 원칙
- **자동 다중 재생 금지:** 지도 화면 진입 시 어떤 영상도 자동 재생하지 않는다.
- **클릭 시 지연 로드:** 마커 클릭으로 상세 모달/드로어가 열렸을 때만 `hls.js`를 동적 로드하거나 YouTube 공식 `iframe`을 마운트하며, 닫힐 때 즉시 인스턴스를 해제한다.
- **Mixed Content 차단 예방:** HTTPS 페이지에서 차단되는 `http://` 스트림은 사전 제외하거나 `playbackSupport: "external"`로 분리한다.

## 4. 헬스체크 및 노출 원칙
- 단순 `HTTP 200 OK`만 신뢰하지 않고 HLS(`#EXTM3U` + 세그먼트 응답 200/206) 및 YouTube Live(`oEmbed 200` + `isLive` 메타데이터)를 실제 검증한다.
- **플래핑 방지:** 1회 실패 시 `consecutiveFailures + 1`만 기록하고, **2회 연속 실패 시** `status: "offline"`으로 전환한다. 1회라도 정상 응답 시 `consecutiveFailures: 0`, `status: "online"`으로 복구한다.
- 지도 화면은 기본적으로 `status === "online"`인 카메라만 표시한다(`온라인 카메라만 보기` 기본 ON).

## 5. SEO 및 다국어 규칙
- 국문 상세 페이지: `/cam/{slug}/` (전체 카메라 생성)
- 영문 상세 페이지: `/en/cam/{slug}/` (`isFeaturedEn === true`인 외국인 인기 명소 20~30곳만 생성)
- 모든 정적 페이지에 최신 기상 요약(`data/weather.json`), 주변 가까운 카메라 4곳(거리 km), `canonical`, `hreflang`(KO↔EN), JSON-LD(`Place` + `VideoObject`), 출처 표기, `sitemap.xml`, `robots.txt`를 자동 생성한다.

## 6. 버전 관리, 변경 일지 및 롤백 영구 규칙
이 프로젝트의 모든 향후 작업에서는 아래 버전 관리 및 보안 규칙을 자동으로 준수한다.

1. **`CHANGELOG.md` 선행 업데이트:** 의미 있는 기능 추가·수정·보안 개선이나 배포 전에는 반드시 프로젝트 루트의 `CHANGELOG.md`를 먼저 업데이트한다. 시맨틱 버저닝(`v0.x.0`)과 카테고리(`[추가]`, `[수정]`, `[보안]`, `[데이터/자동화]`)를 사용해 한글로 간결하게 기록한다.
2. **한글 Git 커밋 컨벤션:** 작업 단위가 끝날 때마다 변경 내용을 일반인도 이해하기 쉬운 한글 커밋 메시지로 명확히 기록한다. 접두어는 `feat:`, `fix:`, `chore:`, `docs:`를 사용한다. (예: `feat: 기상청 초단기실황 API 연동 및 Open-Meteo 폴백 보강`)
3. **마일스톤 Git 태그(`v0.x.0`) 및 안전한 롤백:** MVP 완성, ITS API 실제 연동, 첫 Cloudflare Pages 배포 등 주요 마일스톤에서는 Git 태그(`v0.1.0`, `v0.2.0` 등)를 제안하거나 생성한다. 이전 안정 버전으로 롤백할 때는 커밋 히스토리를 파괴하는 `git reset --hard` 대신 히스토리가 보존되는 `git revert` 또는 태그 기준 복원(`git checkout v0.x.0 -- .` 후 새 커밋)을 우선 사용하며, 실행 전 대상 태그와 변경 범위를 먼저 요약 보고한다.
4. **커밋 전 민감 파일 및 키 유출 점검 필수:** 모든 `git commit` 실행 전 `git status` 및 `git diff --cached`를 확인해 `.env`, `.env.*`, `dist/`, 실제 API 키 문자열(`VWORLD_API_KEY`, `KMA_API_KEY`, `ITS_API_KEY`, `CLOUDFLARE_ANALYTICS_TOKEN`)이 스테이징되지 않았는지 반드시 검증한다. `.env.example`에는 항상 빈 템플릿만 유지한다.

## 7. 무인 운영 감시·검색엔진·접속기록 분석 정책
- **검색엔진 소유 확인:** `NAVER_SITE_VERIFICATION` 등 검색엔진 소유 확인 메타태그는 환경변수(`GitHub Variables` + `.env`)로 주입해 모든 정적 페이지에 자동 유지한다.
- **배포 후 무인 감시:** `healthcheck.yml` 배포 직후 `scripts/site-monitor.mjs`를 자동 실행하고, 이상 시 `site-alert` 이슈 자동 생성(이메일 알림)·복구 시 자동 종료를 유지한다.
- **접속기록 분석:** 로컬 `.env`의 읽기 전용 `CLOUDFLARE_ANALYTICS_TOKEN`과 `npm run analytics`(`scripts/cf-analytics.mjs`)로 트래픽·유입 경로·Core Web Vitals를 수시 점검한다.
