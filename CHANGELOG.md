# 변경 일지 (CHANGELOG)

이 문서는 `gangwon-cctv`(강원도 실시간 CCTV 지도 & 날씨 웹서비스)의 모든 주요 변경 사항을 [시맨틱 버저닝(Semantic Versioning)](https://semver.org/lang/ko/) 기준으로 기록합니다.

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
