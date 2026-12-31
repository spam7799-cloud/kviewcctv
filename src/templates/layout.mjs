/**
 * src/templates/layout.mjs
 * 공통 HTML 셸, SEO 메타 태그, canonical/hreflang, JSON-LD, 헤더·푸터 렌더링
 */

export const CONTACT_EMAIL = 'contact@kviewmap.com';
export const ASSET_VERSION =
  process.env.BUILD_ASSET_VERSION ||
  new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 12);

export function renderBrandLogoSvg(size = 30, extraClass = '') {
  const cls = extraClass ? `brand-logo-img ${extraClass}` : 'brand-logo-img';
  return `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="16" fill="#E0F2FE" stroke="#38BDF8" stroke-width="3"/><path d="M32 13C23.716 13 17 19.716 17 28c0 11.25 15 24 15 24s15-12.75 15-24c0-8.284-6.716-15-15-15z" fill="#0EA5E9"/><circle cx="32" cy="28" r="6" fill="#FFFFFF"/></svg>`;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderLayout({
  lang = 'ko',
  title,
  description,
  canonicalUrl,
  alternates = [],
  jsonLd = null,
  extraHead = '',
  onlineCount = 0,
  liveCount = null,
  totalCount = 0,
  switchLangHref = '/en/',
  extraLangLinks = [],
  adsenseClientId = '',
  hideHeader = false,
  bodyHtml = '',
  extraScripts = '',
}) {
  const isEn = lang === 'en';
  const isZhTw = lang === 'zh-tw';
  const htmlLang = isZhTw ? 'zh-Hant-TW' : isEn ? 'en' : 'ko';
  const ogLocale = isZhTw ? 'zh_TW' : isEn ? 'en_US' : 'ko_KR';
  const brandName = isZhTw
    ? 'Kviewmap 韓國即時天氣・景點風速地圖'
    : 'Kviewmap';
  const homeHref = isZhTw ? '/zh-tw/guide/busan-live-weather-guide/' : isEn ? '/en/' : '/';
  const switchLabel = isZhTw ? 'EN' : isEn ? '한국어' : 'EN';
  const effectiveLive = liveCount !== null && liveCount !== undefined ? liveCount : onlineCount;
  const liveLabel = isZhTw
    ? `LIVE ${effectiveLive} / 共 ${totalCount} 處`
    : isEn
      ? `LIVE ${effectiveLive} / ${totalCount}`
      : `LIVE ${effectiveLive} / 전체 ${totalCount}`;

  const navItems = isZhTw
    ? [
        { label: '地圖', href: '/?lang=zh-TW&region=busan' },
        { label: '今日推薦', href: '/stargazing/' },
        { label: '攻略', href: '/zh-tw/guide/busan-live-weather-guide/' },
        { label: '我的最愛', href: '/favorites/' },
      ]
    : isEn
      ? [
          { label: 'Map', href: '/en/#map' },
          { label: "Today's Picks", href: '/en/#today-picks' },
          { label: 'Guides', href: '/en/guide/' },
          { label: 'Favorites', href: '/en/favorites/' },
        ]
      : [
          { label: '지도', href: '/#map' },
          { label: '오늘의 추천', href: '/#today-picks' },
          { label: '가이드', href: '/guide/' },
          { label: '즐겨찾기', href: '/favorites/' },
        ];

  const primaryNavHtml = navItems
    .map(
      (item) =>
        `<a class="site-nav-link" href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`
    )
    .join('');

  const extraLangHtml = (extraLangLinks || [])
    .map(
      (lnk) =>
        `<a class="lang-switch" href="${escapeHtml(lnk.href)}">${escapeHtml(lnk.label)}</a>`
    )
    .join('');

  const alternateLinks = alternates
    .map(
      (alt) =>
        `<link rel="alternate" hreflang="${escapeHtml(alt.hreflang)}" href="${escapeHtml(
          alt.href
        )}" />`
    )
    .join('\n  ');

  const jsonLdScript = jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(
        /</g,
        '\\u003c'
      )}</script>`
    : '';

  const adsenseScript = adsenseClientId
    ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        adsenseClientId
      )}" crossorigin="anonymous"></script>`
    : '';

  const naverVerify = (process.env.NAVER_SITE_VERIFICATION || '').trim();
  const naverVerifyMeta = naverVerify
    ? `<meta name="naver-site-verification" content="${escapeHtml(naverVerify)}" />`
    : '';

  return `<!doctype html>
<html lang="${htmlLang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta name="robots" content="index, follow" />
  ${naverVerifyMeta}
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  ${alternateLinks}
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="${ogLocale}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta name="twitter:card" content="summary" />
  <link rel="icon" type="image/svg+xml" href="/assets/kviewmap-logo-light.svg?v=${ASSET_VERSION}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700&display=swap" />
  <link rel="stylesheet" href="/assets/main.css?v=${ASSET_VERSION}" />
  ${extraHead}
  ${adsenseScript}
  ${jsonLdScript}
</head>
<body>
  ${
    hideHeader
      ? ''
      : `<header class="site-header">
    <div class="header-inner">
      <a class="brand" href="${homeHref}">
        ${renderBrandLogoSvg(30)}
        <span>${escapeHtml(brandName)}</span>
      </a>
      <nav class="site-primary-nav" aria-label="${isZhTw ? '主選單' : isEn ? 'Primary Navigation' : '주요 메뉴'}">
        ${primaryNavHtml}
      </nav>
      <div class="header-meta">
        <span class="live-pill"><span class="live-dot" aria-hidden="true"></span>${escapeHtml(
          liveLabel
        )}</span>
        ${extraLangHtml}
        <a class="lang-switch" href="${escapeHtml(switchLangHref)}">${escapeHtml(switchLabel)}</a>
      </div>
    </div>
  </header>`
  }

  ${bodyHtml}

  <footer class="site-footer">
    <div class="footer-inner">
      <div>
        <strong>${escapeHtml(brandName)}</strong> &middot;
        ${
          isZhTw
            ? '韓國即時天氣、釜山景點風速與旅遊攻略服務'
            : isEn
              ? 'Korea Live Weather, CCTV & Travel Map (Gangwon, Jeju, Busan, Seoul & Dark-Sky Spots).'
              : '대한민국 실시간 날씨·CCTV·별보기 지도 (강원·제주·부산·서울·전국 별보기 성지)'
        }
      </div>
      <nav class="footer-links" aria-label="${isZhTw ? '網站資訊' : isEn ? 'Site information' : '사이트 안내'}">
        <a href="${isEn ? '/en/spots/' : '/spots/'}">${isZhTw ? '全部景點列表' : isEn ? 'All Spots' : '전체 거점 목록'}</a>
        <a href="${isEn ? '/en/stargazing/' : '/stargazing/'}">${isZhTw ? '今晚觀星排行' : isEn ? 'Stargazing Rank' : '오늘 밤 별보기 순위'}</a>
        <a href="${isEn ? '/en/routes/' : '/routes/'}">${isZhTw ? '路線 CCTV 總覽' : isEn ? 'Route CCTVs' : '구간별 CCTV'}</a>
        <a href="${isEn ? '/en/favorites/' : '/favorites/'}">${isZhTw ? '我的最愛' : isEn ? 'Favorites' : '즐겨찾기'}</a>
        <a href="${isZhTw ? '/zh-tw/guide/busan-live-weather-guide/' : isEn ? '/en/guide/' : '/guide/'}">${isZhTw ? '釜山攻略' : isEn ? 'Guides' : '가이드'}</a>
        <a href="${isZhTw ? '/en/about/' : isEn ? '/en/about/' : '/about/'}">${isZhTw ? '關於我們' : isEn ? 'About & Sources' : '서비스 소개'}</a>
        <a href="${isZhTw ? '/en/privacy/' : isEn ? '/en/privacy/' : '/privacy/'}">${isZhTw ? '隱私權政策' : isEn ? 'Privacy Policy' : '개인정보처리방침'}</a>
        <a href="${isZhTw ? '/en/terms/' : isEn ? '/en/terms/' : '/terms/'}">${isZhTw ? '服務條款' : isEn ? 'Terms of Service' : '이용약관'}</a>
        <a href="mailto:${CONTACT_EMAIL}">${
          isZhTw
            ? `聯絡我們：${CONTACT_EMAIL}`
            : isEn
              ? `Contact: ${CONTACT_EMAIL}`
              : `문의: ${CONTACT_EMAIL}`
        }</a>
      </nav>
      <div style="flex-basis:100%;">
        ${
          isZhTw
            ? '資料來源：韓國氣象廳（KMA）、Open-Meteo、韓國國土交通部 ITS、VWorld / OpenStreetMap。'
            : isEn
              ? 'Data Sources: MOLIT ITS Open API, KMA / Open-Meteo, KNPS, YouTube, VWorld / OpenStreetMap.'
              : '데이터 출처: 국토교통부 ITS, 기상청 / Open-Meteo, 국립공원공단, YouTube, VWorld / OpenStreetMap'
        }
      </div>
    </div>
  </footer>
  <script src="/assets/favorites.js?v=${ASSET_VERSION}" defer></script>
  ${extraScripts}
</body>
</html>
`;
}
