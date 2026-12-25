# 강원도 실시간 CCTV 지도 & 날씨 웹서비스 (KO / EN)

Cloudflare Pages + GitHub Actions 기반의 **월 0원 무료 인프라**로 운영하는 강원도 겨울 도로·설경·스키장·산악·동해안 실시간 CCTV 지도 & 날씨 정적 웹서비스입니다.

## 핵심 특징
- **지도 중심 UX (Leaflet + MarkerCluster):** 유료 쿼터 리스크 없는 OpenStreetMap 기본 타일, 등고선 지형, VWorld 타일 전환 옵션 지원.
- **성능 우선 지연 로드:** 지도 진입 시 여러 영상을 자동 재생하지 않으며, 마커 클릭 시에만 `hls.js` 또는 YouTube `iframe`을 지연 로드하고 닫힘 시 즉시 해제합니다.
- **정교한 헬스체크 (플래핑 방지):**
  - HLS(`.m3u8`): `#EXTM3U` 헤더 + 마스터/미디어 플레이리스트 파싱 + 첫 세그먼트(`.ts`/`.m4s`) `HEAD`/`Range` 200·206 검증
  - YouTube Live: `oEmbed` 200 확인 + `watch` HTML 내 `isLive`/`liveBroadcastDetails` 검증으로 종료·비공개 영상 필터링
  - **2회 연속 실패 시** `offline` 전환, 1회 성공 시 즉시 `online` 복구
- **SEO 극대화 정적 페이지 (KO/EN):**
  - 국문 `/cam/{slug}/` 전체 거점 생성, 영문 `/en/cam/{slug}/` 외국인 인기 명소(`isFeaturedEn: true`) 25곳 생성
  - 실시간 기상(기온·풍속·강수/강설·체감온도)을 `<meta name="description">`과 본문에 자동 결합
  - 하단 **주변 가까운 카메라 4곳(거리 km)** 내부 링크, `canonical`, `hreflang`, `Place` + `VideoObject` JSON-LD, `sitemap.xml`, `robots.txt` 자동 생성

---

## 빠른 시작 (API 키 없이 바로 실행)

Node.js 20 이상만 설치되어 있으면 외부 npm 패키지 설치 없이 바로 동작합니다.

```bash
# 1. 큐레이션 기반 카메라 데이터 생성 (ITS_API_KEY가 있으면 실시간 고속도로/국도 자동 병합)
npm run collect

# 2. 기상 메타데이터 수집 (KMA_API_KEY가 없으면 무료 Open-Meteo / 오프라인 fallback 자동 사용)
npm run weather

# 3. 정적 사이트 빌드 (dist/ 생성)
npm run build

# 4. 로컬 미리보기 서버 실행 (http://localhost:8788)
npm run dev
```

실시간 스트림 헬스체크를 수동으로 확인하려면:

```bash
npm run healthcheck
# 파일 저장 없이 결과만 확인
node scripts/healthcheck.mjs --dry-run
```

---

## 환경변수 (`.env` & GitHub Secrets)

`.env.example`을 `.env`로 복사해 필요한 키를 입력할 수 있습니다.

| 변수명 | 용도 | 필수 여부 |
| --- | --- | --- |
| `ITS_API_KEY` | 국토교통부 ITS Open API 실시간 고속도로·국도 CCTV 수집 | 선택 (미설정 시 큐레이션 데이터 사용) |
| `KMA_API_KEY` | 기상청 초단기실황 API 연동 | 선택 (미설정 시 무료 Open-Meteo 자동 사용) |
| `VWORLD_API_KEY` | 국토정보플랫폼 VWorld 기본 배경지도(일반·위성) 타일 API 키 | 권장 (미설정·오류 시 OSM 자동 폴백) |
| `SITE_URL` | `canonical`, `hreflang`, `sitemap.xml` 기준 도메인 | 권장 (기본: `https://kviewmap.com`) |
| `ADSENSE_CLIENT_ID` | Google AdSense 게시자 ID (`ca-pub-...`) | 선택 |

---

## Cloudflare 배포 가이드

- **실제 운영 도메인:** https://kviewmap.com (`www.kviewmap.com` 포함)
- **GitHub 저장소:** https://github.com/spam7799-cloud/kviewcctv

`cloudflare.config.ts`를 통해 Cloudflare Workers Static Assets로 배포할 수 있습니다(`npm run build && cf deploy dist`). 또는 Cloudflare Pages와 GitHub을 연결해 자동 배포할 수도 있습니다.

1. 이 프로젝트(`kviewcctv`)를 GitHub 저장소에 푸시합니다.
2. **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**에서 해당 저장소를 연결합니다.
3. 아래와 같이 빌드 설정을 입력합니다.
   - **Framework preset:** `None`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. **Environment variables (Production & Preview)**에 아래 변수를 추가합니다.
   - `NODE_VERSION` = `20`
   - `SITE_URL` = `https://your-domain.com` (또는 `https://your-project.pages.dev`)
   - `VWORLD_API_KEY` = 발급받은 브이월드 인증키 (**Encrypt(Secret)** 체크 권장)
   - (선택) `ADSENSE_CLIENT_ID`

### 브이월드(VWorld) API 키 보안 및 Cloudflare Pages 등록 방법
- **GitHub에 올리지 마세요:** 로컬 `.env`와 빌드 산출물 `dist/`는 `.gitignore`에 포함되어 있어 Git에 커밋되지 않습니다. `.env.example`에는 빈 템플릿(`your_vworld_api_key_here`)만 유지합니다.
- **Cloudflare Pages 등록 경로:**
  1. Cloudflare Dashboard → **Workers & Pages** → 배포한 프로젝트 선택
  2. **Settings** → **Variables and Secrets** (구 Environment variables) 이동
  3. **Production** (및 필요 시 **Preview**)에 변수명 `VWORLD_API_KEY`, 값에 발급받은 키 입력 후 **Encrypt(Secret)** 선택 및 저장
  4. **Deployments** 탭에서 최신 배포의 **Retry deployment**를 실행하면 빌드 시(`npm run build`) 안전하게 주입됩니다.
- **도메인 제한 참고:** 브이월드 콘솔에서 도메인 제한을 설정한 경우, 실제 서비스 도메인(`https://your-domain.com` 등)과 로컬 테스트용 `http://localhost:8788`을 허용 도메인에 추가하세요. 키가 없거나 도메인 제한·장애로 타일 로드에 실패하면 자동으로 **OpenStreetMap**으로 폴백됩니다.

5. GitHub 저장소의 **Settings → Secrets and variables → Actions**에 `ITS_API_KEY`, `KMA_API_KEY`(Secrets) 및 `SITE_URL`(Variables)을 등록합니다.
6. 이후 `.github/workflows/healthcheck.yml`이 매 2시간마다 스트림 상태와 기상 데이터를 갱신하고, `.github/workflows/collect-its.yml`이 하루 1회(한국시간 새벽 03:00, 월 약 60건 호출로 ITS 무료 한도 보호) 도로 CCTV 목록을 동기화합니다. 변경이 있을 때만 자동 커밋되며 Cloudflare Pages가 정적 페이지를 재빌드합니다.

---

## 디렉터리 구조

```text
gangwon-cctv/
├── .github/workflows/
│   ├── healthcheck.yml                # 2시간 주기 헬스체크·기상 갱신 워크플로우
│   └── collect-its.yml                # 일 1회(새벽 03시)·수동 ITS 목록 동기화 워크플로우
├── data/
│   ├── curated-sources.json           # 강원도 핵심 겨울 거점 큐레이션 원본
│   ├── cameras.json                   # 정규화·병합된 CCTV 목록 (표준 스키마)
│   └── weather.json                   # 거점별 최신 기상 메타데이터
├── scripts/
│   ├── lib/env.mjs                    # .env 로더
│   ├── lib/geo.mjs                    # 거리(Haversine), 기상청 격자(nx/ny), 지역 추론 유틸
│   ├── collect-cameras.mjs            # ITS Open API + 큐레이션 병합·중복 제거
│   ├── healthcheck.mjs                # HLS 세그먼트 & YouTube Live 심층 검증
│   ├── fetch-weather.mjs              # 기상청 / Open-Meteo 기상 수집
│   ├── build.mjs                      # KO/EN 정적 HTML·sitemap·robots 빌더
│   └── dev-server.mjs                 # 로컬 정적 미리보기 서버
├── src/
│   ├── styles/main.css                # 반응형 UI 스타일
│   ├── client/map-app.js              # Leaflet 지도 + 지연 로드 드로어
│   ├── client/cam-player.js           # 정적 상세 페이지 클릭 플레이어
│   └── templates/                     # HTML 레이아웃·지도·상세 페이지 템플릿
├── GEMINI.md                          # 프로젝트 원칙, 비목표 및 버전 관리 규칙
├── TASK.md                            # MVP 및 운영 단계별 체크리스트
├── CHANGELOG.md                       # 시맨틱 버저닝 기반 한글 변경 일지
└── package.json
```

---

## 버전 확인 및 롤백 가이드

이 프로젝트는 주요 마일스톤마다 Git 태그(`v0.1.0`, `v0.2.0` 등)를 남기고 [CHANGELOG.md](./CHANGELOG.md)에 한글로 변경 내역을 기록합니다.

### 1. 커밋 이력 및 버전 태그 확인
```bash
# 최근 커밋 이력 한 줄로 보기
git log --oneline -n 15

# 생성된 버전 태그 목록 보기
git tag -l

# 특정 버전(예: v0.1.0) 상세 내역 확인
git show v0.1.0 --stat
```

### 2. 이전 안정 버전으로 안전하게 되돌리기 (권장)
히스토리를 삭제하지 않고 안전하게 복원하는 두 가지 방법을 권장합니다.

```bash
# 방법 A: 특정 커밋 1건만 취소하는 되돌리기 커밋 생성
git revert <커밋해시>

# 방법 B: 특정 태그(예: v0.1.0) 시점의 파일 상태로 복원 후 새 커밋으로 기록
git checkout v0.1.0 -- .
git status
git commit -m "chore: v0.1.0 안정 버전 상태로 복원"
```

### 3. 이전 버전 임시 미리보기 (읽기 전용 확인)
```bash
# v0.1.0 시점으로 임시 이동해 로컬 확인
git checkout v0.1.0

# 확인 후 최신 main 브랜치로 복귀
git checkout main
```

> **주의:** 커밋 전에는 항상 `git status`로 `.env` 등 API 키 파일이 스테이징되지 않았는지 확인하세요.

---

## 공식 문의 이메일 운영 (Cloudflare Email Routing)
- 사이트 전체 공식 문의 이메일은 `contact@kviewmap.com`으로 단일 통일되어 있으며, **Cloudflare Email Routing**을 통해 운영자 개인 메일로 안전하게 포워딩됩니다. (운영자 개인 메일 주소는 코드·설정·문서에 비공개 유지)


