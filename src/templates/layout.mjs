/**
 * src/templates/layout.mjs
 * 공통 HTML 셸, SEO 메타 태그, canonical/hreflang, JSON-LD, 헤더·푸터 렌더링
 */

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
  totalCount = 0,
  switchLangHref = '/en/',
  adsenseClientId = '',
  hideHeader = false,
  bodyHtml = '',
  extraScripts = '',
}) {
  const isEn = lang === 'en';
  const brandName = isEn ? 'Gangwon Live CCTV' : '강원도 실시간 CCTV 지도';
  const homeHref = isEn ? '/en/' : '/';
  const switchLabel = isEn ? '한국어' : 'EN';
  const liveLabel = isEn
    ? `${onlineCount}/${totalCount} Online`
    : `실시간 온라인 ${onlineCount}/${totalCount}`;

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
<html lang="${isEn ? 'en' : 'ko'}">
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
  <meta property="og:locale" content="${isEn ? 'en_US' : 'ko_KR'}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta name="twitter:card" content="summary" />
  <link rel="stylesheet" href="/assets/main.css" />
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
        <span class="brand-mark" aria-hidden="true">GW</span>
        <span>${escapeHtml(brandName)}</span>
      </a>
      <div class="header-meta">
        <a class="header-guide-link" href="${isEn ? '/en/guide/' : '/guide/'}">${
          isEn ? 'Guides' : '가이드'
        }</a>
        <span class="live-pill"><span class="live-dot" aria-hidden="true"></span>${escapeHtml(
          liveLabel
        )}</span>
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
          isEn
            ? 'Live Gangwon winter road, mountain snow, ski resort & East Coast CCTV map.'
            : '강원도 겨울 도로·설경·스키장·산악·동해안 실시간 CCTV 지도 & 날씨 서비스'
        }
      </div>
      <nav class="footer-links" aria-label="${isEn ? 'Site information' : '사이트 안내'}">
        <a href="${isEn ? '/en/guide/' : '/guide/'}">${isEn ? 'Guides' : '가이드'}</a>
        <a href="${isEn ? '/en/about/' : '/about/'}">${isEn ? 'About & Sources' : '서비스 소개'}</a>
        <a href="${isEn ? '/en/privacy/' : '/privacy/'}">${isEn ? 'Privacy Policy' : '개인정보처리방침'}</a>
        <a href="${isEn ? '/en/terms/' : '/terms/'}">${isEn ? 'Terms of Service' : '이용약관'}</a>
      </nav>
      <div style="flex-basis:100%;">
        ${
          isEn
            ? 'Data Sources: MOLIT ITS Open API, KMA / Open-Meteo, KNPS, YouTube, VWorld / OpenStreetMap.'
            : '데이터 출처: 국토교통부 ITS, 기상청 / Open-Meteo, 국립공원공단, YouTube, VWorld / OpenStreetMap'
        }
      </div>
    </div>
  </footer>
  ${extraScripts}
</body>
</html>
`;
}
