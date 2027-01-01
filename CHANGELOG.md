# 변경 일지 (CHANGELOG)

이 문서는 `gangwon-cctv`(강원도 실시간 CCTV 지도 & 날씨 웹서비스)의 모든 주요 변경 사항을 [시맨틱 버저닝(Semantic Versioning)](https://semver.org/lang/ko/) 기준으로 기록합니다.

---

## [v2.0.3] - 2027-01-02 (프로젝트 규칙 정합성·보안·완료 게이트 보강)

### [문서/운영 규칙]
- **`GEMINI.md` 보안·파이프라인·완료 게이트 보강** (`GEMINI.md`): 규칙 문서 내 운영자 개인 이메일 ID 문자열 제거·일반화, 2시간 GitHub Actions 자동화·`/api/live-streams` Worker 계약 보존 및 완료 전 `npm run build`·민감 키·다국어 혼입 0건 검증 기준 추가
- **조건부 규칙 보강** (`.agents/rules/streaming-and-healthcheck.md`, `.agents/rules/release-and-seo.md`): `npm run collect` 시 수동 큐레이션 보존 규칙, 전체 색인 URL 보존 확장, 정적 HTML·CLS 방어 항목 추가 및 `description` 중복 제거

### [변경된 주요 파일]
- `GEMINI.md`, `.agents/rules/streaming-and-healthcheck.md`, `.agents/rules/release-and-seo.md`, `CHANGELOG.md`

---

## [v2.0.2] - 2027-01-01 (에이전트 규칙 다이어트 및 조건부 로딩 분리)

### [문서/운영 규칙]
- **`GEMINI.md` 경량화 및 v2.0 최신화** (`GEMINI.md`): 매 턴 상시 주입되는 프로젝트 규칙을 41줄 → 10줄 핵심 원칙(월 0원 인프라·구현 금지·보안·버전 관리)으로 압축하고 `Kviewmap` v2.0 기준으로 현행화
- **상세 규칙 조건부 로딩 분리** (`.agents/rules/streaming-and-healthcheck.md`, `.agents/rules/release-and-seo.md`): 영상 Click-to-Load·Soft-Fail 헬스체크·캐시 폴백 규칙과 다국어 SEO·URL 보존·감시·롤백 규칙을 `trigger: model_decision` 파일로 분리해 일반 코딩 턴의 토큰 소모 절감

### [변경된 주요 파일]
- `GEMINI.md`, `.agents/rules/streaming-and-healthcheck.md`, `.agents/rules/release-and-seo.md`, `CHANGELOG.md`

---

## [v2.0.1] - 2027-01-01 (모바일 390px UI 겹침·헤더·상세 카드 잘림 긴급 수정)

### [모바일 UX 수정]
- **홈 시작화면 상단 겹침 해소** (`src/styles/main.css`): `.hero-top-bar`를 일반 플렉스 흐름(`position: relative`)으로 전환해 모바일에서 로고·언어 선택기와 요약 배지가 겹치지 않도록 수정
- **공통 헤더 2단 정렬 정리** (`src/styles/main.css`): `.header-inner`에 `flex-wrap: wrap` 및 `.live-pill` `white-space: nowrap`을 적용해 모바일에서 `LIVE 85 / 전체 130` 배지와 4항목 네비게이션(`지도 · 오늘의 추천 · 가이드 · 즐겨찾기`)이 깔끔하게 2단 배치되도록 개선
- **상세 페이지 우측 잘림 해결** (`src/styles/main.css`): `.detail-layout > *` 및 `.panel`에 `min-width: 0; max-width: 100%`을 적용해 모바일 390px 폭에서 카드 텍스트가 우측으로 밀려 잘리는 현상 제거
- **지도 하단 바 위치 보정** (`src/styles/main.css`): 모바일 `.map-float-bl`을 Leaflet 크레딧 위로 올려(`bottom: 24px`) 버튼 간격과 가독성 개선

### [변경된 주요 파일]
- `src/styles/main.css`, `CHANGELOG.md`

---

## [v2.0.0-pr] - 2026-12-31 (`feat/kviewmap-v2-ux` PR — 비수익화 UX · 신뢰성 · 무료 핵심 기능 개편)

### [Phase 1: 신뢰성 · 단일 소스화 · 301 슬러그]
- **거점 수·LIVE 수 단일 집계** (`src/lib/spot-utils.mjs`, `scripts/build.mjs`, `src/templates/layout.mjs`):
  - 홈·헤더·전체 목록·상세·가이드 등 모든 페이지(KO/EN/ZH-TW)가 `computeSiteCounts()` 단일 헬퍼에서 계산된 동일한 거점 수·LIVE 수를 표시하도록 통합
- **별보기 점수 공식 투명화 & 한 줄 결론 단일 판정** (`src/lib/spot-utils.mjs`, `src/templates/cam-page.mjs`):
  - `구름량 45% + 빛공해(Bortle) 25% + 달 밝기 20% + 습도·풍속 10% (강수 감점)` 계산 가중치를 UI에 공개하고, 점수와 한 줄 결론이 항상 동일한 판정 함수(`evaluateSpotVerdict`)에서 생성되도록 통일
- **LIVE 배지 판정과 영상 Click-to-Load 분리** (`src/client/cam-player.js`, `src/templates/cam-page.mjs`):
  - 상세 페이지 자동재생을 제거해 사용자가 누른 뒤 로드(Click-to-Load)하도록 전환하고, 영상 미제공/오프라인 거점은 `영상 없음` 표시와 함께 **가장 가까운 정상 LIVE CCTV 3곳**을 자동 노출
  - 모든 기상·영상 카드에 출처·갱신 시각(KST)과 도로 참고용 면책 문구 일관 적용
- **숫자 ID 전용 슬러그 13개 설명형 전환 & 301 리다이렉트** (`src/lib/spot-utils.mjs`, `src/worker/index.js`, `dist/_redirects`):
  - 기존 설명형 슬러그 117개는 그대로 보존하고, 숫자 ID만 쓰이던 13개 경로(`/cam/1/` ~ `/cam/4-2/`, `/en/cam/115115/`)만 설명형 슬러그로 전환하고 Worker + `_redirects` 301 영구 리다이렉트 적용

### [Phase 2: 화면 구조 개편 · 무료 핵심 기능 3종]
- **4항목 상단 네비게이션 & 홈 개편** (`src/templates/layout.mjs`, `src/templates/map-page.mjs`):
  - 상단 메뉴를 **`지도 · 오늘의 추천 · 가이드 · 즐겨찾기`** 4개 핵심 항목으로 단순화하고, 긴 130곳 전체 목록은 전용 `/spots/`(`/en/spots/`) 페이지로 분리
  - 홈 상단에 검색창 + 4개 카테고리 퀵 버튼(`도로/별보기/해변/스키`), 중단 시즌 배너 1개 + **`오늘의 추천 3곳`** 배치, 모바일(390px)에서는 지도 스타일 전환을 1개 팝오버 버튼으로 압축해 지도 가림 최소화
- **상세 페이지 5단계 순서 정리** (`src/templates/cam-page.mjs`):
  - `결론 한 줄 → 영상(Click-to-Load) → 현재 날씨 & 별보기 5일 예보 → 주차·접근·준비물(미확인 거점은 [확인 필요] 명시) → 주변 거점 & 관련 가이드` 순으로 재구성
- **무로그인·무DB 신규 기능 3종 추가** (`src/templates/feature-pages.mjs`, `src/client/favorites.js`, `src/data/corridors.mjs`):
  - **`오늘 밤 별보기 순위`** (`/stargazing/`, `/en/stargazing/`): 오늘 밤 점수·최적 시간대 순위 + 선택적 내 위치 거리 계산(거부 시 안전 폴백)
  - **`즐겨찾기`** (`/favorites/`, `/en/favorites/`): `localStorage` 기반 거점 저장/해제/목록 관리
  - **`구간별 CCTV 모아보기`** (`/routes/`, `/en/routes/`): 영동·서울양양·동해안·고갯길/스키·부산·서울 축별 CCTV 순차 확인 MVP

### [Phase 3: 성능 · 캐시 폴백 · 문서화]
- **클라이언트 마지막 정상 캐시 폴백 & 뷰포트 마커 컬링** (`src/client/map-app.js`):
  - `localStorage` 마지막 정상 스냅샷 저장 및 네트워크 실패 시 `"마지막 캐시 기준 (YYYY-MM-DD HH:MM)"` 안내와 함께 자동 복구, Leaflet `removeOutsideVisibleBounds: true` 적용
- **향후 로드맵 메모 추가** (`docs/FUTURE_ROADMAP.md`): 실시간 경로 탐색 연동 및 알림 기능 보류 설계 메모 정리

### [변경된 주요 파일]
- `src/lib/spot-utils.mjs`, `src/data/corridors.mjs`, `src/templates/feature-pages.mjs`, `src/client/favorites.js`, `src/templates/layout.mjs`, `src/templates/map-page.mjs`, `src/templates/cam-page.mjs`, `src/templates/guide-page.mjs`, `src/templates/info-pages.mjs`, `src/templates/zh-tw-pages.mjs`, `src/client/cam-player.js`, `src/client/map-app.js`, `src/worker/index.js`, `src/data/en-featured-overrides.mjs`, `src/styles/main.css`, `scripts/build.mjs`, `docs/FUTURE_ROADMAP.md`, `CHANGELOG.md`

---

## [v0.9.5] - 2026-12-31 (신정 해돋이 대비 도로 CCTV 77대 토큰 긴급 갱신 및 Worker 3권역 분할 최적화)

### [안정성·긴급 복구]
- **도로 CCTV 77대 HLS 401 만료 긴급 복구** (`data/cameras.json`):
  - 해외 엣지 타임아웃으로 `static-fallback` 전환 시 만료된 정적 토큰(HTTP 401)이 내려가던 문제를 해소하기 위해 국내에서 `npm run collect`로 전체 77대 ITS HLS 스트림 토큰을 최신화 (`77/77 HTTP 200` 검증)
- **Cloudflare Worker `/api/live-streams` 3권역 분할 조회** (`src/worker/index.js`):
  - `ex` 전국 단일 조회(4,700+건 대용량)로 인해 해외 엣지(`HKG`/`NRT`)에서 15초 타임아웃이 발생하던 문제를 강원·서울·부산 3개 소형 바운딩 박스 + 강원 국도 1개 병렬 조회(타임아웃 20초)로 경량화
- **신정 해돋이 트래픽 폴백 PR #7 통합 반영** (`src/client/cam-player.js`, `src/client/map-app.js`):
  - 상세 페이지 `/api/live-streams` 4초 타임아웃, iOS Safari 네이티브 HLS `video.onerror` 폴백, 지도 `weather.json` 실패 격리 포함

### [변경된 주요 파일]
- `src/worker/index.js`, `data/cameras.json`, `src/client/cam-player.js`, `src/client/map-app.js`, `CHANGELOG.md`

---

## [fix/sunrise-health-check] - 2026-12-30 (신정 해돋이 트래픽 대비 API 지연·실패 폴백 보강)

### [안정성·폴백]
- **상세 페이지 실시간 스트림 연결 블로킹 및 iOS Safari 폴백 보강** (`src/client/cam-player.js`):
  - `/api/live-streams` 조회에 `4초` `AbortController` 타임아웃을 적용해 ITS 상류 지연 시에도 기존 `streamUrl`로 즉시 HLS 재생이 시작되도록 개선
  - iOS Safari 네이티브 HLS(`application/vnd.apple.mpegurl`) 경로에 `video.onerror` 폴백 핸들러를 연결해 스트림 오류 시 재시도·공식 출처 버튼이 정상 노출되도록 보강
- **지도 초기 로딩 시 기상 데이터 실패 격리 및 타임아웃 적용** (`src/client/map-app.js`):
  - `weather.json` 일시 실패 시 예외가 전파되어 130개 CCTV 마커 전체가 비어 보이던 리스크를 차단하고, `cameras.json`·`/api/live-streams` 요청에 `fetchWithTimeout`(8~10초) 적용

### [변경된 주요 파일]
- `src/client/cam-player.js`, `src/client/map-app.js`, `CHANGELOG.md`

---

## [v0.9.4] - 2026-12-29 (배포 직후 기상 갱신 오탐 방지 및 `/favicon.ico` 404 제거)

### [안정성·운영]
- **배포 직후 `weather.json` 엣지 전파 레이스(Issue #5 오탐) 방지** (`.github/workflows/healthcheck.yml`, `scripts/site-monitor.mjs`):
  - `wrangler deploy` 완료 직후 스모크 테스트 실행 전 `10초` 엣지 전파 대기(`sleep 10`) 추가
  - `scripts/site-monitor.mjs`의 `weather.json` 신선도 점검에 최대 3회(5초 간격) 재시도 및 고유 쿼리 캐시 우회 적용
- **`/favicon.ico` 404 제거** (`src/worker/index.js`):
  - 브라우저·크롤러의 기본 `/favicon.ico` 요청을 로고 SVG(`200 OK`, `Cache-Control: public, max-age=86400`)로 직접 응답해 불필요한 404 로그를 줄임

### [변경된 주요 파일]
- `.github/workflows/healthcheck.yml`, `scripts/site-monitor.mjs`, `src/worker/index.js`, `CHANGELOG.md`

---

## [v0.9.3] - 2026-12-28 (번체 중문 `?lang=zh-TW` 전체 UI 전환 누락 수정 및 부산 직행 줌인 동기화)

### [디자인·다국어 UI]
- **지도 전체 플로팅 UI·언어 선택기 번체 중문/영문 완전 동기화** (`src/client/map-app.js`):
  - 우상단·시작화면 언어 선택기(`.lang-switcher-group`)에서 `?lang=zh-TW` 진입 시 `KO`가 아닌 **`繁中`/`繁體中文`**이 활성화되도록 수정 (`?lang=en` 시 `EN` 활성화)
  - 상단 `홈` → `首頁`, 2행 거점 유형 퀵 필터(`전체`, `도로 CCTV`, `공식 라이브`, `공식 웹캠`, `날씨·별보기`), 하단 바(`지역 이동` → `區域跳轉`, `지도 스타일` → `地圖樣式`, `가이드` → `釜山攻略` 및 `/zh-tw/guide/busan-live-weather-guide/` 링크), 팝오버 항목 전체, 밤하늘 범례까지 네트워크 응답 전 즉시 전환되도록 개선
  - 드로어(`official_link`, `weather_spot`, 날씨 상태·강수·출처, 별보기·5일 예보·추천 시즌 카드, 로딩 문구, 빈 라이브 안내, 마커 툴팁) 내 `isZh` 시 한글로 떨어지던 폴백을 전부 번체 중문으로 교정
- **`?region=busan` 진입 즉시 줌인 동기화** (`src/client/map-app.js`):
  - `enterMapView()` 내 동기 `map.invalidateSize({ animate: false })` 적용 및 `?region=` 진입 시 `immediate: true`로 이동해 `釜山` 칩 활성화와 부산 상세 카툰 오버레이가 레이스 없이 즉시 표시되도록 수정

### [변경된 주요 파일]
- `src/client/map-app.js`, `CHANGELOG.md`

---

## [v0.9.2] - 2026-12-28 (외부 오연결·깨진 링크 4종 교정 및 위장 200 오류 감지 도입)

### [링크 교정·콘텐츠]
- **국립공원공단 7곳 오연결 교정** (`data/curated-sources.json`, `data/cameras.json`):
  - 비밀번호 찾기 페이지로 바뀌어 있던 `menuNo=7020112`를 실제 국립공원 실시간 영상 포털(`menuNo=8000168`)로 전면 교체 (설악산 소공원·대청봉, 오대산 월정사, 태백산 천제단, 단양 소백산, 무주 덕유산, 북한산 백운대)
- **동해 추암 촛대바위 깨진 공식 링크 교정** (`data/curated-sources.json`):
  - TLS 인증서 오류 및 404로 이동하던 `dh.go.kr/tour/`를 유효한 공식 안내 사이트인 동해문화관광재단(`https://www.dctf.or.kr/`)으로 교체
- **제주 해변 4곳 HTTPS 유지 공식 링크 전환** (`data/curated-sources.json`, `src/templates/cam-page.mjs`, `src/client/map-app.js`):
  - `http://`로 다운그레이드되던 `bangjae.jeju.go.kr/realtimeinfor/cctv/cctv.htm`을 HTTPS 직행 `200 OK`인 제주특별자치도 교통정보센터 CCTV 지도(`https://www.jejuits.go.kr/jido/mainView.do?DEVICE_KIND=CCTV`)로 교체하고 영문 출처명(`Jeju Traffic Info Center (ITS)`)과 3개 언어 `viewerHint` 갱신

### [헬스체크·알림 안정화]
- **위장 HTTP 200 오류·로그인 페이지 자동 감지 추가** (`scripts/health-check.mjs`):
  - `<title>`·`<h1>~<h3>` 내 `비밀번호찾기`·`아이디찾기`·`프로그램을 실행하는데 문제가 있습니다` 등 HTTP 200을 반환하는 비정상 페이지를 즉시 감지해 차단하고, HTTPS→HTTP 다운그레이드를 로그에 기록
- **휘닉스 평창 해외 CI IP 차단 오탐 해소** (`data/curated-sources.json`, `scripts/health-check.mjs`):
  - 한국 기준 정상(`200 OK`)이나 GitHub Actions 미국 러너에서 지속 차단되던 `phoenix-pyeongchang-ski`에 `allowCiGeoBlock: true`를 명시해 Issue #4 오탐 알림 해소 (실제 404/5xx/오류 페이지 발생 시에는 정상 경보 유지)

### [변경된 주요 파일]
- `data/curated-sources.json`, `data/cameras.json`, `data/health-status.json`
- `scripts/health-check.mjs`, `src/templates/cam-page.mjs`, `src/client/map-app.js`, `CHANGELOG.md`

---

## [v0.9.1] - 2026-12-27 (지도 마우스 드래그·자유 이동 개편 및 전체 카메라 연결 무결성 확보)

### [디자인·지도·드래그 UX]
- **지도 마우스 드래그 방해 요소 완전 제거** (`src/styles/main.css`, `scripts/generate-cartoon-map.mjs`, `src/assets/gangwon-cartoon-map*.svg`):
  - 카툰 SVG(`gangwon-cartoon-map.svg`·`-night.svg`)에서 줌 11~12 확대 시 GPU 래스터화 지연을 유발하던 `feDropShadow` 필터를 전면 제거
  - 상하단 플로팅 바 컨테이너(`.map-float-tl`, `.map-float-tr`, `.map-quick-filter-bar`, `.map-float-bl`, `.map-float-br-stack`) 빈 여백에 `pointer-events: none`을 적용하고 직계 버튼·칩에만 `pointer-events: auto`를 부여해 상단 빈 공간에서도 자유롭게 지도 드래그 가능
  - `.leaflet-image-layer`, `.pill-marker`, `.glass-cluster`에 `user-select: none`, `-webkit-user-drag: none` 적용
- **상단 지역 퀵 점프 칩 자유 드래그 개편 & 카툰 줌 상한(12) 적용** (`src/client/map-app.js`):
  - `전국 | 강원 | 부산 | 제주 | 서울` 칩 클릭 시 타 지역 마커를 지우지 않고 **전국 130곳 마커를 유지한 채 부드럽게 이동**하도록 개선해, 부산·서울·제주 진입 후에도 마우스로 전국 어디든 자연스럽게 드래그 이동 가능
  - `dragend`/`moveend` 이벤트로 뷰포트 중심 지역에 맞춰 상단 지역 칩 하이라이트가 자동 동기화되며, 드롭다운 지역 필터 사용 중에도 화면에 해당 지역 마커가 사라지면 자동으로 전체 보기로 전환
  - 카툰 모드에서 최대 줌을 `12`로 제한(실제 도로/위성 지도는 `18` 복원)해 초대형 SVG 텍스처로 인한 드래그 버벅임 방지 및 관성(`inertia`)·`maxBounds` 설정 보강

### [카메라 연결·안정성]
- **`/api/live-streams` 국도(`type=its`) 타임아웃 해소** (`src/worker/index.js`):
  - 국도 조회를 전국 범위에서 강원 집중 바운딩 박스(`GANGWON_ITS_BBOX`)로 분리하고 타임아웃을 `15초`로 상향해 강원 국도 7대(진부IC·평창IC·용대교차로·한계령·진부령·둔내IC·두문동재) 실시간 HLS 토큰 갱신 복구
- **공식 웹캠 해외 러너 일시 타임아웃 오탐(`fallback`) 방지** (`scripts/health-check.mjs`):
  - 타임아웃을 `12초`로 상향하고 `AbortError` 시 1회 재시도를 추가, `official_link`의 일시 네트워크 지연은 `3회 연속 실패` 시에만 `fallback` 전환되도록 개선 (전체 공식 라이브 8곳 + 공식 웹캠 27곳 **35/35 `online`**)
- **죽은 401 카메라 정리 및 전수 연결 검증** (`data/cameras.json`, `data/health-status.json`, `data/weather.json`):
  - 국토부 ITS API에서 만료된 `[중앙선] 역전평교`(`its-ex-1xsje4e`, HTTP 401)를 재수집으로 제거·교체해 전체 **HLS 77/77 (100% HTTP 200)** 확인
- **자동 배포 워크플로우 안정화** (`.github/workflows/healthcheck.yml`, `scripts/health-check.mjs`):
  - 정기 배포 `timeout-minutes`를 `10분` → `20분`으로 상향하고 공식 라이브·웹캠 점검을 동시 6건 병렬 처리로 단축

### [변경된 주요 파일]
- `scripts/generate-cartoon-map.mjs`, `src/assets/gangwon-cartoon-map.svg`, `src/assets/gangwon-cartoon-map-night.svg`, `src/assets/seoul-cartoon-detail.svg`, `src/assets/seoul-cartoon-detail-night.svg`
- `src/styles/main.css`, `src/client/map-app.js`, `src/worker/index.js`, `scripts/health-check.mjs`
- `data/cameras.json`, `data/health-status.json`, `data/weather.json`, `CHANGELOG.md`

---

## [v0.9.0] - 2026-12-27 (서울 권역 카툰 상세 지도 도입 및 서울 실시간 CCTV 8대 추가 · 총 130곳 확장)

### [디자인·지도]
- **서울 권역 카툰 지도화 (전국 실루엣 + 무절단 고해상도 상세 SVG 주간·야간)** (`scripts/generate-cartoon-map.mjs`, `src/assets/seoul-cartoon-detail*.svg`, `src/client/map-app.js`, `scripts/build.mjs`):
  - 전국 SVG에 서울 파스텔 라벤더-크림 실루엣 추가 및 `'서울 · Seoul'` 라벨 재배치
  - `zoom >= 10` & 서울 뷰포트 교차 시 무절단 투명 배경 위에 **한강 파스텔 리버, 여의도 섬, 서울 순환/경부/서서울 도로망, 6대 랜드마크(남산 N서울타워·롯데월드타워·경복궁·북한산·반포 무지개분수·여의도)** 고해상도 상세 SVG 자동 표시

### [기능·콘텐츠]
- **서울 실시간 CCTV 대폭 확충 (서울 총 20곳 전원 영상·웹캠 연동, 전국 총 130곳)** (`data/curated-sources.json`, `data/cameras.json`, `data/weather.json`, `data/health-status.json`):
  - 국토교통부 ITS 실시간 HLS 도로 CCTV 8대 추가 (신월·금천·양재·강일·상일·김포·자유로분기점·통일로IC — 전체 ITS 77대)
  - 석촌호수·롯데월드타워 및 북악스카이웨이 2곳을 서울시 TOPIS CCTV 직행 딥링크 + 3개 언어 `viewerHint`로 승격 (통합 헬스체크 35/35 `online`)

---

## [v0.8.9] - 2026-12-27 (부산 상세 카툰 오버레이 사각형 절단선 및 해안선·아이콘 이중 겹침 제거)

### [버그 수정·디자인]
- **부산 고해상도 상세 SVG 오버레이 경계 자연화** (`scripts/generate-cartoon-map.mjs`, `src/assets/*cartoon*.svg`):
  - `busan-cartoon-detail.svg`의 사각형 절단 육지 폴리곤을 제거해 전국 지도 해안선과 100% 매끄럽게 합쳐지도록 수정하고, 전국판 중복 부산 미니 데코(파라솔·광안대교·요트)를 정리해 줌인 시 이중 겹침 완전 해소

---

## [v0.8.8] - 2026-12-27 (공식 웹캠 12곳 직행 딥링크 업그레이드 및 3개 언어 1줄 시청 길잡이 `viewerHint` 추가)

### [기능·UX]
- **`[공식웹캠]` 외부 링크 직행 딥링크(Deep Link) 전수 업그레이드** (`data/curated-sources.json`, `data/cameras.json`, `data/health-status.json`):
  - 서울 경복궁·광화문 → 서울시 TOPIS CCTV 전용 지도 (`topis.seoul.go.kr/map/openCctvMap.do`)
  - 부산 다대포·송도 → 해양수산부 연안포털 실시간 연안 CCTV (`coast.mof.go.kr/coastScene/coastMediaService.do`)
  - 제주 해변 4곳(성산·협재·함덕·중문) → 제주 재난안전대책본부 CCTV 목록 (`bangjae.jeju.go.kr/realtimeinfor/cctv/cctv.htm`, 외부 링크 전용)
  - 강원 스키장 5곳 → 엘리시안 강촌(`ski_webcam.asp`), 웰리힐리파크(`/home/customer/webcam`), 하이원(`/ski/index.do`), 휘닉스 평창(`/page/main/pyeongchang`), 비발디파크 직행/전용 경로 반영 (`33/33 online` 통과)
- **포털형 외부 링크용 3개 언어 1줄 시청 길잡이(`viewerHint`) 도입** (`src/templates/cam-page.mjs`, `src/templates/zh-tw-pages.mjs`, `src/client/map-app.js`, `src/styles/main.css`):
  - 포털 내 추가 클릭이 필요한 10개 거점에 KO/EN/ZH-TW 1줄 안내 문구(`.viewer-hint-note`) 출력, 바로 웹캠이 열리는 직행 거점(웰리힐리·엘리시안 등)은 생략해 UI 간결성 유지

---

## [v0.8.7] - 2026-12-27 (모바일 상단 언어 선택기 겹침 해소 및 번체 옷차림 배지 고대비 개선)

### [버그 수정·UX]
- **모바일 상단 언어 선택기 겹침 제거** (`src/styles/main.css`): `@media (max-width: 767px)`의 `.map-float-tl` 폭을 `calc(100vw - 154px)`로 통일해 우상단 `KO | EN | 繁中` 언어 선택기와 좌측 지역 칩 간 겹침 완전 해소
- **번체 상세 페이지 옷차림·시즌 배지 가독성 개선** (`src/styles/main.css`): `.weather-box .season-badge`에 라이트 배경 전용 고대비 텍스트(`#1e293b`)와 태그 색상(`#e0f2fe` / `#0369a1`) 적용

---

## [v0.8.6] - 2026-12-27 (3개 언어 선택 메뉴 추가 및 부산 번체 모바일 KKday 카드 노출 위치 상향)

### [디자인·UX]
- **시작화면·지도 우상단 3개 언어 선택 메뉴 추가** (`src/templates/map-page.mjs`, `src/styles/main.css`):
  - 기존 단일 토글 대신 **`한국어 | EN | 繁體中文`** (지도 우상단 `KO | EN | 繁中`) 알약형 선택기를 배치해 번체중문 부산 지도(`/?lang=zh-TW&region=busan`)로 즉시 전환 가능하도록 개선
- **부산 번체 상세 7곳 모바일(`<=768px`) KKday 카드 위치 상향** (`src/templates/zh-tw-pages.mjs`, `src/styles/main.css`):
  - PC 우측 `<aside>` 레이아웃은 유지하면서 모바일에서는 KKday 카드가 기상·옷차림 카드 바로 아래(`.kkday-mobile-slot`)에 단독 노출되도록 개선

---

## [v0.8.5] - 2026-12-27 (홈·헤더 브랜드 로고 인라인 SVG 전환으로 아이콘 깨짐 영구 해소)

### [버그 수정]
- **브랜드 로고 인라인 `<svg>` 전환 & 파비콘 캐시 버스팅** (`src/templates/layout.mjs`, `src/templates/map-page.mjs`):
  - 시작화면·헤더·지도 홈 버튼의 로고를 외부 `<img>` 대신 초경량 인라인 `<svg>`(`renderBrandLogoSvg`)로 교체해 브라우저 404 캐시나 네트워크 지연으로 인한 아이콘 깨짐을 영구 차단

---

## [v0.8.4] - 2026-12-27 (KK파트너스(KKday) 제휴 링크 전용 데이터 분리 및 조건부 추천 카드 컴포넌트 추가)

### [기능·수익화]
- **제휴 링크 전용 데이터 파일 신설** (`data/affiliates.json`, `scripts/build.mjs`):
  - `cameras.json`과 분리해 `cheongsapo-blueline-park`(스카이캡슐), `haeundae-beach`(엑스더스카이), `gwangalli-beach`(요트투어), `busan_common`(비짓부산패스·한국 eSIM), `gangwon_common`(강원 스키·남이섬 일일투어) 슬롯 구성 (`"REPLACE_WITH_KKDAY_LINK"` 플레이스홀더 기본값)
- **유효 URL 조건부 렌더링 & SEO/제휴 고지 준수** (`src/templates/zh-tw-pages.mjs`, `src/templates/cam-page.mjs`, `src/client/map-app.js`, `src/styles/main.css`):
  - 유효한 `https://` URL이 입력된 슬롯만 기상·옷차림 카드 바로 아래 및 지도 드로어에 깔끔한 추천 카드(`.kkday-rec-card`)로 노출 (플레이스홀더 상태에서는 미노출)
  - 모든 제휴 링크에 `target="_blank" rel="sponsored noopener noreferrer"` 적용 및 번체·영문 제휴 고지 문구 명시
- **콘텐츠 캘린더 신설** (`CONTENT_CALENDAR.md`, `TASK.md`): 부산 번체 수익화 현황 및 대만 Threads 배포 일정 기록

---

## [v0.8.3] - 2026-12-27 (서울 YouTube LIVE 2곳 · 공공/스키장 공식 웹캠 12곳 연동 및 부산 실시간 옷차림 SNS 검색 버튼 추가)

### [기능·콘텐츠]
- **서울 24시간 YouTube LIVE 2곳 인라인 연동** (`data/curated-sources.json`, `data/cameras.json`, `data/health-status.json`):
  - 반포 한강공원(`banpo-hangang-park`, `247 Seoul Live Cam` / `UCuTaHTWV4TjZE9r8Vjcfaog`) 및 남산 N서울타워(`namsan-seoul-tower`, `Daily Seoul Live Camera` / `UCQKQTgZJo3PlxA-9V1Z51XA`) oEmbed `200 OK` 검증 후 연동 (전체 YouTube LIVE 8곳)
- **공공기관 · 리조트 공식 웹캠 12곳 승격 & 2차 백업 링크 추가** (`data/curated-sources.json`, `data/cameras.json`):
  - 서울 경복궁·광화문(서울시 TOPIS), 부산 다대포·송도(부산안전ON), 제주 해변 4곳(성산·협재·함덕·중문, 제주도 재난안전대책본부 외부 링크 전용), 강원 스키장 5곳(하이원·휘닉스·웰리힐리·비발디·엘리시안) 공식 웹캠 외부 링크 연동 (전체 공식 웹캠 25곳, 통합 헬스체크 33/33 `online`)
  - 부산 해운대·광안리 Soft-Fail 폴백 시 2차 공식 백업 링크(`부산안전ON`) 자동 노출
- **부산 상세 페이지 실시간 현장 옷차림 SNS 검색 버튼 추가** (`src/templates/cam-page.mjs`, `src/templates/zh-tw-pages.mjs`, `src/styles/main.css`):
  - KO(Threads `부산날씨` / Instagram), EN(Threads `Busan weather`), ZH-TW(Threads `釜山天氣` / IG `해운대`) 보조 칩 버튼 추가

---

## [v0.8.2] - 2026-12-27 (정적 자산 캐시 버스팅 도입, 기상청 `-999°C` 결측값 차단, 지도 모드·모바일 UI 통합 수정)

### [버그 수정·안정성]
- **CSS/JS 24시간 브라우저 캐시 버스팅(`?v={ASSET_VERSION}`)** (`src/templates/layout.mjs`, `src/templates/map-page.mjs`, `src/templates/cam-page.mjs`):
  - 빌드마다 고유 버전 쿼리를 `/assets/main.css`, `/assets/map-app.js`, `/assets/cam-player.js`에 자동 부착해 배포 즉시 모든 브라우저가 최신 코드를 로드하도록 수정 (상단 `부산` 등 지역 칩 클릭 먹통 및 아코디언 `모두 펼치기` 미작동 근본 원인 해결)
- **기상청 센서 결측값(`-999°C`) 원천 차단** (`scripts/fetch-weather.mjs`, `src/templates/map-page.mjs`, `src/client/map-app.js`):
  - KMA 관측 기온이 `-50°C ~ 60°C` 범위를 벗어나면 즉시 Open-Meteo 실황으로 자동 폴백하도록 수정해 `전국 평균 기온 -20.1°C` 및 `-999°` 마커 오류 완전 해결
- **지도 모드 전환 빈 화면·강제 밤하늘 전환 버그 수정** (`src/client/map-app.js`):
  - 지역 선택 시 현재 지도 모드 유지, `clearAllBaseLayers()`로 카툰↔별보기↔실제 지도 전환 시 잔여 오버레이/빈 화면 방지, `hashchange`(`/#map`) 진입 지원, 좌하단 `지역 이동` 팝오버에 부산·제주·서울 추가
- **모바일 UI 겹침·줄바꿈 및 번체 푸터 현지화** (`src/styles/main.css`, `src/templates/layout.mjs`):
  - 모바일 하단 버튼 `white-space: nowrap`·모드 바 간격 분리, 히어로 제목 `word-break: keep-all`, 번체 푸터(`關於我們 / 隱私權政策 / 服務條款`) 현지화

---

## [v0.8.1] - 2026-12-27 (지도 상단 5개 지역 이동 버튼 확장 및 모바일 상·하단 바 겹침 수정)

### [디자인·UX]
- **지도 상단 지역 퀵 점프 칩 확장** (`src/templates/map-page.mjs`, `src/client/map-app.js`):
  - 기존 3개(`전국·강원·부산`)에서 **`전국 · 강원 · 부산 · 제주 · 서울`** 5개 원클릭 줌인 버튼으로 확장하고 지역 드롭다운과 양방향 동기화
- **모바일 지도 상·하단 플로팅 바 겹침 해소** (`src/styles/main.css`):
  - 모바일(`<=767px`) `.map-float-tl` 폭을 `calc(100vw - 84px)`로 조정해 우상단 `EN` 버튼과 겹침 제거, `.map-quick-filter-bar` 위치(`top: 62px`) 및 하단 지도 모드 바(`bottom: 66px`) 간격 분리

---

## [v0.8.0] - 2026-12-27 (메인 가이드 8편 모바일 가로 스냅 UI 및 하단 122개 거점 6그룹 아코디언 단순화)

### [디자인·UX]
- **메인 여행·날씨 가이드 8편 섹션 정리** (`src/templates/map-page.mjs`, `src/styles/main.css`):
  - 하드코딩된 `5편` 문구를 배열 길이(`FEATURED_GUIDES.length`, 8편) 동적 출력으로 수정하고 수요 순(별보기 TOP 9 → 겨울 운전 → 제주 → 부산 → 서울 → 스키 → 동해안 → Bortle 입문)으로 재정렬
  - 데스크톱 4열×2행(태블릿 2열) 유지, 모바일(`<=767px`)은 순수 CSS 가로 스크롤 스냅 Peek UI(`flex: 0 0 82%`, 스크롤바 숨김, `옆으로 넘겨보기 ↔` / `Swipe →` 힌트) 및 2줄 말줄임으로 카드 높이 통일
- **하단 전체 거점 목록(122곳) 6개 실용 그룹 아코디언 & 1줄 컴팩트 리스트 개편** (`src/templates/map-page.mjs`, `src/styles/main.css`, `src/client/map-app.js`):
  - 평면 대형 카드 나열을 네이티브 `<details>/<summary>` 6개 그룹(제주, 부산, 서울, 강원 여행·스키·산·해변, 강원 실시간 도로 CCTV, 전국 별보기 성지·기타) 기본 접힘 아코디언으로 재편 (122개 KO / 89개 EN 정적 SEO 링크 100% 보존)
  - 1줄 컴팩트 행 그리드(3열/2열/1열)에 단일 에메랄드 `LIVE` 점 vs 회색 기상 점으로 배지 색상을 통일하고, 상단 1줄 컨트롤 바(빠른 검색 자동 펼침·`LIVE 영상만 보기` 토글·`모두 펼치기/접기`) 추가

---

## [v0.7.9] - 2026-12-27 (해운대 해수욕장 4K YouTube 라이브 연동 및 3개 언어 표준 출처·Soft-Fail 폴백 강화)

### [기능·콘텐츠]
- **해운대 해수욕장(`haeundae-beach`) 4K YouTube 라이브 연동** (`data/curated-sources.json`, `data/cameras.json`, `data/health-status.json`):
  - `Busan Haeundae Live` 공식 채널(`UCZsIhpfgnO7nNrDWu7dj89g`, `embed/live_stream?channel=UCZsIhpfgnO7nNrDWu7dj89g`, 원문 `@BusanHaeundaeLive/streams`) 등록 및 YouTube oEmbed `200 OK` 검증 완료 (`19/19 online`)
  - `fallbackToWeather: true` 및 기존 `scripts/health-check.mjs` Soft-Fail(오프라인/차단 시 무중단 기상 폴백 + `consecutiveFailures >= 3` 6시간 연속 장애 시에만 알림) 자동 연동
- **KO / EN / ZH-TW 표준 출처 바 & Soft-Fail 폴백 UI 정교화** (`src/templates/cam-page.mjs`, `src/templates/zh-tw-pages.mjs`, `src/client/map-app.js`):
  - 3개 언어 플레이어 하단 표준 출처 바(`출처: Busan Haeundae Live 공식 YouTube 라이브 · 원문 보기 ↗` / EN·ZH-TW 대응) 및 클릭 지연 로드 유지
  - 번체(`/zh-tw/cam/haeundae-beach/`) 페이지에 `live_stream?channel=` 우선 임베드, `📺 即時影像` / `🌊 即時天氣` 자동 배지 전환, Soft-Fail 시 `今日穿搭建議` + YouTube 바로가기 버튼 폴백 적용

---

## [v0.7.8] - 2026-12-26 (Google Search Console `VideoObject` `thumbnailUrl` 누락 수정)

### [SEO·구조화 데이터]
- **`VideoObject` JSON-LD 필수 입력란 `thumbnailUrl` 및 `uploadDate` 보강** (`src/templates/cam-page.mjs`, `scripts/build.mjs`, `src/assets/kviewmap-video-thumb.png`):
  - 1200×675(16:9) 브랜드 대표 PNG 썸네일(`kviewmap-video-thumb.png`) 추가 및 `dist/assets/` 배포 연결
  - YouTube 라이브 거점에는 `https://i.ytimg.com/vi/{embedId}/hqdefault.jpg` 우선 썸네일, ITS 도로 CCTV 거점에는 대표 PNG 썸네일을 `thumbnailUrl`로 일괄 출력
  - 인라인 영상이 없는 외부 웹캠 링크 전용(`official_link`)은 `VideoObject` 대상에서 제외해 추가 경고 예방 (전체 115개 `VideoObject` 누락 0건 검증)

---

## [v0.7.7] - 2026-12-26 (상단 원클릭 지역 퀵 점프 칩 및 영상/기상 마커 시각 구분 개선)

### [디자인·UX]
- **지도 상단 플로팅 '지역 퀵 점프 칩' 추가** (`src/templates/map-page.mjs`, `src/client/map-app.js`, `src/styles/main.css`):
  - 가로 스크롤 가능한 원클릭 바로가기 알약 칩(`전국` / `강원` / `부산`, 영문 `All Korea` / `Gangwon` / `Busan`, 번체 `全韓國` / `江原道` / `釜山`) 배치
  - 클릭 시 `activeRegion`·지역 드롭다운 양방향 동기화, 활성 칩 `#0EA5E9` 포인트 컬러 적용, `부산` 클릭 시 `flyTo([35.15, 129.10], 11)` 즉시 줌인
- **영상 거점 vs 기상 전용 거점 마커 시각 구분 & 부산 클러스터 분산** (`src/client/map-app.js`, `src/styles/main.css`):
  - 실시간 영상 거점(`its`·`live_embed`·`official_link`)은 `📹` 카메라 아이콘 + 블루/코랄 실선 배지(`.pill-marker--video`), 기상 전용(`weather_spot`)은 날씨/강풍(`💨`) + 기온 점선 배지(`.pill-marker--spot`)로 명확히 구분
  - 줌 11 이상에서 클러스터 반경을 축소(`maxClusterRadius: 24`)해 부산 13개 거점이 겹치지 않고 한눈에 펼쳐지도록 최적화

---

## [v0.7.6] - 2026-12-26 (광안리 거점 공식 YouTube 24시간 광안대교 라이브 연동 및 번체 상세 플레이어 지원)

### [기능·콘텐츠]
- **광안리(`gwangalli-beach`) 실시간 영상 + 기상·풍속 통합 거점 업그레이드** (`data/curated-sources.json`, `data/cameras.json`, `data/health-status.json`):
  - 국립부경대학교 공식 YouTube 채널(`UCRFAob4JG1CSBEsacqaRkww`)의 광안대교 24시간 실시간 LiveCam(`oucsz0cdONc`, oEmbed 200 OK 검증) 연동
  - 기존 고속도로 ITS 6대·부산 기상 거점 6곳 무결성 유지 및 18건 통합 헬스체크 전원 `online` 통과
- **번체중문(`/zh-tw/cam/gwangalli-beach/`) YouTube 플레이어 & 깨짐 방지 링크 추가** (`src/templates/zh-tw-pages.mjs`, `src/client/map-app.js`):
  - 번체 상세 페이지에 공식 YouTube `iframe` 플레이어와 하단 외부 링크(`若無法播放，前往官方 YouTube 觀看 ↗`), `體感溫度`·`即時風速` 통합 렌더링 적용
  - 지도 드로어 출처 바에 국립부경대학교·부산시설공단 다국어(KO/EN/ZH-TW) 출처 및 깨짐 방지 유튜브 바로가기 문구 보강

---

## [v0.7.5] - 2026-12-26 (국내외 시즌 홍보용 직행 URL 파라미터 3종 지원 패치)

### [기능·UX]
- **직행 URL 파라미터 3종 지원 및 다국어 UI 동기화** (`src/client/map-app.js`):
  - `lang=zh-TW` / `en` / `ko`: 쿼리 언어에 맞춰 상단 필터 칩·지도 모드 버튼·지역 드롭다운·드로어 라벨을 자동 전환 (`zh-TW` 시 부산 7대 관광지 상세 링크 `/zh-tw/cam/{slug}/` 연결)
  - `region=busan` / `gangwon`: 시작화면 없이 지도 즉시 진입 후 해당 권역 필터 동기화 및 줌인 (`busan`: `[35.15, 129.10], zoom 11`, `gangwon`: `[37.75, 128.42], zoom 9`)
  - `theme=sunrise`: 2027 해맞이 퀵 진입 뷰(동해안·대관령·부산 중심 `[36.45, 128.90], zoom 8`) 및 다국어 안내 토스트 표시

---

## [v0.7.4] - 2026-12-26 (부산 권역 일러스트 · 줌인 고해상도 상세 오버레이 · `?region=busan&lang=zh-TW` 딥링크 확장)

### [디자인·UI]
- **전국 카툰 지도에 부산 권역 일러스트 추가 및 라벨 가림 해결** (`scripts/generate-cartoon-map.mjs`, `src/assets/gangwon-cartoon-map.svg`, `src/assets/gangwon-cartoon-map-night.svg`):
  - 부산 권역 파스텔 오션-민트 해안선 실루엣, 광안대교·해운대 파라솔·요트 미니 데코 추가
  - 마커 클러스터에 가리던 `'부산'` 라벨을 남동쪽 해상 여백(`부산 · Busan`)으로 재배치
- **부산 전용 고해상도 줌인 상세 오버레이(주간·야간) 도입** (`src/assets/busan-cartoon-detail.svg`, `src/assets/busan-cartoon-detail-night.svg`, `src/client/map-app.js`, `scripts/build.mjs`):
  - `zoom >= 10` & 부산 뷰포트 교차 시 정밀 해안선, 영도(태종대), 낙동강 하구, 백사장, 3개 고속도로, 6대 랜드마크(광안대교·해운대 스카이라인·청사포 스카이캡슐·송도 해상케이블카·영도등대·다대포 일몰) 고해상도 SVG가 자동 전환
  - 부산 지역 필터 선택 시 주간 카툰 모드를 유지해 일러스트가 즉시 노출되도록 개선

### [기능·SEO]
- **부산 전용 줌인 URL & 번체 중국어 지도 UI 지원** (`src/client/map-app.js`, `scripts/lib/regions.mjs`, `src/templates/zh-tw-pages.mjs`):
  - `/?region=busan&lang=zh-TW` 접속 시 시작화면 없이 부산 권역으로 즉시 줌인하며, 필터·모드 스위치·드로어·부산 13개 거점명 및 상세/가이드 링크가 번체 중국어(`/zh-tw/`)로 자동 연결
  - 기존 `/zh-tw/` 부산 8개 페이지의 지도 열기 CTA 링크를 `/?region=busan&lang=zh-TW`로 일괄 연결

---

## [v0.7.3] - 2026-12-26 (공식 문의 이메일 `contact@kviewmap.com` 단일 상수화 및 전 페이지 일괄 반영)

### [추가]
- **공식 문의 이메일 단일 상수화 및 전 언어 푸터·정책 페이지 통일** (`src/templates/layout.mjs`, `src/templates/info-pages.mjs`, `README.md`):
  - `CONTACT_EMAIL = 'contact@kviewmap.com'` 단일 상수로 통합 관리하고, KO/EN/ZH-TW 공통 푸터 및 `/about/`, `/privacy/`, `/terms/` (KO/EN) 전체에 클릭 가능한 `mailto:contact@kviewmap.com` 링크 반영
  - `README.md`에 Cloudflare Email Routing 포워딩 구조 메모 추가 (개인 이메일 완전 비공개 유지)
- **구조화 데이터(`Organization` + `contactPoint`) 보강** (`src/templates/map-page.mjs`):
  - 메인 페이지 JSON-LD `@graph`에 `Organization` 및 `contactPoint`(`email: "contact@kviewmap.com"`, `contactType: "customer support"`) 추가

---

## [v0.7.2] - 2026-12-25 (공공기관 공식 웹캠 추가, 전체 영상 표준 출처 바 일괄 통일 및 통합 Soft-Fail 헬스체크)

### [추가]
- **공공기관 공식 실시간 CCTV 웹캠 8곳 추가 연결** (`data/curated-sources.json`):
  - 국립공원공단(KNPS) 공식 실시간 영상(`official_link`, `X-Frame-Options: SAMEORIGIN` 준수) 7곳 연결 (설악산 소공원·대청봉, 오대산 월정사, 태백산 천제단, 소백산 연화봉, 덕유산 설천봉, 북한산 백운대)
  - 제주 한라산국립공원 공식 CCTV `jeju-1100-altitude` 추가 연결 (한라산 4곳 완성)
- **전체 영상 소스 표준 출처 바(Attribution Bar) 일괄 통일** (`src/templates/cam-page.mjs`, `src/client/map-app.js`, `src/styles/main.css`):
  - 기존 및 신규 전체 영상(국토부 ITS 69대·YouTube 4곳·공식 웹캠 13곳) 플레이어 하단에 언어별 표준 출처 바(`출처: 국토교통부 ITS`, `출처: {기관명} 공식 라이브 · 원문 보기 ↗` / EN `Source: ...`) 일괄 적용
  - YouTube 라이브 `embed/live_stream?channel={CHANNEL_ID}` 우선 지원 및 클릭 지연 로드 유지
- **통합 경량 헬스체크 & Soft-Fail 3회 연속 장애 알림** (`scripts/health-check.mjs`, `.github/workflows/healthcheck.yml`):
  - YouTube oEmbed(`401/403`→`embed_blocked`, `404`→`offline`) 및 웹캠 `X-Frame-Options`/`CSP` 헤더 자동 분석, `consecutiveFailures` 누적 관리
  - 일부 영상 실패 시에도 빌드·배포 무중단(Soft-Fail)으로 해당 거점만 `기상·별보기` 폴백 UI로 자동 전환하고, **3회 연속 실패(약 6시간 지속)** 시에만 알림 이슈에 보고

---

## [v0.7.1] - 2026-12-25 (부산·서울 실시간 ITS 도로 CCTV 12대 추가 및 제주 한라산 4곳 공식 웹캠 연결)

### [추가]
- **부산·서울 실시간 인라인 HLS 도로 CCTV 12대 추가** (`data/curated-sources.json`, `scripts/collect-cameras.mjs`, `src/worker/index.js`):
  - 부산 6대(해운대·기장 오시리아 청강2교·일광·구서·부산영업소·서부산 낙동강교) 및 서울 6대(경부선 서초·잠실 서하남·강동나들목·중랑IC·불암산TG·송파 위례) 국토부 ITS 실시간 HLS CCTV를 `preferredItsName` 1:1 정확 매칭으로 추가 (전체 실시간 도로 CCTV 57대 → **69대**)
  - `/api/live-streams` Cloudflare Worker를 전국(`KOREA_BBOX`)으로 확장하되 등록된 HLS 카메라만 필터링해 응답 크기를 ~12KB로 초경량 유지 (월 API 호출 수 증가 0건)
- **제주 한라산 4곳 공식 실시간 CCTV 웹캠 연결** (`data/curated-sources.json`):
  - 한라산 어리목·성판악·윗세오름·제주 1100고지 4곳에 제주특별자치도 공식 한라산 실시간 CCTV(`https://www.jeju.go.kr/hallasan/info/info/realtime.htm`, `official_link`) 연결 (비활성 시 기상 거점 자동 폴백 지원)

---

## [v0.7.0] - 2026-12-25 (전국·글로벌 Kviewmap 리브랜딩, LIVE/기상 배지 개편 및 모바일 필터 가로 스크롤 적용)

### [수정]
- **전국·글로벌 `Kviewmap` 리브랜딩** (`src/templates/layout.mjs`, `src/templates/map-page.mjs`, `src/templates/cam-page.mjs`, `src/templates/info-pages.mjs`, `scripts/build.mjs`):
  - 로고 마크를 `GW` → **`KV`**로 변경하고 `KV` SVG 파비콘 추가
  - 공식 사이트명 및 `WebSite` JSON-LD 통일: KO `Kviewmap · 대한민국 실시간 날씨·CCTV·별보기 지도` / EN `Kviewmap · Korea Live Weather, CCTV & Travel Map` / ZH-TW `Kviewmap 韓國即時天氣・景點風速地圖`
  - 메인 히어로 문구(`대한민국의 지금, 한눈에.` / `Korea Live, At a Glance.`) 및 시작화면 인기 거점 4곳을 전국 대표 4곳(대관령·성산일출봉·해운대·남산 N서울타워)으로 개편
  - `/about/`, `/privacy/`, `/terms/` 정책 페이지 및 `404.html` 브랜드 문구 일괄 통일 (기존 URL 슬러그·개별 거점 지역명·`hreflang` 100% 보존)
- **`LIVE 영상` vs `기상·별보기` 배지 구분 & 모바일 필터 정돈** (`src/templates/map-page.mjs`, `src/templates/cam-page.mjs`, `src/client/map-app.js`, `src/styles/main.css`):
  - 카드·드로어·상세 페이지 배지를 `LIVE 영상`/`LIVE CAM`과 `기상·별보기`/`WEATHER`로 명확히 구분
  - 모바일(`max-width: 767px`) 상단 필터 바에 한 줄 가로 스크롤(`overflow-x: auto; white-space: nowrap`)을 적용해 지도 가림 해소

---

## [v0.6.5] - 2026-12-25 (대만 관광객 타깃 번체 중국어 `/zh-tw/` 부산 7곳 + 부산 가이드 1편 파일럿 추가)

### [추가]
- **번체 중국어(`/zh-tw/`) 부산 집중 파일럿 8페이지 구축** (`src/data/zh-tw-busan.mjs`, `src/templates/zh-tw-pages.mjs`, `scripts/build.mjs`):
  - 부산 핵심 거점 7곳(`/zh-tw/cam/{slug}/`) + 부산 날씨·관광 가이드 1편(`/zh-tw/guide/busan-live-weather-guide/`)을 대만 현지 정통 번체 중국어(간체자 0건)로 생성
  - 각 페이지에 `<html lang="zh-Hant-TW">`, `og:locale="zh_TW"`, 대만 현지 어투 현장 팁, FAQ 3문 3답 및 `FAQPage` JSON-LD 출력
- **3개 언어 상호 SEO & 선택적 언어 전환 UI** (`src/templates/layout.mjs`, `src/templates/cam-page.mjs`, `src/templates/guide-page.mjs`):
  - 부산 8개 페이지의 KO/EN/ZH-TW 간 상호 `hreflang`(`ko`, `en`, `zh-Hant`, `x-default`), `canonical`, `sitemap.xml` 반영
  - `繁體中文` 언어 전환 버튼은 번체 페이지가 존재하는 부산 거점 및 부산 가이드에서만 깔끔하게 노출

---

## [v0.6.4] - 2026-12-25 (서울 풍경·계절 특화 랜드마크 6곳 KO/EN 확장 및 서울 전용 가이드 추가)

### [추가]
- **서울 지역 필터 및 핵심 랜드마크 6곳 추가** (`scripts/lib/regions.mjs`, `data/curated-sources.json`, `data/cameras.json`):
  - `seoul`(서울 / Seoul) 지역 코드 신설 및 풍경·계절 특화 6곳 등록 (`남산 N서울타워`, `반포 한강공원`, `북한산 백운대`, `경복궁·광화문`, `석촌호수·롯데월드타워`, `북악스카이웨이 팔각정`)
  - 6곳 모두 국·영문 상세 페이지, 기상청/Open-Meteo 실황·5일 예보, 상호 `hreflang`, `sitemap.xml` 자동 반영 (총 110개 거점, 77개 EN 거점)
- **서울 6곳 KO/EN 현장 팁 + FAQ 3문 3답 + `FAQPage` JSON-LD** (`src/data/spot-local-tips.mjs`):
  - 전망대 가시거리·반포 무지개분수·북한산 결빙·경복궁 휴궁일·외국인 지하철/버스 접근성 팁 및 FAQ 리치 스니펫 추가 (전체 팁/FAQ 거점 **64곳**)
- **서울 계절·날씨 전용 가이드 추가 (KO/EN)** (`src/templates/guide-page.mjs`, `src/templates/map-page.mjs`, `src/client/map-app.js`):
  - `/guide/seoul-seasonal-weather-guide/` 및 `/en/guide/seoul-seasonal-weather-guide/` 신설, 전망대 가시거리 확인법·사계절 추천 코스 표·서울 6개 거점 내부 링크 및 드로어 자동 추천 연결

---

## [v0.6.3] - 2026-12-25 (부산 핵심 오션뷰·관광 거점 7곳 KO/EN 확장 및 부산 전용 가이드 추가)

### [추가]
- **부산 지역 필터 및 핵심 거점 7곳 추가** (`scripts/lib/regions.mjs`, `data/curated-sources.json`, `data/cameras.json`):
  - `busan`(부산 / Busan) 지역 코드 신설 및 핵심 거점 7곳 등록 (`해운대 해수욕장`, `청사포·해운대 블루라인파크`, `광안리 해수욕장`, `송도 해상케이블카`, `태종대`, `기장 오시리아·스카이라인 루지`, `다대포 해수욕장`)
  - 7곳 모두 국·영문 상세 페이지, 기상청/Open-Meteo 실황·5일 예보, 상호 `hreflang`, `sitemap.xml` 자동 반영 (총 104개 거점, 71개 EN 거점)
- **부산 7곳 KO/EN 현장 팁 + FAQ 3문 3답 + `FAQPage` JSON-LD** (`src/data/spot-local-tips.mjs`):
  - 풍속·해무·광안리 드론쇼·송도 케이블카·스카이캡슐·외국인 지하철/버스 접근성 팁 및 FAQ 리치 스니펫 추가 (전체 팁/FAQ 거점 **58곳**)
- **부산 전용 에디토리얼 가이드 추가 (KO/EN)** (`src/templates/guide-page.mjs`, `src/templates/map-page.mjs`, `src/client/map-app.js`):
  - `/guide/busan-live-weather-guide/` 및 `/en/guide/busan-live-weather-guide/` 신설, 해안 풍속 영향 표·Visit Busan Pass 야외 코스 체크리스트·부산 7개 거점 내부 링크 및 드로어 자동 추천 연결

---

## [v0.6.2] - 2026-12-25 (제주 핵심 거점 8곳 KO/EN 확장 및 제주 전용 가이드 1편 추가)

### [추가]
- **제주 핵심 관광·등산·해변 거점 8곳 추가** (`data/curated-sources.json`, `data/cameras.json`):
  - 기존 `제주 1100고지`와 함께 총 **9개 제주 거점** 구축 (`한라산 어리목`, `한라산 성판악`, `한라산 윗세오름`, `성산일출봉`, `협재 해수욕장`, `함덕 해수욕장`, `섭지코지`, `중문 색달해변`)
  - 8곳 모두 국문(`/cam/{slug}/`) 및 영문(`/en/cam/{slug}/`) 정적 페이지, 기상청/Open-Meteo 실황·5일 야간 예보, 상호 `hreflang`, `sitemap.xml` 자동 반영 (총 97개 거점, 64개 EN 거점)
- **제주 8곳 KO/EN 현장 팁 + FAQ 3문 3답 + `FAQPage` JSON-LD** (`src/data/spot-local-tips.mjs`):
  - 주차·강풍·안개·외국인 버스 접근성 팁 및 FAQ 리치 스니펫 구축 (총 51개 거점)
- **제주 전용 에디토리얼 가이드 추가 (KO/EN)** (`src/templates/guide-page.mjs`, `src/templates/map-page.mjs`, `src/client/map-app.js`):
  - `/guide/jeju-live-weather-guide/` 및 `/en/guide/jeju-live-weather-guide/` 신설, 제주 5대 권역 날씨 차이·한라산 등반 체크법·제주 9개 거점 내부 링크 및 드로어 자동 추천 연결

---

## [v0.6.1] - 2026-12-25 (외국인 수요 핵심 거점 20곳 영문 페이지 확장 · 총 56개 EN 거점 구축)

### [추가]
- **외국인 인기 거점 20곳 영문(`/en/cam/{slug}/`) 확장** (`src/data/en-featured-overrides.mjs`, `scripts/build.mjs`):
  - 기존 36개 → **56개 영문 거점**으로 확대 (정동진 일출·추암 촛대바위·주문진 도깨비 방파제·진부IC·평창IC·둔내IC·진부령·동홍천IC·양양 인구/망상/동해/옥계·강촌·남춘천·춘천·면온·속사·양양JC·인제양양터널·물치천교)
  - `data/cameras.json`과 분리된 독립 오버라이드 파일로 관리해 `npm run collect` 및 2시간 자동화 실행 시 덮어쓰기 원천 방지
  - 국·영문 상호 `hreflang`(`ko`/`en`/`x-default`), `canonical`, `sitemap.xml` 신규 영문 URL 20개 및 `/en/`·`/en/guide/` 내부 링크 자동 연결
- **신규 20곳 국·영문 실전 현장 팁 + FAQ 3문 3답 + `FAQPage` JSON-LD 자동 생성** (`src/data/spot-local-tips.mjs`, `src/templates/guide-page.mjs`):
  - 총 43개 주요 거점에 KO/EN 현장 팁, `<details>` FAQ 아코디언, `FAQPage` JSON-LD 구축 (`dist/en/` 한글 잔여 문구 0건)

---

## [v0.6.0] - 2026-12-25 (데스크톱 전환 UX 강화, 주요 거점 15곳 현장 팁 추가, FAQ 아코디언 & FAQPage JSON-LD 도입)

### [추가]
- **데스크톱 전환 UX & 내부 순환 강화** (`src/client/map-app.js`, `src/styles/main.css`):
  - 데스크톱(`min-width: 768px`) 드로어 상·하단에 Primary CTA(`상세 예보 · 현장 방문 팁 보기 →` / `View Full Forecast & Local Tips →`) 강조 배치
  - 드로어 최하단에 선택한 거점 성격(별보기·도로·스키·해변·산악)에 맞춘 추천 에디토리얼 가이드 카드 1개 자동 노출
- **주요 거점 15곳 현장 팁 보강 및 파일 분리** (`src/data/spot-local-tips.mjs`):
  - 기존 인기 거점 8곳 + 신규 15곳(전국 별보기 성지 8곳 + 용평·하이원·알펜시아·경포·서피비치·설악산 소공원·미시령 관통도로) 총 **23곳**의 국·영문 실전 현장 팁 구축 (`npm run collect`와 완전 분리해 덮어쓰기 방지)
- **FAQ 3문 3답 아코디언 & `FAQPage` JSON-LD 도입** (`src/templates/cam-page.mjs`, `src/styles/main.css`):
  - 현장 팁이 보강된 23곳 국·영문 상세 페이지에 JS 부하 0의 `<details>/<summary>` FAQ 3종 및 Google 리치 스니펫 규격 `FAQPage` JSON-LD 자동 출력
- **라이브 스모크 테스트 항목 추가** (`scripts/site-monitor.mjs`):
  - 기존 9개 항목에 `FAQPage JSON-LD 출력 및 문법 유효성 확인`(10번째 항목) 추가

---

## [v0.5.0] - 2026-12-25 (인기 거점 8곳 현장 SEO 팁 보강 및 정적 파일 캐시 헤더 최적화)

### [추가]
- **인기 거점 8곳 현장 방문·주차·날씨·관측 팁 보강** (`src/templates/cam-page.mjs`, `src/styles/main.css`):
  - Cloudflare Web Analytics 기준 실제 검색 유입이 확인된 핵심 거점 8곳(안반데기·발왕산 케이블카·대관령 양떼목장·대관령 고개·대관령IC·한계령·울산바위/미시령·엘리시안 강촌)의 국문·영문 상세 페이지에 현장 접근·주차·결빙·관측 팁 섹션 추가
- **정적 자산 캐시 헤더 최적화** (`scripts/build.mjs` → `dist/_headers`):
  - `/assets/*`(24시간+7일 SWR), `/data/*`(5분+10분 SWR) 캐시 헤더 및 기본 보안 헤더(`X-Content-Type-Options`, `Referrer-Policy`) 적용으로 Cloudflare 엣지 캐시율 및 재방문 속도 개선

---

## [v0.4.9] - 2026-12-25 (메인·모바일 가이드 노출 강화 및 네이버 서치어드바이저 소유 확인 지원)

### [추가]
- **메인·모바일 가이드 유입 동선 강화** (`src/templates/map-page.mjs`, `src/styles/main.css`):
  - 시작화면 인기 거점 아래 추천 가이드 칩 3종 + 전체보기 링크 배치
  - 지도 좌하단 플로팅 바에 `📖 가이드` 바로가기 버튼 추가
  - 하단 SEO 허브 최상단에 5개 핵심 가이드 카드 그리드 섹션 신설 (KO/EN 완벽 분리)
- **네이버 서치어드바이저 소유 확인 지원** (`src/templates/layout.mjs`, `.github/workflows/healthcheck.yml`, `.env.example`):
  - `NAVER_SITE_VERIFICATION` 환경변수 설정 시 전체 페이지 `<head>`에 `<meta name="naver-site-verification" ... />` 자동 삽입

---

## [v0.4.8] - 2026-12-25 (Cloudflare 접속기록·Web Vitals 자동 분석 CLI 세팅)

### [추가]
- **Cloudflare Analytics 자동 분석 스크립트** (`scripts/cf-analytics.mjs`, `npm run analytics`):
  - 최소 권한 읽기 전용 API 토큰(`CLOUDFLARE_ANALYTICS_TOKEN`, `.env` 전용)으로 최근 N일간 Zone HTTP 트래픽(일별 요청·캐시율·국가·상태코드)과 Web Analytics RUM(실제 페이지뷰·방문수·인기 페이지·유입 경로·기기·Core Web Vitals LCP/INP/CLS)을 1초 만에 조회·분석

---

## [v0.4.7] - 2026-12-25 (배포 후 무인 라이브 사이트 자동 감시 및 장애 이슈·이메일 알림 도입)

### [추가]
- **프로덕션 라이브 자동 감시 스크립트** (`scripts/site-monitor.mjs`, `npm run monitor`):
  - 핵심 페이지(`/`, `/en/`, `/guide/`, `/sitemap.xml`, `/cam/daegwallyeong-pass/`) `200 OK`, `www → 루트 301` 리다이렉트, 도로 CCTV 온라인 수(≥40대), 기상 데이터 갱신 신선도(8시간 이내), `/api/live-streams` 정상 응답을 자동 검증
- **장애 자동 알림 & 복구 시 자동 종료** (`.github/workflows/healthcheck.yml`):
  - 2시간마다 배포 직후 `site-monitor.mjs`를 자동 실행하고, 이상 감지 시 `site-alert` 라벨의 GitHub Issue를 자동 생성(중복 방지, 가입 이메일로 즉시 알림)
  - 다음 점검에서 정상 복구가 확인되면 열린 장애 이슈에 복구 리포트를 남기고 자동 종료
- **해외 엣지 폴백 및 오탐 방지** (`src/worker/index.js`, `scripts/healthcheck.mjs`):
  - 해외 Cloudflare 엣지에서 국토부 ITS가 타임아웃될 경우 502 대신 배포된 정적 자산 기반 `static-fallback`(`200 OK`)을 반환하고, 해외 러너에서 발생한 단순 `401/403` 토큰 만료로 도로 CCTV가 오프라인 오탐되지 않도록 보호

---

## [v0.4.6] - 2026-12-25 (도로 CCTV 헬스체크 최신 ITS 토큰 연동 및 클라이언트 자동 복구)

### [수정]
- **헬스체크 최신 ITS URL 연동** (`scripts/healthcheck.mjs`): 정기 헬스체크 시작 시 Cloudflare Worker(`/api/live-streams`)에서 최신 국토부 ITS HLS URL 맵을 먼저 수신해 도로 CCTV 57대의 `streamUrl`을 갱신한 뒤 실제 세그먼트를 검증하도록 수정 (만료 토큰으로 인한 도로 CCTV 57대 일괄 오프라인 오탐 해결)
- **클라이언트 2중 안전장치 추가** (`src/client/map-app.js`): 지도 화면에서 `/api/live-streams` 최신 스트림이 정상 매칭된 도로 CCTV는 자동으로 `online` 상태를 복구해 마커에 즉시 표시되도록 개선

---

## [v0.4.5] - 2026-12-22 (카툰·별보기 일러스트 지도를 한반도 전역·제주도·울릉도로 확장)

### [수정]
- **전국 카툰/밤하늘 일러스트 지도 확장** (`scripts/generate-cartoon-map.mjs`, `src/client/map-app.js`):
  - 기존 강원도 사각형 커버 범위(`35.8~39.8`)를 **한반도 전체 + 제주도(한라산) + 울릉도(`32.0~40.5, 123.5~132.5`)**로 확장해 줌 아웃 시 경남·전북·제주 마커가 빈 바다에 떠 보이던 문제 해결
  - 사각 바다 배경을 투명 처리해 지도 컨테이너 배경과 경계선 없이 매끄럽게 이어지도록 개선하고, 전국 별보기 성지(소백산·영양·덕유산·황매산·한라산) 산 일러스트와 주요 도시·바다 라벨 추가

---

## [v0.4.4] - 2026-12-22 (Cloudflare Worker `/api/live-streams` 24시간 무인 ITS 토큰 자동 갱신 도입)

### [추가]
- **Cloudflare Worker 동적 ITS 토큰 엔드포인트 (`/api/live-streams`) 구축** (`src/worker/index.js`, `wrangler.jsonc`):
  - 영상 바이트 프록시 없이 국토부 ITS 최신 HTTPS HLS URL 맵만 **2시간 Cloudflare 엣지 캐시(TTL 7,200초)**로 반환 (월 0원, PC 전원이 꺼져 있어도 24시간 365일 최신 토큰 자동 유지)
  - `ITS_API_KEY`는 Cloudflare Worker Secret으로만 주입해 프론트엔드 번들 노출 원천 차단
- **지도·상세 페이지 자동 최신 토큰 연동** (`src/client/map-app.js`, `src/client/cam-player.js`, `src/templates/cam-page.mjs`):
  - 지도 진입 및 정적 상세 페이지 재생 시 `/api/live-streams`에서 최신 HLS URL을 자동 병합해 토큰 만료 오류를 영구 해소

---

## [v0.4.3] - 2026-12-22 (전체 사이트 안정성 감사 반영: HLS 자동 복구·최신 세그먼트 검증·CI 충돌 방지·드로어 헤더 고정)

### [수정]
- **ITS 0건 덮어쓰기 방지 안전장치 추가** (`scripts/collect-cameras.mjs`, `.github/workflows/collect-its.yml`): 국토부 ITS API가 해외 IP 차단·일시 장애로 0건을 반환할 때 기존 57대 실시간 도로 CCTV 목록이 삭제되지 않도록 보호 가드 추가 및 해외 러너 자동 스케줄 비활성화
- **HLS 헬스체크 오탐(404) 제거** (`scripts/healthcheck.mjs`): 라이브 슬라이딩 윈도우에서 만료 직전인 첫 세그먼트 대신 **최신 세그먼트(`length - 1`)**를 검증하고 `404` 시 `Range GET`으로 1회 재시도하도록 개선
- **HLS 재생 자동 복구 & `🔄 다시 연결` 버튼 + 데이터 캐시 재검증** (`src/client/map-app.js`, `src/client/cam-player.js`): 일시적 네트워크/미디어 오류 시 `startLoad()` / `recoverMediaError()`로 1회 자동 복구하고, 폴백 화면에 즉시 재시도 버튼 추가 및 `/data/*.json` `cache: 'no-cache'` 적용
- **CI/CD 안정성 강화** (`.github/workflows/collect-its.yml`, `.github/workflows/healthcheck.yml`): `collect-its.yml` 실행 시각을 `15 */6 * * *`로 분산, `timeout-minutes: 10` 추가, 푸시 전 `git pull --rebase --autostash origin main`으로 동시 커밋 충돌 방지
- **드로어 헤더 잘림 방지** (`src/styles/main.css`): `.drawer-header`에 `flex-shrink: 0`을 추가해 본문 길이에 관계없이 상단 제목 영역이 고정되도록 개선

---

## [v0.4.2] - 2026-12-22 (ITS 토큰 갱신 주기 개선, 자동 배포 연동 및 별보기 카드 줄바꿈 수정)

### [수정]
- **별보기 카드 줄바꿈 깨짐 수정** (`src/styles/main.css`, `src/client/map-app.js`, `src/templates/cam-page.mjs`, `src/client/cam-player.js`):
  - `.astro-card-header`·`.astro-score-pill`·`.astro-slot-stat strong`에 `white-space: nowrap` 적용 및 `월몰(달 없음)` → `달 없음` 간결화로 `Bortle 4`, `오늘 밤 평균 N점 (등급)`, `달 없음`이 한 줄로 깔끔하게 표시되도록 교정
- **ITS 스트림 토큰 만료 방지 및 Cloudflare 자동 배포 단계 추가** (`.github/workflows/collect-its.yml`, `.github/workflows/healthcheck.yml`):
  - ITS 재수집 주기를 6시간(`0 */6 * * *`, 월 약 240회)으로 조정해 스트림 토큰 만료를 방지하고, `CLOUDFLARE_API_TOKEN` 등록 시 `kviewmap.com` 자동 배포가 함께 실행되도록 보강

---

## [v0.4.1] - 2026-12-21 (별보기 점수 라벨 명확화 및 달 밝기·구름량 기반 한 줄 관측 팁 추가)

### [수정]
- **별보기 점수 라벨 명확화 (KO/EN):** 상단 배지를 **`오늘 밤 평균 N점` / `Tonight Avg N`**, 시간대 슬라이더 점수를 **`이 시각 N점` / `At this hour N`**으로 구분해 야간 평균 점수와 단일 시각 점수 간 차이를 직관적으로 이해할 수 있게 개선 (`src/client/map-app.js`, `src/templates/cam-page.mjs`, `src/client/cam-player.js`)
- **조건별 한 줄 관측 팁 자동 노출 (KO/EN):** 야간 구름량(30% 기준)과 달 밝기(30%/70% 기준)에 따라 4단계 맞춤 관측 코멘트(`.astro-obs-tip`)를 지도 드로어 및 상세 페이지 별보기 카드에 표시 (`src/client/map-app.js`, `src/templates/cam-page.mjs`, `src/styles/main.css`)

---

## [v0.4.0] - 2026-12-21 (애드센스 심사 대비 고품질 가이드 허브 및 5종 정적 가이드 KO/EN 추가)

### [추가]
- **가이드 허브(`/guide/`, `/en/guide/`) 및 5종 정적 가이드(KO/EN 총 12개 페이지) 구축** (`src/templates/guide-page.mjs`, `scripts/build.mjs`):
  1. `한국 별보기 성지 TOP 9 완벽 가이드` (`/guide/korea-stargazing-top9/`)
  2. `강원도 겨울 운전·폭설 결빙 주의 구간 가이드` (`/guide/gangwon-winter-driving/`)
  3. `Bortle 등급(빛공해)이란? 별보기 점수 100점 읽는 법` (`/guide/bortle-scale-guide/`)
  4. `동해안 일출·해변·서핑 실시간 뷰 가이드` (`/guide/east-coast-sunrise-surfing/`)
  5. `강원도 주요 스키장 실시간 설경 & 접근 도로 체크 가이드` (`/guide/gangwon-ski-season/`)
- 각 가이드에 소제목(`h2`/`h3`), 비교 요약 표, 체크리스트, 실시간 기상·별보기 점수가 연동된 관련 거점(`/cam/{slug}/`) 카드 링크 5~9개, `Article` JSON-LD, `canonical` 및 상호 `hreflang`(`ko`/`en`/`x-default`) 자동 생성
- `sitemap.xml`에 `/guide/`, `/en/guide/` 및 5종 가이드 KO/EN URL 12개 자동 포함

### [수정]
- 헤더·푸터·시작화면 상단에 **`가이드` / `Guides`** 네비게이션 링크 추가 (`src/templates/layout.mjs`, `src/templates/map-page.mjs`)
- 모든 거점 상세 페이지(`/cam/{slug}/`, `/en/cam/{slug}/`) 하단에 거점 성격에 맞는 추천 가이드 배너를 역방향 연결 (`src/templates/cam-page.mjs`)
- 가이드 전용 에디토리얼 스타일(표·체크리스트·허브 그리드·상세 배너) 추가 (`src/styles/main.css`)

---

## [v0.3.9] - 2026-12-21 (전국 별보기 성지 8곳 확장 및 방문당 페이지뷰·내부 이동 UX 개선)

### [추가]
- **전국 별보기 성지 `stargazing_only` 8곳 추가** (`data/curated-sources.json`, 기존 안반데기 포함 총 9개 전국 별보기 성지):
  - 경북 영양 반딧불이 생태공원(`gyeongbuk`, Bortle 1), 경남 합천 황매산 정상·오토캠핑장(`gyeongnam`, Bortle 2), 충북 단양 소백산 연화봉(`chungbuk`, Bortle 2), 전북 무주 덕유산 설천봉(`jeonbuk`, Bortle 2), 제주 1100고지 휴게소(`jeju`, Bortle 2), 강원 태백 함백산 만항재(`gangwon`, Bortle 2), 강원 횡성 태기산 정상부(`gangwon`, Bortle 2), 강원 인제 조경동·아침가리(`gangwon`, Bortle 1)
  - 영문명(`titleEn`/`nameEn`), 영문 추천 시즌(`bestSeasonEn`), 영문 지역명(`subRegionEn`) 완비 및 좌상단 전국 시/도 지역 필터 자동 노출(`전체`/`강원`/`경북`/`경남`/`충북`/`전북`/`제주`)
- **상세 페이지 내부 순환 섹션 추가** (`scripts/build.mjs`, `src/templates/cam-page.mjs`):
  - 모든 `/cam/{slug}/` 및 `/en/cam/{slug}/` 하단에 오늘 밤 별보기 점수 상위 **`✨ 같은 지역·주변 추천 명소 3곳`** 카드 리스트 자동 생성

### [수정]
- **지도 드로어 내부 클릭 CTA 강화** (`src/client/map-app.js`, `src/styles/main.css`):
  - 드로어 상단·하단에 `상세 예보 · 5일 별보기 타임 보기 →` (`View Full 5-Day Forecast →`) CTA 배치
  - 전국 지도를 부드럽게 탐색할 수 있도록 `minZoom: 6` 확장 및 강원 외 시/도 선택 시 별보기 밤하늘 모드 자동 전환 적용

---

## [v0.3.8] - 2026-12-21 (INP 200ms 이하 달성을 위한 지도 인터랙션·CSS 페인트 성능 최적화)

### [수정]
- **지도 모드·필터 클릭 즉각 반응 및 메인 스레드 양보** (`src/client/map-app.js`):
  - `yieldToNextPaint()`(`requestAnimationFrame` + `setTimeout(..., 0)`)를 도입해 카툰/별보기/실제 모드 스위치 및 지역·카테고리·거점 유형 필터 클릭 시 버튼 활성 UI가 먼저 페인트된 뒤 Leaflet 레이어·마커·오버레이 작업을 다음 프레임으로 양보
  - 마커 캐시(`markerCache`) + `#cctv-map.map-tone--stargazing` CSS 토글(`.pill-mode-normal` / `.pill-mode-astro`)로 모드 전환 시 81개 마커 재생성(0회) 제거, 필터 전환 시 `clusterGroup.addLayers()` 일괄 추가 및 `chunkedLoading: true` 적용
  - Bortle 1~3 오버레이 그룹 지역별 캐싱, `clusterGroup` 단일 위임 클릭 리스너(81개 → 1개), `resize` `{ passive: true }` + 디바운스 적용
- **마커 클릭 & 드로어 2단계 렌더링** (`src/client/map-app.js`):
  - 마커 클릭 시 드로어 뼈대(제목·배지·현재 기온·오늘 밤 별보기 점수)를 즉시 페인트하고, 5일 예보 리스트·시간대 슬라이더·시즌 바·스트림 마운트는 `requestAnimationFrame` 이후에 채워 클릭 지연 최소화
  - `drawerAstro` 날짜/슬라이더 이벤트 리스너를 단일 위임 리스너로 통합해 중복 등록 제거
- **CSS 페인트·GPU 합성 부하 축소** (`src/styles/main.css`):
  - `.bortle-halo` 순수 `radial-gradient` + `contain: layout paint style` + `pointer-events: none` 정리, `.stargazing-legend`에 `pointer-events: none` 및 `opacity`/`transform` 전환 적용
  - 슬라이딩 드로어(`.cam-drawer`), 클러스터(`.glass-cluster`), 히어로 오버레이(`.hero-overlay`)의 과도한 `backdrop-filter: blur(22px)`·`box-shadow` 및 타일 `filter` 트랜지션을 경량화하고, 드로어 개폐 애니메이션을 `translate3d` + `opacity` 전용으로 최적화

---

## [v0.3.7] - 2026-12-19 (대표 공식 라이브·웹캠 추가, 자동 헬스체크·폴백 및 상단 퀵 필터 도입)

### [추가]
- **검증된 공식 YouTube 라이브 4곳 & 공식 웹캠 2곳 연결** (`data/curated-sources.json`):
  - `📺 공식 라이브`: 알펜시아 리조트(공식 채널), 강릉 강문·경포해변(KT GiGAeyes 공식 라이브), 고성 아야진·천진·거진 해변(강원고성군 공식 채널), 설악산 울산바위 전경(미시령동서관통도로 공식 채널)
  - `🔗 공식 웹캠`: 모나 용평리조트 드래곤프라자, 발왕산 정상 스카이워크(모나용평 공식 웹캠 페이지)
- **공식 라이브·웹캠 헬스체크 스크립트 및 주간 리포트 워크플로우 구축:**
  - `scripts/health-check.mjs` (`npm run health-check`): 5초 타임아웃 HTTP 200 + YouTube oEmbed/임베드/라이브 활성 여부를 검증해 `data/health-status.json` 저장
  - `.github/workflows/health-check.yml`: 주 1회 자동 실행(`main` 자동 커밋·푸시 금지), 비활성 항목 감지 시 워크플로우 요약 및 GitHub Issue 리포트로만 보고
- **지도 상단 퀵 필터 칩 & 4종 배지/마커 구분** (`src/templates/map-page.mjs`, `src/client/map-app.js`, `src/styles/main.css`):
  - `전체` / `🎥 도로 CCTV` / `📺 공식 라이브` / `🔗 공식 웹캠` / `✨ 날씨·별보기` 원클릭 필터 및 실시간 동적 개수 표시
  - 활성 공식 라이브가 0건일 때 안내 문구와 함께 `✨ 날씨·별보기` 거점을 자동 안내

### [수정]
- **자동 폴백(Fallback) 처리:** 헬스체크가 `offline`/`fallback`이거나 `iframe` 로드·재생 오류가 발생하면 검은 화면 대신 기상청 실황 날씨·별보기 정보와 `"현재 라이브가 비활성 상태입니다(시즌/기관 사정)"` 안내로 즉시 전환 (`src/client/map-app.js`, `src/client/cam-player.js`, `src/templates/cam-page.mjs`)
- 기존 실시간 도로 CCTV 57대 및 `allowNearbyIts: false` 정책을 그대로 유지하고, 깨진 것으로 확인된 리조트 구 웹캠 보조 링크(하이원·웰리힐리·엘리시안) 정리

---

## [v0.3.6] - 2026-12-18 (하이원·해변·도로 거점 명칭과 실제 CCTV 1:1 정확 매칭 교정)

### [수정]
- **스키장·해변 명칭↔CCTV 불일치 해소:** 하이원 리조트(`정선 메이힐스`), 휘닉스 평창(`평창 태기사거리`) 및 동해안 해변 6곳(속초·낙산·하조대·주문진·추암·정동진)에 인근 국도 교차로 CCTV가 잘못 매칭되던 문제를 전면 교정해, 도로 외 거점(`ski`, `mountain`, `coast`)에는 인근 도로 ITS 영상을 임의 대체하지 않도록 차단 (`data/curated-sources.json`, `scripts/collect-cameras.mjs`)
- **도로 거점 12곳 1:1 정확 매칭:** `preferredItsName` 매칭 및 실제 카메라 좌표 동기화를 도입해 대관령IC(`[영동선] 대관령`), 진부IC(`[국도6] 평창 진부IC`), 평창IC(`[국도31] 평창 평창IC`), 둔내IC(`[국도6] 횡성 둔내IC`), 진부령(`[국도46] 고성 진부령 정상`), 동홍천IC(`[서울양양선] 동홍천`), 인제양양터널(`[서울양양선] 인제양양터널(양양1)`)을 실제 일치하는 카메라로 교정하고, 대관령·미시령 제목도 실제 촬영 위치에 맞게 명확화
- **강원도 경계 외 타지역 ITS 제외:** 경기도(여주 `멱곡리`/`남한강`, 가평 `설악`/`신천리`) 및 충청북도(제천 `월림4교`/`장평리`) 경계 카메라를 제외 필터에 추가
- 영상이 없는 날씨·별보기 전용 거점의 오해 소지 문구(`실시간 파도`, `인근 도로 CCTV`, `공식 웹캠` 등)를 실제 제공 정보 기준으로 정리

---

## [v0.3.5] - 2026-12-18 (지도 드로어 CCTV 영상 영역 0px 축소 Flexbox 버그 긴급 수정)

### [수정]
- 지도 상세 드로어(`.drawer-body`) 내부에서 5일 별보기 카드 높이에 밀려 상단 영상 플레이어(`.player-shell`)가 `flex-shrink: 1`로 `0px`까지 찌그러지던 레이아웃 버그 수정 (`flex-shrink: 0; min-height: 210px;` 적용, `src/styles/main.css`)
- 드로어 내 HLS 플레이어에 `defaultMuted = true` 및 `MANIFEST_PARSED` 즉시 `video.play()` 호출 보강 (`src/client/map-app.js`)

---

## [v0.3.4] - 2026-12-18 (깨진 외부 링크·데모 영상 제거, 실시간 CCTV 확대 및 지도 CCTV 식별 UI 도입)

### [추가]
- 지도 우상단에 **`🎥 CCTV만`** 원클릭 필터 토글 추가 (실시간 영상이 바로 재생되는 CCTV 거점만 즉시 필터링)
- 지도 마커·툴팁·시작화면 지표·하단 목록·상세 페이지·주변 4곳 카드 전체에 **`🎥 실시간 CCTV`(실선+녹색점+📹)**와 **`✨ 날씨·별보기 거점`(점선+✨)** 시각 구분 적용

### [수정]
- SSL 인증서 오류(`gn.go.kr`, `sokchotour.com`, `its.go.kr`) 및 404/500이 발생하던 깨진 외부 링크와 데모 영상(`test-streams.mux.dev`) 전면 제거
- 미시령·인제양양터널·속초/낙산/하조대/주문진/추암/정동진 해변·하이원/휘닉스 진입로 등 총 20개 큐레이션 거점을 인근 **실제 국토부 ITS 실시간 HTTPS HLS 스트림**으로 확대 업그레이드 (실시간 인라인 CCTV 65대 + 날씨·별보기 전용 14곳)
- CCTV가 설치되지 않은 산 정상·리조트 거점은 오류 화면 대신 깔끔한 **실시간 날씨·별보기 관측 거점** 카드(+검증된 200 공식 홈페이지 보조 링크)로 전환

---

## [v0.3.3] - 2026-12-18 (Cloudflare 첫 배포 및 커스텀 도메인 `kviewmap.com` 연결)

### [추가]
- Cloudflare Workers Static Assets(`cloudflare.config.ts`)로 첫 프로덕션 배포 및 커스텀 도메인 **`https://kviewmap.com`** (`www.kviewmap.com`) 연결 완료
- GitHub 원격 저장소(`spam7799-cloud/kviewcctv`) 연결 및 전체 버전 태그 푸시 완료

### [수정]
- `scripts/build.mjs`의 `SITE_URL` 우선순위(`SITE_URL` → `CF_PAGES_URL` → `https://kviewmap.com`)를 실제 운영 도메인 기준으로 정비해 `sitemap.xml`, `canonical`, `hreflang`, `robots.txt`가 `https://kviewmap.com`으로 자동 생성되도록 동기화
- `.env.example`, `.github/workflows/healthcheck.yml`, `.github/workflows/collect-its.yml`, `src/templates/info-pages.mjs`, `README.md`, `TASK.md`의 기준 도메인 최신화

---

## [v0.3.2] - 2026-12-18 (제휴·광고 자리표시자 기본 숨김 및 배포 UI 정리)

### [수정]
- 수익 코드가 연결되지 않은 제휴 자리표시자(쿠팡·숙소 검색 링크)와 빈 AdSense Placeholder 박스를 기본 숨김 처리해 화면 완성도 및 애드센스 심사 대비 품질 향상 (`scripts/build.mjs`, `src/templates/map-page.mjs`, `src/templates/cam-page.mjs`, `src/client/map-app.js`)
- 추후 제휴·애드센스 승인 시 환경변수(`ENABLE_AFFILIATE=true`, `ADSENSE_CLIENT_ID`) 설정만으로 즉시 활성화 가능하도록 구조화 (`.env.example`)

---

## [v0.3.1] - 2026-12-18 (상세 페이지 단일 CCTV 음소거 자동 재생 적용)

### [수정]
- 개별 상세 페이지(`/cam/{slug}/`, `/en/cam/{slug}/`) 진입 시 인라인 스트림(HLS·MP4·YouTube)이 추가 클릭 없이 **음소거(`muted + playsinline`) 상태로 즉시 자동 재생**되도록 개선 (`src/client/cam-player.js`, `src/templates/cam-page.mjs`)
- 지도 화면(`/#map`)의 성능 보호 원칙(마커 클릭 시 1개씩만 로드·닫힘 시 즉시 해제)은 그대로 유지

---

## [v0.3.0] - 2026-12-18 (국토교통부 ITS Open API 실시간 HTTPS HLS 연동 완료)

### [데이터/자동화]
- 국토교통부 ITS Open API(`ITS_API_KEY`) 승인 키 연동 및 **HTTPS 전용 HLS 옵션(`cctvType=4`)** 적용 (`scripts/collect-cameras.mjs`)
- 사각형 바운딩 박스 내 타 시·도(경기·충북·경북 등 1,260건) 노이즈를 필터링하고, 강원도 주요 고속도로(영동선·서울양양선·동해선·중앙선·광주원주선) 및 국도 거점만 정밀 선별
- 기존 큐레이션 도로 거점 10곳(대관령, 횡계, 진부, 평창, 강릉분기점, 한계령 정상, 진부령 흘리, 동홍천, 둔내, 정선 두문동재 등)을 **실제 ITS HTTPS HLS 라이브 스트림**으로 자동 업그레이드
- 신규 강원 고속도로·국도 ITS 카메라 45곳 병합 (총 79대: 실시간 인라인 HLS 56대, 온라인 78대, 영문 핵심 26곳)
- 기상청 초단기실황 76개 격자 전량 실수집 및 Open-Meteo 5일 야간 예보 동기화 완료

### [보안]
- `.env.example`에 `ITS_API_KEY=your_its_api_key_here` 템플릿 반영 및 플레이스홀더 무시 처리 추가
- `dist/` 전체 빌드 산출물 내 `ITS_API_KEY`·`KMA_API_KEY` 미노출(0건) 검증 완료

---

## [v0.2.1] - 2026-12-17 (5일 야간 날짜·시간 슬라이더 및 연중 추천 시즌 안내 추가)

### [추가]
- **향후 5일 사용자 지정 날짜·시간 슬라이더 (`src/client/map-app.js`, `src/client/cam-player.js`, `src/templates/cam-page.mjs`):**
  - 지도 상세 드로어 및 전체 정적 상세 페이지(`/cam/{slug}/`, `/en/cam/{slug}/`)의 `5일 별보기 예보 카드` 내에 클릭 가능한 5일 날짜 칩 + 시간대 슬라이더(`20:00~04:00`) 추가
  - 슬라이더 조작 시 선택한 시점의 **예상 구름량(%), 예상 기온(°C), 달 위상·조도 및 월출/월몰 여부, 최종 별보기 점수(0~100점)**가 즉시 갱신됨
- **장기(연중) 최적 방문·별보기 `추천 시즌` 안내 (`data/curated-sources.json`, `scripts/collect-cameras.mjs`):**
  - 34개 전 거점(안반데기 등 `stargazing_only`·산악·스키장·해변·도로)에 `bestSeason`, `bestSeasonEn`, `bestMonths` 필드 추가
  - 드로어 및 상세 페이지 별보기 카드 하단에 `🗓️ 추천 시즌` 배지와 12개월 피크 하이라이트 바 표시

### [수정]
- `scripts/lib/astro.mjs`에 월령 기반 월출/월몰(`isMoonAboveHorizon`) 추정 로직과 시간대별 슬롯(`slots`) 출력 추가 (월몰 이후 달빛 간섭 0% 반영으로 새벽 최적 시간대 점수 정밀화)
- `stargazing_only` 상세 페이지에서도 시간 슬라이더가 정상 동작하도록 `cam-player.js` 스크립트 공통 로드

---

## [v0.2.0] - 2026-12-17 (전국 확장 지역 구조 · 별보기 모드 Bortle 밤하늘 오버레이 · 별보기 SEO 자동화)

### [추가]
- **전국 확장 대비 표준 지역 구조 & 콤팩트 지역 선택기:** `scripts/lib/regions.mjs` 추가, `data/curated-sources.json`·`data/cameras.json` 전 항목에 표준 `region` 코드(`"gangwon"`, 향후 `"gyeongbuk"`, `"gyeongnam"`, `"jeju"`, `"chungbuk"` 확장 가능)와 `subRegion`, `bortle`(1~9), `stargazingSpot` 필드 표준화
- **CCTV 없는 별보기 전용 포인트(`streamType: "stargazing_only"`) 지원:** 첫 전용 포인트 `강릉 안반데기 은하수·별보기 성지 (Bortle 2)` 추가 및 `collect-cameras.mjs`, `healthcheck.mjs`, `build.mjs`, `map-app.js`, `cam-page.mjs` 무결성 대응
- **천문·별보기 점수 및 향후 5일 야간 예보 엔진 (`scripts/lib/astro.mjs`):** 달 위상·조도(0~100%), Bortle 등급, 야간 구름량·강수·습도 기반 별보기 점수(0~100점) 및 향후 5일 최적 별보기 시간대 자동 산출
- **카툰 지도 `✨ 별보기 모드` 및 밤하늘 Bortle 방사형 그라데이션 오버레이:**
  - 전용 밤하늘 다크 네이비/인디고 카툰 SVG(`src/assets/gangwon-cartoon-map-night.svg`) 생성 및 우하단 3단 스위치(`🎨 카툰 지도` · `✨ 별보기 모드` · `🗺️ 실제 지도`) 적용
  - `bortle <= 3` 또는 `stargazingSpot: true` 거점 주변에 Leaflet `L.circle` + 방사형 별빛 그라데이션 오버레이(`.bortle-halo`) 및 다크 글래스 `✨ B3 · 86점` 별보기 마커·클러스터 구현
- **별보기·빛공해 키워드 SEO 메타 및 구조화 데이터 자동화 (`src/templates/cam-page.mjs`):**
  - KO/EN 전 상세 페이지 `<title>`·`<meta name="description">`에 현재 기온, 강수 여부, 빛공해 등급(`Bortle`), 오늘 밤 별보기 점수 및 향후 5일 최적 별보기 시간대 자동 결합
  - JSON-LD `@type: ["Place", "TouristAttraction"]`에 별보기/빛공해 설명 및 `additionalProperty` 반영 (`stargazing_only` 포인트는 `VideoObject` 자동 생략)

### [데이터/자동화]
- `scripts/fetch-weather.mjs`에서 기상청 초단기실황(`KMA_API_KEY`, 31개 격자)과 Open-Meteo 5일 시간별 야간 예보를 결합해 `data/weather.json`에 `astro` 5일 예보 자동 저장

### [보안]
- `dist/` 전체 빌드 산출물 내 `KMA_API_KEY`·`ITS_API_KEY` 미노출(0건) 재검증 완료

---

## [v0.1.3] - 2026-12-17 (커스텀 카툰 일러스트 강원도 지도 & VWorld 2단계 하이브리드 전환)

### [추가]
- 실제 위경도(Leaflet Web Mercator 투영)에 정확히 정렬된 **커스텀 파스텔·카툰 일러스트 강원도 SVG 지도** 생성기(`scripts/generate-cartoon-map.mjs`) 및 에셋(`src/assets/gangwon-cartoon-map.svg`) 추가:
  - 파스텔 민트/스카이블루 동해 + 귀여운 물결·돛단배 장식
  - 따뜻한 크림·연두·겨울 설경 화이트 강원도 둥근 외곽선 및 백두대간 하이라이트
  - 설악산·오대산·대관령·태백산 눈 덮인 카툰 산, 스키장 침엽수·눈송이 일러스트
  - 영동(피치)·서울양양(버터 옐로우)·동해(스카이 블루) 굵고 둥근 파스텔 고속도로 라인
- 지도 우하단에 **`🎨 카툰 지도` / `🗺️ 실제 지도(VWorld)`** 원클릭 세그먼트 스위치 추가

### [수정]
- 지도 기본 배경을 `L.imageOverlay` 기반의 **`🎨 카툰 지도`**로 설정하고, 실제 위경도 좌표에 날씨+카메라 알약 마커를 정확히 매칭
- 사용자가 상세 도로·위치를 보고 싶을 때 **`🗺️ 실제 지도(VWorld)`**로 즉시 전환할 수 있으며, 기존 VWorld 타일 + OpenStreetMap 자동 폴백 구조 유지 (`src/client/map-app.js`, `src/templates/map-page.mjs`, `scripts/build.mjs`)

---

## [v0.1.2] - 2026-12-17 (UI/UX 애플 스타일 개편 및 날씨+카메라 알약 마커 도입)

### [추가]
- 애플(Apple) 스타일 미니멀 글래스모피즘 시작화면(`#hero-overlay`) 도입: 큰 헤드라인(`"강원도의 지금, 한눈에."` / `"Gangwon Live, At a Glance."`), 실시간 요약 지표 3종(온라인 카메라 수·강원 평균 기온·현재 강설/강수 지역 수), **`실시간 지도 열기 →`** Primary CTA 버튼, 인기 거점 퀵 카드 4개(대관령·설악산·평창 스키장·강릉 해변)
- 접이식 하단 플로팅 팝오버(`📍 지역 이동`, `🗺️ 지도 스타일` — VWorld 파스텔·백지도·위성·OSM·지형) 및 애플 지도 스타일 우하단 플로팅 줌 버튼(`+`, `−`) 추가

### [수정]
- 지도 상단 2줄 헤더·필터 바를 제거하고, 반투명 유리(`backdrop-filter: blur(16px)`) 플로팅 알약 컨트롤(좌상단 홈+카테고리 `전체/도로/스키/산/해변`, 우상단 `온라인만`+`EN/KO`)로 대폭 단순화
- VWorld 기본 지도(`.leaflet-tile-pane`)에 부드러운 파스텔/카툰 톤 CSS 필터 적용(위성 선택 시 자동 해제, OSM 자동 폴백 유지)
- 기존 `R`, `S`, `M`, `C` 알파벳 마커를 완전 폐기하고, **`카메라 상태 점 + 카테고리 아이콘(🚗/🎿/⛰️/🌊) + 날씨 이모지(☀️/⛅/🌧️/❄️) + 현재 기온`**을 동시 표시하는 둥근 흰색 알약 마커(`.pill-marker`) 및 글래스모피즘 클러스터 배지(`.glass-cluster`)로 전면 교체
- 상세 드로어를 둥근 플로팅 애플 시트 형태로 개선하고, 유튜브 임베드 하단에 1클릭 공식 링크 폴백 바 추가

### [데이터/자동화]
- 재생 불가 오류가 발생하던 샘플 유튜브 항목(용평리조트·경포해변)을 공식 웹캠 안내 링크(`external`)로 안전하게 정리 (`data/curated-sources.json`, `data/cameras.json`)
- `scripts/healthcheck.mjs` YouTube Live 검증에 임베드 차단(`playableInEmbed: false`) 및 녹화 재생 불가 오류 문구 감지 로직 추가

---

## [v0.1.1] - 2026-12-17 (ITS 쿼터 보호 및 애드센스 심사 대비 페이지 추가)

### [추가]
- Google AdSense 심사 및 서비스 신뢰성 확보를 위한 기본 정적 페이지 6종 생성 (`src/templates/info-pages.mjs`):
  - 국문: `/about/`(서비스 소개 및 데이터 출처 안내), `/privacy/`(개인정보처리방침), `/terms/`(이용약관)
  - 영문: `/en/about/`, `/en/privacy/`, `/en/terms/`
- 모든 메인·상세 페이지 푸터(`src/templates/layout.mjs`)에 서비스 소개·개인정보처리방침·이용약관 링크 연결 및 `sitemap.xml`(`hreflang` 포함) 자동 반영

### [데이터/자동화]
- 국토교통부 ITS Open API 무료 한도(월 1,000건) 보호를 위해 2시간 주기 `.github/workflows/healthcheck.yml`에서 `collect-cameras.mjs` 호출을 제거 (`healthcheck.mjs` + `fetch-weather.mjs` + `build.mjs`만 실행)
- ITS 목록 동기화 전용 `.github/workflows/collect-its.yml` 워크플로우 신규 분리 (하루 1회 한국시간 새벽 03:00 실행, 월 약 60건 호출 + `workflow_dispatch` 수동 실행 지원)

---

## [v0.1.0] - 2026-12-17 (MVP 초기 구축 완료)

### [추가]
- 강원도 겨울 도로·설경·스키장·산악·동해안 실시간 CCTV 지도 & 날씨 웹서비스(KO/EN) 전체 스캐폴딩 구축 (`package.json`, `scripts/`, `src/`, `data/`)
- Leaflet + MarkerCluster 기반 인터랙티브 지도 UI 구현: 카테고리 필터(`전체`, `도로·고개`, `스키·산악`, `해안`), `온라인 카메라만 보기` 기본 ON 토글, 지역 퀵 점프(`대관령`, `미시령/속초`, `평창/스키장`, `강릉/동해`)
- 마커 클릭 시에만 `hls.js` 또는 YouTube 공식 `iframe`을 지연 로드하고 드로어 닫힘 시 즉시 해제하는 성능 우선 플레이어 및 맥락형 제휴·AdSense 슬롯 구현
- KO 전체 33개(`/cam/{slug}/`) 및 EN 외국인 핵심 명소 25개(`/en/cam/{slug}/`) 정적 SEO 페이지 자동 빌더(`scripts/build.mjs`) 구축: 실시간 기상 반영 `<meta name="description">`, 주변 가까운 카메라 4곳(`km`), `canonical`, `hreflang`, JSON-LD(`Place` + `VideoObject`), `sitemap.xml`, `robots.txt` 생성
- 로컬 정적 미리보기 서버(`scripts/dev-server.mjs`) 및 프로젝트 운영 문서(`GEMINI.md`, `TASK.md`, `README.md`, `CHANGELOG.md`) 작성

### [수정]
- 지도 기본 배경 타일을 국토정보플랫폼 **브이월드(VWorld Base)**로 설정하고, 위성(`Satellite`)·OpenStreetMap·지형 타일 전환 및 키 미설정·`tileerror` 연속 발생 시 **OpenStreetMap 자동 폴백** 로직 적용
- 지도 상세 드로어 및 `/cam/{slug}` 정적 페이지에 강수형태(`없음/비/눈` 등)와 1시간 강수/적설량, 기상 출처(`기상청(KMA)`) 표시 강화
- Windows 환경의 UTF-8 BOM 포함 `.env` 및 `.env.local`을 안전하게 로드하도록 `scripts/lib/env.mjs` 보강

### [데이터/자동화]
- 강원도 핵심 거점 33곳 큐레이션 원본(`data/curated-sources.json`, 영문 핵심 25곳 포함) 및 국토교통부 ITS Open API 병합·HTTPS/Mixed Content 필터링·좌표 중복 제거 스크립트(`scripts/collect-cameras.mjs`) 구현
- HLS(`#EXTM3U` + 마스터/미디어 플레이리스트 + 첫 세그먼트 `HEAD`/`Range` 200·206 검증) 및 YouTube Live(`oEmbed` + `isLive`/`endTimestamp` 검증), 2회 연속 실패 시 오프라인 전환 플래핑 방지 헬스체크(`scripts/healthcheck.mjs`) 구현
- 기상청 단기예보 초단기실황 API(`KMA_API_KEY`, 격자 `{ nx, ny }` 30곳 전량 실수집 검증 완료) + 발표 지연(`03 NO_DATA`) 1시간 이전 재시도 + 무료 Open-Meteo 자동 폴백(`scripts/fetch-weather.mjs`) 구현
- 2시간 주기 자동 수집·헬스체크·기상 갱신 및 데이터 변경 시에만 자동 커밋하는 GitHub Actions 워크플로우(`.github/workflows/healthcheck.yml`) 구성

### [보안]
- `.gitignore`에 `.env`, `.env.*`, `dist/`를 명시하고 `!.env.example`만 예외 허용하여 민감 키 및 빌드 산출물의 Git 유출 차단
- `.env.example`에 실제 키 대신 빈 플레이스홀더(`VWORLD_API_KEY=your_vworld_api_key_here`, `KMA_API_KEY=your_kma_api_key_here`)만 유지
- `KMA_API_KEY`를 백그라운드 수집 스크립트 및 GitHub Actions 전용으로 격리하고 프론트엔드 번들(`dist/`) 내 미노출(0건) 검증 완료
