# TASK.md — 강원도 실시간 CCTV & 날씨 웹서비스 진행 현황

## 완료된 작업 (`v0.1.0` MVP 기준)

### 1단계: 프로젝트 기반 및 거버넌스
- [x] `GEMINI.md` 작성 (원칙·비목표·스키마·SEO·버전 관리 및 롤백 영구 규칙)
- [x] `TASK.md`, `CHANGELOG.md` 작성 및 동기화
- [x] `package.json`, `.env.example`(빈 템플릿), `.gitignore`(`.env`, `.env.*`, `dist/` 차단) 구성

### 2단계: 데이터 모델 & 큐레이션 초기 데이터
- [x] `scripts/lib/env.mjs`: Windows UTF-8 BOM 대응 `.env`/`.env.local` 로더
- [x] `scripts/lib/geo.mjs`: Haversine 거리 계산, 슬러그 생성, 기상청 단기예보 격자(`nx`, `ny`) 변환 유틸
- [x] `data/curated-sources.json`: 강원도 도로·고개, 스키장, 산악, 동해안 33개 핵심 거점 (`isFeaturedEn: true` 25곳)
- [x] `data/cameras.json` 및 `data/weather.json` 실데이터 생성

### 3단계: 수집·헬스체크·기상 파이프라인
- [x] `scripts/collect-cameras.mjs`: 국토부 ITS Open API 수집 + HTTPS/Mixed Content 필터링 + 큐레이션 병합 및 중복 제거
- [x] `scripts/healthcheck.mjs`: HLS(`#EXTM3U` + 세그먼트 HEAD/Range) & YouTube Live(`oEmbed` + `isLive` 검증) + 2회 연속 실패 플래핑 방지
- [x] `scripts/fetch-weather.mjs`: 기상청 초단기실황(`KMA_API_KEY`) 30개 격자 실수집 검증 완료 + Encoding/Decoding 안전 처리 + Open-Meteo 자동 폴백

### 4단계: 지도 UI(Leaflet) 및 정적 SEO 사이트 빌더
- [x] `scripts/generate-cartoon-map.mjs` & `src/assets/gangwon-cartoon-map(-night).svg`: 주간 파스텔 + 야간 다크 네이비 카툰 일러스트 SVG 지도 구축 (`v0.1.3`~`v0.2.0`)
- [x] `scripts/lib/regions.mjs` & `scripts/lib/astro.mjs`: 전국 확장 지역 코드(`region`), `stargazing_only` 전용 포인트, 달 위상·월출/월몰·Bortle 기반 5일 시간별 별보기 점수/슬라이더 엔진 (`v0.2.0`~`v0.2.1`)
- [x] `src/styles/main.css` & `src/client/map-app.js`: 애플 스타일 시작화면, 콤팩트 지역 선택기, `🎨 카툰 / ✨ 별보기(Bortle 방사형 오버레이) / 🗺️ 실제(VWorld+OSM 폴백)` 3단 스위치, 5일 날짜·시간 슬라이더, `추천 시즌` 배지 (`v0.2.1`)
- [x] `src/templates/*` & `scripts/build.mjs`: KO 34개 + EN 26개 정적 SEO 페이지(별보기·Bortle 메타 및 `TouristAttraction` JSON-LD 자동 생성), 안내/정책 6개, 주변 4곳 링크, `sitemap.xml`, `robots.txt` 생성
- [x] `scripts/dev-server.mjs`: 로컬 미리보기 서버 (`http://localhost:8788`)

### 5단계: 자동화 워크플로우·배포 가이드·로컬 검증
- [x] `.github/workflows/healthcheck.yml`: 2시간 주기 헬스체크·기상 갱신 (`secrets.KMA_API_KEY` 격리, ITS 수집 제외)
- [x] `.github/workflows/collect-its.yml`: ITS 무료 한도(월 1,000건) 보호용 일 1회(새벽 03:00 KST) + 수동 수집 워크플로우 분리
- [x] 애드센스 심사 대비 기본 정적 페이지(`about/`, `privacy/`, `terms/` KO·EN 6종) 및 푸터·`sitemap.xml` 연결
- [x] `README.md`: 로컬 실행, Cloudflare Pages 배포, VWorld 키 등록, 버전 확인 및 롤백 가이드
- [x] `collect`, `weather`, `build`, `healthcheck --dry-run` 및 `dist/` 내 `KMA_API_KEY` 미노출(0건) 검증 완료

---

## 남은 작업 (다음 마일스톤)

### 6단계: 첫 Git 저장소 초기화·커밋 및 GitHub 푸시
- [x] `.gitignore` 및 `.env` 제외 상태 최종 확인 후 첫 커밋 및 태그 생성
- [x] GitHub 원격 저장소(`spam7799-cloud/kviewcctv`) 연결 및 `main` 브랜치·전체 태그 푸시 완료

### 7단계: 국토부 ITS Open API 실제 연동 (`v0.3.0` 완료)
- [x] 국가교통정보센터(`its.go.kr`) Open API 키 승인 완료 및 `.env`에 `ITS_API_KEY` 등록
- [x] `cctvType=4`(HTTPS HLS) 적용 및 강원도 실제 고속도로·국도 56대 인라인 HLS 병합·기상(76격자)·정적 빌드 검증 (`v0.3.0`)
- [ ] 큐레이션 외부 웹캠 중 깨진 링크 지속 정리 및 실방송 링크 최신화

### 8단계: Cloudflare 프로덕션 배포 및 `kviewmap.com` 연결 (`v0.3.3`)
- [x] 커스텀 도메인 `kviewmap.com` 확보 및 Cloudflare DNS 활성화
- [x] `SITE_URL` 기본값·`sitemap.xml`·`canonical`/`hreflang` 실제 주소(`https://kviewmap.com`) 동기화 및 첫 프로덕션 배포
- [ ] GitHub Repository Secrets(`ITS_API_KEY`, `KMA_API_KEY`, `VWORLD_API_KEY`) 등록 및 `healthcheck.yml` 수동 실행 검증
- [ ] 브이월드 콘솔 허용 도메인에 `https://kviewmap.com` 등록 (미등록 시 OSM 자동 폴백 동작)

### 9단계: 수익화 및 검색엔진 등록 (`v0.4.0`~`v0.8.3` 완료)
- [x] Google Search Console 및 네이버 서치어드바이저 소유 확인·`sitemap.xml` 제출 완료
- [x] 전국 122개 거점(강원·부산·서울·제주·별보기), YouTube LIVE 8곳, 공식 웹캠 25곳, 6그룹 아코디언, 캐시 버스팅 배포 완료 (`v0.8.3`)
- [x] 부산 번체중문(`/zh-tw/`) 실시간 체감온도 옷차림 가이드(`今日穿搭建議`) + SNS 현장 옷차림 검색 칩 + KKday 제휴 링크(`cid=29350`) 라이브 배포 완료
- [x] `CONTENT_CALENDAR.md` 작성 및 대만 Threads 1회차 초안 준비 완료
- [ ] 실제 Google AdSense 심사 승인 후 게시자 ID(`ADSENSE_CLIENT_ID`) 반영
