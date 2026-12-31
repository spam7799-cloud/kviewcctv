/**
 * src/templates/zh-tw-pages.mjs
 * 台灣旅客專用繁體中文頁面模板（釜山 7 大景點 + 釜山天氣攻略 1 篇）
 * - <html lang="zh-Hant-TW">, og:locale="zh_TW"
 * - 完整 Place + FAQPage / Article JSON-LD 與 ko / en / zh-Hant 雙向 hreflang
 */

import { escapeHtml, renderLayout } from './layout.mjs';
import { ZH_TW_BUSAN_GUIDE, ZH_TW_BUSAN_SLUGS, ZH_TW_BUSAN_SPOTS } from '../data/zh-tw-busan.mjs';

const KKDAY_CID = '29350';

function buildKkdayAffiliateUrl(keyword, tag = 'busan') {
  return `https://www.kkday.com/zh-tw/product/productlist?keyword=${encodeURIComponent(
    keyword
  )}&cid=${KKDAY_CID}&ud1=${encodeURIComponent(`kviewmap_${tag}`)}`;
}

const BUSAN_KKDAY_LINKS = {
  'haeundae-beach': {
    label: 'BUSAN X the SKY 展望台門票',
    keyword: 'BUSAN X the SKY 釜山',
  },
  'cheongsapo-blueline-park': {
    label: '海雲台藍線公園 膠囊列車・海岸列車',
    keyword: '海雲台藍線公園 釜山',
  },
  'gwangalli-beach': {
    label: '廣安里 鑽石灣遊艇・夜景體驗',
    keyword: '廣安里 遊艇 釜山',
  },
  'songdo-marine-cable-car': {
    label: '松島海上纜車 水晶車廂門票',
    keyword: '松島海上纜車 釜山',
  },
  taejongdae: {
    label: '太宗台・影島・白淺灘一日遊',
    keyword: '太宗台 釜山 一日遊',
  },
  'gijang-osiria-skyline-luge': {
    label: '機張斜坡滑車・釜山樂天世界門票',
    keyword: '釜山 斜坡滑車 Skyline Luge',
  },
  'dadaepo-beach': {
    label: '多大浦・甘川洞文化村一日遊',
    keyword: '甘川洞 多大浦 釜山',
  },
};

function renderKkdayAsideBox(slug) {
  const spotItem = BUSAN_KKDAY_LINKS[slug] || {
    label: '釜山熱門景點門票・一日遊',
    keyword: '釜山 門票',
  };
  const passUrl = buildKkdayAffiliateUrl('Visit Busan Pass 釜山通行證', `${slug}_pass`);
  const spotUrl = buildKkdayAffiliateUrl(spotItem.keyword, slug);
  return `
        <div class="panel" style="border-color:rgba(14,165,233,0.28);">
          <div style="font-size:0.78rem;font-weight:700;color:#0284c7;margin-bottom:6px;">KKday 釜山人氣票券</div>
          <a class="btn btn-primary" style="width:100%;font-size:0.86rem;" href="${escapeHtml(passUrl)}" target="_blank" rel="noopener noreferrer sponsored">
            Visit Busan Pass 釜山通行證 ↗
          </a>
          <a class="btn btn-outline" style="width:100%;margin-top:8px;font-size:0.85rem;" href="${escapeHtml(spotUrl)}" target="_blank" rel="noopener noreferrer sponsored">
            ${escapeHtml(spotItem.label)} ↗
          </a>
          <p style="margin:10px 0 0;font-size:0.74rem;line-height:1.45;color:#64748b;">
            ※ 透過合作連結預訂，本站將獲得少量分潤以維持免費營運，不會增加您的任何費用。
          </p>
        </div>`;
}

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

function getBusanOutfitGuideZh(w) {
  if (!w || w.feelsLikeC == null) {
    return '海邊風勢多變，建議採洋蔥式穿搭並攜帶防風外套';
  }
  const fl = Number(w.feelsLikeC);
  const wind = Number(w.windMs || 0);
  let base;
  if (fl <= 0) {
    base = '長版羽絨衣、發熱衣、圍巾與毛帽（海邊體感極寒，務必加強防風保暖）';
  } else if (fl <= 5) {
    base = '厚羽絨衣或防風大衣搭配毛衣與圍巾（早晚及海邊體感偏冷）';
  } else if (fl <= 11) {
    base = '防風外套或風衣內搭針織衫（海風偏涼，建議洋蔥式穿搭）';
  } else if (fl <= 18) {
    base = '薄長袖搭輕便防風外套，早晚微涼可隨時穿脫';
  } else if (fl <= 24) {
    base = '短袖或薄長袖為主，海邊散步備一件薄外套防風即可';
  } else {
    base = '透氣短袖、太陽眼鏡與防曬用品（海邊紫外線較強，注意補水）';
  }
  return wind >= 7 ? `${base} · 目前陣風偏強，優先選擇防風材質` : base;
}

function isValidAffiliateUrl(url) {
  const s = String(url || '').trim();
  return /^https:\/\/.+/.test(s) && !s.includes('REPLACE_');
}

function renderKkdayCardZh(item) {
  if (!item || !isValidAffiliateUrl(item.url)) return '';
  return `
        <section class="kkday-rec-card" aria-label="${escapeHtml(item.titleZh || 'KKday 推薦體驗')}">
          <div class="kkday-rec-body">
            <span class="kkday-rec-badge">${escapeHtml(item.badgeZh || 'KKday 推薦體驗')}</span>
            <h2 class="kkday-rec-title">${escapeHtml(item.titleZh)}</h2>
            <p class="kkday-rec-desc">${escapeHtml(item.descZh || '')}</p>
          </div>
          <div class="kkday-rec-actions">
            <a class="kkday-rec-btn" href="${escapeHtml(item.url)}" target="_blank" rel="sponsored noopener noreferrer">
              ${escapeHtml(item.ctaZh || '前往 KKday 預訂')} &nearr;
            </a>
          </div>
          <p class="kkday-rec-note">※ 透過此連結預訂，本站將獲得微薄分潤以維持伺服器營運，不影響您的購買價格。</p>
        </section>`;
}

export function renderZhTwCamPage({
  cam,
  weather,
  busanCameras = [],
  weatherById = {},
  onlineCount = 0,
  liveCount = null,
  totalCount = 0,
  siteUrl = 'https://kviewmap.com',
  adsenseClientId = '',
  affiliates = null,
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
  const outfitZh = getBusanOutfitGuideZh(weather);
  const cloudPct = weather?.astro?.tonightCloudPct ?? '-';

  const title = `${spot.titleZh} 釜山天氣・釜山穿搭・體感溫度即時查詢 | Kviewmap`;
  const description = `${spot.titleZh}即時釜山天氣：目前氣溫 ${tempStr}、體感溫度 ${feelsStr}、風速 ${windStr}（${condStr}）。今日釜山穿搭建議：${outfitZh}。查看韓國氣象廳實況與交通重點。`;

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
  const hasOfficialWebcam =
    cam.displayKind === 'official_link' && Boolean(cam.officialUrl || cam.liveUrl);
  const isLiveFallback =
    cam.sourceKind === 'live_embed' && cam.displayKind !== 'live_embed';
  const ytWatchUrl =
    (cam.officialUrl && /youtube\.com/i.test(cam.officialUrl) ? cam.officialUrl : '') ||
    cam.liveUrl ||
    (cam.embedId ? `https://www.youtube.com/watch?v=${cam.embedId}` : '') ||
    (cam.embedChannelId ? `https://www.youtube.com/channel/${cam.embedChannelId}/live` : '');
  const ytEmbedSrc = cam.embedChannelId
    ? `https://www.youtube.com/embed/live_stream?channel=${encodeURIComponent(
        cam.embedChannelId
      )}&rel=0&modestbranding=1`
    : cam.embedId
      ? `https://www.youtube.com/embed/${encodeURIComponent(cam.embedId)}?rel=0&modestbranding=1`
      : '';
  const attrRaw = String(cam.sourceAttribution || '');
  const zhProviderLabel = /Busan Haeundae Live/i.test(attrRaw)
    ? 'Busan Haeundae Live 官方 YouTube 直播'
    : /국립부경대/.test(attrRaw)
      ? '國立釜慶大學 官方 YouTube 直播（廣安大橋即時影像）'
      : /해양수산부/.test(attrRaw)
        ? '韓國海洋水產部 沿岸即時影像入口'
        : /부산안전ON/.test(attrRaw)
          ? '釜山廣域市 釜山安全ON 官方即時影像'
          : '官方 YouTube 直播';
  const zhViewerHintHtml = cam.viewerHint?.zhTw
    ? `<p class="viewer-hint-note viewer-hint-note--light">💡 ${escapeHtml(cam.viewerHint.zhTw)}</p>`
    : '';
  const livePlayerHtml = hasLiveYoutube
    ? `
        <section style="margin-top:16px;" aria-label="官方 24 小時即時影像">
          <div class="player-shell" style="aspect-ratio:16/9;background:#0f172a;border-radius:14px;overflow:hidden;">
            <iframe
              src="${escapeHtml(ytEmbedSrc)}"
              title="${escapeHtml(spot.titleZh)} 官方即時影像"
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
              style="width:100%;height:100%;border:0;"
            ></iframe>
          </div>
          <div class="player-attribution-bar" style="margin-top:8px;">
            <span>來源：${escapeHtml(zhProviderLabel)}</span>
            <a href="${escapeHtml(ytWatchUrl)}" target="_blank" rel="noopener noreferrer">
              前往原始來源 &nearr;
            </a>
          </div>
        </section>`
    : hasOfficialWebcam
      ? `
        <section style="margin-top:16px;" aria-label="官方即時影像入口">
          <div class="live-fallback-banner" style="max-width:none;background:rgba(14,165,233,0.08);border-color:rgba(14,165,233,0.32);color:#0f172a;padding:12px 14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
            <span>來源：${escapeHtml(zhProviderLabel)}（依官方安全政策採新視窗開啟）</span>
            <a class="btn btn-primary" href="${escapeHtml(cam.officialUrl || cam.liveUrl)}" target="_blank" rel="noopener noreferrer">
              前往官方即時影像 &nearr;
            </a>
          </div>
          ${zhViewerHintHtml}
        </section>`
      : isLiveFallback && ytWatchUrl
        ? `
        <section style="margin-top:16px;" aria-label="直播暫時離線提示">
          <div class="live-fallback-banner" style="max-width:none;background:rgba(14,165,233,0.1);border-color:rgba(14,165,233,0.35);color:#0f172a;padding:12px 14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
            <span>目前直播暫時離線或受限（依頻道狀態自動切換），以下提供韓國氣象廳即時天氣與今日穿搭建議。</span>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <a class="btn btn-outline" href="${escapeHtml(ytWatchUrl)}" target="_blank" rel="noopener noreferrer">
                前往 YouTube 觀看即時影像 &nearr;
              </a>
              ${
                cam.backupOfficialUrl
                  ? `<a class="btn btn-outline" href="${escapeHtml(
                      cam.backupOfficialUrl
                    )}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                      cam.backupProviderZh || '釜山安全ON 官方即時影像'
                    )} &nearr;</a>`
                  : ''
              }
            </div>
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
              ? '<span class="badge badge--live">📺 即時影像</span>'
              : hasOfficialWebcam
                ? '<span class="badge badge--link">🔗 官方即時影像</span>'
                : '<span class="badge badge--spot">🌊 即時天氣</span>'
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
              <span class="season-pill-tag">🧥 今日穿搭建議</span>
              <span>${escapeHtml(outfitZh)}</span>
            </div>
          </div>
          <div class="outfit-sns-row" aria-label="查看今日現場穿搭">
            <a class="outfit-sns-chip" href="https://www.threads.net/search?q=%E9%87%9C%E5%B1%B1%E5%A4%A9%E6%B0%A3" target="_blank" rel="noopener noreferrer">👕 查看今日現場穿搭（Threads 即時動態 &nearr;）</a>
            <a class="outfit-sns-chip outfit-sns-chip--sub" href="https://www.instagram.com/explore/tags/%ED%95%B4%EC%9A%B4%EB%8C%80/" target="_blank" rel="noopener noreferrer">📸 IG 現場 &nearr;</a>
          </div>
          <div class="season-badge" style="margin-top:8px;">
            <div class="season-badge-top">
              <span class="season-pill-tag">🗓️ 推薦季節</span>
              <span>${escapeHtml(spot.bestSeasonZh)}</span>
            </div>
          </div>
        </section>

        ${renderKkdayCardZh(affiliates?.spots?.[cam.slug])}
        <div class="kkday-mobile-slot">
          ${renderKkdayAsideBox(cam.slug)}
        </div>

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

        <div class="kkday-desktop-slot">
          ${renderKkdayAsideBox(cam.slug)}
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
    liveCount,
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
  liveCount = null,
  totalCount = 0,
  siteUrl = 'https://kviewmap.com',
  adsenseClientId = '',
  updatedIso = new Date().toISOString(),
  affiliates = null,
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
  const bySlug = new Map(busanCameras.map((c) => [c.slug, c]));
  const refCam = bySlug.get('haeundae-beach') || busanCameras[0] || null;
  const refWx = refCam ? weatherById[refCam.id] : null;
  const refFeelsStr = refWx && refWx.feelsLikeC != null ? `${refWx.feelsLikeC}°C` : '-';
  const refOutfitZh = getBusanOutfitGuideZh(refWx);

  const title = `${g.titleZh}（釜山天氣・釜山穿搭・體感溫度） | Kviewmap`;
  const guideDescription = `最新釜山天氣與釜山穿搭實況攻略：海雲台目前體感溫度 ${refFeelsStr}，今日穿搭建議：${refOutfitZh}。一次查詢釜山七大景點即時風速與旅遊重點。`;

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
    description: guideDescription,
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
        <div class="season-badge" style="margin:14px 0 18px;">
          <div class="season-badge-top">
            <span class="season-pill-tag">🧥 今日穿搭建議（海雲台體感 ${escapeHtml(refFeelsStr)}）</span>
            <span>${escapeHtml(refOutfitZh)}</span>
          </div>
        </div>
        <div class="guide-prose">
          ${g.bodyHtml}
        </div>
        ${(affiliates?.common?.busan_common || [])
          .filter((item) => isValidAffiliateUrl(item?.url))
          .map((item) => renderKkdayCardZh(item))
          .join('')}
        <div class="guide-map-cta-box">
          <div>
            <strong>一次查看全韓國即時天氣與景點地圖</strong>
            <p>自由切換插畫地圖、觀星模式與實景道路地圖，出發前掌握最即時的釜山與韓國天氣。</p>
          </div>
          <a class="btn btn-primary" href="/?region=busan&amp;lang=zh-TW">開啟釜山即時互動地圖 &rarr;</a>
        </div>
        <section class="panel" style="margin-top:18px;border-color:rgba(14,165,233,0.28);" aria-label="KKday 釜山人氣票券推薦">
          <div style="font-size:0.82rem;font-weight:700;color:#0284c7;margin-bottom:8px;">KKday 釜山自由行人氣票券（查詢即時方案）</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;">
            <a class="btn btn-primary" style="font-size:0.85rem;" href="${escapeHtml(buildKkdayAffiliateUrl('Visit Busan Pass 釜山通行證', 'guide_pass'))}" target="_blank" rel="noopener noreferrer sponsored">Visit Busan Pass 釜山通行證 ↗</a>
            <a class="btn btn-outline" style="font-size:0.85rem;" href="${escapeHtml(buildKkdayAffiliateUrl('海雲台藍線公園 釜山', 'guide_blueline'))}" target="_blank" rel="noopener noreferrer sponsored">海雲台膠囊列車・海岸列車 ↗</a>
            <a class="btn btn-outline" style="font-size:0.85rem;" href="${escapeHtml(buildKkdayAffiliateUrl('松島海上纜車 釜山', 'guide_songdo'))}" target="_blank" rel="noopener noreferrer sponsored">松島海上纜車門票 ↗</a>
            <a class="btn btn-outline" style="font-size:0.85rem;" href="${escapeHtml(buildKkdayAffiliateUrl('釜山 斜坡滑車 Skyline Luge', 'guide_luge'))}" target="_blank" rel="noopener noreferrer sponsored">機張斜坡滑車門票 ↗</a>
          </div>
          <p style="margin:10px 0 0;font-size:0.76rem;color:#64748b;">
            ※ 透過本頁 KKday 合作連結預訂，本站將獲得少量分潤以維持免費營運，不會增加您的任何費用。
          </p>
        </section>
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
    description: guideDescription,
    canonicalUrl: zhUrl,
    alternates,
    jsonLd,
    onlineCount,
    liveCount,
    totalCount,
    switchLangHref: `/en/guide/${g.slug}/`,
    extraLangLinks: [{ label: '한국어', href: `/guide/${g.slug}/` }],
    adsenseClientId,
    bodyHtml,
  });
}
