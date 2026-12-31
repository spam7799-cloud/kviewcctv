/**
 * src/templates/feature-pages.mjs
 *
 * Kviewmap v2.0 전용 기능 페이지 4종 (KO / EN)
 * 1) /spots/ & /en/spots/         — 전체 거점 목록(홈에서 분리, 6개 그룹 + 검색 + LIVE 필터)
 * 2) /stargazing/ & /en/stargazing/ — 오늘 밤 별보기 순위 (단일 판정 규칙 + 선택적 내 위치 거리)
 * 3) /favorites/ & /en/favorites/ — 즐겨찾기 (localStorage 기반 무로그인 저장 목록)
 * 4) /routes/ & /en/routes/       — 구간별 CCTV 모아보기 (노선별 순차 확인 MVP)
 */

import { escapeHtml, renderLayout } from './layout.mjs';
import {
  computeSiteCounts,
  evaluateSpotVerdict,
  formatKstTimestamp,
  getDisplayKind,
  isLiveCamera,
  ROAD_DISCLAIMER,
  STARGAZING_FORMULA_WEIGHTS,
} from '../lib/spot-utils.mjs';
import { normalizeRegionCode } from '../../scripts/lib/regions.mjs';
import { buildCorridorGroups } from '../data/corridors.mjs';

function camHref(cam, isEn) {
  return isEn && cam.isFeaturedEn ? `/en/cam/${cam.slug}/` : `/cam/${cam.slug}/`;
}

// ===== 1. 전체 거점 목록 (/spots/, /en/spots/) =====
export function renderSpotsDirectoryPage({
  lang = 'ko',
  cameras,
  weatherById,
  siteUrl,
  adsenseClientId = '',
}) {
  const isEn = lang === 'en';
  const counts = computeSiteCounts(cameras);
  const hubCameras = isEn ? cameras.filter((c) => c.isFeaturedEn) : cameras;
  const pageUrl = isEn ? `${siteUrl}/en/spots/` : `${siteUrl}/spots/`;

  const HUB_GROUPS = [
    { id: 'jeju', titleKo: '제주', titleEn: 'Jeju', icon: '🍊', match: (c) => normalizeRegionCode(c.region) === 'jeju' },
    { id: 'busan', titleKo: '부산', titleEn: 'Busan', icon: '🌊', match: (c) => normalizeRegionCode(c.region) === 'busan' },
    { id: 'seoul', titleKo: '서울', titleEn: 'Seoul', icon: '🏙️', match: (c) => normalizeRegionCode(c.region) === 'seoul' },
    {
      id: 'gangwon-travel',
      titleKo: '강원 여행 · 스키 · 산 · 해변',
      titleEn: 'Gangwon Travel, Ski & Peaks',
      icon: '🏔️',
      match: (c) => normalizeRegionCode(c.region) === 'gangwon' && getDisplayKind(c) !== 'its',
    },
    {
      id: 'gangwon-road',
      titleKo: '강원 실시간 도로 CCTV',
      titleEn: 'Gangwon Highway & Mountain Pass CCTVs',
      icon: '🛣️',
      match: (c) => normalizeRegionCode(c.region) === 'gangwon' && getDisplayKind(c) === 'its',
    },
    {
      id: 'dark-sky-other',
      titleKo: '전국 별보기 성지 · 기타',
      titleEn: 'Korea Dark-Sky & Other Spots',
      icon: '✨',
      match: (c) => !['jeju', 'busan', 'seoul', 'gangwon'].includes(normalizeRegionCode(c.region)),
    },
  ];

  const groupedHtml = HUB_GROUPS.map((grp, idx) => {
    const items = hubCameras.filter(grp.match);
    if (!items.length) return '';
    const liveItemsCount = items.filter((cam) => isLiveCamera(cam)).length;
    const countSummary = isEn
      ? `${items.length} spots · ${liveItemsCount} LIVE`
      : `${items.length}곳 · LIVE ${liveItemsCount}`;

    const rowsHtml = items
      .map((cam) => {
        const w = weatherById[cam.id];
        const href = camHref(cam, isEn);
        const name = isEn ? cam.titleEn : cam.titleKo;
        const live = isLiveCamera(cam);
        const tempText = w && Number.isFinite(Number(w.tempC)) ? `${Math.round(Number(w.tempC))}°C` : '-';
        const searchIndex = isEn
          ? `${cam.titleEn} ${cam.subRegionEn || ''} ${cam.region || ''}`.toLowerCase()
          : `${cam.titleKo} ${cam.titleEn} ${cam.subRegion || ''} ${cam.subRegionEn || ''} ${cam.region || ''}`.toLowerCase();
        return `
          <div class="hub-compact-row-wrap" data-hub-row data-is-live="${live ? '1' : '0'}" data-search="${escapeHtml(searchIndex)}">
            <a class="hub-compact-row" href="${escapeHtml(href)}" title="${escapeHtml(name)}">
              <span class="hub-status-dot ${live ? 'hub-status-dot--live' : 'hub-status-dot--weather'}" aria-label="${
                live ? 'LIVE' : isEn ? 'Weather' : '기상'
              }"></span>
              <span class="hub-row-name">${escapeHtml(name)}</span>
              <span class="hub-row-meta"><span class="hub-row-temp">${escapeHtml(tempText)}</span></span>
            </a>
            <button type="button" class="fav-icon-btn" data-fav-slug="${escapeHtml(cam.slug)}" data-fav-lang="${lang}" data-fav-compact="1" aria-pressed="false" title="${
              isEn ? 'Save to Favorites' : '즐겨찾기 저장'
            }">☆</button>
          </div>`;
      })
      .join('');

    return `
      <details class="hub-group-accordion" data-hub-group="${escapeHtml(grp.id)}"${idx < 2 ? ' open' : ''}>
        <summary class="hub-group-summary">
          <span class="hub-group-title"><span aria-hidden="true">${grp.icon}</span><span>${escapeHtml(
      isEn ? grp.titleEn : grp.titleKo
    )}</span></span>
          <span class="hub-group-count">${escapeHtml(countSummary)}</span>
        </summary>
        <div class="hub-compact-grid">${rowsHtml}</div>
      </details>`;
  }).join('');

  const bodyHtml = `
  <main class="container" style="padding-top:24px;padding-bottom:56px;">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="${isEn ? '/en/' : '/'}">${isEn ? 'Home' : '홈'}</a>
      <span>/</span>
      <span>${isEn ? 'All Spots' : '전체 거점 목록'}</span>
    </nav>
    <h1 class="detail-h1">${
      isEn
        ? `All Korea Live CCTV & Weather Spots (${hubCameras.length})`
        : `대한민국 전체 CCTV · 날씨 거점 목록 (${hubCameras.length}곳)`
    }</h1>
    <p class="detail-summary">${
      isEn
        ? `Nationwide total: ${counts.totalCount} spots (${counts.liveVideoCount} inline LIVE streams, ${counts.officialLinkCount} official webcams, ${counts.weatherSpotCount} weather/stargazing spots).`
        : `전국 총 ${counts.totalCount}곳 기준 (인라인 LIVE 영상 ${counts.liveVideoCount}곳 · 공식 웹캠 ${counts.officialLinkCount}곳 · 기상/별보기 ${counts.weatherSpotCount}곳).`
    }</p>

    <div class="hub-controls-bar" role="region" aria-label="${isEn ? 'Search spots' : '거점 검색'}">
      <label class="hub-search-wrap">
        <span class="hub-search-icon" aria-hidden="true">🔍</span>
        <input id="hub-search-input" type="search" class="hub-search-input" placeholder="${
          isEn ? 'Search spot or region (e.g. Haeundae, Hallasan)...' : '거점명·지역 검색 (예: 대관령, 해운대, 남산)...'
        }" autocomplete="off" />
      </label>
      <div class="hub-controls-actions">
        <button id="hub-live-only-btn" type="button" class="hub-ctrl-btn" aria-pressed="false">
          <span class="hub-status-dot hub-status-dot--live" aria-hidden="true"></span>
          <span>${isEn ? 'LIVE Only' : 'LIVE 영상만'}</span>
        </button>
        <button id="hub-toggle-all-btn" type="button" class="hub-ctrl-btn" data-expanded="0">
          ${isEn ? 'Expand All' : '모두 펼치기'}
        </button>
      </div>
    </div>

    <div id="hub-accordion-list" class="hub-accordion-list">${groupedHtml}</div>
    <p id="hub-search-empty" class="hub-search-empty" hidden>${
      isEn ? 'No matching spots found.' : '검색 조건과 일치하는 거점이 없습니다.'
    }</p>
  </main>`;

  return renderLayout({
    lang,
    title: isEn ? `All Live Spots (${hubCameras.length}) | Kviewmap` : `전체 거점 목록 (${hubCameras.length}곳) | Kviewmap`,
    description: isEn
      ? `Browse ${hubCameras.length} Korea live CCTV, coastal weather, and stargazing spots by region.`
      : `강원·제주·부산·서울·전국 별보기 성지 ${hubCameras.length}곳의 실시간 CCTV와 기상청 날씨를 한눈에 찾아보세요.`,
    canonicalUrl: pageUrl,
    alternates: [
      { hreflang: 'ko', href: `${siteUrl}/spots/` },
      { hreflang: 'en', href: `${siteUrl}/en/spots/` },
      { hreflang: 'x-default', href: `${siteUrl}/spots/` },
    ],
    onlineCount: counts.onlineCount,
    liveCount: counts.liveVideoCount,
    totalCount: counts.totalCount,
    switchLangHref: isEn ? '/spots/' : '/en/spots/',
    adsenseClientId,
    bodyHtml,
  });
}

// ===== 2. 오늘 밤 별보기 순위 (/stargazing/, /en/stargazing/) =====
export function renderStargazingRankPage({
  lang = 'ko',
  cameras,
  weatherById,
  updatedAt,
  siteUrl,
  adsenseClientId = '',
}) {
  const isEn = lang === 'en';
  const counts = computeSiteCounts(cameras);
  const pageUrl = isEn ? `${siteUrl}/en/stargazing/` : `${siteUrl}/stargazing/`;
  const updatedStr = formatKstTimestamp(updatedAt);

  // 별보기 성지 + Bortle 1~4 야간 관측 가능 거점을 오늘 밤 점수순 정렬
  const starSource = isEn ? cameras.filter((c) => c.isFeaturedEn) : cameras;
  const ranked = starSource
    .filter((c) => c.status === 'online' && weatherById[c.id]?.astro && (c.stargazingSpot || (c.bortle ?? 5) <= 4))
    .sort((a, b) => {
      const sa = weatherById[a.id]?.astro?.tonightScore ?? 0;
      const sb = weatherById[b.id]?.astro?.tonightScore ?? 0;
      if (sb !== sa) return sb - sa;
      return (a.bortle ?? 5) - (b.bortle ?? 5);
    })
    .slice(0, 20);

  const cardsHtml = ranked
    .map((cam, idx) => {
      const w = weatherById[cam.id];
      const astro = w.astro;
      const v = evaluateSpotVerdict(cam, w, lang);
      const name = isEn ? cam.titleEn : cam.titleKo;
      const region = isEn ? cam.subRegionEn || cam.region : cam.subRegion || cam.region;
      const href = camHref(cam, isEn);
      const score = astro.tonightScore ?? 0;
      const bestWin = isEn ? astro.bestWindowSummaryEn : astro.bestWindowSummaryKo;
      return `
        <article class="star-rank-card" data-star-card data-score="${score}" data-bortle="${cam.bortle ?? 4}" data-lat="${cam.lat}" data-lng="${cam.lng}">
          <div class="star-rank-card__head">
            <span class="star-rank-num" data-rank-num>#${idx + 1}</span>
            <span class="astro-score-pill">${score}${isEn ? '/100' : '점'} (${escapeHtml(
        isEn ? astro.tonightGradeEn : astro.tonightGradeKo
      )})</span>
            <span class="badge badge--cat">Bortle ${cam.bortle ?? 4}</span>
            <span class="badge badge--cat" data-star-dist hidden></span>
            <button type="button" class="fav-toggle-btn" data-fav-slug="${escapeHtml(
              cam.slug
            )}" data-fav-lang="${lang}" aria-pressed="false" style="margin-left:auto;">${
        isEn ? '☆ Save Spot' : '☆ 즐겨찾기'
      }</button>
          </div>
          <h2 class="star-rank-card__title"><a href="${escapeHtml(href)}">${escapeHtml(name)}</a></h2>
          <p class="star-rank-card__region">${escapeHtml(region)} · ☁️ ${isEn ? 'Clouds' : '구름'} ${
        astro.tonightCloudPct
      }% · ${astro.moonEmoji || '🌙'} ${isEn ? 'Moon' : '달 밝기'} ${astro.moonPct}%</p>
          <p class="star-rank-card__verdict">${escapeHtml(v.starVerdict)}</p>
          <div class="star-rank-card__foot">
            <span>${isEn ? 'Best 5-Day Window' : '향후 5일 최적 시간'}: <strong>${escapeHtml(bestWin || '-')}</strong></span>
            <a class="btn btn-outline" href="${escapeHtml(href)}">${isEn ? 'Detail Forecast →' : '상세 예보 →'}</a>
          </div>
        </article>`;
    })
    .join('');

  const bodyHtml = `
  <main class="container" style="padding-top:24px;padding-bottom:56px;">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="${isEn ? '/en/' : '/'}">${isEn ? 'Home' : '홈'}</a>
      <span>/</span>
      <span>${isEn ? 'Tonight Stargazing Ranking' : '오늘 밤 별보기 순위'}</span>
    </nav>
    <h1 class="detail-h1">✨ ${isEn ? "Tonight's Korea Stargazing Ranking" : '오늘 밤 대한민국 별보기 순위'}</h1>
    <p class="detail-summary">${
      isEn
        ? `Ranked live from KMA & Open-Meteo night-sky forecasts. Updated: ${updatedStr}.`
        : `기상청·Open-Meteo 야간 예보로 산출한 오늘 밤 관측 순위입니다. 갱신 시각: ${updatedStr}`
    }</p>

    <div class="formula-info-box">
      <strong>${isEn ? 'Transparent Score Formula' : '별보기 점수 계산 기준 (투명 공개)'}</strong>
      <p>${escapeHtml(isEn ? STARGAZING_FORMULA_WEIGHTS.en : STARGAZING_FORMULA_WEIGHTS.ko)}</p>
    </div>

    <div class="star-toolbar">
      <button id="star-geo-btn" type="button" class="btn btn-outline">📍 ${
        isEn ? 'Show Distance from My Location (Optional)' : '내 위치 기준 거리 보기 (선택)'
      }</button>
      <label class="star-sort-wrap">
        <span>${isEn ? 'Sort:' : '정렬:'}</span>
        <select id="star-sort-select" class="star-sort-select">
          <option value="score">${isEn ? 'Tonight Score (High → Low)' : '오늘 밤 점수순'}</option>
          <option value="bortle">${isEn ? 'Darkest Sky (Bortle 1 → 4)' : '빛공해 적은 순 (Bortle)'}</option>
          <option value="distance" disabled>${isEn ? 'Nearest First (Enable Location)' : '가까운 순 (위치 허용 시)'}</option>
        </select>
      </label>
    </div>
    <p id="star-geo-status" class="star-geo-status" role="status"></p>

    <section id="star-rank-list" class="star-rank-list" data-lang="${lang}" aria-label="${
      isEn ? 'Stargazing ranked spots' : '별보기 순위 목록'
    }">
      ${cardsHtml}
    </section>
  </main>`;

  return renderLayout({
    lang,
    title: isEn ? "Tonight's Korea Stargazing Ranking | Kviewmap" : '오늘 밤 별보기 순위 (Bortle · 구름량 · 달 밝기) | Kviewmap',
    description: isEn
      ? 'Compare tonight stargazing scores across Korea Bortle 1–4 dark-sky spots with transparent cloud, moon, and light-pollution weights.'
      : '구름량 45%·빛공해(Bortle) 25%·달 밝기 20%·습도/풍속 10% 기준으로 오늘 밤 별보기 좋은 전국 성지 순위를 확인하세요.',
    canonicalUrl: pageUrl,
    alternates: [
      { hreflang: 'ko', href: `${siteUrl}/stargazing/` },
      { hreflang: 'en', href: `${siteUrl}/en/stargazing/` },
      { hreflang: 'x-default', href: `${siteUrl}/stargazing/` },
    ],
    onlineCount: counts.onlineCount,
    liveCount: counts.liveVideoCount,
    totalCount: counts.totalCount,
    switchLangHref: isEn ? '/stargazing/' : '/en/stargazing/',
    adsenseClientId,
    bodyHtml,
  });
}

// ===== 3. 즐겨찾기 (/favorites/, /en/favorites/) =====
export function renderFavoritesPage({
  lang = 'ko',
  cameras,
  siteUrl,
  adsenseClientId = '',
}) {
  const isEn = lang === 'en';
  const counts = computeSiteCounts(cameras);
  const pageUrl = isEn ? `${siteUrl}/en/favorites/` : `${siteUrl}/favorites/`;

  const bodyHtml = `
  <main class="container" style="padding-top:24px;padding-bottom:64px;">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="${isEn ? '/en/' : '/'}">${isEn ? 'Home' : '홈'}</a>
      <span>/</span>
      <span>${isEn ? 'Favorites' : '즐겨찾기'}</span>
    </nav>
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">
      <div>
        <h1 class="detail-h1">★ ${isEn ? 'My Favorite Spots' : '내 즐겨찾기 거점'}</h1>
        <p class="detail-summary">${
          isEn
            ? 'Saved locally in your browser (no login required). Quickly check live status and weather for your favorite destinations.'
            : '로그인 없이 현재 브라우저(localStorage)에 저장됩니다. 자주 보는 도로·해변·별보기 거점을 한곳에서 바로 확인하세요.'
        }</p>
      </div>
      <button id="favorites-clear-btn" type="button" class="btn btn-outline" hidden>${
        isEn ? 'Clear All' : '전체 비우기'
      }</button>
    </div>

    <div id="favorites-list-root" class="fav-spot-grid" data-lang="${lang}"></div>

    <div id="favorites-empty" class="empty-state-panel" hidden>
      <p style="font-size:1.05rem;font-weight:700;margin:0 0 8px;">${
        isEn ? 'No favorite spots saved yet.' : '아직 저장한 즐겨찾기 거점이 없습니다.'
      }</p>
      <p style="margin:0 0 16px;color:#475569;">${
        isEn
          ? 'Tap the ☆ Save Spot button on any map card, ranking, or detail page to pin it here.'
          : '지도 드로어, 별보기 순위, 또는 거점 상세 페이지에서 ☆ 즐겨찾기 버튼을 눌러 추가해 보세요.'
      }</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">
        <a class="btn btn-primary" href="${isEn ? '/en/#map' : '/#map'}">${isEn ? 'Explore Live Map' : '실시간 지도 보기'}</a>
        <a class="btn btn-outline" href="${isEn ? '/en/stargazing/' : '/stargazing/'}">${isEn ? 'Stargazing Ranking' : '오늘 밤 별보기 순위'}</a>
      </div>
    </div>
  </main>`;

  return renderLayout({
    lang,
    title: isEn ? 'My Favorites | Kviewmap' : '내 즐겨찾기 | Kviewmap',
    description: isEn
      ? 'Your saved Korea CCTV, weather, and stargazing spots stored locally in your browser.'
      : '자주 확인하는 대한민국 실시간 CCTV와 날씨 거점을 로그인 없이 저장해 두고 빠르게 확인하세요.',
    canonicalUrl: pageUrl,
    alternates: [
      { hreflang: 'ko', href: `${siteUrl}/favorites/` },
      { hreflang: 'en', href: `${siteUrl}/en/favorites/` },
      { hreflang: 'x-default', href: `${siteUrl}/favorites/` },
    ],
    onlineCount: counts.onlineCount,
    liveCount: counts.liveVideoCount,
    totalCount: counts.totalCount,
    switchLangHref: isEn ? '/favorites/' : '/en/favorites/',
    adsenseClientId,
    bodyHtml,
  });
}

// ===== 4. 구간별 CCTV 모아보기 (/routes/, /en/routes/) =====
export function renderRoutesPage({
  lang = 'ko',
  cameras,
  weatherById,
  updatedAt,
  siteUrl,
  adsenseClientId = '',
}) {
  const isEn = lang === 'en';
  const counts = computeSiteCounts(cameras);
  const pageUrl = isEn ? `${siteUrl}/en/routes/` : `${siteUrl}/routes/`;
  const updatedStr = formatKstTimestamp(updatedAt);
  const routeSource = isEn ? cameras.filter((c) => c.isFeaturedEn) : cameras;
  const corridors = buildCorridorGroups(routeSource);

  const sectionsHtml = corridors
    .map((cor) => {
      const liveInCor = cor.items.filter((c) => isLiveCamera(c)).length;
      const cards = cor.items
        .map((cam) => {
          const w = weatherById[cam.id];
          const v = evaluateSpotVerdict(cam, w, lang);
          const live = isLiveCamera(cam);
          const href = camHref(cam, isEn);
          const name = isEn ? cam.titleEn : cam.titleKo;
          const tempStr = w && Number.isFinite(Number(w.tempC)) ? `${Number(w.tempC).toFixed(1)}°C` : '-';
          return `
            <article class="route-spot-card">
              <div class="route-spot-card__top">
                <span class="badge ${live ? 'badge--online' : 'badge--spot'}">${
            live ? 'LIVE' : isEn ? 'WEATHER' : '기상'
          }</span>
                <span class="route-spot-temp">${escapeHtml(tempStr)}</span>
                <button type="button" class="fav-icon-btn" data-fav-slug="${escapeHtml(
                  cam.slug
                )}" data-fav-lang="${lang}" data-fav-compact="1" aria-pressed="false" style="margin-left:auto;">☆</button>
              </div>
              <h3 class="route-spot-card__title"><a href="${escapeHtml(href)}">${escapeHtml(name)}</a></h3>
              <p class="route-spot-card__verdict route-tone--${v.tone}">${escapeHtml(v.verdict)}</p>
            </article>`;
        })
        .join('');

      return `
        <section id="${escapeHtml(cor.id)}" class="corridor-section" aria-labelledby="cor-${escapeHtml(cor.id)}">
          <div class="corridor-head">
            <div>
              <span class="badge badge--cat">${escapeHtml(isEn ? cor.badgeEn : cor.badgeKo)}</span>
              <h2 id="cor-${escapeHtml(cor.id)}" class="section-heading" style="margin-top:6px;">${escapeHtml(
        isEn ? cor.titleEn : cor.titleKo
      )}</h2>
              <p class="section-desc">${escapeHtml(isEn ? cor.descEn : cor.descKo)}</p>
            </div>
            <span class="corridor-stat">${
              isEn ? `${cor.items.length} spots · ${liveInCor} LIVE` : `총 ${cor.items.length}곳 · LIVE ${liveInCor}`
            }</span>
          </div>
          <div class="route-spot-grid">${cards}</div>
        </section>`;
    })
    .join('');

  const quickNavHtml = corridors
    .map(
      (c) =>
        `<a class="hero-guide-chip" href="#${escapeHtml(c.id)}">${escapeHtml(
          isEn ? c.badgeEn : c.badgeKo
        )} (${c.items.length})</a>`
    )
    .join('');

  const bodyHtml = `
  <main class="container" style="padding-top:24px;padding-bottom:64px;">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="${isEn ? '/en/' : '/'}">${isEn ? 'Home' : '홈'}</a>
      <span>/</span>
      <span>${isEn ? 'Route CCTVs' : '구간별 CCTV 모아보기'}</span>
    </nav>
    <h1 class="detail-h1">🛣️ ${isEn ? 'Corridor & Route CCTV Overview' : '주요 노선 · 구간별 CCTV 모아보기'}</h1>
    <p class="detail-summary">${
      isEn
        ? `Check cameras sequentially along Korea's key highways and mountain corridors before driving. Updated: ${updatedStr}.`
        : `출발 전 영동·서울양양·동해안·주요 고갯길·부산·서울 축의 CCTV와 노면 날씨를 구간 순서대로 한눈에 확인하세요. 갱신 시각: ${updatedStr}`
    }</p>
    <p class="road-disclaimer-bar">⚠️ ${escapeHtml(isEn ? ROAD_DISCLAIMER.en : ROAD_DISCLAIMER.ko)}</p>

    <nav class="corridor-jump-nav" aria-label="${isEn ? 'Jump to corridor' : '노선 바로가기'}">
      ${quickNavHtml}
    </nav>

    ${sectionsHtml}
  </main>`;

  return renderLayout({
    lang,
    title: isEn ? 'Corridor & Route CCTV Overview | Kviewmap' : '구간별 CCTV 모아보기 (영동·서울양양·동해안·고갯길) | Kviewmap',
    description: isEn
      ? 'Check live road CCTVs and freezing risk grouped by major Korean expressways and mountain passes.'
      : '영동고속도로, 서울양양고속도로, 동해안, 미시령·한계령, 부산·서울 구간별 실시간 CCTV와 노면 기상을 한 번에 확인하세요.',
    canonicalUrl: pageUrl,
    alternates: [
      { hreflang: 'ko', href: `${siteUrl}/routes/` },
      { hreflang: 'en', href: `${siteUrl}/en/routes/` },
      { hreflang: 'x-default', href: `${siteUrl}/routes/` },
    ],
    onlineCount: counts.onlineCount,
    liveCount: counts.liveVideoCount,
    totalCount: counts.totalCount,
    switchLangHref: isEn ? '/routes/' : '/en/routes/',
    adsenseClientId,
    bodyHtml,
  });
}
