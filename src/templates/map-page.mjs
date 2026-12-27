/**
 * src/templates/map-page.mjs
 * 애플(Apple) 스타일 미니멀 시작화면 + 플로팅 글래스 지도 UI (KO / EN)
 */

import { ASSET_VERSION, CONTACT_EMAIL, escapeHtml, renderBrandLogoSvg, renderLayout } from './layout.mjs';
import { getRegionMeta, normalizeRegionCode } from '../../scripts/lib/regions.mjs';

function getWeatherEmoji(w) {
  if (!w) return '🌤️';
  const pType = String(w.precipTypeKo || '');
  if (w.icon === 'snow' || w.snowfallCm > 0 || pType.includes('눈') || pType.includes('진눈깨비')) {
    return '❄️';
  }
  if (w.icon === 'rain' || w.precipMm > 0 || pType.includes('비')) return '🌧️';
  if (w.icon === 'fog') return '🌫️';
  if (w.icon === 'partly') return '⛅';
  if (w.icon === 'cloudy') return '☁️';
  return '☀️';
}

function getCategoryEmoji(cat) {
  if (cat === 'road') return '🚗';
  if (cat === 'ski') return '🎿';
  if (cat === 'mountain') return '⛰️';
  if (cat === 'coast') return '🌊';
  return '📷';
}

export function renderMapPage({
  lang = 'ko',
  cameras,
  weatherById,
  siteUrl,
  vworldApiKey = '',
  adsenseClientId = '',
  enableAffiliate = false,
}) {
  const isEn = lang === 'en';
  const getKind = (c) =>
    c.displayKind ||
    c.sourceKind ||
    (c.hasLiveVideo || c.playbackSupport === 'inline' ? 'its' : 'weather_spot');
  const onlineCount = cameras.filter((c) => c.status === 'online').length;
  const itsCount = cameras.filter((c) => c.status === 'online' && getKind(c) === 'its').length;
  const liveEmbedCount = cameras.filter(
    (c) => c.status === 'online' && getKind(c) === 'live_embed'
  ).length;
  const officialLinkCount = cameras.filter(
    (c) => c.status === 'online' && getKind(c) === 'official_link'
  ).length;
  const weatherSpotCount = cameras.filter(
    (c) => c.status === 'online' && getKind(c) === 'weather_spot'
  ).length;
  const liveCctvCount = itsCount + liveEmbedCount;
  const spotOnlyCount = weatherSpotCount;
  const totalCount = cameras.length;

  // 시작화면 요약 지표 계산 (기상청 센서 결측값 -999 등 이상치 제외)
  const weatherList = cameras.map((c) => weatherById[c.id]).filter(Boolean);
  const validTempList = weatherList.filter((w) => {
    const t = Number(w.tempC);
    return Number.isFinite(t) && t > -50 && t < 60;
  });
  const avgTemp =
    validTempList.length > 0
      ? `${(
          validTempList.reduce((acc, w) => acc + Number(w.tempC), 0) / validTempList.length
        ).toFixed(1)}°C`
      : '-';
  const precipRegionCount = weatherList.filter(
    (w) =>
      w.snowfallCm > 0 ||
      w.precipMm > 0 ||
      (w.precipTypeKo && w.precipTypeKo !== '없음')
  ).length;

  const pageUrl = isEn ? `${siteUrl}/en/` : `${siteUrl}/`;
  const title = isEn
    ? 'Kviewmap · Korea Live Weather, CCTV & Travel Map'
    : 'Kviewmap · 대한민국 실시간 날씨·CCTV·별보기 지도';
  const description = isEn
    ? `Interactive Korea map of ${onlineCount} live road CCTVs, KMA weather, Hallasan snow, Busan coastal wind, Seoul landmarks & Bortle 1–2 dark-sky forecasts.`
    : `강원·제주·부산·서울 실시간 도로 CCTV와 기상청 날씨, 전국 별보기 점수 ${onlineCount}곳을 한 지도에서 바로 확인하세요.`;

  const hubCameras = isEn ? cameras.filter((c) => c.isFeaturedEn) : cameras;

  // 전국 확장 대비: 실제 데이터에 존재하는 지역 코드만 자동 추출
  const regionCodes = Array.from(
    new Set(cameras.map((c) => normalizeRegionCode(c.region)))
  );
  const regionMetaList = regionCodes.map((code) => getRegionMeta(code));
  const regionSelectorHtml =
    regionMetaList.length <= 3
      ? `<div class="glass-pill region-pill-group" role="group" aria-label="${
          isEn ? 'Region filter' : '지역 필터'
        }">
          <button type="button" class="chip is-active" data-region-chip="all">${
            isEn ? 'All' : '전체'
          }</button>
          ${regionMetaList
            .map(
              (r) =>
                `<button type="button" class="chip" data-region-chip="${escapeHtml(
                  r.code
                )}">${escapeHtml(isEn ? r.labelEn : r.labelKo)}</button>`
            )
            .join('')}
        </div>`
      : `<select id="region-filter-select" class="glass-pill region-select-pill" aria-label="${
          isEn ? 'Region filter' : '지역 필터'
        }">
          <option value="all">${isEn ? 'All Regions' : '전체 지역'}</option>
          ${regionMetaList
            .map(
              (r) =>
                `<option value="${escapeHtml(r.code)}">${escapeHtml(
                  isEn ? r.labelEn : r.labelKo
                )}</option>`
            )
            .join('')}
        </select>`;

  // 전국 대표 인기 거점 퀵 카드 4개 (대관령, 성산일출봉, 해운대, 남산 N서울타워)
  const quickHubSpecs = [
    {
      slug: 'daegwallyeong-pass',
      labelKo: '대관령',
      labelEn: 'Daegwallyeong',
      subKo: '강원 LIVE 도로·설경',
      subEn: 'Gangwon LIVE Pass',
    },
    {
      slug: 'seongsan-ilchulbong',
      labelKo: '성산일출봉',
      labelEn: 'Seongsan Peak',
      subKo: '제주 일출·기상',
      subEn: 'Jeju Sunrise & Wind',
    },
    {
      slug: 'haeundae-beach',
      labelKo: '해운대 해수욕장',
      labelEn: 'Haeundae Beach',
      subKo: '부산 해안·풍속',
      subEn: 'Busan Coast & Wind',
    },
    {
      slug: 'namsan-seoul-tower',
      labelKo: '남산 N서울타워',
      labelEn: 'N Seoul Tower',
      subKo: '서울 야경·가시거리',
      subEn: 'Seoul Skyline View',
    },
  ];

  const quickCardsHtml = quickHubSpecs
    .map((spec) => {
      const cam = cameras.find((c) => c.slug === spec.slug);
      if (!cam) return '';
      const w = weatherById[cam.id];
      const catIcon = getCategoryEmoji(cam.category);
      const wxIcon = getWeatherEmoji(w);
      const tempText = w ? `${Math.round(w.tempC)}°` : '-';
      return `
      <button type="button" class="hero-quick-card" data-hero-cam="${escapeHtml(cam.slug)}">
        <div class="hero-quick-top">
          <span>${catIcon} ${wxIcon}</span>
          <span class="hero-quick-temp">${escapeHtml(tempText)}</span>
        </div>
        <span class="hero-quick-name">${escapeHtml(isEn ? spec.labelEn : spec.labelKo)}</span>
        <span class="hero-quick-sub">${escapeHtml(isEn ? spec.subEn : spec.subKo)}</span>
      </button>`;
    })
    .join('');

  const extraHead = `
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css" crossorigin="" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css" crossorigin="" />`;

  const appConfig = {
    lang,
    vworldApiKey,
    adsenseClientId,
    enableAffiliate,
    regions: regionMetaList,
  };

  const extraScripts = `
  <script>window.__APP_CONFIG__ = ${JSON.stringify(appConfig).replace(/</g, '\\u003c')};</script>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
  <script src="https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js" crossorigin=""></script>
  <script src="/assets/map-app.js?v=${ASSET_VERSION}" defer></script>`;

  const FEATURED_GUIDES = [
    {
      slug: 'korea-stargazing-top9',
      badgeKo: '✨ 별보기 성지',
      badgeEn: '✨ Stargazing',
      titleKo: '한국 별보기 성지 TOP 9 완벽 가이드',
      titleEn: 'Korea Stargazing TOP 9 (Bortle 1–2)',
      descKo: '안반데기·영양·황매산·제주 1100고지 은하수 시즌과 출사 팁',
      descEn: 'Milky Way seasons, parking & cold-weather prep for 9 dark-sky spots.',
    },
    {
      slug: 'gangwon-winter-driving',
      badgeKo: '❄️ 겨울 운전',
      badgeEn: '❄️ Winter Road',
      titleKo: '강원도 겨울 운전·폭설 결빙 주의 구간',
      titleEn: 'Gangwon Winter Driving & Black Ice',
      descKo: '대관령·미시령·영동고속도로 결빙 시간대와 월동장구 체크리스트',
      descEn: 'Pre-departure pass checks for Daegwallyeong, Misiryeong & Yeongdong Expy.',
    },
    {
      slug: 'jeju-live-weather-guide',
      badgeKo: '🍊 제주·한라산',
      badgeEn: '🍊 Jeju & Hallasan',
      titleKo: '제주 실시간 날씨·한라산 설경·해변 완벽 가이드',
      titleEn: 'Jeju Island Weather, Hallasan Snow & Beaches',
      descKo: '어리목·성판악·윗세오름·성산·협재·함덕·섭지코지·중문 체크 팁',
      descEn: 'Compare Hallasan trails, Seongsan Sunrise Peak, Hyeopjae & Jungmun weather.',
    },
    {
      slug: 'busan-live-weather-guide',
      badgeKo: '🌊 부산 바다·야경',
      badgeEn: '🌊 Busan Coast',
      titleKo: '부산 실시간 날씨·스카이캡슐·광안리 드론쇼 가이드',
      titleEn: 'Busan Weather: Haeundae, Sky Capsule & Drone Show',
      descKo: '송도 케이블카·광안리 드론쇼 풍속 체크 및 해운대·태종대·다대포 팁',
      descEn: 'Wind checks for Songdo Cable Car, Gwangalli Drone Show & Visit Busan Pass.',
    },
    {
      slug: 'seoul-seasonal-weather-guide',
      badgeKo: '🏙️ 서울 사계절·야경',
      badgeEn: '🏙️ Seoul Seasons',
      titleKo: '서울 실시간 날씨·벚꽃·단풍·설경·야경 가이드',
      titleEn: 'Seoul Weather: Blossoms, Foliage, Snow & Night Views',
      descKo: '남산·롯데타워 가시거리, 경복궁·반포 한강공원·북한산·북악팔각정 팁',
      descEn: 'Observatory visibility at Namsan & Lotte Tower, Gyeongbokgung & Bukhansan.',
    },
    {
      slug: 'gangwon-ski-season',
      badgeKo: '🎿 스키 시즌',
      badgeEn: '🎿 Ski Season',
      titleKo: '강원도 주요 스키장 설경 & 접근 도로 가이드',
      titleEn: 'Gangwon Ski Resorts & Access Roads',
      descKo: '용평·알펜시아·하이원 출발 전 도로·적설·날씨 체크 요령',
      descEn: 'Live slopes, snowfall, and highway status for Yongpyong, Alpensia & High1.',
    },
    {
      slug: 'east-coast-sunrise-surfing',
      badgeKo: '🌊 동해안',
      badgeEn: '🌊 East Coast',
      titleKo: '동해안 일출·해변·서핑 실시간 뷰 가이드',
      titleEn: 'East Coast Sunrise & Surfing Cams',
      descKo: '강릉·양양·속초·고성 바다 파도와 일출 날씨 확인 포인트',
      descEn: 'Check waves and sunrise skies across Gangneung, Yangyang, Sokcho & Goseong.',
    },
    {
      slug: 'bortle-scale-guide',
      badgeKo: '🔭 관측 입문',
      badgeEn: '🔭 Astro Guide',
      titleKo: 'Bortle 빛공해 등급 & 별보기 점수 읽는 법',
      titleEn: 'Bortle Scale & Stargazing Score 100',
      descKo: '빛공해 단계 차이와 달 밝기·구름량으로 출사 타이밍 잡는 법',
      descEn: 'How Bortle 1–9, moon phase, and cloud cover shape night-sky visibility.',
    },
  ];

  const featuredGuidesHtml = FEATURED_GUIDES.map((g) => {
    const href = isEn ? `/en/guide/${g.slug}/` : `/guide/${g.slug}/`;
    return `
        <a class="hub-guide-card" href="${escapeHtml(href)}">
          <span class="hub-guide-badge">${escapeHtml(isEn ? g.badgeEn : g.badgeKo)}</span>
          <h3>${escapeHtml(isEn ? g.titleEn : g.titleKo)}</h3>
          <p>${escapeHtml(isEn ? g.descEn : g.descKo)}</p>
        </a>`;
  }).join('');

  // 하단 전체 거점 목록 6개 실용 그룹 분류 (SEO 정적 링크 100% 유지)
  const HUB_GROUPS = [
    {
      id: 'jeju',
      titleKo: '제주',
      titleEn: 'Jeju',
      icon: '🍊',
      match: (c) => normalizeRegionCode(c.region) === 'jeju',
    },
    {
      id: 'busan',
      titleKo: '부산',
      titleEn: 'Busan',
      icon: '🌊',
      match: (c) => normalizeRegionCode(c.region) === 'busan',
    },
    {
      id: 'seoul',
      titleKo: '서울',
      titleEn: 'Seoul',
      icon: '🏙️',
      match: (c) => normalizeRegionCode(c.region) === 'seoul',
    },
    {
      id: 'gangwon-travel',
      titleKo: '강원 여행 · 스키 · 산 · 해변',
      titleEn: 'Gangwon Travel, Ski & Peaks',
      icon: '🏔️',
      match: (c) => normalizeRegionCode(c.region) === 'gangwon' && getKind(c) !== 'its',
    },
    {
      id: 'gangwon-road',
      titleKo: '강원 실시간 도로 CCTV',
      titleEn: 'Gangwon Highway & Mountain Pass CCTVs',
      icon: '🛣️',
      match: (c) => normalizeRegionCode(c.region) === 'gangwon' && getKind(c) === 'its',
    },
    {
      id: 'dark-sky-other',
      titleKo: '전국 별보기 성지 · 기타',
      titleEn: 'Korea Dark-Sky & Other Spots',
      icon: '✨',
      match: (c) => {
        const rc = normalizeRegionCode(c.region);
        return rc !== 'jeju' && rc !== 'busan' && rc !== 'seoul' && rc !== 'gangwon';
      },
    },
  ];

  const groupedAccordionsHtml = HUB_GROUPS.map((grp) => {
    const items = hubCameras.filter(grp.match);
    if (items.length === 0) return '';
    const liveItemsCount = items.filter((cam) => {
      const k = getKind(cam);
      return (k === 'its' && cam.status === 'online') || k === 'live_embed' || k === 'official_link';
    }).length;
    const countSummary = isEn
      ? liveItemsCount > 0
        ? `${items.length} spots · ${liveItemsCount} LIVE`
        : `${items.length} spots`
      : liveItemsCount > 0
        ? `${items.length}곳 · LIVE ${liveItemsCount}`
        : `${items.length}곳`;

    const rowsHtml = items
      .map((cam) => {
        const w = weatherById[cam.id];
        const href = isEn ? `/en/cam/${cam.slug}/` : `/cam/${cam.slug}/`;
        const name = isEn ? cam.titleEn : cam.titleKo;
        const regionLabel = isEn
          ? cam.subRegionEn || cam.regionEn || cam.region
          : cam.subRegion || cam.region;
        const kind = getKind(cam);
        const isLiveVideo =
          (kind === 'its' && cam.status === 'online') ||
          kind === 'live_embed' ||
          kind === 'official_link';
        const tempText = w && Number.isFinite(Number(w.tempC)) ? `${Math.round(Number(w.tempC))}°C` : '-';
        const showAstro =
          (grp.id === 'dark-sky-other' || Boolean(cam.stargazingSpot)) && w?.astro;
        const astroMini = showAstro
          ? `<span class="hub-row-astro">B${w.astro.bortle} ${w.astro.tonightScore}</span>`
          : '';
        const searchIndex = isEn
          ? `${cam.titleEn} ${cam.subRegionEn || ''} ${cam.region || ''} ${cam.slug || ''}`.toLowerCase()
          : `${cam.titleKo} ${cam.titleEn} ${cam.subRegion || ''} ${cam.subRegionEn || ''} ${(cam.tags || []).join(' ')}`.toLowerCase();

        return `
        <a
          class="hub-compact-row"
          href="${escapeHtml(href)}"
          title="${escapeHtml(name)}"
          data-hub-row
          data-is-live="${isLiveVideo ? '1' : '0'}"
          data-search="${escapeHtml(searchIndex)}"
          data-region-label="${escapeHtml(regionLabel)}"
        >
          <span class="hub-status-dot ${isLiveVideo ? 'hub-status-dot--live' : 'hub-status-dot--weather'}" aria-label="${
            isLiveVideo ? 'LIVE' : isEn ? 'Weather' : '기상'
          }"></span>
          <span class="hub-row-name">${escapeHtml(name)}</span>
          <span class="hub-row-meta">${astroMini}<span class="hub-row-temp">${escapeHtml(tempText)}</span></span>
        </a>`;
      })
      .join('');

    return `
      <details class="hub-group-accordion" data-hub-group="${escapeHtml(grp.id)}">
        <summary class="hub-group-summary">
          <span class="hub-group-title">
            <span aria-hidden="true">${grp.icon}</span>
            <span>${escapeHtml(isEn ? grp.titleEn : grp.titleKo)}</span>
          </span>
          <span class="hub-group-count" data-group-count>${escapeHtml(countSummary)}</span>
        </summary>
        <div class="hub-compact-grid">
          ${rowsHtml}
        </div>
      </details>`;
  }).join('');

  const bodyHtml = `
  <main>
    <div class="map-stage">
      <div id="cctv-map" class="map-tone--illustrated" role="region" aria-label="${
        isEn ? 'Kviewmap Korea Interactive Map' : 'Kviewmap 대한민국 실시간 지도'
      }"></div>
      <div id="starfield-veil" class="starfield-veil" aria-hidden="true"></div>
      <div id="stargazing-legend" class="stargazing-legend" aria-hidden="true">
        <span class="stargazing-legend-dot"></span>
        <span>${
          isEn
            ? 'Dark-Sky Zone (Bortle 1–3) · Tonight Stargazing Score'
            : '암흑·별빛 구역 (Bortle 1~3) · 오늘 밤 별보기 점수'
        }</span>
      </div>

      <!-- Apple-Style Minimal Landing Overlay -->
      <section id="hero-overlay" class="hero-overlay" aria-label="${
        isEn ? 'Welcome to Kviewmap' : 'Kviewmap 시작화면'
      }">
        <div class="hero-top-bar">
          <div class="brand">
            ${renderBrandLogoSvg(30)}
            <span>Kviewmap</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <a class="lang-switch" href="${isEn ? '/en/guide/' : '/guide/'}">${
              isEn ? 'Guides' : '가이드'
            }</a>
            <nav class="lang-switcher-group" aria-label="${isEn ? 'Language selector' : '언어 선택'}">
              <a class="lang-switcher-item${!isEn ? ' is-active' : ''}" href="/">한국어</a>
              <a class="lang-switcher-item${isEn ? ' is-active' : ''}" href="/en/">EN</a>
              <a class="lang-switcher-item" href="/?lang=zh-TW&amp;region=busan">繁體中文</a>
            </nav>
          </div>
        </div>

        <div class="hero-inner">
          <div class="hero-eyebrow">
            <span class="live-dot" aria-hidden="true"></span>
            <span>${
              isEn
                ? `${itsCount} Road CCTVs · ${liveEmbedCount} Official Lives · ${officialLinkCount} Webcams · ${weatherSpotCount} Weather/Star Spots`
                : `도로 CCTV ${itsCount}곳 · 공식 라이브 ${liveEmbedCount}곳 · 공식 웹캠 ${officialLinkCount}곳 · 날씨/별보기 ${weatherSpotCount}곳`
            }</span>
          </div>

          <h1 class="hero-title">${
            isEn ? 'Korea Live, At a Glance.' : '대한민국의 지금, 한눈에.'
          }</h1>
          <p class="hero-subtitle">${
            isEn
              ? 'Live road CCTVs, KMA weather, Hallasan snow, Busan coastal wind & dark-sky scores on one map.'
              : '강원·제주·부산·서울 실시간 CCTV, 날씨, 별보기 점수를 한 지도에서 바로 확인하세요.'
          }</p>

          <div class="hero-metrics" aria-label="${isEn ? 'Live Summary' : '실시간 요약 지표'}">
            <div class="hero-metric-card">
              <span class="metric-label">${isEn ? 'Live CCTVs' : '실시간 CCTV'}</span>
              <span class="metric-value">${liveCctvCount} <span style="font-size:0.82rem;color:#64748b;font-weight:600;">/ ${totalCount}</span></span>
            </div>
            <div class="hero-metric-card">
              <span class="metric-label">${isEn ? 'Avg. Temp' : '전국 평균 기온'}</span>
              <span class="metric-value">${escapeHtml(avgTemp)}</span>
            </div>
            <div class="hero-metric-card">
              <span class="metric-label">${isEn ? 'Snow / Rain Spots' : '현재 강설·강수'}</span>
              <span class="metric-value">${precipRegionCount}${isEn ? '' : '곳'}</span>
            </div>
          </div>

          <button id="enter-map-btn" type="button" class="hero-cta">
            <span>${isEn ? 'Open Live Map' : '실시간 지도 열기'}</span>
            <span aria-hidden="true">&rarr;</span>
          </button>

          <div class="hero-quick-section">
            <div class="hero-quick-label">${isEn ? 'Popular Spots' : '인기 거점 바로 보기'}</div>
            <div class="hero-quick-grid">
              ${quickCardsHtml}
            </div>
          </div>

          <nav class="hero-guide-strip" aria-label="${isEn ? 'Featured Guides' : '추천 여행·별보기 가이드'}">
            <a class="hero-guide-chip" href="${isEn ? '/en/guide/korea-stargazing-top9/' : '/guide/korea-stargazing-top9/'}">✨ ${
              isEn ? 'Korea Stargazing TOP 9' : '한국 별보기 성지 TOP 9'
            }</a>
            <a class="hero-guide-chip" href="${isEn ? '/en/guide/gangwon-winter-driving/' : '/guide/gangwon-winter-driving/'}">❄️ ${
              isEn ? 'Winter Driving & Snow' : '겨울 운전·결빙 가이드'
            }</a>
            <a class="hero-guide-chip" href="${isEn ? '/en/guide/bortle-scale-guide/' : '/guide/bortle-scale-guide/'}">🔭 ${
              isEn ? 'Bortle Score Guide' : '별보기 점수·Bortle 읽는 법'
            }</a>
            <a class="hero-guide-chip hero-guide-chip--all" href="${isEn ? '/en/guide/' : '/guide/'}">${
              isEn ? 'All Guides →' : '가이드 전체 →'
            }</a>
          </nav>
        </div>
      </section>

      <!-- Floating Top-Left: Home + Auto Region Selector + Minimal Category Pills -->
      <div class="map-float-tl">
        <button id="back-to-hero-btn" type="button" class="glass-pill home-pill-btn" title="${
          isEn ? 'Back to Start Screen' : '시작화면으로 돌아가기'
        }">
          ${renderBrandLogoSvg(24, 'brand-logo-img--sm')}
          <span>${isEn ? 'Home' : '홈'}</span>
        </button>

        <div class="glass-pill region-jump-group" role="group" aria-label="${
          isEn ? 'Quick region jump' : '지역 바로가기'
        }">
          <button type="button" class="chip region-jump-chip is-active" data-region-jump="all">${
            isEn ? 'All' : '전국'
          }</button>
          <button type="button" class="chip region-jump-chip" data-region-jump="gangwon">${
            isEn ? 'Gangwon' : '강원'
          }</button>
          <button type="button" class="chip region-jump-chip" data-region-jump="busan">${
            isEn ? 'Busan' : '부산'
          }</button>
          <button type="button" class="chip region-jump-chip" data-region-jump="jeju">${
            isEn ? 'Jeju' : '제주'
          }</button>
          <button type="button" class="chip region-jump-chip" data-region-jump="seoul">${
            isEn ? 'Seoul' : '서울'
          }</button>
        </div>

        ${regionSelectorHtml}

        <div class="glass-pill cat-pill-group" role="group" aria-label="${
          isEn ? 'Category filter' : '카테고리 필터'
        }">
          <button type="button" class="chip is-active" data-category-chip="all">${isEn ? 'All' : '전체'}</button>
          <button type="button" class="chip" data-category-chip="road">${isEn ? 'Roads' : '도로'}</button>
          <button type="button" class="chip" data-category-chip="ski">${isEn ? 'Ski' : '스키'}</button>
          <button type="button" class="chip" data-category-chip="mountain">${isEn ? 'Mountains' : '산'}</button>
          <button type="button" class="chip" data-category-chip="coast">${isEn ? 'Coast' : '해변'}</button>
        </div>
      </div>

      <!-- Floating Top-Right: 3-Language Selector -->
      <div class="map-float-tr">
        <nav class="glass-pill lang-switcher-group lang-switcher-group--map" aria-label="${
          isEn ? 'Language selector' : '언어 선택'
        }">
          <a class="lang-switcher-item${!isEn ? ' is-active' : ''}" href="/#map">KO</a>
          <a class="lang-switcher-item${isEn ? ' is-active' : ''}" href="/en/#map">EN</a>
          <a class="lang-switcher-item" href="/?lang=zh-TW&amp;region=busan">繁中</a>
        </nav>
      </div>

      <!-- Floating Quick Filter Chips (Source Kind) -->
      <div class="map-quick-filter-bar" role="group" aria-label="${
        isEn ? 'Source type quick filter' : '거점 유형 퀵 필터'
      }">
        <div class="glass-pill kind-pill-group">
          <button type="button" class="chip kind-chip is-active" data-kind-chip="all">
            <span>${isEn ? 'All' : '전체'}</span>
            <span class="kind-chip-count" data-kind-count="all">${onlineCount}</span>
          </button>
          <button type="button" class="chip kind-chip" data-kind-chip="its">
            <span>${isEn ? '🎥 Road CCTV' : '🎥 도로 CCTV'}</span>
            <span class="kind-chip-count" data-kind-count="its">${itsCount}</span>
          </button>
          <button type="button" class="chip kind-chip" data-kind-chip="live_embed">
            <span>${isEn ? '📺 Official Live' : '📺 공식 라이브'}</span>
            <span class="kind-chip-count" data-kind-count="live_embed">${liveEmbedCount}</span>
          </button>
          <button type="button" class="chip kind-chip" data-kind-chip="official_link">
            <span>${isEn ? '🔗 Official Webcam' : '🔗 공식 웹캠'}</span>
            <span class="kind-chip-count" data-kind-count="official_link">${officialLinkCount}</span>
          </button>
          <button type="button" class="chip kind-chip" data-kind-chip="weather_spot">
            <span>${isEn ? '✨ Weather & Stars' : '✨ 날씨·별보기'}</span>
            <span class="kind-chip-count" data-kind-count="weather_spot">${weatherSpotCount}</span>
          </button>
        </div>
        <div id="live-empty-notice" class="live-empty-notice" role="status" hidden></div>
      </div>

      <!-- Floating Bottom-Left: Collapsible Quick Jump & Map Style Popovers -->
      <div class="map-float-bl">
        <div class="popover-anchor">
          <button type="button" class="glass-pill tool-pill-btn" data-popover-trigger="jump-popover" aria-expanded="false">
            <span aria-hidden="true">📍</span>
            <span>${isEn ? 'Regions' : '지역 이동'}</span>
          </button>
          <div id="jump-popover" class="tool-popover" role="menu">
            <button type="button" class="popover-item" data-quick-jump="busan">🌊 ${isEn ? 'Busan Coast' : '부산 · 해운대/광안리'}</button>
            <button type="button" class="popover-item" data-quick-jump="jeju">🍊 ${isEn ? 'Jeju / Hallasan' : '제주 · 한라산'}</button>
            <button type="button" class="popover-item" data-quick-jump="seoul">🏙️ ${isEn ? 'Seoul Landmarks' : '서울 · 남산/한강'}</button>
            <button type="button" class="popover-item" data-quick-jump="daegwallyeong">🏔️ ${isEn ? 'Daegwallyeong' : '대관령'}</button>
            <button type="button" class="popover-item" data-quick-jump="misiryeong">🛣️ ${isEn ? 'Misiryeong / Sokcho' : '미시령 · 속초'}</button>
            <button type="button" class="popover-item" data-quick-jump="pyeongchang">🎿 ${isEn ? 'Pyeongchang / Ski' : '평창 · 스키장'}</button>
            <button type="button" class="popover-item" data-quick-jump="gangneung">🏖️ ${isEn ? 'Gangneung / Coast' : '강릉 · 동해'}</button>
          </div>
        </div>

        <div class="popover-anchor">
          <button type="button" class="glass-pill tool-pill-btn" data-popover-trigger="style-popover" aria-expanded="false">
            <span aria-hidden="true">🗺️</span>
            <span>${isEn ? 'Map Style' : '지도 스타일'}</span>
          </button>
          <div id="style-popover" class="tool-popover" role="menu">
            <button type="button" class="popover-item is-selected" data-tile-option="cartoon">🎨 ${isEn ? 'Cartoon Gangwon (Default)' : '카툰 일러스트 (기본)'}</button>
            <button type="button" class="popover-item" data-tile-option="stargazing">✨ ${isEn ? 'Stargazing Night Sky' : '별보기 밤하늘 모드'}</button>
            <button type="button" class="popover-item" data-tile-option="vworldBase">🗺️ ${isEn ? 'VWorld Road Map' : 'VWorld 실제 도로'}</button>
            <button type="button" class="popover-item" data-tile-option="vworldWhite">⬜ ${isEn ? 'VWorld Light' : 'VWorld 백지도'}</button>
            <button type="button" class="popover-item" data-tile-option="vworldSat">🛰️ ${isEn ? 'VWorld Satellite' : 'VWorld 위성'}</button>
            <button type="button" class="popover-item" data-tile-option="osm">🌍 OpenStreetMap</button>
            <button type="button" class="popover-item" data-tile-option="topo">⛰️ ${isEn ? 'Topo / Elevation' : '지형 · 등고선'}</button>
          </div>
        </div>

        <a class="glass-pill tool-pill-btn" href="#hub-directory-heading">
          <span aria-hidden="true">📋</span>
          <span id="visible-cam-count">${isEn ? `${onlineCount} cams` : `목록 (${onlineCount})`}</span>
        </a>

        <a class="glass-pill tool-pill-btn" href="${isEn ? '/en/guide/' : '/guide/'}">
          <span aria-hidden="true">📖</span>
          <span>${isEn ? 'Guides' : '가이드'}</span>
        </a>
      </div>

      <!-- Floating Bottom-Right: Cartoon / Stargazing / Real Mode Switch + Zoom -->
      <div class="map-float-br-stack">
        <div class="glass-pill map-mode-switch" role="group" aria-label="${
          isEn ? 'Map View Mode' : '지도 모드 전환'
        }">
          <button type="button" class="mode-btn is-active" data-map-mode="cartoon">🎨 ${
            isEn ? 'Cartoon' : '카툰 지도'
          }</button>
          <button type="button" class="mode-btn mode-btn--astro" data-map-mode="stargazing">✨ ${
            isEn ? 'Stargazing' : '별보기 모드'
          }</button>
          <button type="button" class="mode-btn" data-map-mode="real">🗺️ ${
            isEn ? 'VWorld' : '실제 지도'
          }</button>
        </div>

        <div class="map-float-br" aria-label="${isEn ? 'Zoom Controls' : '지도 확대 축소'}">
          <button id="zoom-in-btn" type="button" class="zoom-btn" aria-label="${isEn ? 'Zoom in' : '확대'}">+</button>
          <button id="zoom-out-btn" type="button" class="zoom-btn" aria-label="${isEn ? 'Zoom out' : '축소'}">&minus;</button>
        </div>
      </div>

      <div id="map-toast" class="map-toast" role="status" aria-live="polite"></div>
    </div>

    <!-- Floating Apple Sheet Detail Drawer -->
    <aside id="cam-drawer" class="cam-drawer" aria-hidden="true" aria-label="${
      isEn ? 'Camera Live Preview' : '선택한 CCTV 상세 보기'
    }">
      <div class="drawer-header">
        <div>
          <h2 id="drawer-title" class="drawer-title"></h2>
          <div id="drawer-sub" class="drawer-sub"></div>
        </div>
        <button id="drawer-close" class="drawer-close" type="button" aria-label="${
          isEn ? 'Close' : '닫기'
        }">&times;</button>
      </div>
      <div class="drawer-body">
        <div id="drawer-player" class="player-shell"></div>
        <div id="drawer-astro"></div>
        <div id="drawer-weather" class="weather-box"></div>
        <div id="drawer-actions"></div>
        <div id="drawer-affiliate" class="affiliate-card" style="display:none;"></div>
        ${
          adsenseClientId
            ? `<div class="ad-slot" data-ad-slot="map-drawer-bottom"><ins class="adsbygoogle" style="display:block" data-ad-client="${escapeHtml(
                adsenseClientId
              )}" data-ad-slot="0000000000" data-ad-format="auto" data-full-width-responsive="true"></ins></div>`
            : ''
        }
        <p id="drawer-attribution" style="margin:0;font-size:0.74rem;color:#64748b;"></p>
      </div>
    </aside>

    <!-- Below-the-Fold Featured Guides Section -->
    <section class="container hub-guides-section" aria-labelledby="hub-guides-heading">
      <div class="hub-guides-head">
        <div>
          <h2 id="hub-guides-heading" class="section-heading">
            ${isEn ? 'Essential Travel, Winter Driving & Stargazing Guides' : '출발 전 꼭 보는 별보기·겨울 운전·여행 가이드'}
          </h2>
          <p class="section-desc">
            ${
              isEn
                ? `Explore ${FEATURED_GUIDES.length} practical field guides paired with live CCTV, KMA weather, and Bortle dark-sky forecasts.`
                : `실시간 CCTV와 기상청 날씨, Bortle 빛공해 점수를 100% 활용하는 현장 가이드 ${FEATURED_GUIDES.length}편을 모았습니다.`
            }
          </p>
        </div>
        <div class="hub-guides-head-actions">
          <span class="hub-guides-swipe-hint" aria-hidden="true">${
            isEn ? 'Swipe &rarr;' : '옆으로 넘겨보기 &harr;'
          }</span>
          <a class="hub-guides-all" href="${isEn ? '/en/guide/' : '/guide/'}">${
            isEn ? 'View All Guides →' : '전체 가이드 보기 →'
          }</a>
        </div>
      </div>
      <div class="hub-guide-grid">
        ${featuredGuidesHtml}
      </div>
    </section>

    <!-- Below-the-Fold SEO Hub Directory (6-Group Compact Accordions) -->
    <section class="container hub-directory-section" aria-labelledby="hub-directory-heading">
      <div class="hub-directory-head">
        <div>
          <h2 id="hub-directory-heading" class="section-heading">
            ${
              isEn
                ? `Korea Live Webcams & Weather Destinations (${hubCameras.length} Spots)`
                : `대한민국 전체 실시간 CCTV · 날씨 거점 목록 (${hubCameras.length}곳)`
            }
          </h2>
          <p class="section-desc">
            ${
              isEn
                ? 'Browse 6 regional groups below or search by spot name. Green dots indicate live video streams; gray dots show live KMA weather & wind.'
                : '6개 지역·유형 그룹별로 접혀 있어 빠르게 찾을 수 있습니다. 초록 점은 실시간 LIVE 영상, 회색 점은 기상청 실황·풍속 거점입니다.'
            }
          </p>
        </div>
      </div>

      <div class="hub-controls-bar" role="region" aria-label="${
        isEn ? 'Directory search and filters' : '거점 목록 검색 및 필터'
      }">
        <label class="hub-search-wrap">
          <span class="hub-search-icon" aria-hidden="true">🔍</span>
          <input
            id="hub-search-input"
            type="search"
            class="hub-search-input"
            placeholder="${
              isEn
                ? 'Quick search spots (e.g. Haeundae, Hallasan, Daegwallyeong)...'
                : '거점명·지역 검색 (예: 대관령, 해운대, 용평)...'
            }"
            autocomplete="off"
          />
        </label>
        <div class="hub-controls-actions">
          <button
            id="hub-live-only-btn"
            type="button"
            class="hub-ctrl-btn"
            aria-pressed="false"
          >
            <span class="hub-status-dot hub-status-dot--live" aria-hidden="true"></span>
            <span>${isEn ? 'LIVE Only' : 'LIVE 영상만 보기'}</span>
          </button>
          <button
            id="hub-toggle-all-btn"
            type="button"
            class="hub-ctrl-btn"
            data-expanded="0"
          >
            ${isEn ? 'Expand All' : '모두 펼치기'}
          </button>
        </div>
      </div>

      <div id="hub-accordion-list" class="hub-accordion-list">
        ${groupedAccordionsHtml}
      </div>
      <p id="hub-search-empty" class="hub-search-empty" hidden>
        ${
          isEn
            ? 'No matching spots found. Try another keyword or clear the LIVE filter.'
            : '일치하는 거점이 없습니다. 다른 검색어를 입력하거나 LIVE 필터를 해제해 보세요.'
        }
      </p>
    </section>
  </main>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: isEn
          ? 'Kviewmap · Korea Live Weather, CCTV & Travel Map'
          : 'Kviewmap · 대한민국 실시간 날씨·CCTV·별보기 지도',
        url: pageUrl,
        inLanguage: isEn ? 'en' : 'ko',
        description,
      },
      {
        '@type': 'Organization',
        name: 'Kviewmap',
        url: siteUrl,
        email: CONTACT_EMAIL,
        contactPoint: {
          '@type': 'ContactPoint',
          email: CONTACT_EMAIL,
          contactType: 'customer support',
          availableLanguage: ['Korean', 'English', 'Chinese'],
        },
      },
    ],
  };

  return renderLayout({
    lang,
    title,
    description,
    canonicalUrl: pageUrl,
    alternates: [
      { hreflang: 'ko', href: `${siteUrl}/` },
      { hreflang: 'en', href: `${siteUrl}/en/` },
      { hreflang: 'x-default', href: `${siteUrl}/` },
    ],
    jsonLd,
    extraHead,
    onlineCount,
    totalCount,
    switchLangHref: isEn ? '/' : '/en/',
    adsenseClientId,
    hideHeader: true,
    bodyHtml,
    extraScripts,
  });
}
