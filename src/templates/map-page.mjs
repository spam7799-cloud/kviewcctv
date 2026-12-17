/**
 * src/templates/map-page.mjs
 * 국문(/) 및 영문(/en/) 메인 지도 페이지 렌더링
 */

import { escapeHtml, renderLayout } from './layout.mjs';

export function renderMapPage({
  lang = 'ko',
  cameras,
  weatherById,
  siteUrl,
  vworldApiKey = '',
  adsenseClientId = '',
}) {
  const isEn = lang === 'en';
  const onlineCount = cameras.filter((c) => c.status === 'online').length;
  const totalCount = cameras.length;

  const pageUrl = isEn ? `${siteUrl}/en/` : `${siteUrl}/`;
  const title = isEn
    ? 'Gangwon Live CCTV Map & Winter Weather | Ski, Snow Roads, Seoraksan & Beaches'
    : '강원도 실시간 CCTV 지도 & 날씨 | 대관령·미시령·설악산·스키장·동해안';
  const description = isEn
    ? `Interactive map of ${onlineCount} live Gangwon winter webcams & weather: Daegwallyeong, Misiryeong, Seoraksan, Yongpyong, High1 ski resorts, and East Coast beaches.`
    : `강원도 실시간 도로·설경·스키장·산악·해안 CCTV ${onlineCount}곳 지도 및 현재 기온·적설·풍속 현황. 대관령, 미시령, 영동·서울양양고속도로, 설악산, 평창 스키장, 강릉·속초 해변을 한눈에 확인하세요.`;

  const hubCameras = isEn
    ? cameras.filter((c) => c.isFeaturedEn)
    : cameras;

  const extraHead = `
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css" crossorigin="" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css" crossorigin="" />`;

  const appConfig = {
    lang,
    vworldApiKey,
    adsenseClientId,
  };

  const extraScripts = `
  <script>window.__APP_CONFIG__ = ${JSON.stringify(appConfig).replace(/</g, '\\u003c')};</script>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
  <script src="https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js" crossorigin=""></script>
  <script src="/assets/map-app.js" defer></script>`;

  const cardsHtml = hubCameras
    .map((cam) => {
      const w = weatherById[cam.id];
      const href = isEn ? `/en/cam/${cam.slug}/` : `/cam/${cam.slug}/`;
      const name = isEn ? cam.titleEn : cam.titleKo;
      const region = isEn ? cam.regionEn || cam.region : cam.region;
      const temp = w ? `${w.tempC}°C` : '-';
      const cond = w ? (isEn ? w.conditionEn : w.conditionKo) : '';
      const statusCls = cam.status === 'online' ? 'badge--online' : 'badge--offline';
      const statusText =
        cam.status === 'online'
          ? isEn
            ? 'Online'
            : '온라인'
          : isEn
            ? 'Offline'
            : '오프라인';

      return `
      <a class="cam-card" href="${escapeHtml(href)}">
        <div class="cam-card-meta">
          <span>${escapeHtml(region)}</span>
          <span class="badge ${statusCls}">${escapeHtml(statusText)}</span>
        </div>
        <h3 class="cam-card-title">${escapeHtml(name)}</h3>
        <div class="cam-card-meta">
          <span>${escapeHtml(temp)} ${escapeHtml(cond)}</span>
          <span>${cam.elevationM ? `${cam.elevationM}m` : ''}</span>
        </div>
      </a>`;
    })
    .join('');

  const bodyHtml = `
  <section class="control-bar" aria-label="${isEn ? 'Map Filters' : '지도 필터'}">
    <div class="control-bar-inner">
      <div class="chip-group" role="group" aria-label="${isEn ? 'Category filter' : '카테고리 필터'}">
        <button type="button" class="chip is-active" data-category-chip="all">${isEn ? 'All' : '전체'}</button>
        <button type="button" class="chip" data-category-chip="road">${isEn ? 'Roads & Passes' : '도로·고개'}</button>
        <button type="button" class="chip" data-category-chip="ski-mountain">${isEn ? 'Ski & Mountains' : '스키·산악'}</button>
        <button type="button" class="chip" data-category-chip="coast">${isEn ? 'Coast' : '해안'}</button>
      </div>

      <div class="chip-group" role="group" aria-label="${isEn ? 'Quick Jump' : '지역 퀵 점프'}">
        <button type="button" class="jump-btn" data-quick-jump="daegwallyeong">${isEn ? 'Daegwallyeong' : '대관령'}</button>
        <button type="button" class="jump-btn" data-quick-jump="misiryeong">${isEn ? 'Misiryeong / Sokcho' : '미시령/속초'}</button>
        <button type="button" class="jump-btn" data-quick-jump="pyeongchang">${isEn ? 'Pyeongchang / Ski' : '평창/스키장'}</button>
        <button type="button" class="jump-btn" data-quick-jump="gangneung">${isEn ? 'Gangneung / Coast' : '강릉/동해'}</button>
      </div>

      <div class="control-right">
        <label class="toggle-label">
          <input type="checkbox" id="online-only-toggle" checked />
          <span>${isEn ? 'Online only' : '온라인 카메라만 보기'}</span>
        </label>
        <select id="tile-layer-select" class="tile-select" aria-label="${isEn ? 'Map style' : '지도 타일 선택'}">
          <option value="vworldBase">${isEn ? 'VWorld Base (Default)' : 'VWorld 일반 (기본)'}</option>
          <option value="vworldSat">${isEn ? 'VWorld Satellite' : 'VWorld 위성'}</option>
          <option value="osm">${isEn ? 'OpenStreetMap' : 'OpenStreetMap (OSM)'}</option>
          <option value="topo">${isEn ? 'Topo / Elevation' : '지형·등고선'}</option>
        </select>
        <span id="visible-cam-count" style="font-size:0.8rem;color:#64748b;font-weight:600;"></span>
      </div>
    </div>
  </section>

  <main>
    <div class="map-stage">
      <div id="cctv-map" role="region" aria-label="${isEn ? 'Gangwon CCTV Interactive Map' : '강원도 실시간 CCTV 지도'}"></div>
      <div id="map-toast" class="map-toast" role="status" aria-live="polite"></div>
      <div class="map-legend" aria-hidden="true">
        <span class="legend-item"><span class="legend-dot" style="background:var(--road)"></span>${isEn ? 'Road' : '도로·고개'}</span>
        <span class="legend-item"><span class="legend-dot" style="background:var(--ski)"></span>${isEn ? 'Ski' : '스키장'}</span>
        <span class="legend-item"><span class="legend-dot" style="background:var(--mountain)"></span>${isEn ? 'Mountain' : '산악'}</span>
        <span class="legend-item"><span class="legend-dot" style="background:var(--coast)"></span>${isEn ? 'Coast' : '해안'}</span>
      </div>
    </div>

    <aside id="cam-drawer" class="cam-drawer" aria-hidden="true" aria-label="${isEn ? 'Camera Live Preview' : '선택한 CCTV 상세 보기'}">
      <div class="drawer-header">
        <div>
          <h2 id="drawer-title" class="drawer-title"></h2>
          <div id="drawer-sub" class="drawer-sub"></div>
        </div>
        <button id="drawer-close" class="drawer-close" type="button" aria-label="${isEn ? 'Close' : '닫기'}">&times;</button>
      </div>
      <div class="drawer-body">
        <div id="drawer-player" class="player-shell"></div>
        <div id="drawer-weather" class="weather-box"></div>
        <div id="drawer-actions"></div>
        <div id="drawer-affiliate" class="affiliate-card"></div>
        <div class="ad-slot" data-ad-slot="map-drawer-bottom">
          ${
            adsenseClientId
              ? `<ins class="adsbygoogle" style="display:block" data-ad-client="${escapeHtml(
                  adsenseClientId
                )}" data-ad-slot="0000000000" data-ad-format="auto" data-full-width-responsive="true"></ins>`
              : isEn
                ? 'Non-intrusive AdSense Slot Placeholder'
                : '비침해적 광고 영역 (AdSense 슬롯 Placeholder)'
          }
        </div>
        <p id="drawer-attribution" style="margin:0;font-size:0.75rem;color:#64748b;"></p>
      </div>
    </aside>

    <section class="container" aria-labelledby="hub-directory-heading">
      <h1 id="hub-directory-heading" class="section-heading">
        ${
          isEn
            ? `Featured Gangwon Live Webcams (${hubCameras.length} Winter Destinations)`
            : `강원도 주요 겨울 도로·설경·스키장·해안 CCTV 거점 (${hubCameras.length}곳)`
        }
      </h1>
      <p class="section-desc">
        ${
          isEn
            ? 'Click any marker on the map to preview live streams without auto-playing multiple videos, or open a dedicated weather & nearby-camera page below.'
            : '지도 마커를 클릭하면 선택한 영상만 즉시 지연 로드됩니다. 아래 거점별 정적 페이지에서 실시간 기상 요약과 주변 카메라 4곳을 함께 확인할 수 있습니다.'
        }
      </p>
      <div class="cam-grid">
        ${cardsHtml}
      </div>
    </section>
  </main>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: isEn ? 'Gangwon Live CCTV Map' : '강원도 실시간 CCTV 지도',
    url: pageUrl,
    inLanguage: isEn ? 'en' : 'ko',
    description,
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
    bodyHtml,
    extraScripts,
  });
}
