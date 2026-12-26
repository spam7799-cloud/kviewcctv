/**
 * src/templates/zh-tw-pages.mjs
 * 台灣旅客專用繁體中文頁面模板（釜山 7 大景點 + 釜山天氣攻略 1 篇）
 * - <html lang="zh-Hant-TW">, og:locale="zh_TW"
 * - 完整 Place + FAQPage / Article JSON-LD 與 ko / en / zh-Hant 雙向 hreflang
 */

import { escapeHtml, renderLayout } from './layout.mjs';
import { ZH_TW_BUSAN_GUIDE, ZH_TW_BUSAN_SLUGS, ZH_TW_BUSAN_SPOTS } from '../data/zh-tw-busan.mjs';

function mapConditionZh(w) {
  if (!w) return '多雲';
  const ko = String(w.conditionKo || '');
  if (ko.includes('눈') || w.snowfallCm > 0) return '降雪';
  if (ko.includes('비') || w.precipMm > 0) return '降雨';
  if (ko.includes('흐림')) return '陰天';
  if (ko.includes('구름')) return '多雲';
  if (ko.includes('맑음')) return '晴朗';
  return '多雲';
}

function mapPrecipZh(w) {
  if (!w) return '無降雨 (0 mm)';
  if (w.snowfallCm > 0) return `降雪 (${w.snowfallCm} cm)`;
  if (w.precipMm > 0) return `降雨 (${w.precipMm} mm)`;
  return '無降雨 (0 mm)';
}

export function renderZhTwCamPage({
  cam,
  weather,
  busanCameras = [],
  weatherById = {},
  onlineCount = 0,
  totalCount = 0,
  siteUrl = 'https://kviewmap.com',
  adsenseClientId = '',
}) {
  const spot = ZH_TW_BUSAN_SPOTS[cam.slug];
  if (!spot) throw new Error(`Missing zh-tw Busan spot: ${cam.slug}`);

  const koUrl = `${siteUrl}/cam/${cam.slug}/`;
  const enUrl = `${siteUrl}/en/cam/${cam.slug}/`;
  const zhUrl = `${siteUrl}/zh-tw/cam/${cam.slug}/`;

  const alternates = [
    { hreflang: 'ko', href: koUrl },
    { hreflang: 'en', href: enUrl },
    { hreflang: 'zh-Hant', href: zhUrl },
    { hreflang: 'x-default', href: koUrl },
  ];

  const tempStr = weather ? `${weather.tempC}°C` : '-';
  const feelsStr = weather ? `${weather.feelsLikeC}°C` : '-';
  const windStr = weather ? `${weather.windMs} m/s` : '-';
  const condStr = mapConditionZh(weather);
  const precipStr = mapPrecipZh(weather);
  const cloudPct = weather?.astro?.tonightCloudPct ?? '-';

  const title = `${spot.titleZh} 即時天氣・風速・旅遊攻略 | Kviewmap`;
  const description = `${spot.titleZh}目前氣溫 ${tempStr}、體感 ${feelsStr}、風速 ${windStr}（${condStr}）。查看韓國氣象廳即時天氣、交通方式與台灣旅客必看旅遊重點。`;

  const otherBusanHtml = busanCameras
    .filter((c) => c.slug !== cam.slug && ZH_TW_BUSAN_SPOTS[c.slug])
    .slice(0, 4)
    .map((c) => {
      const sp = ZH_TW_BUSAN_SPOTS[c.slug];
      const cw = weatherById[c.id];
      const t = cw ? `${cw.tempC}°C` : '-';
      const wind = cw ? `${cw.windMs} m/s` : '-';
      return `
      <a class="cam-card" href="/zh-tw/cam/${escapeHtml(c.slug)}/">
        <div class="cam-card-meta">
          <span>${escapeHtml(sp.subRegionZh)}</span>
          <span class="badge badge--spot">🌊 釜山即時天氣</span>
        </div>
        <h3 class="cam-card-title">${escapeHtml(sp.titleZh)}</h3>
        <div class="cam-card-meta">
          <span>${escapeHtml(t)} · 風速 ${escapeHtml(wind)}</span>
          <span style="font-size:0.78rem;font-weight:700;color:#0071e3;">查看詳情 &rarr;</span>
        </div>
      </a>`;
    })
    .join('');

  const faqHtml = `
    <section class="spot-faq" aria-labelledby="spot-faq-heading">
      <h2 id="spot-faq-heading" class="spot-faq-title">❓ ${escapeHtml(spot.titleZh)} 常見問題（FAQ）</h2>
      <div class="spot-faq-list">
        ${spot.faqsZh
          .map(
            (item, idx) => `<details class="spot-faq-item"${idx === 0 ? ' open' : ''}>
          <summary>${escapeHtml(item.q)}</summary>
          <p>${escapeHtml(item.a)}</p>
        </details>`
          )
          .join('')}
      </div>
    </section>`;

  const hasLiveYoutube =
    cam.displayKind === 'live_embed' && Boolean(cam.embedId || cam.embedChannelId);
  const ytWatchUrl =
    cam.liveUrl ||
    (cam.embedId ? `https://www.youtube.com/watch?v=${cam.embedId}` : '') ||
    (cam.embedChannelId ? `https://www.youtube.com/channel/${cam.embedChannelId}/live` : '');
  const ytEmbedSrc = cam.embedId
    ? `https://www.youtube.com/embed/${encodeURIComponent(cam.embedId)}?rel=0&modestbranding=1`
    : cam.embedChannelId
      ? `https://www.youtube.com/embed/live_stream?channel=${encodeURIComponent(
          cam.embedChannelId
        )}&rel=0&modestbranding=1`
      : '';
  const livePlayerHtml = hasLiveYoutube
    ? `
        <section style="margin-top:16px;" aria-label="官方 24 小時即時影像">
          <div class="player-shell" style="aspect-ratio:16/9;background:#0f172a;border-radius:14px;overflow:hidden;">
            <iframe
              src="${escapeHtml(ytEmbedSrc)}"
              title="${escapeHtml(spot.titleZh)} 官方即時影像"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
              style="width:100%;height:100%;border:0;"
            ></iframe>
          </div>
          <div class="player-attribution-bar" style="margin-top:8px;">
            <span>來源：國立釜慶大學官方 YouTube 24H 直播（廣安大橋即時影像）</span>
            <a href="${escapeHtml(ytWatchUrl)}" target="_blank" rel="noopener noreferrer">
              若無法播放，前往官方 YouTube 觀看 &nearr;
            </a>
          </div>
        </section>`
    : '';

  const bodyHtml = `
  <main class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/zh-tw/guide/busan-live-weather-guide/">釜山即時天氣攻略</a>
      <span>/</span>
      <span>${escapeHtml(spot.subRegionZh)}</span>
      <span>/</span>
      <span>${escapeHtml(spot.titleZh)}</span>
    </nav>

    <div class="detail-layout">
      <article class="panel">
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          ${
            hasLiveYoutube
              ? '<span class="badge badge--live">📺 官方 24H 即時影像</span>'
              : '<span class="badge badge--spot">🌊 釜山即時天氣觀測點</span>'
          }
          <span class="badge badge--cat">${escapeHtml(spot.subRegionZh)}</span>
          <span class="badge badge--cat">☁️ 夜間雲量 ${escapeHtml(String(cloudPct))}%</span>
        </div>

        <h1 class="detail-h1">${escapeHtml(spot.titleZh)}</h1>
        <p class="detail-summary">${escapeHtml(description)}</p>

        ${livePlayerHtml}

        <section class="weather-box" style="margin-top:16px;" aria-label="即時天氣摘要">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong>即時天氣摘要 · ${escapeHtml(condStr)}</strong>
            <span style="font-size:0.78rem;color:#64748b;">韓國氣象廳（KMA）</span>
          </div>
          <div class="weather-grid weather-grid--four">
            <div class="weather-stat"><span class="label">目前氣溫</span><span class="value">${escapeHtml(tempStr)}</span></div>
            <div class="weather-stat"><span class="label">體感溫度</span><span class="value">${escapeHtml(feelsStr)}</span></div>
            <div class="weather-stat"><span class="label">即時風速</span><span class="value">${escapeHtml(windStr)}</span></div>
            <div class="weather-stat"><span class="label">降雨狀況</span><span class="value">${escapeHtml(precipStr)}</span></div>
          </div>
          <div class="season-badge" style="margin-top:12px;">
            <div class="season-badge-top">
              <span class="season-pill-tag">🗓️ 推薦季節</span>
              <span>${escapeHtml(spot.bestSeasonZh)}</span>
            </div>
          </div>
        </section>

        <section class="spot-local-tips" aria-label="${escapeHtml(spot.tipTitleZh)}">
          <h2 class="spot-local-tips-title">🧭 ${escapeHtml(spot.tipTitleZh)}</h2>
          <ul class="spot-local-tips-list">
            ${spot.tipsZh.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}
          </ul>
        </section>

        ${faqHtml}

        <div style="margin-top:16px;font-size:0.82rem;color:#64748b;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;">
          <span>座標：${cam.lat}, ${cam.lng}</span>
          <span>資料來源：韓國氣象廳（KMA）與 Open-Meteo</span>
        </div>
      </article>

      <aside style="display:flex;flex-direction:column;gap:14px;">
        <div class="panel">
          <a class="btn btn-primary" style="width:100%;" href="/zh-tw/guide/busan-live-weather-guide/">
            🌊 釜山即時天氣總攻略 &rarr;
          </a>
          <a class="btn btn-outline" style="width:100%;margin-top:8px;" href="/?region=busan&amp;lang=zh-TW">
            &larr; 開啟釜山即時互動地圖（繁體中文）
          </a>
        </div>

        <div class="panel" style="font-size:0.82rem;color:#475569;">
          <strong>語言切換</strong>
          <p style="margin:6px 0 0;">
            <a href="/cam/${escapeHtml(cam.slug)}/">한국어</a> &middot;
            <a href="/en/cam/${escapeHtml(cam.slug)}/">English</a> &middot;
            <strong>繁體中文</strong>
          </p>
        </div>
      </aside>
    </div>

    <section style="margin-top:36px;" aria-labelledby="busan-more-heading">
      <h2 id="busan-more-heading" class="section-heading">其他釜山熱門景點即時天氣</h2>
      <p class="section-desc">一次比較海雲台、青沙浦、廣安里、松島、太宗台、機張與多大浦的即時風速與氣溫。</p>
      <div class="cam-grid">
        ${otherBusanHtml}
      </div>
    </section>
  </main>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Place', 'TouristAttraction'],
        name: spot.titleZh,
        description,
        address: {
          '@type': 'PostalAddress',
          addressRegion: spot.subRegionZh,
          addressCountry: 'KR',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: cam.lat,
          longitude: cam.lng,
        },
        url: zhUrl,
      },
      {
        '@type': 'FAQPage',
        mainEntity: spot.faqsZh.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
  };

  return renderLayout({
    lang: 'zh-tw',
    title,
    description,
    canonicalUrl: zhUrl,
    alternates,
    jsonLd,
    onlineCount,
    totalCount,
    switchLangHref: `/en/cam/${cam.slug}/`,
    extraLangLinks: [{ label: '한국어', href: `/cam/${cam.slug}/` }],
    adsenseClientId,
    bodyHtml,
  });
}

export function renderZhTwBusanGuidePage({
  busanCameras = [],
  weatherById = {},
  onlineCount = 0,
  totalCount = 0,
  siteUrl = 'https://kviewmap.com',
  adsenseClientId = '',
  updatedIso = new Date().toISOString(),
}) {
  const g = ZH_TW_BUSAN_GUIDE;
  const koUrl = `${siteUrl}/guide/${g.slug}/`;
  const enUrl = `${siteUrl}/en/guide/${g.slug}/`;
  const zhUrl = `${siteUrl}/zh-tw/guide/${g.slug}/`;

  const alternates = [
    { hreflang: 'ko', href: koUrl },
    { hreflang: 'en', href: enUrl },
    { hreflang: 'zh-Hant', href: zhUrl },
    { hreflang: 'x-default', href: koUrl },
  ];

  const dateModified = String(updatedIso).slice(0, 10);
  const title = `${g.titleZh} | Kviewmap`;

  const bySlug = new Map(busanCameras.map((c) => [c.slug, c]));
  const spotCardsHtml = ZH_TW_BUSAN_SLUGS.map((slug) => {
    const cam = bySlug.get(slug);
    const sp = ZH_TW_BUSAN_SPOTS[slug];
    if (!cam || !sp) return '';
    const w = weatherById[cam.id];
    const t = w ? `${w.tempC}°C` : '-';
    const wind = w ? `${w.windMs} m/s` : '-';
    return `
      <a class="cam-card" href="/zh-tw/cam/${escapeHtml(slug)}/">
        <div class="cam-card-meta">
          <span>${escapeHtml(sp.subRegionZh)}</span>
          <span class="badge badge--spot">🌊 即時天氣</span>
        </div>
        <h3 class="cam-card-title">${escapeHtml(sp.titleZh)}</h3>
        <div class="cam-card-meta">
          <span>${escapeHtml(t)} · 風速 ${escapeHtml(wind)}</span>
          <span style="font-size:0.78rem;font-weight:700;color:#0071e3;">查看攻略 &rarr;</span>
        </div>
      </a>`;
  }).join('');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: g.titleZh,
    description: g.descZh,
    inLanguage: 'zh-Hant-TW',
    datePublished: '2026-12-25',
    dateModified,
    author: { '@type': 'Organization', name: 'Kviewmap Editorial Team', url: siteUrl },
    publisher: { '@type': 'Organization', name: 'Kviewmap', url: siteUrl },
    mainEntityOfPage: { '@type': 'WebPage', '@id': zhUrl },
  };

  const bodyHtml = `
    <main class="container guide-container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="/?region=busan&amp;lang=zh-TW">釜山即時地圖</a>
        <span>/</span>
        <span>${escapeHtml(g.badgeZh)}</span>
      </nav>

      <article class="panel guide-article">
        <div class="guide-article-meta">
          <span class="badge badge--spot">${escapeHtml(g.badgeZh)}</span>
          <span>${escapeHtml(g.readMinZh)}</span>
          <span>更新日期 ${escapeHtml(dateModified)}</span>
        </div>
        <h1 class="guide-h1">${escapeHtml(g.titleZh)}</h1>
        <div class="guide-prose">
          ${g.bodyHtml}
        </div>
        <div class="guide-map-cta-box">
          <div>
            <strong>一次查看全韓國即時天氣與景點地圖</strong>
            <p>自由切換插畫地圖、觀星模式與實景道路地圖，出發前掌握最即時的釜山與韓國天氣。</p>
          </div>
          <a class="btn btn-primary" href="/?region=busan&amp;lang=zh-TW">開啟釜山即時互動地圖 &rarr;</a>
        </div>
      </article>

      <section style="margin-top:32px;" aria-labelledby="zh-busan-spots-heading">
        <h2 id="zh-busan-spots-heading" class="section-heading">釜山 7 大熱門景點即時天氣與旅遊重點</h2>
        <p class="section-desc">點選下方景點查看即時氣溫、風速、交通方式與常見問題（FAQ）。</p>
        <div class="cam-grid">
          ${spotCardsHtml}
        </div>
      </section>
    </main>
  `;

  return renderLayout({
    lang: 'zh-tw',
    title,
    description: g.descZh,
    canonicalUrl: zhUrl,
    alternates,
    jsonLd,
    onlineCount,
    totalCount,
    switchLangHref: `/en/guide/${g.slug}/`,
    extraLangLinks: [{ label: '한국어', href: `/guide/${g.slug}/` }],
    adsenseClientId,
    bodyHtml,
  });
}
