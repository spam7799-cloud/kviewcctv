/**
 * src/templates/info-pages.mjs
 * 애드센스 심사 및 사용자 신뢰 확보용 기본 정적 페이지(about / privacy / terms, KO & EN)
 */

import { CONTACT_EMAIL, renderLayout } from './layout.mjs';

const CONTACT_MAILTO_HTML = `<a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>`;

const PAGE_DEFS = {
  about: {
    ko: {
      title: '서비스 소개 및 데이터 출처 안내 | Kviewmap',
      description:
        'Kviewmap(대한민국 실시간 날씨·CCTV·별보기 지도)의 운영 목적, 강원·제주·부산·서울 커버리지, 데이터 출처 및 자동 점검 기준을 안내합니다.',
      heading: '서비스 소개 및 데이터 출처 안내',
      body: `
        <p><strong>Kviewmap(대한민국 실시간 날씨·CCTV·별보기 지도)</strong>은 강원도 주요 고갯길·고속도로 실시간 CCTV와 스키장·설경, 제주 한라산·해변, 부산 오션뷰·드론쇼·케이블카, 서울 사계절 랜드마크, 전국 별보기 성지의 실시간 날씨·풍속·관측 점수를 한 지도에서 확인할 수 있도록 만든 무료 공공 정보 큐레이션 웹서비스입니다.</p>

        <h2>1. 핵심 운영 원칙</h2>
        <ul>
          <li><strong>지도 기반 빠른 탐색:</strong> 여러 기관에 흩어져 있는 CCTV를 한 지도 위에 모아 지역·카테고리별로 즉시 찾을 수 있습니다.</li>
          <li><strong>자동 헬스체크 및 깨진 링크 필터링:</strong> 정기 점검을 통해 재생이 중단되거나 종료된 스트림을 자동으로 감지해 정상(온라인) 카메라를 우선 표시합니다.</li>
          <li><strong>저데이터·고속 로딩:</strong> 지도 진입 시 다중 영상을 자동 재생하지 않으며, 사용자가 선택한 카메라만 클릭 시 지연 로드합니다.</li>
        </ul>

        <h2>2. 공식 데이터 및 영상 출처</h2>
        <ul>
          <li><strong>도로·교통 CCTV:</strong> 국토교통부 국가교통정보센터(ITS) Open API</li>
          <li><strong>기상 실황 정보:</strong> 기상청(KMA) 단기예보 조회서비스(초단기실황) 및 Open-Meteo API</li>
          <li><strong>산악·스키장·해안 영상:</strong> 국립공원공단, 각 리조트·지자체 공식 웹캠 페이지 및 YouTube 공식 라이브</li>
          <li><strong>배경 지도 타일:</strong> 국토정보플랫폼 브이월드(VWorld), OpenStreetMap, OpenTopoMap</li>
        </ul>

        <h2>3. 업데이트 주기 및 문의</h2>
        <p>스트림 상태 점검과 기상 정보는 약 2시간 주기로 자동 갱신되며, 공공 도로 CCTV 목록 동기화는 하루 1회 수행됩니다. 잘못된 위치·깨진 링크 제보, 제휴 또는 권리자 삭제 요청은 공식 운영 이메일(${CONTACT_MAILTO_HTML})로 문의해 주세요.</p>
      `,
    },
    en: {
      title: 'About & Data Sources | Kviewmap',
      description:
        'Learn about Kviewmap (Korea Live Weather, CCTV & Travel Map), covering Gangwon, Jeju, Busan, Seoul, and dark-sky stargazing spots with official KMA and MOLIT data.',
      heading: 'About & Official Data Sources',
      body: `
        <p><strong>Kviewmap</strong> is a free public live webcam, weather, and stargazing aggregation map covering South Korea—including Gangwon mountain passes &amp; ski resorts, Jeju Island &amp; Hallasan trails, Busan beaches &amp; coastal attractions, Seoul seasonal landmarks, and Bortle 1–2 dark-sky sanctuaries.</p>

        <h2>1. How It Works</h2>
        <ul>
          <li><strong>Map-First Discovery:</strong> Browse cameras by category and jump directly to major winter regions without digging through fragmented portals.</li>
          <li><strong>Automated Stream Verification:</strong> Automated checks verify active HLS playlists/segments and live YouTube broadcasts so broken feeds are filtered out.</li>
          <li><strong>Click-to-Load Performance:</strong> No videos auto-play on map load—streams load only when you click a marker.</li>
        </ul>

        <h2>2. Official Data Attribution</h2>
        <ul>
          <li><strong>Highway & Road CCTV:</strong> Ministry of Land, Infrastructure and Transport (MOLIT) ITS Open API</li>
          <li><strong>Weather Data:</strong> Korea Meteorological Administration (KMA) Short-Term Forecast API &amp; Open-Meteo</li>
          <li><strong>Mountain, Ski &amp; Coastal Feeds:</strong> Korea National Park Service (KNPS), official resort/municipal webcams, and official YouTube Live channels</li>
          <li><strong>Map Tiles:</strong> VWorld (MOLIT), OpenStreetMap, OpenTopoMap</li>
        </ul>

        <h2>3. Contact</h2>
        <p>For broken link reports, source updates, partnerships, or takedown requests, contact ${CONTACT_MAILTO_HTML}.</p>
      `,
    },
  },
  privacy: {
    ko: {
      title: '개인정보처리방침 | Kviewmap',
      description:
        'Kviewmap(대한민국 실시간 날씨·CCTV·별보기 지도) 서비스의 개인정보처리방침, 쿠키 및 Google AdSense 제3자 광고 정책, 외부 링크 안내를 제공합니다.',
      heading: '개인정보처리방침',
      body: `
        <p><strong>Kviewmap</strong>(이하 "서비스")는 이용자의 개인정보를 중요하게 생각하며, 「개인정보 보호법」 및 관련 법령을 준수합니다.</p>

        <h2>1. 수집하는 개인정보 항목</h2>
        <p>본 서비스는 회원가입, 로그인, 댓글, 별도의 백엔드 데이터베이스를 운영하지 않으며, 이용자의 이름·이메일·전화번호 등 <strong>어떠한 개인정보도 직접 수집하거나 저장하지 않습니다.</strong></p>

        <h2>2. 자동 수집 정보 및 호스팅 로그</h2>
        <p>본 서비스는 Cloudflare Pages 정적 호스팅 인프라를 통해 제공됩니다. 서비스 안정성 확보 및 보안(DDoS 방어 등)을 위해 Cloudflare 측에서 접속 IP, 브라우저 User-Agent, 요청 시각 등의 표준 웹 액세스 로그가 일시 처리될 수 있습니다.</p>

        <h2>3. Google AdSense 및 제3자 광고 쿠키 안내</h2>
        <ul>
          <li>본 서비스는 무료 운영을 위해 Google AdSense 등 제3자 광고 서비스를 게재할 수 있습니다.</li>
          <li>Google을 포함한 제3자 광고 사업자는 쿠키를 사용하여 이용자의 본 사이트 및 타 사이트 방문 기록을 바탕으로 맞춤형 광고를 제공할 수 있습니다.</li>
          <li>이용자는 <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google 광고 설정</a>에서 맞춤형 광고를 언제든지 해제할 수 있으며, 브라우저 설정을 통해 쿠키 저장을 거부할 수 있습니다.</li>
        </ul>

        <h2>4. 외부 사이트 링크 및 제휴 링크</h2>
        <p>본 서비스에는 공식 CCTV 제공 기관(국토교통부 ITS, 국립공원공단, 각 스키장·지자체, YouTube) 및 겨울 월동용품·숙소 제휴 사이트로 연결되는 외부 링크가 포함될 수 있습니다. 외부 사이트로 이동한 뒤의 개인정보 처리는 해당 사이트의 개인정보처리방침이 적용됩니다.</p>

        <h2>5. 시행일 및 문의처</h2>
        <p>본 방침은 2026년 12월 17일부터 시행됩니다. 개인정보 보호책임자 및 관련 문의는 공식 이메일(${CONTACT_MAILTO_HTML})로 연락해 주시기 바랍니다.</p>
      `,
    },
    en: {
      title: 'Privacy Policy | Kviewmap',
      description:
        'Privacy Policy for Kviewmap covering zero account data collection, hosting logs, cookies, and Google AdSense third-party advertising.',
      heading: 'Privacy Policy',
      body: `
        <p><strong>Kviewmap</strong> ("the Service") respects your privacy and operates as a static informational website without user accounts.</p>

        <h2>1. No Direct Personal Data Collection</h2>
        <p>We do not require registration or login, do not maintain a user database, and do not directly collect or store personally identifiable information such as names, emails, or phone numbers.</p>

        <h2>2. Hosting &amp; Security Logs</h2>
        <p>This site is hosted on Cloudflare Pages. Standard technical access logs (such as IP address, user agent, and request timestamps) may be processed temporarily by Cloudflare to maintain network security and prevent abuse.</p>

        <h2>3. Cookies &amp; Google AdSense</h2>
        <ul>
          <li>To keep the service free, we may display advertisements served by Google AdSense and third-party vendors.</li>
          <li>Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites.</li>
          <li>You may opt out of personalized advertising at any time via <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google Ads Settings</a> or through your browser cookie controls.</li>
        </ul>

        <h2>4. External &amp; Affiliate Links</h2>
        <p>Pages contain links to official webcam providers (MOLIT ITS, KNPS, YouTube, ski resorts) and contextual partner links (winter gear, nearby hotels). We are not responsible for the privacy practices of external websites.</p>

        <h2>5. Effective Date &amp; Contact</h2>
        <p>Effective December 17, 2026. Privacy &amp; data officer inquiries: ${CONTACT_MAILTO_HTML}.</p>
      `,
    },
  },
  terms: {
    ko: {
      title: '이용약관 | Kviewmap',
      description:
        'Kviewmap(대한민국 실시간 날씨·CCTV·별보기 지도) 서비스 이용약관, 실시간 영상·기상 정보의 참고용 면책 조항 및 저작권 안내입니다.',
      heading: '이용약관',
      body: `
        <h2>1. 목적</h2>
        <p>본 약관은 <strong>Kviewmap</strong>(이하 "서비스")가 제공하는 실시간 CCTV 위치·영상 링크 및 전국 기상·별보기 요약 정보의 이용 조건과 책임 범위를 규정합니다.</p>

        <h2>2. 정보의 성격 및 면책 조항</h2>
        <ul>
          <li>본 서비스가 제공하는 도로·설경·산악·해안 CCTV 영상과 기상 정보는 각 공식 기관(국토교통부 ITS, 기상청, Open-Meteo, 국립공원공단, 각 리조트·지자체 등)의 공개 자료를 연계한 <strong>참고용 정보</strong>입니다.</li>
          <li>네트워크 지연, 장비 점검, 통신 장애, 기상 급변 등으로 인해 실제 현장 상황과 차이가 발생할 수 있습니다.</li>
          <li>겨울철 운전, 산행, 스키, 해안 활동 시에는 반드시 현장의 교통 통제, 도로 전광판, 기상특보 및 안전 수칙을 최우선으로 준수해야 하며, 본 서비스의 정보만을 근거로 발생한 사고나 손해에 대해 서비스 운영자는 법적 책임을 지지 않습니다.</li>
        </ul>

        <h2>3. 저작권 및 외부 스트림 정책</h2>
        <p>본 서비스는 CCTV 영상을 자체 서버에 저장·재배포하지 않으며, 공식 제공처의 공개 스트림 또는 공식 임베드·외부 링크를 통해 연결합니다. 각 영상 및 기상 데이터의 저작권은 원 제공 기관에 귀속됩니다.</p>

        <h2>4. 광고 및 제휴 수익 고지</h2>
        <p>서비스 내 일부 링크(겨울 월동용품, 주변 숙소 추천 등)에는 제휴 마케팅 링크가 포함될 수 있으며, 이를 통해 이용자가 구매·예약 시 서비스 운영자에게 일정 수수료가 지급될 수 있습니다.</p>

        <h2>5. 약관 변경 및 문의</h2>
        <p>본 약관은 2026년 12월 17일부터 적용되며, 운영 정책 또는 법령 변경에 따라 사전 고지 후 개정될 수 있습니다. 약관·저작권·출처 관련 문의는 ${CONTACT_MAILTO_HTML}로 연락해 주세요.</p>
      `,
    },
    en: {
      title: 'Terms of Service | Kviewmap',
      description:
        'Terms of Service, safety disclaimer for live road/mountain/weather data, copyright attribution, and affiliate disclosure for Kviewmap.',
      heading: 'Terms of Service',
      body: `
        <h2>1. Service Scope</h2>
        <p><strong>Kviewmap</strong> provides a free map directory of publicly accessible live webcam links, weather summaries, and stargazing forecasts across South Korea.</p>

        <h2>2. Informational Purpose &amp; Safety Disclaimer</h2>
        <ul>
          <li>All live video feeds and weather figures are aggregated from official third-party providers (MOLIT ITS, KMA, Open-Meteo, KNPS, ski resorts, and YouTube) for <strong>informational reference only</strong>.</li>
          <li>Streams and weather readings may experience delays, maintenance outages, or inaccuracies during rapidly changing winter weather.</li>
          <li>Always follow official traffic controls, road signs, weather warnings, and park safety advisories when driving or hiking. The site operator assumes no liability for decisions or damages resulting from reliance on displayed information.</li>
        </ul>

        <h2>3. Copyright &amp; Third-Party Streams</h2>
        <p>We do not host, record, or re-broadcast CCTV video streams on our own servers. All intellectual property rights for video streams and weather data belong solely to their respective official providers.</p>

        <h2>4. Advertising &amp; Affiliate Disclosure</h2>
        <p>This site may display advertisements and contextual affiliate links (such as winter driving equipment or nearby accommodations). Purchases or bookings made through partner links may earn a small commission at no additional cost to you.</p>

        <h2>5. Effective Date &amp; Contact</h2>
        <p>Effective December 17, 2026. For terms, attribution, or copyright inquiries, email ${CONTACT_MAILTO_HTML}.</p>
      `,
    },
  },
};

export function renderInfoPage({
  pageKey,
  lang = 'ko',
  onlineCount,
  liveCount = null,
  totalCount,
  siteUrl,
  adsenseClientId = '',
}) {
  const isEn = lang === 'en';
  const def = PAGE_DEFS[pageKey]?.[lang];
  if (!def) throw new Error(`Unknown info page: ${pageKey}/${lang}`);

  const koUrl = `${siteUrl}/${pageKey}/`;
  const enUrl = `${siteUrl}/en/${pageKey}/`;
  const canonicalUrl = isEn ? enUrl : koUrl;

  const bodyHtml = `
  <main class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="${isEn ? '/en/' : '/'}">${isEn ? 'Kviewmap Korea Map' : 'Kviewmap 실시간 지도'}</a>
      <span>/</span>
      <span>${def.heading}</span>
    </nav>
    <article class="panel prose-panel">
      <h1 class="detail-h1">${def.heading}</h1>
      ${def.body}
      <div style="margin-top:28px;">
        <a class="btn btn-outline" href="${isEn ? '/en/' : '/'}">&larr; ${
          isEn ? 'Back to Kviewmap Interactive Map' : 'Kviewmap 실시간 지도로 돌아가기'
        }</a>
      </div>
    </article>
  </main>`;

  return renderLayout({
    lang,
    title: def.title,
    description: def.description,
    canonicalUrl,
    alternates: [
      { hreflang: 'ko', href: koUrl },
      { hreflang: 'en', href: enUrl },
      { hreflang: 'x-default', href: koUrl },
    ],
    onlineCount,
    liveCount,
    totalCount,
    switchLangHref: isEn ? `/${pageKey}/` : `/en/${pageKey}/`,
    adsenseClientId,
    bodyHtml,
  });
}
