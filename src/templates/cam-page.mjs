/**
 * src/templates/cam-page.mjs
 * 정적 SEO 거점 상세 페이지(/cam/{slug}, /en/cam/{slug}) 렌더링
 */

import { escapeHtml, renderLayout } from './layout.mjs';

const CATEGORY_LABELS = {
  ko: { road: '도로·고개', ski: '스키장', mountain: '산악·설경', coast: '동해안·해변' },
  en: { road: 'Road & Pass', ski: 'Ski Resort', mountain: 'Mountain & Snow', coast: 'East Coast Beach' },
};

export function renderCamPage({
  lang = 'ko',
  cam,
  weather,
  nearestCameras,
  weatherById,
  onlineCount,
  totalCount,
  siteUrl,
  adsenseClientId = '',
}) {
  const isEn = lang === 'en';
  const name = isEn ? cam.titleEn : cam.titleKo;
  const region = isEn ? cam.regionEn || cam.region : cam.region;
  const catLabel = CATEGORY_LABELS[lang]?.[cam.category] || cam.category;

  const tempStr = weather ? `${weather.tempC}°C` : isEn ? 'N/A' : '정보없음';
  const windStr = weather ? `${weather.windMs}m/s` : '-';
  const feelsStr = weather ? `${weather.feelsLikeC}°C` : '-';
  const condStr = weather ? (isEn ? weather.conditionEn : weather.conditionKo) : '';
  const precipType = weather
    ? isEn
      ? weather.precipTypeEn || 'None'
      : weather.precipTypeKo || '없음'
    : '-';
  const precipAmount = weather
    ? weather.snowfallCm > 0
      ? `${weather.snowfallCm} cm`
      : `${weather.precipMm} mm`
    : '-';
  const precipStr = weather ? `${precipType} (${precipAmount})` : '-';
  const weatherProvider = weather
    ? isEn
      ? weather.providerEn
      : weather.provider
    : isEn
      ? 'Open-Meteo'
      : '기상청 / Open-Meteo';

  const title = isEn
    ? `${name} Live CCTV & Weather (${tempStr}) | Gangwon`
    : `${name} 실시간 CCTV & 날씨 (${tempStr}) | 강원도`;

  const description = isEn
    ? `Live ${name} webcam & weather: currently ${tempStr}, wind ${windStr} (${condStr}). Check real-time snow, road conditions, and 4 nearby cameras in ${region}.`
    : `현재 ${name} 기온 ${tempStr}, 풍속 ${windStr}(${condStr}), 실시간 도로/설경 CCTV 영상 및 주변 카메라 4곳 현황 (${region}).`;

  const koUrl = `${siteUrl}/cam/${cam.slug}/`;
  const enUrl = `${siteUrl}/en/cam/${cam.slug}/`;
  const canonicalUrl = isEn ? enUrl : koUrl;

  const alternates = cam.isFeaturedEn
    ? [
        { hreflang: 'ko', href: koUrl },
        { hreflang: 'en', href: enUrl },
        { hreflang: 'x-default', href: koUrl },
      ]
    : [{ hreflang: 'ko', href: koUrl }];

  const isStay = cam.category === 'ski' || cam.category === 'coast';
  const stayQuery = encodeURIComponent(`${region} hotel resort`);
  const affiliateHtml = isStay
    ? `
      <div class="affiliate-card affiliate-card--stay">
        <h4>${isEn ? `Nearby Stays in ${escapeHtml(region)}` : `${escapeHtml(region)} 주변 스키장·해변 숙소 특가`}</h4>
        <p>${
          isEn
            ? 'Compare hotels, resorts, and winter stay deals close to this live camera.'
            : '실시간 설경과 바다 상황을 확인한 뒤 인근 리조트·펜션 최저가를 비교해 보세요.'
        }</p>
        <div class="affiliate-links">
          <a class="btn btn-primary" href="https://www.agoda.com/search?text=${stayQuery}" target="_blank" rel="noopener noreferrer sponsored nofollow">${
            isEn ? 'Compare Nearby Hotels' : '인근 숙소 특가 보기'
          }</a>
          <a class="btn btn-outline" href="https://www.booking.com/searchresults.html?ss=${stayQuery}" target="_blank" rel="noopener noreferrer sponsored nofollow">${
            isEn ? 'Check Availability' : '주변 리조트·펜션 검색'
          }</a>
        </div>
      </div>`
    : `
      <div class="affiliate-card">
        <h4>${isEn ? 'Winter Driving & Cold-Weather Gear' : '겨울 도로·산악 월동 장비 준비'}</h4>
        <p>${
          isEn
            ? 'High-elevation passes in Gangwon can ice over quickly. Keep snow chains and winter gear ready.'
            : '강원도 고갯길과 산악 구간은 기온 급강하·결빙 위험이 높습니다. 출발 전 스노우체인과 방한용품을 점검하세요.'
        }</p>
        <div class="affiliate-links">
          <a class="btn btn-primary" href="https://www.coupang.com/np/search?q=${encodeURIComponent(
            '자동차 스노우체인'
          )}" target="_blank" rel="noopener noreferrer sponsored nofollow">${
            isEn ? 'Snow Chains & De-icer' : '스노우체인 · 월동용품 보기'
          }</a>
          <a class="btn btn-outline" href="https://www.coupang.com/np/search?q=${encodeURIComponent(
            '등산 아이젠 방한장갑'
          )}" target="_blank" rel="noopener noreferrer sponsored nofollow">${
            isEn ? 'Crampons & Thermal Gear' : '겨울 산행 아이젠 · 방한용품'
          }</a>
        </div>
      </div>`;

  const nearestHtml = nearestCameras
    .map((near) => {
      const nw = weatherById[near.id];
      const nearHref =
        isEn && near.isFeaturedEn ? `/en/cam/${near.slug}/` : `/cam/${near.slug}/`;
      const nearName = isEn ? near.titleEn : near.titleKo;
      const nearRegion = isEn ? near.regionEn || near.region : near.region;
      const nearTemp = nw ? `${nw.tempC}°C` : '-';
      const nearStatus =
        near.status === 'online'
          ? `<span class="badge badge--online">${isEn ? 'Online' : '온라인'}</span>`
          : `<span class="badge badge--offline">${isEn ? 'Offline' : '오프라인'}</span>`;

      return `
      <a class="cam-card" href="${escapeHtml(nearHref)}">
        <div class="cam-card-meta">
          <span>${escapeHtml(nearRegion)}</span>
          <strong>${near.distanceKm} km</strong>
        </div>
        <h3 class="cam-card-title">${escapeHtml(nearName)}</h3>
        <div class="cam-card-meta">
          <span>${escapeHtml(nearTemp)}</span>
          ${nearStatus}
        </div>
      </a>`;
    })
    .join('');

  const canInline = cam.playbackSupport === 'inline';
  const playButtonLabel = canInline
    ? isEn
      ? 'Load Live Video Stream'
      : '실시간 CCTV 영상 불러오기'
    : isEn
      ? 'Open Official Live Feed (New Tab)'
      : '공식 실시간 영상 페이지 열기 (새 창)';

  const bodyHtml = `
  <main class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="${isEn ? '/en/' : '/'}">${isEn ? 'Gangwon CCTV Map' : '강원도 CCTV 지도'}</a>
      <span>/</span>
      <span>${escapeHtml(catLabel)}</span>
      <span>/</span>
      <span>${escapeHtml(name)}</span>
    </nav>

    <div class="detail-layout">
      <article class="panel">
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          <span class="badge ${cam.status === 'online' ? 'badge--online' : 'badge--offline'}">
            ${cam.status === 'online' ? (isEn ? 'Online' : '온라인') : isEn ? 'Offline' : '오프라인'}
          </span>
          <span class="badge badge--cat">${escapeHtml(catLabel)}</span>
          <span class="badge badge--cat">${escapeHtml(region)}</span>
          ${
            cam.elevationM !== null && cam.elevationM !== undefined
              ? `<span class="badge badge--cat">${isEn ? 'Elev.' : '해발'} ${cam.elevationM}m</span>`
              : ''
          }
        </div>

        <h1 class="detail-h1">${escapeHtml(name)}</h1>
        <p class="detail-summary">${escapeHtml(description)}</p>

        <div
          id="static-cam-player"
          class="player-shell"
          data-source-type="${escapeHtml(cam.sourceType)}"
          data-playback-support="${escapeHtml(cam.playbackSupport)}"
          data-stream-url="${escapeHtml(cam.streamUrl)}"
          data-embed-id="${escapeHtml(cam.embedId || '')}"
          data-title="${escapeHtml(name)}"
          data-lang="${lang}"
        >
          <div class="player-fallback">
            <p>${
              canInline
                ? isEn
                  ? 'Click below to load the live stream on demand (saves data & speeds up page load).'
                  : '데이터 절약과 빠른 로딩을 위해 버튼을 클릭할 때만 실시간 영상을 연결합니다.'
                : isEn
                  ? 'This camera streams on its official provider website for security & compatibility.'
                  : '브라우저 보안(HTTPS) 및 공식 사이트 정책상 공식 실시간 페이지에서 시청할 수 있습니다.'
            }</p>
            <button id="load-stream-btn" type="button" class="btn btn-primary">
              ${escapeHtml(playButtonLabel)}
            </button>
          </div>
        </div>

        <section class="weather-box" style="margin-top:16px;" aria-label="${isEn ? 'Current Weather' : '현재 기상 정보'}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong>${isEn ? `Current Weather · ${escapeHtml(condStr)}` : `실시간 기상 요약 · ${escapeHtml(condStr)}`}</strong>
            <span style="font-size:0.78rem;color:#64748b;">${escapeHtml(weatherProvider)}</span>
          </div>
          <div class="weather-grid weather-grid--four">
            <div class="weather-stat"><span class="label">${isEn ? 'Temp' : '기온'}</span><span class="value">${escapeHtml(tempStr)}</span></div>
            <div class="weather-stat"><span class="label">${isEn ? 'Feels Like' : '체감온도'}</span><span class="value">${escapeHtml(feelsStr)}</span></div>
            <div class="weather-stat"><span class="label">${isEn ? 'Wind' : '풍속'}</span><span class="value">${escapeHtml(windStr)}</span></div>
            <div class="weather-stat"><span class="label">${isEn ? 'Precip / Snow' : '강수·적설'}</span><span class="value">${escapeHtml(precipStr)}</span></div>
          </div>
        </section>

        <div style="margin-top:16px;font-size:0.82rem;color:#64748b;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;">
          <span>${isEn ? 'Coordinates' : '위치 좌표'}: ${cam.lat}, ${cam.lng} (KMA Grid ${cam.weatherGrid?.nx ?? '-'}, ${cam.weatherGrid?.ny ?? '-'})</span>
          <span>${isEn ? 'Source' : '영상 출처'}: ${escapeHtml(cam.sourceAttribution)}</span>
        </div>
      </article>

      <aside style="display:flex;flex-direction:column;gap:14px;">
        <div class="panel">
          <a class="btn btn-outline" style="width:100%;" href="${isEn ? '/en/' : '/'}">
            &larr; ${isEn ? 'Back to Interactive CCTV Map' : '강원도 전체 CCTV 지도로 돌아가기'}
          </a>
        </div>

        ${affiliateHtml}

        <div class="ad-slot" data-ad-slot="cam-detail-sidebar">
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

        <div class="panel" style="font-size:0.82rem;color:#475569;">
          <strong>${isEn ? 'Status & Attribution' : '점검 상태 및 출처 안내'}</strong>
          <p style="margin:6px 0 0;">
            ${
              isEn
                ? `Last health check: ${escapeHtml(cam.lastChecked)}. Video: ${escapeHtml(
                    cam.sourceAttribution
                  )}. Weather: ${escapeHtml(weatherProvider)}.`
                : `최근 자동 점검: ${escapeHtml(cam.lastChecked)} · 영상 출처: ${escapeHtml(
                    cam.sourceAttribution
                  )} · 기상 출처: ${escapeHtml(weatherProvider)}`
            }
          </p>
        </div>
      </aside>
    </div>

    <section style="margin-top:36px;" aria-labelledby="nearby-heading">
      <h2 id="nearby-heading" class="section-heading">
        ${isEn ? '4 Nearest Live Cameras' : '주변 가까운 실시간 CCTV 4곳'}
      </h2>
      <p class="section-desc">
        ${
          isEn
            ? `Compare road, snow, and weather conditions around ${escapeHtml(name)}.`
            : `${escapeHtml(name)} 인근 거점의 실시간 도로·적설·기상 상황을 함께 확인하세요.`
        }
      </p>
      <div class="cam-grid">
        ${nearestHtml}
      </div>
    </section>
  </main>`;

  const graph = [
    {
      '@type': 'Place',
      name,
      address: {
        '@type': 'PostalAddress',
        addressRegion: region,
        addressCountry: 'KR',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: cam.lat,
        longitude: cam.lng,
        ...(cam.elevationM !== null && cam.elevationM !== undefined
          ? { elevation: `${cam.elevationM} m` }
          : {}),
      },
      url: canonicalUrl,
    },
    {
      '@type': 'VideoObject',
      name: title,
      description,
      uploadDate: cam.lastChecked,
      contentUrl: cam.streamUrl,
      ...(cam.embedId
        ? { embedUrl: `https://www.youtube-nocookie.com/embed/${cam.embedId}` }
        : {}),
      publication: {
        '@type': 'BroadcastEvent',
        isLiveBroadcast: cam.status === 'online',
      },
      publisher: {
        '@type': 'Organization',
        name: cam.sourceAttribution,
      },
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': graph,
  };

  const switchLangHref = isEn
    ? `/cam/${cam.slug}/`
    : cam.isFeaturedEn
      ? `/en/cam/${cam.slug}/`
      : '/en/';

  return renderLayout({
    lang,
    title,
    description,
    canonicalUrl,
    alternates,
    jsonLd,
    onlineCount,
    totalCount,
    switchLangHref,
    adsenseClientId,
    bodyHtml,
    extraScripts: '<script src="/assets/cam-player.js" defer></script>',
  });
}
