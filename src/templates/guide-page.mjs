/**
 * src/templates/guide-page.mjs
 *
 * 애드센스 심사 대응 및 검색 유입(SEO) 강화를 위한 고품질 가이드 허브(/guide/, /en/guide/) 및
 * 5종 정적 가이드 페이지(KO/EN) 템플릿.
 */

import { escapeHtml, renderLayout } from './layout.mjs';

export const GUIDE_SLUGS = [
  'korea-stargazing-top9',
  'jeju-live-weather-guide',
  'busan-live-weather-guide',
  'seoul-seasonal-weather-guide',
  'gangwon-winter-driving',
  'bortle-scale-guide',
  'east-coast-sunrise-surfing',
  'gangwon-ski-season',
];

const GUIDE_META = {
  'korea-stargazing-top9': {
    slug: 'korea-stargazing-top9',
    badgeKo: '✨ 전국 별보기',
    badgeEn: '✨ Stargazing',
    titleKo: '한국 별보기 성지 TOP 9 완벽 가이드 (빛공해 Bortle 1~2 · 은하수 시즌 · 주차/방한 팁)',
    titleEn: 'Top 9 Stargazing Spots in South Korea (Bortle 1–2 Dark Skies, Milky Way Season & Tips)',
    descKo:
      '안반데기, 영양 반딧불이 생태공원, 합천 황매산, 소백산, 덕유산, 제주 1100고지, 만항재, 태기산, 인제 조경동까지 한국 대표 별보기 성지 9곳의 Bortle 등급, 은하수 시즌, 주차·방한 준비물을 정리했습니다.',
    descEn:
      'Complete guide to South Korea’s top 9 dark-sky stargazing spots (Bortle 1–2): Anbandegi, Yeongyang Firefly Park, Hwangmaesan, Sobaeksan, Deogyusan, Jeju 1100, Manhangjae, Taegisan, and Inje.',
    readMinKo: '6분 읽기',
    readMinEn: '6 min read',
    relatedSlugs: [
      'anbandegi-stargazing',
      'yeongyang-firefly-park',
      'hapcheon-hwangmaesan',
      'danyang-sobaeksan-yeonhwabong',
      'muju-deogyusan-seolcheonbong',
      'jeju-1100-altitude',
      'taebaek-hambaeksan-manhangjae',
      'hoengseong-taegisan',
      'inje-jokyeongdong-achimgari',
    ],
  },
  'jeju-live-weather-guide': {
    slug: 'jeju-live-weather-guide',
    badgeKo: '🍊 제주 날씨·한라산',
    badgeEn: '🍊 Jeju & Hallasan',
    titleKo: '제주 실시간 날씨·한라산 설경·해변 체크 완벽 가이드 (어리목·성산·협재)',
    titleEn: 'Jeju Island Live Weather, Hallasan Snow & Beach Guide (Eorimok, Seongsan & Hyeopjae)',
    descKo:
      '동·서·남·북과 한라산 고지대 날씨가 완전히 다른 제주도! 어리목·성판악·윗세오름·1100고지 등반 전 바람·안개 체크법과 성산일출봉·협재·함덕·섭지코지·중문 해변 시즌별 팁을 정리했습니다.',
    descEn:
      'Plan around Jeju Island’s microclimates: compare Hallasan highland snow and wind (Eorimok, Seongpanak, Witseoreum, 1100 Altitude) with East, West, North, and South beaches.',
    readMinKo: '6분 읽기',
    readMinEn: '6 min read',
    relatedSlugs: [
      'jeju-1100-altitude',
      'hallasan-eorimok',
      'hallasan-seongpanak',
      'hallasan-witseoreum',
      'seongsan-ilchulbong',
      'hyeopjae-beach',
      'hamdeok-beach',
      'seopjikoji',
      'jungmun-saekdal-beach',
    ],
  },
  'busan-live-weather-guide': {
    slug: 'busan-live-weather-guide',
    badgeKo: '🌊 부산 바다·야경',
    badgeEn: '🌊 Busan Coast',
    titleKo: '부산 실시간 날씨·해운대·청사포 스카이캡슐·광안리 드론쇼 체크 가이드',
    titleEn: 'Busan Live Weather Guide: Haeundae, Sky Capsule, Songdo & Gwangalli Drone Show',
    descKo:
      '부산 해안가 풍속이 송도 해상케이블카와 광안리 토요일 드론쇼에 미치는 영향, 청사포 스카이캡슐 맑은 날 포토존 팁, Visit Busan Pass 야외 코스 날씨 체크리스트를 한눈에 정리했습니다.',
    descEn:
      'Check Busan coastal wind speeds before riding Songdo Cable Car or watching Saturday’s Gwangalli Drone Show, plus Sky Capsule photo tips and a Visit Busan Pass outdoor weather checklist.',
    readMinKo: '5분 읽기',
    readMinEn: '5 min read',
    relatedSlugs: [
      'haeundae-beach',
      'cheongsapo-blueline-park',
      'gwangalli-beach',
      'songdo-marine-cable-car',
      'taejongdae',
      'gijang-osiria-skyline-luge',
      'dadaepo-beach',
    ],
  },
  'seoul-seasonal-weather-guide': {
    slug: 'seoul-seasonal-weather-guide',
    badgeKo: '🏙️ 서울 사계절·야경',
    badgeEn: '🏙️ Seoul Seasons',
    titleKo: '서울 실시간 날씨·벚꽃·단풍·설경·야경 랜드마크 체크 가이드',
    titleEn: 'Seoul Live Weather Guide: Cherry Blossoms, Autumn Foliage, Snow & Night Views',
    descKo:
      '남산 N서울타워·롯데월드타워 전망대 가시거리 확인법, 석촌호수 벚꽃·경복궁 단풍·설경·반포 한강공원 무지개분수·북한산 백운대 계절별 추천 코스와 날씨 체크 팁을 정리했습니다.',
    descEn:
      'Check observatory visibility at Namsan Tower and Lotte World Tower, plus seasonal weather tips for Seokchon Lake cherry blossoms, Gyeongbokgung Palace snow, Banpo Fountain, and Bukhansan.',
    readMinKo: '5분 읽기',
    readMinEn: '5 min read',
    relatedSlugs: [
      'namsan-seoul-tower',
      'banpo-hangang-park',
      'bukhansan-baegundae',
      'gyeongbokgung-palace',
      'seokchon-lake-lotte-tower',
      'bugak-skyway-pavilion',
    ],
  },
  'gangwon-winter-driving': {
    slug: 'gangwon-winter-driving',
    badgeKo: '🚗 겨울 도로 안전',
    badgeEn: '🚗 Winter Driving',
    titleKo: '강원도 겨울 운전·폭설 결빙 주의 구간 가이드 (대관령·미시령·영동고속도로)',
    titleEn: 'Gangwon Winter Driving & Snow Pass Safety Guide (Daegwallyeong, Misiryeong & Expressways)',
    descKo:
      '대관령, 미시령, 한계령, 진부령, 두문동재 등 강원도 겨울 고갯길과 영동·서울양양고속도로 출발 전 실시간 CCTV 확인법, 블랙아이스 시간대, 월동장구 체크리스트를 정리했습니다.',
    descEn:
      'Essential winter driving guide for Gangwon mountain passes and expressways: checking live road CCTVs before departure, black ice hours, snow chain checklist, and key highway passes.',
    readMinKo: '5분 읽기',
    readMinEn: '5 min read',
    relatedSlugs: [
      'daegwallyeong-pass',
      'yeongdong-daegwallyeong-ic',
      'misiryeong-tunnel-pass',
      'hangyeryeong-pass',
      'jinburyeong-pass',
      'yeongdong-jinbu-ic',
      '115115',
      'taebaek-ssarijae-pass',
      'seoul-yangyang-inje-tunnel',
    ],
  },
  'bortle-scale-guide': {
    slug: 'bortle-scale-guide',
    badgeKo: '🌌 천문·빛공해',
    badgeEn: '🌌 Dark-Sky Science',
    titleKo: 'Bortle 등급(빛공해)이란? 별보기 점수 100점 읽는 법과 출사 타이밍',
    titleEn: 'What Is the Bortle Scale? How to Read Stargazing Scores & Plan Night-Sky Trips',
    descKo:
      '빛공해 Bortle 1~9단계 차이, 달 위상과 월출·월몰이 은하수 촬영에 미치는 영향, kviewmap.com의 100점 별보기 점수와 5일 시간대 슬라이더 활용법을 알기 쉽게 설명합니다.',
    descEn:
      'Learn the Bortle 1–9 dark-sky scale, why moonrise and moonset matter more than moon phase alone, and how to use Kviewmap’s 100-point stargazing score and 5-day hourly slider.',
    readMinKo: '5분 읽기',
    readMinEn: '5 min read',
    relatedSlugs: [
      'yeongyang-firefly-park',
      'inje-jokyeongdong-achimgari',
      'anbandegi-stargazing',
      'seoraksan-daecheongbong',
      'jeju-1100-altitude',
    ],
  },
  'east-coast-sunrise-surfing': {
    slug: 'east-coast-sunrise-surfing',
    badgeKo: '🌊 동해안 바다',
    badgeEn: '🌊 East Coast',
    titleKo: '동해안 일출·해변·서핑 실시간 뷰 가이드 (강릉·양양·속초·고성)',
    titleEn: 'East Coast Korea Sunrise, Beach & Surfing Live View Guide (Gangneung, Yangyang, Sokcho & Goseong)',
    descKo:
      '강릉 강문·경포, 고성 아야진·천진, 속초해변, 양양 낙산·하조대 서피비치 등 강원 동해안 계절별 일출·파도·기상 체크 팁과 공식 실시간 라이브 확인 방법을 안내합니다.',
    descEn:
      'Seasonal tips for checking East Sea sunrise visibility, swell, wind, and official live beach cams across Gangneung, Goseong, Sokcho, and Yangyang Surfyy Beach.',
    readMinKo: '5분 읽기',
    readMinEn: '5 min read',
    relatedSlugs: [
      'gyeongpo-beach-gangneung',
      'jeongdongjin-beach',
      'chuam-candlestick-rock',
      'jumunjin-breakwater',
      'goseong-beach-live',
      'anmok-coffee-street-beach',
      'sokcho-beach-eye',
      'naksan-beach-yangyang',
      'yangyang-surfyy-beach',
    ],
  },
  'gangwon-ski-season': {
    slug: 'gangwon-ski-season',
    badgeKo: '🎿 스키·설경',
    badgeEn: '🎿 Ski Resorts',
    titleKo: '강원도 주요 스키장 실시간 설경 & 접근 도로 체크 가이드',
    titleEn: 'Gangwon Ski Resort Snow Conditions & Access Road Checklist (Yongpyong, Alpensia & High1)',
    descKo:
      '모나 용평, 알펜시아, 하이원, 휘닉스 평창, 웰리힐리 등 강원도 대표 스키장 방문 전 공식 라이브·웹캠, 체감온도·풍속, 인근 고속도로 CCTV 확인 요령을 정리했습니다.',
    descEn:
      'How to verify live slopes, wind chill, official resort webcams, and expressway snow conditions before heading to Alpensia, Yongpyong, High1, Phoenix Pyeongchang, and Welli Hilli.',
    readMinKo: '5분 읽기',
    readMinEn: '5 min read',
    relatedSlugs: [
      'alpensia-ski-resort',
      'yongpyong-resort-dragon-plaza',
      'balwangsan-peak-cablecar',
      'high1-ski-resort',
      'phoenix-pyeongchang-ski',
      'yeongdong-daegwallyeong-ic',
    ],
  },
};

export function getRecommendedGuideForCam(cam) {
  if (!cam) return GUIDE_META['korea-stargazing-top9'];
  if (cam.region === 'jeju') {
    return GUIDE_META['jeju-live-weather-guide'];
  }
  if (cam.region === 'busan') {
    return GUIDE_META['busan-live-weather-guide'];
  }
  if (cam.region === 'seoul') {
    return GUIDE_META['seoul-seasonal-weather-guide'];
  }
  if (cam.stargazingSpot || Number(cam.bortle || 9) <= 2) {
    return GUIDE_META['korea-stargazing-top9'];
  }
  if (cam.category === 'road') return GUIDE_META['gangwon-winter-driving'];
  if (cam.category === 'coast') return GUIDE_META['east-coast-sunrise-surfing'];
  if (cam.category === 'ski') return GUIDE_META['gangwon-ski-season'];
  return GUIDE_META['bortle-scale-guide'];
}

function renderLinkedSpotCards(slugs, cameras, weatherById, isEn) {
  const bySlug = new Map(cameras.map((c) => [c.slug, c]));
  const cards = slugs
    .map((slug) => {
      const cam = bySlug.get(slug);
      if (!cam) return '';
      if (isEn && !cam.isFeaturedEn) return '';
      const w = weatherById[cam.id];
      const href = isEn ? `/en/cam/${cam.slug}/` : `/cam/${cam.slug}/`;
      const name = isEn ? cam.titleEn : cam.titleKo;
      const sub = isEn
        ? cam.subRegionEn || cam.regionEn || cam.region
        : cam.subRegion || cam.region;
      const temp = w ? `${w.tempC}°C` : '-';
      const bortle = w?.astro?.bortle ?? cam.bortle ?? 4;
      const score = w?.astro?.tonightScore ?? '-';
      const kind = cam.displayKind || cam.sourceKind || 'weather_spot';
      const badge =
        kind === 'its'
          ? `<span class="badge badge--online">${isEn ? '🎥 Road CCTV' : '🎥 도로 CCTV'}</span>`
          : kind === 'live_embed'
            ? `<span class="badge badge--live">${isEn ? '📺 Official Live' : '📺 공식 라이브'}</span>`
            : kind === 'official_link'
              ? `<span class="badge badge--link">${isEn ? '🔗 Official Webcam' : '🔗 공식 웹캠'}</span>`
              : `<span class="badge badge--spot">✨ B${bortle} · ${score}${isEn ? '/100' : '점'}</span>`;

      return `
      <a class="cam-card" href="${escapeHtml(href)}">
        <div class="cam-card-meta">
          <span>${escapeHtml(sub)}</span>
          ${badge}
        </div>
        <h3 class="cam-card-title">${escapeHtml(name)}</h3>
        <div class="cam-card-meta">
          <span>${escapeHtml(temp)}</span>
          <span style="font-size:0.78rem;font-weight:700;color:#0071e3;">${
            isEn ? 'Open Live Details →' : '실시간 상세 보기 →'
          }</span>
        </div>
      </a>`;
    })
    .filter(Boolean)
    .join('');

  if (!cards) return '';
  return `<section class="guide-spots-section" aria-label="${
    isEn ? 'Related Live Spots' : '관련 실시간 거점 바로가기'
  }">
    <h2>${isEn ? 'Live Spots Featured in This Guide' : '이 가이드와 연결된 실시간 거점 바로가기'}</h2>
    <p class="section-desc">${
      isEn
        ? 'Click any location below to check current KMA weather, live CCTV or official streams, and the 5-day night forecast.'
        : '아래 거점을 클릭하면 현재 기상청 실황, 실시간 영상(또는 공식 웹캠), 5일 시간대별 별보기 예보를 바로 확인할 수 있습니다.'
    }</p>
    <div class="cam-grid">${cards}</div>
  </section>`;
}

function getGuideBodyHtml(slug, isEn) {
  if (slug === 'korea-stargazing-top9') {
    if (isEn) {
      return `
        <p class="guide-lead">South Korea is densely populated, yet several high-altitude mountain passes, protected dark-sky parks, and island plateaus preserve remarkably crisp night skies. This guide brings together the <strong>top 9 Bortle Class 1–2 stargazing sanctuaries</strong> tracked live on Kviewmap—covering Milky Way seasons, elevation, parking access, and cold-weather preparation.</p>

        <h2>1. Why Elevation and Light-Shielded Valleys Matter</h2>
        <p>Even on a cloudless evening, urban skyglow and low-altitude haze wash out faint stars and the Milky Way core. Sites above 800m—such as Anbandegi, Sobaeksan Yeonhwabong, Deogyusan Seolcheonbong, Manhangjae, Taegisan, and Jeju’s 1100 Altitude—sit above much of the valley mist. Meanwhile, sheltered basins like Yeongyang Firefly Eco Park (designated as an International Dark Sky Park) and Inje Jokyeongdong benefit from mountain ridges that physically block coastal and metropolitan city lights.</p>

        <h2>2. At-a-Glance Comparison of Korea’s Top 9 Dark-Sky Spots</h2>
        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr><th>Destination</th><th>Region</th><th>Bortle</th><th>Elevation</th><th>Best Season</th></tr>
            </thead>
            <tbody>
              <tr><td>Yeongyang Firefly Eco Park</td><td>Gyeongbuk</td><td>Bortle 1</td><td>420m</td><td>May–Sep (Milky Way &amp; Fireflies)</td></tr>
              <tr><td>Inje Jokyeongdong &amp; Achimgari</td><td>Gangwon</td><td>Bortle 1</td><td>720m</td><td>May–Oct (Premier Dark Sky)</td></tr>
              <tr><td>Anbandegi Highland</td><td>Gangwon</td><td>Bortle 2</td><td>1,100m</td><td>May–Sep / Nov–Feb</td></tr>
              <tr><td>Hwangmaesan Summit &amp; Campground</td><td>Gyeongnam</td><td>Bortle 2</td><td>850m</td><td>Apr–May / Oct–Nov</td></tr>
              <tr><td>Sobaeksan Yeonhwabong Peak</td><td>Chungbuk</td><td>Bortle 2</td><td>1,383m</td><td>May–Sep / Dec–Feb</td></tr>
              <tr><td>Deogyusan Seolcheonbong Peak</td><td>Jeonbuk</td><td>Bortle 2</td><td>1,520m</td><td>Dec–Feb / Jun–Aug</td></tr>
              <tr><td>Jeju 1100 Altitude Rest Area</td><td>Jeju</td><td>Bortle 2</td><td>1,100m</td><td>Year-round</td></tr>
              <tr><td>Hambaeksan Manhangjae Pass</td><td>Gangwon</td><td>Bortle 2</td><td>1,330m</td><td>May–Sep / Dec–Feb</td></tr>
              <tr><td>Taegisan Mountain Summit</td><td>Gangwon</td><td>Bortle 2</td><td>1,261m</td><td>Year-round</td></tr>
            </tbody>
          </table>
        </div>

        <h2>3. Checking Moon Phase, Cloud Cover &amp; Wind Before Leaving</h2>
        <h3>Never rely on daytime weather alone</h3>
        <p>Highland ridges often clear out after sunset or trap sudden sea fog after midnight. Always open the <strong>5-day hourly night slider (20:00–04:00)</strong> on each spot page to check predicted cloud percentage alongside moonrise and moonset timing. A 70% gibbous moon that sets at 01:00 still leaves three hours of pitch-black sky from 01:00 to 04:00.</p>
        <h3>Parking etiquette and low-light discipline</h3>
        <p>At popular highland parking lots like Anbandegi, Hwangmaesan, and Manhangjae, turn off daytime running lights as soon as you park and avoid shining white flashlights toward photographers’ lenses. A dim red headlamp preserves both your night vision and everyone else’s long-exposure frames.</p>

        <h2>4. Essential Stargazing &amp; Cold-Weather Checklist</h2>
        <ul class="guide-checklist">
          <li><strong>Thermal layers:</strong> Highland temperatures drop 6–10°C below nearby towns, and wind chill intensifies rapidly after midnight—even in May or September.</li>
          <li><strong>Red-light headlamp &amp; tripod:</strong> Use red mode only; bring a sturdy tripod and spare batteries kept warm in an inner pocket.</li>
          <li><strong>Emergency warmth:</strong> Insulated mat, hot beverage thermos, chemical hand warmers, and a windproof shell.</li>
          <li><strong>Leave No Trace:</strong> Pack out all trash and respect restricted agricultural roads at Anbandegi and national park night-entry rules.</li>
        </ul>
      `;
    }
    return `
      <p class="guide-lead">도심 불빛이 촘촘한 한국에서도 해발 고도가 높거나 산맥이 빛공해를 막아 주는 거점에 오르면 육안으로 은하수와 쏟아지는 별빛을 선명하게 감상할 수 있습니다. 이 가이드는 Kviewmap에 등록된 <strong>전국 별보기 성지 TOP 9(Bortle 1~2등급)</strong>의 특징, 최적 시즌, 주차·방한 준비물과 출발 전 기상 체크 요령을 한눈에 정리했습니다.</p>

      <h2>1. 왜 해발 800m 이상 고원·분지형 성지가 유리할까?</h2>
      <p>밤하늘 관측 품질은 <strong>빛공해(Bortle 등급), 야간 구름량, 대기 투명도, 달의 고도</strong> 네 가지가 결정합니다. 강릉 안반데기(1,100m), 태백 만항재(1,330m), 횡성 태기산(1,261m), 단양 소백산 연화봉(1,383m), 무주 덕유산 설천봉(1,520m), 제주 1100고지(1,100m)처럼 고도가 높은 곳은 저지대 안개층 위로 올라서 시정이 맑습니다. 반면 경북 영양 반딧불이 생태공원(아시아 최초 국제밤하늘보호공원)과 강원 인제 조경동·아침가리는 주변 산세가 도시 불빛을 물리적으로 차단해 국내 최상급인 <strong>Bortle 1등급</strong> 암흑하늘을 유지합니다.</p>

      <h2>2. 전국 별보기 성지 TOP 9 핵심 비교표</h2>
      <div class="guide-table-wrap">
        <table class="guide-table">
          <thead>
            <tr><th>성지 명칭</th><th>지역</th><th>Bortle</th><th>해발고도</th><th>추천 시즌</th></tr>
          </thead>
          <tbody>
            <tr><td>경북 영양 반딧불이 생태공원</td><td>경북 영양</td><td>Bortle 1</td><td>420m</td><td>5~9월 (은하수·반딧불이)</td></tr>
            <tr><td>강원 인제 조경동·아침가리</td><td>강원 인제</td><td>Bortle 1</td><td>720m</td><td>5~10월 (최상급 암흑하늘)</td></tr>
            <tr><td>강릉 안반데기</td><td>강원 강릉</td><td>Bortle 2</td><td>1,100m</td><td>5~9월 (은하수) / 11~2월</td></tr>
            <tr><td>경남 합천 황매산 정상·오토캠핑장</td><td>경남 합천</td><td>Bortle 2</td><td>850m</td><td>4~5월 (철쭉) / 10~11월 (억새)</td></tr>
            <tr><td>충북 단양 소백산 연화봉</td><td>충북 단양</td><td>Bortle 2</td><td>1,383m</td><td>5~9월 / 12~2월 (설경·겨울 별)</td></tr>
            <tr><td>전북 무주 덕유산 설천봉</td><td>전북 무주</td><td>Bortle 2</td><td>1,520m</td><td>12~2월 (눈꽃) / 6~8월</td></tr>
            <tr><td>제주 1100고지 휴게소</td><td>제주 서귀포</td><td>Bortle 2</td><td>1,100m</td><td>연중 (겨울 은하수·한라산 야경)</td></tr>
            <tr><td>강원 태백 함백산 만항재</td><td>강원 태백</td><td>Bortle 2</td><td>1,330m</td><td>5~9월 / 12~2월</td></tr>
            <tr><td>강원 횡성 태기산 정상부</td><td>강원 횡성</td><td>Bortle 2</td><td>1,261m</td><td>연중 (풍력발전기·차박 명소)</td></tr>
          </tbody>
        </table>
      </div>

      <h2>3. 출발 전 반드시 확인해야 할 관측 타이밍과 주차 에티켓</h2>
      <h3>낮 날씨 대신 '시간대별 야간 구름량 + 월몰 시각' 확인</h3>
      <p>고산 지대는 낮에 맑다가도 해 질 녘 구름이 몰려오거나, 반대로 자정 이후 급격히 개는 경우가 잦습니다. 각 성지 상세 페이지의 <strong>5일 시간대 슬라이더(20:00~04:00)</strong>를 움직여 구름량이 20% 이하이면서 달이 지평선 아래로 내려가는 <strong>월몰(달 없음) 구간</strong>을 찾으면 실패 확률을 크게 낮출 수 있습니다.</p>
      <h3>주차·조명 에티켓 (별지기 기본 수칙)</h3>
      <p>안반데기 멍에전망대, 합천 황매산 오토캠핑장, 만항재 쉼터 등은 야간 출사객이 많이 모입니다. 주차 즉시 주간주행등(DRL)과 실내등을 끄고, 이동 시에는 흰색 플래시 대신 <strong>적색(Red) 헤드랜턴</strong>을 바닥 쪽으로 비춰야 주변 관측자의 암순응과 장노출 사진 촬영을 방해하지 않습니다.</p>

      <h2>4. 별보기 출사·차박 필수 방한 체크리스트</h2>
      <ul class="guide-checklist">
        <li><strong>겹쳐 입는 방한 의류:</strong> 해발 1,000m 이상 고원은 인근 시내보다 기온이 6~10°C 낮습니다. 5월이나 9월에도 경량 패딩·바람막이·모자·장갑을 챙기는 것이 안전합니다.</li>
        <li><strong>배터리 보온 &amp; 삼각대:</strong> 영하권에서는 스마트폰·카메라 배터리가 빠르게 방전되므로 핫팩과 함께 안주머니에 보관하고, 바람이 강한 능선에서는 묵직한 삼각대가 유리합니다.</li>
        <li><strong>겨울철 고갯길 도로 확인:</strong> 만항재·안반데기·1100고지 등은 겨울 적설·결빙이 잦으므로 출발 전 인근 도로 CCTV와 기상청 실황을 반드시 점검하세요.</li>
        <li><strong>자연 보호:</strong> 고랭지 배추밭(안반데기) 출입 금지 구역을 지키고, 모든 쓰레기는 되가져가는 클린 관측 문화를 지켜 주세요.</li>
      </ul>
    `;
  }

  if (slug === 'jeju-live-weather-guide') {
    return isEn
      ? `
        <p class="guide-lead">Jeju Island is famous for dramatic microclimates: while Jungmun in the south basks in mild sunshine, Hallasan’s upper trails at 1,700 m can be swept by snow squalls and 15 m/s winds. Checking live regional weather before heading out saves hours of wasted driving.</p>

        <h2>1. Understanding Jeju’s 5 Weather Zones</h2>
        <p>Mount Hallasan (1,947 m) sits in the center of the island and acts as a massive weather barrier. Moist ocean air frequently drops rain or snow on one side of the island while leaving the opposite coast clear.</p>
        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr><th>Zone</th><th>Key Spots</th><th>Weather Pattern</th><th>Best Season</th></tr>
            </thead>
            <tbody>
              <tr><td>Hallasan Highlands (750–1,700 m)</td><td>Eorimok, Seongpanak, Witseoreum, 1100 Altitude</td><td>6–12°C colder than coast, rapid fog &amp; heavy snow</td><td>Dec–Feb (Snow) / May–Jun (Azaleas)</td></tr>
              <tr><td>East Coast</td><td>Seongsan Ilchulbong, Seopjikoji</td><td>Strong eastern ocean gusts, dramatic sunrise skies</td><td>Mar–May (Canola) / Oct–Nov (Silver Grass)</td></tr>
              <tr><td>West Coast</td><td>Hyeopjae Beach</td><td>Shallow turquoise lagoons &amp; iconic Biyangdo sunsets</td><td>Jun–Sep (Beach &amp; Sunset)</td></tr>
              <tr><td>North Coast</td><td>Hamdeok Beach</td><td>Close to Jeju Airport, breezy in winter</td><td>Jun–Sep (Swimming &amp; Walks)</td></tr>
              <tr><td>South Coast</td><td>Jungmun Saekdal Beach</td><td>Warmest winter air, consistent Pacific surf swells</td><td>Jun–Sep (Surfing) / Year-round</td></tr>
            </tbody>
          </table>
        </div>

        <h2>2. Pre-Hike Wind &amp; Fog Check for Mount Hallasan</h2>
        <h3>Check Permit Requirements First</h3>
        <p>Summit routes (<strong>Seongpanak</strong> and Gwaneumsa) require an advance online QR hiking permit, whereas <strong>Eorimok</strong> and Yeongsil trails up to <strong>Witseoreum (1,700 m)</strong> require no permit and deliver extraordinary winter hoarfrost scenery.</p>
        <h3>Wind Speed &amp; Road 1100 Restrictions</h3>
        <p>When gusts exceed 10 m/s on the plateau or heavy snow hits <strong>1100 Altitude</strong>, upper trails and Mountain Road 1100 may close without long notice. Always review live temperature, wind speed, and precipitation on Kviewmap before boarding Bus 240 or driving up.</p>

        <h2>3. Practical Packing Checklist for Jeju Travelers</h2>
        <ul class="guide-checklist">
          <li><strong>Windproof Outer Layer:</strong> Jeju winds make umbrellas bend easily—pack a packable windbreaker year-round.</li>
          <li><strong>Winter Hallasan Gear:</strong> From December through February, microspikes (crampons) and gaiters are mandatory on snowy Hallasan trails.</li>
          <li><strong>Flexible Backup Plan:</strong> If East Jeju is rainy or windy, check West or South Jeju spots on the Kviewmap live map—the opposite side of the island is often sunny.</li>
        </ul>
      `
      : `
        <p class="guide-lead">제주도는 중앙의 한라산(1,947m)을 경계로 동·서·남·북과 산간 고지대의 날씨가 완전히 다릅니다. 서귀포 중문은 맑고 포근한데 한라산 윗세오름과 1100고지에는 폭설과 강풍 특보가 내리는 일이 흔합니다. 출발 전 권역별 실시간 날씨를 확인하면 여행 동선을 훨씬 알차게 짤 수 있습니다.</p>

        <h2>1. 제주 5대 권역별 날씨 특징과 추천 시즌</h2>
        <p>한라산이 바다에서 유입되는 비구름을 막아주기 때문에, 한쪽 해안에 비가 와도 반대편 해변은 맑은 경우가 많습니다. Kviewmap에서 제주 9개 핵심 거점의 실시간 기온·풍속·강수량을 비교해 보세요.</p>
        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr><th>권역</th><th>대표 거점</th><th>기상 특징</th><th>추천 시즌</th></tr>
            </thead>
            <tbody>
              <tr><td>한라산 고지대 (750~1,700m)</td><td>어리목 · 성판악 · 윗세오름 · 1100고지</td><td>해안보다 6~12°C 낮음, 잦은 운무·폭설</td><td>12~2월 (설경·상고대) / 5~6월 (철쭉)</td></tr>
              <tr><td>제주 동부</td><td>성산일출봉 · 섭지코지</td><td>동풍·해안 강풍 잦음, 일출 명소</td><td>3~5월 (유채꽃) / 10~11월 (억새)</td></tr>
              <tr><td>제주 서부</td><td>협재 해수욕장</td><td>에메랄드빛 얕은 수심, 비양도 일몰</td><td>6~9월 (물놀이·일몰)</td></tr>
              <tr><td>제주 북부</td><td>함덕 해수욕장</td><td>공항 인접, 겨울철 북서풍 강함</td><td>6~9월 (물놀이·야간 산책)</td></tr>
              <tr><td>제주 남부</td><td>중문 색달해변</td><td>제주에서 겨울 기온이 가장 온화, 높은 파도</td><td>6~9월 (서핑·파도) / 연중</td></tr>
            </tbody>
          </table>
        </div>

        <h2>2. 한라산 등반 전 바람·안개·통제 체크법</h2>
        <h3>예약제 코스 vs 비예약제 코스 구분</h3>
        <p>백록담 정상에 오르는 <strong>성판악</strong>(및 관음사) 코스는 사전 온라인 QR 탐방 예약이 필수입니다. 반면 <strong>어리목</strong>·영실 코스로 <strong>윗세오름(1,700m)</strong>까지 오르는 구간은 예약 없이도 환상적인 설경과 산철쭉을 즐길 수 있습니다.</p>
        <h3>강풍·1100도로 통제 확인</h3>
        <p>한라산 고지대 풍속이 10m/s를 넘거나 겨울 폭설이 내리면 1100도로가 가장 먼저 결빙·통제되고, 윗세오름·성판악 상단 입산이 제한될 수 있습니다. 출발 직전 어리목·윗세오름·1100고지 페이지에서 실시간 풍속과 강수량을 꼭 확인하세요.</p>

        <h2>3. 제주 여행·한라산 등반 실전 체크리스트</h2>
        <ul class="guide-checklist">
          <li><strong>우산 대신 방풍 재킷:</strong> 성산일출봉·섭지코지 등 해안 명소는 바람이 강해 우산이 쉽게 뒤집힙니다. 모자가 달린 방풍 외투가 가장 실용적입니다.</li>
          <li><strong>겨울 한라산 필수 장비:</strong> 12~2월 어리목·성판악·윗세오름 산행 시 아이젠·스패츠·보온병·여분 배터리를 반드시 챙기세요.</li>
          <li><strong>날씨에 따른 동선 스위칭:</strong> 동부(성산)가 흐리거나 비가 온다면 Kviewmap에서 서부(협재)·남부(중문) 기상을 확인해 맑은 쪽으로 일정을 유연하게 바꿔 보세요.</li>
        </ul>
      `;
  }

  if (slug === 'busan-live-weather-guide') {
    return isEn
      ? `
        <p class="guide-lead">Busan’s top attractions—Songdo Marine Cable Car, Haeundae Blueline Park Sky Capsule, Gwangalli’s Saturday Drone Show, and Skyline Luge—are almost all outdoors by the sea. Checking coastal wind speed and sea fog before leaving your hotel keeps your itinerary smooth.</p>

        <h2>1. How Coastal Wind Affects Busan’s Top Attractions</h2>
        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr><th>Attraction</th><th>Weather Sensitivity</th><th>Live Check Tip</th></tr>
            </thead>
            <tbody>
              <tr><td>Gwangalli M Drone Show (Sat)</td><td>High — rain or winds 8–10 m/s+ can cancel</td><td>Check Gwangalli wind &amp; rain 2 hours before showtime</td></tr>
              <tr><td>Songdo Marine Cable Car</td><td>High — ocean gusts 12–15 m/s+ pause service</td><td>Verify Songdo wind speed before taking Bus/Taxi</td></tr>
              <tr><td>Cheongsapo Sky Capsule</td><td>Medium — bright clear skies boost ocean colors</td><td>Pick golden-hour slots on low-cloud afternoons</td></tr>
              <tr><td>Gijang Skyline Luge &amp; Taejongdae</td><td>Medium — heavy rain pauses outdoor tracks/train</td><td>Swap to indoor museums/malls if rain exceeds 3 mm/h</td></tr>
              <tr><td>Dadaepo Beach &amp; Sunset Fountain</td><td>Medium — horizon clouds &amp; wind affect fountain</td><td>Check cloud percentage before taking Line 1 west</td></tr>
            </tbody>
          </table>
        </div>

        <h2>2. Cheongsapo Sky Capsule &amp; Haeundae Sea Fog Tips</h2>
        <p>Between April and June, warm moist air over cooler ocean currents can trigger sudden <strong>sea fog</strong> around Haeundae and Busan X the Sky. On crisp clear days, ride the Sky Capsule from Mipo to <strong>Cheongsapo</strong> about 40 minutes before sunset for unobstructed ocean light.</p>

        <h2>3. Visit Busan Pass Outdoor Weather Checklist</h2>
        <ul class="guide-checklist">
          <li><strong>Order Outdoor Rides on Your Clearest Day:</strong> Schedule Songdo Cable Car, Skyline Luge, and Blueline Park on the calmest, lowest-wind day of your 24h/48h pass.</li>
          <li><strong>Keep Indoor Backups Ready:</strong> If sudden coastal rain hits, shift to Spa Land Centum City, Sealife Aquarium, or Museum 1—all right along Metro Line 2.</li>
          <li><strong>Pack a Light Windbreaker:</strong> Even on sunny 15°C days, seaside cliffs at Taejongdae and Songdo feel significantly cooler than downtown Seomyeon.</li>
        </ul>
      `
      : `
        <p class="guide-lead">송도 해상케이블카, 해운대 블루라인파크 스카이캡슐, 광안리 토요일 드론쇼, 기장 스카이라인 루지까지 부산의 핵심 관광 코스는 대부분 바닷가 야외에 집중되어 있습니다. 출발 전 권역별 실시간 풍속·해무·강수량을 확인하면 헛걸음 없이 완벽한 부산 여행을 즐길 수 있습니다.</p>

        <h2>1. 부산 대표 야외 명소별 기상 영향 한눈에 보기</h2>
        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr><th>명소 / 체험</th><th>기상 민감도</th><th>출발 전 체크 포인트</th></tr>
            </thead>
            <tbody>
              <tr><td>광안리 M 드론 라이트쇼 (토요일)</td><td>높음 — 비 또는 풍속 8~10m/s 이상 시 취소 가능</td><td>공연 2시간 전 광안리 실시간 풍속·강수 확인</td></tr>
              <tr><td>송도 해상케이블카</td><td>높음 — 해상 강풍(12~15m/s+) 시 운행 중단</td><td>남포동·부산역 출발 전 송도 풍속 확인</td></tr>
              <tr><td>청사포 스카이캡슐 · 엑스더스카이</td><td>중간 — 봄·초여름 해무 시 전망 시야 저하</td><td>구름량 적은 맑은 오후·일몰 40분 전 탑승 추천</td></tr>
              <tr><td>기장 스카이라인 루지 · 태종대</td><td>중간 — 우천 시 루지·다누비열차 운행 제한</td><td>강수량 확인 후 비 예보 시 실내 코스로 전환</td></tr>
              <tr><td>다대포 해수욕장 · 낙조분수</td><td>중간 — 수평선 구름 및 강풍 시 분수 취소 가능</td><td>1호선 출발 전 다대포 풍속·구름량 확인</td></tr>
            </tbody>
          </table>
        </div>

        <h2>2. 청사포 스카이캡슐 맑은 날 포토존 &amp; 해운대 해무 팁</h2>
        <p>4~6월 부산 앞바다는 수온 차이로 인해 갑자기 <strong>해무(바다 안개)</strong>가 끼는 날이 잦습니다. 맑은 날 오후에 미포에서 <strong>청사포</strong>로 이동하는 스카이캡슐을 타면 햇빛이 바다에 반사되어 에메랄드빛 사진이 가장 선명하게 나오며, 다릿돌전망대와 등대 산책까지 한 번에 연결됩니다.</p>

        <h2>3. 비짓 부산 패스(Visit Busan Pass) 야외 코스 체크리스트</h2>
        <ul class="guide-checklist">
          <li><strong>바람 약한 날 야외 어트랙션 집중 배치:</strong> 송도 해상케이블카·기장 스카이라인 루지·블루라인파크는 24/48시간 패스 중 가장 맑고 바람이 약한 날에 몰아서 이용하는 것이 유리합니다.</li>
          <li><strong>비·강풍 시 실내 대안 코스 확보:</strong> 갑작스러운 해안 비 소식에는 센텀시티 스파랜드·아쿠아리움·뮤지엄원 등 지하철 2호선 실내 코스로 유연하게 전환하세요.</li>
          <li><strong>해안가 바람막이 지참:</strong> 서면 도심보다 태종대·송도·기장 해안가는 체감온도가 3~5°C 낮으므로 사계절 가벼운 방풍 외투가 유용합니다.</li>
        </ul>
      `;
  }

  if (slug === 'seoul-seasonal-weather-guide') {
    return isEn
      ? `
        <p class="guide-lead">Seoul transforms dramatically across all four seasons—from April cherry blossoms at Seokchon Lake and golden October foliage at Gyeongbokgung to snowy granite peaks on Bukhansan. Checking live cloud cover, wind, and temperature before heading out makes every skyline and palace view count.</p>

        <h2>1. Observatory Visibility: Namsan Tower vs. Lotte World Tower</h2>
        <p>Both <strong>Namsan N Seoul Tower</strong> and the 123rd-floor <strong>Lotte World Tower (Seoul Sky)</strong> rely heavily on clear air and low cloud ceilings. The sharpest panoramic views occur right after rain or on crisp northwest-wind evenings. Before buying tickets, check Kviewmap’s live cloud percentage and precipitation.</p>

        <h2>2. Seoul’s Top 6 Landmarks by Season</h2>
        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr><th>Season</th><th>Top Landmarks</th><th>What to Check Before Going</th></tr>
            </thead>
            <tbody>
              <tr><td>Spring (Apr)</td><td>Seokchon Lake · Namsan · Gyeongbokgung</td><td>Wind gusts (petals drop fast after rain/wind)</td></tr>
              <tr><td>Summer–Early Fall (May–Oct)</td><td>Banpo Hangang Park · Bugak Skyway</td><td>Evening wind &amp; rain for Banpo Rainbow Fountain</td></tr>
              <tr><td>Autumn (Late Oct–Early Nov)</td><td>Bukhansan Baegundae · Gyeongbokgung · Namsan</td><td>Summit chill (5–6°C colder on Bukhansan)</td></tr>
              <tr><td>Winter (Dec–Feb)</td><td>Gyeongbokgung Snow · Bukhansan · Namsan Night View</td><td>Fresh snow &amp; icy trails (crampons for Bukhansan)</td></tr>
            </tbody>
          </table>
        </div>

        <h2>3. Practical Weather Checklist for Seoul Travelers</h2>
        <ul class="guide-checklist">
          <li><strong>Time Your Observatory Visit:</strong> Aim for 30 minutes before sunset on low-cloud days to catch both daylight and neon city lights in one ticket.</li>
          <li><strong>Prepare an Indoor Pivot:</strong> If rain interrupts outdoor walks at Seokchon Lake or Gyeongbokgung, Jamsil (Lotte World Mall) and Jongno (National Museum / palaces’ indoor halls) are steps away.</li>
          <li><strong>Dress in Layers:</strong> Elevated spots like Namsan, Bugak Skyway, and Bukhansan feel noticeably colder and windier than street level in Myeongdong or Gangnam.</li>
        </ul>
      `
      : `
        <p class="guide-lead">서울은 4월 석촌호수 벚꽃, 5~10월 반포 한강공원 무지개분수, 10~11월 북한산·경복궁 단풍, 12~2월 고궁 설경까지 계절에 따라 전혀 다른 풍경을 보여 줍니다. 출발 전 전망대 가시거리와 구름량·풍속을 확인하면 헛걸음 없이 최고의 서울 풍경을 만날 수 있습니다.</p>

        <h2>1. 남산 N서울타워 · 롯데월드타워 전망대 가시거리 확인법</h2>
        <p><strong>남산 N서울타워</strong>와 123층 <strong>롯데월드타워 서울스카이</strong>는 비가 그친 직후나 북서풍이 불어오는 맑은 저녁에 시정이 가장 선명합니다. 반면 구름이 낮게 깔리거나 강수·안개가 낀 날은 도심 조망이 가려지므로, Kviewmap에서 현재 구름량과 강수 여부를 먼저 확인한 뒤 입장권을 예매하는 것이 현명합니다.</p>

        <h2>2. 계절별 서울 랜드마크 추천 코스 요약</h2>
        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr><th>계절</th><th>추천 랜드마크</th><th>출발 전 필수 체크</th></tr>
            </thead>
            <tbody>
              <tr><td>봄 (4월 벚꽃)</td><td>석촌호수 · 남산 · 경복궁</td><td>비·강풍 여부 (강풍·우천 시 낙화 빠름)</td></tr>
              <tr><td>초여름~초가을 (4~10월)</td><td>반포 한강공원 · 북악스카이웨이</td><td>저녁 풍속·강수 (무지개분수 가동 여부)</td></tr>
              <tr><td>가을 (10월 말~11월 초)</td><td>북한산 백운대 · 경복궁 · 남산</td><td>북한산 정상 체감온도 (도심보다 5~6°C 낮음)</td></tr>
              <tr><td>겨울 (12~2월 설경·야경)</td><td>경복궁 설경 · 북한산 · 남산/팔각정</td><td>적설량 및 북한산 암반 결빙 (아이젠 필수)</td></tr>
            </tbody>
          </table>
        </div>

        <h2>3. 서울 랜드마크 방문 실전 체크리스트</h2>
        <ul class="guide-checklist">
          <li><strong>일몰 30분 전 전망대 입장:</strong> 구름량이 적은 날 일몰 직전에 올라가면 서울의 주간 조망·노을·야경을 한 번에 감상할 수 있습니다.</li>
          <li><strong>우천 시 실내 대안 코스:</strong> 석촌호수는 잠실 롯데월드몰·아쿠아리움과 바로 연결되고, 경복궁은 국립고궁박물관·국립현대미술관이 인접해 비가 와도 일정을 유연하게 바꿀 수 있습니다.</li>
          <li><strong>고지대 방풍 외투 준비:</strong> 남산·북악스카이웨이 팔각정·북한산은 명동·강남 도심보다 바람이 세고 기온이 낮으므로 얇은 겉옷을 챙기세요.</li>
        </ul>
      `;
  }

  if (slug === 'gangwon-winter-driving') {
    if (isEn) {
      return `
        <p class="guide-lead">Gangwon’s mountain corridors—including the Yeongdong Expressway, Seoul-Yangyang Expressway, and historic national passes like Daegwallyeong, Misiryeong, Hangyeryeong, and Dumundongjae—experience abrupt snowfall, freezing fog, and black ice from November through March. Use this guide to inspect live road CCTVs and prepare safely before you drive.</p>

        <h2>1. High-Risk Winter Corridors &amp; Passes in Gangwon</h2>
        <p>When moist maritime air from the East Sea climbs the Taebaek Mountains, heavy wet snow can accumulate on eastern slopes even when Seoul or Wonju is completely dry. Checking live highway cameras along both sides of the ridge prevents being caught unprepared mid-climb.</p>
        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr><th>Route / Pass</th><th>Key Hazard</th><th>Peak Risk Hours</th><th>Recommended Check</th></tr>
            </thead>
            <tbody>
              <tr><td>Yeongdong Expwy (Daegwallyeong / Hoenggye)</td><td>Sudden whiteout, bridge icing</td><td>22:00–08:00</td><td>Daegwallyeong Tunnel 5 &amp; IC CCTV</td></tr>
              <tr><td>Seoul-Yangyang Expwy (Inje–Yangyang Tunnel)</td><td>Portal temperature drop, wet snow</td><td>00:00–09:00</td><td>Inje-Yangyang Tunnel Portal CCTV</td></tr>
              <tr><td>Route 44 Hangyeryeong / Route 46 Jinburyeong</td><td>Steep hairpins, shaded ice sheets</td><td>All day after snow</td><td>Summit Pass CCTV &amp; KMA Wind</td></tr>
              <tr><td>Route 38 Dumundongjae &amp; Ssarijae (Taebaek)</td><td>High altitude (1,268m), heavy drift</td><td>18:00–10:00</td><td>Dumundongjae Pass CCTV</td></tr>
            </tbody>
          </table>
        </div>

        <h2>2. How to Spot Black Ice &amp; Freezing Conditions</h2>
        <h3>Watch the 0°C to +3°C bridge and tunnel-exit zone</h3>
        <p>Black ice frequently forms when air temperature reads +1°C to +3°C on shaded bridge decks, north-facing curves, and tunnel exits. On Kviewmap, compare <strong>live camera pavement sheen</strong> against KMA air temperature and precipitation status. If the road looks glossy dark under sub-zero wind chill, treat it as ice and double your following distance.</p>
        <h3>Smooth inputs save traction</h3>
        <p>Avoid sudden lane changes, hard braking, or cruise control on snowy or wet sub-zero highways. Use engine braking on long descents toward Gangneung or Sokcho to keep brake temperatures stable and tires planted.</p>

        <h2>3. Winter Driving &amp; Emergency Gear Checklist</h2>
        <ul class="guide-checklist">
          <li><strong>Winter tires or snow chains:</strong> Carry fabric or urethane chains that fit your exact tire size and practice mounting them once before a trip.</li>
          <li><strong>Low-temp washer fluid (-25°C):</strong> Salt spray from snowplows rapidly coats windshields; summer washer fluid freezes instantly on glass.</li>
          <li><strong>Battery &amp; tire pressure check:</strong> Cold snaps reduce battery cranking amps and drop tire pressure by 2–4 PSI.</li>
          <li><strong>Cabin emergency kit:</strong> Ice scraper, compact snow shovel, warm blanket, drinking water, and a charged power bank.</li>
        </ul>
      `;
    }
    return `
      <p class="guide-lead">영동고속도로, 서울양양고속도로와 대관령·미시령·한계령·진부령·두문동재 같은 강원도 고갯길은 11월부터 이듬해 3월까지 기습 폭설과 살얼음(블랙아이스)이 빈번하게 발생합니다. 출발 전 실시간 도로 CCTV로 노면 상태를 확인하는 요령과 결빙 주의 구간, 월동장구 체크리스트를 정리했습니다.</p>

      <h2>1. 강원도 대표 겨울 결빙·폭설 주의 구간</h2>
      <p>동풍이 불어올 때 동해안의 습한 공기가 태백산맥을 넘으면서 영서 지역(원주·춘천)은 맑은데도 대관령·미시령·태백 구간에만 시간당 수 cm의 습설이 집중되는 경우가 흔합니다. 출발지 날씨만 믿지 말고 고개 정상과 터널 입출구 실시간 도로 영상을 반드시 함께 확인해야 합니다.</p>
      <div class="guide-table-wrap">
        <table class="guide-table">
          <thead>
            <tr><th>주요 구간</th><th>위험 요인</th><th>집중 결빙 시간대</th><th>사전 확인 포인트</th></tr>
          </thead>
          <tbody>
            <tr><td>영동고속도로 (대관령·횡계·진부)</td><td>기습 폭설, 교량 결빙, 강풍</td><td>22:00 ~ 08:00</td><td>대관령5터널·대관령IC·진부IC CCTV</td></tr>
            <tr><td>서울양양고속도로 (인제양양터널)</td><td>터널 입출구 기온 급변, 습설</td><td>00:00 ~ 09:00</td><td>인제양양터널 입구·동홍천IC CCTV</td></tr>
            <tr><td>국도 44·46호선 (한계령·진부령·미시령)</td><td>급커브·급경사 그늘 결빙</td><td>강설 직후 종일</td><td>한계령 정상·진부령 정상·용대교차로 CCTV</td></tr>
            <tr><td>국도 38호선 (두문동재·싸리재)</td><td>해발 1,268m 고지대 폭설·눈보라</td><td>18:00 ~ 10:00</td><td>두문동재(고한) CCTV &amp; 기상청 강설량</td></tr>
          </tbody>
        </table>
      </div>

      <h2>2. 블랙아이스(도로 살얼음) 시간대와 대처 요령</h2>
      <h3>기온 +2°C 이하 교량·터널 출구·음지 구간을 가장 경계하세요</h3>
      <p>기온이 영하일 때뿐 아니라 영상 1~3°C 사이에서도 지열이 없는 교량 위, 터널 진출부, 산그늘 커브길은 노면 온도가 영하로 떨어져 투명한 살얼음이 생깁니다. Kviewmap 지도에서 <strong>실시간 도로 CCTV 화면의 노면 번들거림</strong>과 <strong>기상청 실황 기온·강수량</strong>을 동시에 확인하면 결빙 위험을 훨씬 정확히 예측할 수 있습니다.</p>
      <h3>급제동·크루즈 컨트롤 금지, 엔진 브레이크 활용</h3>
      <p>눈길이나 결빙 의심 구간에서는 크루즈 컨트롤을 끄고 차간 거리를 평소의 2배 이상 확보하세요. 대관령에서 강릉 방향, 미시령에서 속초 방향으로 내려가는 긴 내리막길에서는 풋브레이크를 길게 밟지 말고 <strong>저단 기어(엔진 브레이크)</strong>로 속도를 제어하는 것이 안전합니다.</p>

      <h2>3. 강원도 겨울 운전 월동장구 체크리스트</h2>
      <ul class="guide-checklist">
        <li><strong>스노우체인 또는 윈터타이어:</strong> 내 타이어 규격에 맞는 우레탄·직물 체인을 트렁크에 상시 비치하고, 출발 전 장착법을 한 번 익혀 두세요.</li>
        <li><strong>동절기용(-25°C) 워셔액 &amp; 성에제거기:</strong> 제설제(염화칼슘)가 앞유리에 튀어 시야가 급격히 흐려지므로 여름용 워셔액은 얼어붙어 위험합니다.</li>
        <li><strong>배터리·타이어 공기압 점검:</strong> 기온이 급락하면 공기압 경고등이 뜨고 배터리 시동 성능이 크게 떨어지므로 사전 점검이 필수입니다.</li>
        <li><strong>비상 용품:</strong> 장갑, 담요, 생수, 보조배터리, 휴대용 눈삽을 챙겨 두면 폭설 정체 시 큰 도움이 됩니다.</li>
      </ul>

      <h2>4. 폭설 시 국도 통제와 우회 경로 판단 요령</h2>
      <p>대설주의보나 대설경보가 발효되면 해발이 높은 옛길(구 456번 지방도 대관령 옛길, 미시령 옛길, 한계령·진부령 급경사 구간)은 제설 작업이나 안전사고 예방을 위해 일시 통제되는 경우가 많습니다. 이럴 때는 <strong>영동고속도로 대관령 터널 구간</strong>이나 <strong>서울양양고속도로 인제양양터널</strong>처럼 제설 차량이 상시 투입되는 고속도로 본선으로 우회하는 것이 안전합니다. 출발 직전뿐 아니라 휴게소에 들를 때마다 Kviewmap에서 다음 구간의 실시간 도로 CCTV를 한 번 더 확인해 두면 갑작스러운 정체와 고립을 예방할 수 있습니다.</p>
    `;
  }

  if (slug === 'bortle-scale-guide') {
    if (isEn) {
      return `
        <p class="guide-lead">Choosing the right night for stargazing is about much more than checking whether the sky is sunny. Understanding the <strong>Bortle Dark-Sky Scale (Classes 1–9)</strong>, lunar illumination, moonset timing, and Kviewmap’s 100-point stargazing score lets you pick peak nights with confidence.</p>

        <h2>1. Understanding Bortle Classes 1 to 9</h2>
        <p>Created by amateur astronomer John E. Bortle in 2001, the Bortle Scale grades night-sky darkness from Class 1 (pristine dark sky) to Class 9 (inner-city core). Each step changes how many stars and deep-sky structures your naked eyes can perceive.</p>
        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr><th>Bortle Class</th><th>Sky Quality</th><th>What You Can See</th><th>Korea Example</th></tr>
            </thead>
            <tbody>
              <tr><td>Class 1–2</td><td>Excellent / Truly Dark</td><td>Detailed Milky Way core, zodiacal light, faint airglow</td><td>Yeongyang, Inje, Anbandegi, Jeju 1100</td></tr>
              <tr><td>Class 3–4</td><td>Rural / Highland</td><td>Clear Milky Way overhead, minor glow near horizons</td><td>Daegwallyeong, Balwangsan, High1</td></tr>
              <tr><td>Class 5–6</td><td>Suburban</td><td>Bright constellations clear; Milky Way faint or washed out</td><td>East Coast beaches, Chuncheon</td></tr>
              <tr><td>Class 7–9</td><td>Urban / City Core</td><td>Only planets and brightest stars visible</td><td>Major metropolitan downtowns</td></tr>
            </tbody>
          </table>
        </div>

        <h2>2. Why Moonrise &amp; Moonset Matter More Than Moon Phase Alone</h2>
        <h3>A bright moon acts like mobile light pollution</h3>
        <p>Even at a Bortle 1 sanctuary, a full moon high in the sky brightens the atmosphere to the equivalent of a suburban Class 6 sky. However, a 60–75% moon does not automatically ruin your night: if <strong>moonset occurs at 00:30</strong>, the hours from 01:00 to 04:00 become genuinely dark and ideal for Milky Way photography.</p>

        <h2>3. How to Read Kviewmap’s 100-Point Stargazing Score</h2>
        <p>Kviewmap combines <strong>Open-Meteo hourly night cloud cover</strong>, <strong>lunar phase + real-time horizon elevation (moon up vs. moonset)</strong>, and each site’s <strong>Bortle light-pollution rating</strong> into an intuitive 0–100 score for every hour between 20:00 and 04:00 over the next 5 nights.</p>
        <ul class="guide-checklist">
          <li><strong>82–100 (Prime):</strong> Clear skies (&lt;20% clouds), dark moon window, and low light pollution—book your trip!</li>
          <li><strong>66–81 (Good):</strong> Very enjoyable visual stargazing and bright constellations; minor thin clouds or low moon.</li>
          <li><strong>48–65 (Fair):</strong> Partial cloud breaks or moderate moonlight—better for moonlit landscapes than faint nebulae.</li>
          <li><strong>Below 48 (Poor):</strong> Heavy overcast or precipitation—use the 5-day slider to check the next clear night.</li>
        </ul>
      `;
    }
    return `
      <p class="guide-lead">별을 보러 떠날 때 단순히 "오늘 맑음" 예보만 보고 출발하면 막상 현장에서 도시 불빛이나 밝은 보름달 때문에 별이 거의 보이지 않는 경우가 많습니다. 이 글에서는 <strong>빛공해 Bortle(보틀) 1~9등급의 차이</strong>, <strong>월출·월몰의 중요성</strong>, 그리고 <strong>Kviewmap 별보기 점수 100점을 읽고 출사 타이밍을 잡는 법</strong>을 정리했습니다.</p>

      <h2>1. 빛공해 Bortle(보틀) 1~9등급이란?</h2>
      <p>Bortle 등급은 천문학자 존 보틀(John E. Bortle)이 고안한 밤하늘 어두움 척도로, 1등급에 가까울수록 인공 불빛이 없는 원시 암흑하늘이며 9등급은 도심 한복판을 뜻합니다. 등급이 1~2단계만 낮아져도 육안으로 보이는 별의 개수와 은하수의 입체감이 극적으로 달라집니다.</p>
      <div class="guide-table-wrap">
        <table class="guide-table">
          <thead>
            <tr><th>Bortle 등급</th><th>하늘 환경</th><th>육안 관측 수준</th><th>국내 대표 예시</th></tr>
          </thead>
          <tbody>
            <tr><td>1 ~ 2등급</td><td>최상급 암흑하늘</td><td>은하수 중심부 암흑대, 황도광, 수많은 성단 선명</td><td>영양 반딧불이, 인제 조경동, 안반데기, 제주 1100고지</td></tr>
            <tr><td>3 ~ 4등급</td><td>시골·고원 하늘</td><td>천정 부근 은하수 뚜렷, 지평선 일부만 약한 광해</td><td>대관령, 발왕산, 하이원, 오대산</td></tr>
            <tr><td>5 ~ 6등급</td><td>외곽·해안 도시</td><td>주요 별자리 선명, 은하수는 희미하거나 관측 어려움</td><td>강릉·속초 해변, 춘천 외곽</td></tr>
            <tr><td>7 ~ 9등급</td><td>도심·대도시 중심</td><td>행성과 1~2등성 밝은 별 위주로만 관측</td><td>수도권 및 대도시 도심</td></tr>
          </tbody>
        </table>
      </div>

      <h2>2. 달 위상보다 '월출·월몰 시각'을 꼭 봐야 하는 이유</h2>
      <h3>밝은 달은 하늘에 떠 있는 거대한 가로등</h3>
      <p>아무리 Bortle 1등급 성지에 가더라도 밝은 보름달이 하늘 높이 떠 있으면 대기 산란 때문에 밤하늘이 5~6등급 수준으로 환해집니다. 반대로 <strong>상현달이나 하현달(달 밝기 50~70%)이라도 자정 무렵 지평선 아래로 지는 날(월몰)</strong>이라면, 새벽 1시부터 4시까지는 그믐밤과 다름없는 칠흑 같은 암흑하늘을 만날 수 있습니다.</p>

      <h2>3. Kviewmap 별보기 점수 100점 읽는 법과 활용 팁</h2>
      <p>Kviewmap은 각 거점의 <strong>Open-Meteo 시간대별 야간 구름량(20:00~04:00)</strong>, <strong>실제 달의 지평선 출몰 여부(월출/월몰)와 달 밝기</strong>, <strong>Bortle 빛공해 등급</strong>을 종합해 매시간 0~100점의 별보기 점수를 자동 산출합니다.</p>
      <ul class="guide-checklist">
        <li><strong>82~100점 (최적):</strong> 구름량 20% 미만 + 달 없음(월몰/그믐) + 낮은 빛공해가 겹치는 최고의 출사 타이밍입니다.</li>
        <li><strong>66~81점 (좋음):</strong> 맑은 별자리와 은하수 감상에 매우 좋은 조건이며, 얇은 구름이나 낮은 달빛 정도만 있는 상태입니다.</li>
        <li><strong>48~65점 (보통):</strong> 구름이 간헐적으로 지나거나 달빛이 다소 강해 은하수보다는 별자리·달빛 설경 감상에 적합합니다.</li>
        <li><strong>47점 이하 (흐림):</strong> 구름이 두껍거나 강수 가능성이 높으므로, <strong>5일 날짜 칩과 시간 슬라이더</strong>를 움직여 다음 맑은 밤을 미리 골라 보세요.</li>
      </ul>

      <h2>4. 계절별 은하수 방향과 초보자 스마트폰 촬영 팁</h2>
      <p>한국에서 가장 화려한 <strong>여름 은하수 중심부(궁수자리 방향)</strong>는 4월 새벽 남동쪽에서 떠오르기 시작해 6~8월 밤 10시~새벽 2시 사이 남쪽 하늘 가장 높은 위치에 걸립니다. 반대로 12~2월 겨울철에는 오리온자리·시리우스·겨울 대삼각형처럼 밝고 또렷한 1등성 별자리가 압도적으로 선명합니다. 스마트폰으로도 삼각대에 고정한 뒤 야간 모드(또는 프로 모드 ISO 1600~3200, 셔터속도 15~20초, 초점 무한대)로 촬영하면 Bortle 1~2등급 성지에서는 육안보다 훨씬 풍부한 별빛과 은하수를 담을 수 있습니다.</p>
    `;
  }

  if (slug === 'east-coast-sunrise-surfing') {
    if (isEn) {
      return `
        <p class="guide-lead">From winter New Year sunrises over the East Sea to summer swells at Yangyang Surfyy Beach, Gangwon’s coastline shifts dramatically with wind direction and coastal cloud banks. Here is how to use live beach streams and KMA coastal weather before heading to Gangneung, Goseong, Sokcho, or Yangyang.</p>

        <h2>1. Seasonal Highlights Along Gangwon’s East Coast</h2>
        <p>Unlike Korea’s West Coast, the East Sea features deep offshore waters, crisp cobalt clarity, and clean sunrise horizons. Checking real-time visuals before dawn helps you avoid low marine stratus clouds that often sit right on the eastern horizon even when inland skies look clear.</p>
        <div class="guide-table-wrap">
          <table class="guide-table">
            <thead>
              <tr><th>Area</th><th>Best For</th><th>Live Check Source</th><th>Peak Season</th></tr>
            </thead>
            <tbody>
              <tr><td>Gangneung Gangmun &amp; Gyeongpo</td><td>Classic sunrise, pine forest walk, cafes</td><td>Official KT GiGAeyes YouTube Live</td><td>Dec–Jan (Sunrise) / Jun–Sep</td></tr>
              <tr><td>Goseong Ayajin, Cheonjin &amp; Geojin</td><td>Clear turquoise coves, quiet waves</td><td>Official Goseong County YouTube Live</td><td>Jun–Sep / Year-round</td></tr>
              <tr><td>Yangyang Naksan &amp; Hajodae (Surfyy)</td><td>Surfing swells, temple sunrise views</td><td>KMA Coastal Wind &amp; Weather</td><td>Jun–Oct (Surfing) / Dec–Jan</td></tr>
              <tr><td>Sokcho Beach &amp; Anmok Coffee Street</td><td>Family beach trip, oceanfront cafes</td><td>KMA Weather + Nearby Road CCTV</td><td>Year-round</td></tr>
            </tbody>
          </table>
        </div>

        <h2>2. Sunrise &amp; Surfing Condition Check Tips</h2>
        <h3>For sunrise hunters: watch wind direction &amp; cloud ceiling</h3>
        <p>Strong westerly winds (blowing from land to sea) generally push coastal clouds offshore, yielding the sharpest winter sunrises. Easterly onshore winds tend to pile clouds along the Taebaek ridge—use our <strong>📺 Official Live</strong> streams at Gangmun Beach and Goseong Beaches 30 minutes before dawn to verify horizon clarity.</p>
        <h3>For surfers in Yangyang: pair wind speed with live cams</h3>
        <p>Clean surfing waves form when offshore swells meet light wind (&lt;5 m/s). Strong gusty winds chop up the surface. Checking KMA wind speed alongside live East Coast beach cams saves hours of unnecessary driving.</p>

        <h2>3. East Coast Trip Preparation Checklist</h2>
        <ul class="guide-checklist">
          <li><strong>Winter sunrise warmth:</strong> Sea breezes make 0°C feel like -6°C; bring windproof outerwear and gloves for dawn photography.</li>
          <li><strong>Traffic check over the mountains:</strong> Always inspect Yeongdong or Seoul-Yangyang Expressway CCTVs before crossing back inland on Sunday afternoons.</li>
          <li><strong>Tide &amp; rip-current awareness:</strong> After winter storms or typhoons, East Sea rogue swell waves can surge unexpectedly onto breakwaters—stay behind safety lines.</li>
        </ul>
      `;
    }
    return `
      <p class="guide-lead">겨울철 붉게 떠오르는 동해 일출부터 여름·가을 양양 서핑 파도, 고성 에메랄드빛 해변까지 강원 동해안은 풍향과 해무에 따라 현장 분위기가 시시각각 바뀝니다. 강릉·양양·속초·고성 바다로 출발하기 전 <strong>공식 실시간 라이브와 기상청 해안 실황</strong>을 활용하는 실전 팁을 정리했습니다.</p>

      <h2>1. 강원 동해안 권역별 특징과 추천 포인트</h2>
      <p>동해안은 수심이 깊고 수평선이 탁 트여 있어 사계절 내내 일출·물멍·서핑 명소로 사랑받습니다. 특히 내륙은 맑아도 동해 수평선 바로 위에 낮은 구름띠(해무)가 끼는 날이 잦기 때문에, 새벽 출발 전 공식 바다 라이브로 수평선 시야를 확인하는 것이 핵심입니다.</p>
      <div class="guide-table-wrap">
        <table class="guide-table">
          <thead>
            <tr><th>권역</th><th>핵심 매력</th><th>실시간 확인 방법</th><th>추천 시즌</th></tr>
          </thead>
          <tbody>
            <tr><td>강릉 강문·경포·안목해변</td><td>동해 대표 일출, 소나무 숲, 커피거리</td><td>KT GiGAeyes 공식 강문해변 라이브 + 기상청 실황</td><td>12~1월 (해돋이) / 6~9월</td></tr>
            <tr><td>고성 아야진·천진·거진해변</td><td>투명한 에메랄드 바다, 한적한 파도</td><td>강원고성군 공식 해변 순환 라이브</td><td>6~9월 / 연중 드라이브</td></tr>
            <tr><td>양양 낙산·하조대·서피비치</td><td>서핑 파도, 낙산사 의상대 일출</td><td>기상청 해안 풍속·강수 + 양양 관광 안내</td><td>6~10월 (서핑) / 12~1월</td></tr>
            <tr><td>속초해변·동해 추암·정동진</td><td>속초아이, 촛대바위·모래시계 일출</td><td>기상청 실황 + 인근 7번 국도·동해선 CCTV</td><td>연중 상시</td></tr>
          </tbody>
        </table>
      </div>

      <h2>2. 일출·서핑 방문 전 현장 체크 요령</h2>
      <h3>일출 출사: 서풍 계열 + 공식 라이브 수평선 확인</h3>
      <p>육지에서 바다로 부는 서풍 계열 바람이 부는 날은 동해안 하늘이 맑게 개어 오메가(Ω) 일출 확률이 높습니다. 반면 동풍이 불면 구름이 해안가로 밀려드므로, 일출 30~40분 전 <strong>강릉 강문·경포해변</strong>이나 <strong>고성 해변 공식 라이브(📺)</strong>를 열어 수평선 구름 상태를 확인하세요.</p>
      <h3>양양 서핑·해수욕: 풍속(m/s)과 너울 체크</h3>
      <p>풍속이 4~5m/s 이하로 잔잔할 때 파도 면이 깔끔하게 정리됩니다. 강풍 특보나 동풍 강풍 시에는 너울성 파도가 방파제와 백사장을 덮칠 수 있으니 기상청 실황 풍속을 함께 확인하는 것이 안전합니다.</p>

      <h2>3. 동해안 여행 실전 체크리스트</h2>
      <ul class="guide-checklist">
        <li><strong>새벽 해변 방한:</strong> 바닷바람 때문에 기온이 영상이라도 체감온도는 영하권으로 떨어집니다. 일출 대기 시 방풍 자켓과 핫팩을 챙기세요.</li>
        <li><strong>귀경길 고속도로 CCTV 확인:</strong> 일요일 오후 영동·서울양양고속도로 상행 정체 및 겨울 대관령 적설 여부를 지도에서 미리 확인하면 우회 판단이 빨라집니다.</li>
        <li><strong>방파제 안전거리 유지:</strong> 겨울·환절기 동해안은 예고 없이 높은 너울이 밀려올 수 있으므로 출입 통제 구역과 테트라포드 진입을 삼가세요.</li>
      </ul>

      <h2>4. 7번 국도 동해안 드라이브와 계절별 일출 시각 팁</h2>
      <p>강릉 정동진에서 시작해 안목·경포·주문진을 거쳐 양양 하조대·낙산, 속초해변, 고성 아야진·천진까지 이어지는 7번 국도 해안 코스는 사계절 인기 드라이브 루트입니다. 동해안 일출 시각은 <strong>동지(12월 말) 기준 오전 7시 35~40분</strong>, <strong>하지(6월 말) 기준 오전 5시 05분 전후</strong>로 계절 차이가 2시간 30분 이상 큽니다. 일출 30분 전 여명(박명) 시간대에 도착해 Kviewmap에서 강문해변·고성해변 공식 라이브로 구름층을 먼저 확인하면 헛걸음을 크게 줄일 수 있습니다.</p>
    `;
  }

  // gangwon-ski-season
  if (isEn) {
    return `
      <p class="guide-lead">Gangwon hosts South Korea’s premier alpine ski resorts—including Alpensia, Mona Yongpyong, High1, Phoenix Pyeongchang, Welli Hilli, Vivaldi Park, and Elysian Gangchon. Checking live slope cams, highland wind chill, and nearby expressway CCTVs before leaving guarantees a smoother ski day.</p>

      <h2>1. Comparing Gangwon’s Major Ski Resorts</h2>
      <p>Highland resorts in Pyeongchang and Jeongseon sit at 700m–1,458m elevation, offering natural snow and crisp sub-zero grooming conditions from December through March. Closer resorts in Hongcheon and Chuncheon offer fast access from Seoul for day trips and night skiing.</p>
      <div class="guide-table-wrap">
        <table class="guide-table">
          <thead>
            <tr><th>Resort</th><th>Location (Summit Elev.)</th><th>Live Visual Source</th><th>Key Access Route</th></tr>
          </thead>
          <tbody>
            <tr><td>Alpensia Ski Resort</td><td>Pyeongchang (750m base)</td><td>📺 Official YouTube Live</td><td>Yeongdong Expwy Daegwallyeong IC</td></tr>
            <tr><td>Mona Yongpyong &amp; Balwangsan</td><td>Pyeongchang (1,458m peak)</td><td>🔗 Official Resort Webcam</td><td>Yeongdong Expwy Daegwallyeong IC</td></tr>
            <tr><td>High1 Ski Resort</td><td>Jeongseon (1,340m peak)</td><td>✨ Live KMA Weather &amp; Snow</td><td>Route 38 (Dumundongjae / Gohan)</td></tr>
            <tr><td>Phoenix Pyeongchang</td><td>Pyeongchang (1,050m peak)</td><td>✨ Live KMA Weather &amp; Snow</td><td>Yeongdong Expwy Myeonon / Pyeongchang IC</td></tr>
            <tr><td>Welli Hilli / Vivaldi / Elysian</td><td>Hoengseong / Hongcheon / Chuncheon</td><td>✨ Live KMA Weather &amp; Snow</td><td>Yeongdong / Seoul-Yangyang Expwy</td></tr>
          </tbody>
        </table>
      </div>

      <h2>2. Two-Step Pre-Departure Check for Skiers</h2>
      <h3>Step 1: Check summit wind speed and wind chill</h3>
      <p>Gondolas at Balwangsan (Yongpyong), Mountain Top (High1), and Mont Blanc (Phoenix) can temporarily pause when ridge gusts exceed safety thresholds. Check KMA wind speed and feels-like temperature on each resort page before packing goggles and face masks.</p>
      <h3>Step 2: Inspect the final highway interchange CCTV</h3>
      <p>Even when resort slopes are groomed, the last 10km from Daegwallyeong IC, Jinbu IC, or Dunnae IC can ice over after fresh snowfall. Click the nearby <strong>🎥 Road CCTV</strong> cards on each resort detail page to see actual asphalt conditions.</p>

      <h2>3. Ski Day Preparation Checklist</h2>
      <ul class="guide-checklist">
        <li><strong>Goggles &amp; lens choice:</strong> Bring a high-contrast yellow/rose lens for flat light and snowy days, or dark tint for bright bluebird mornings.</li>
        <li><strong>Face protection:</strong> At -10°C wind chill on chairlifts, a balaclava or neck gaiter prevents frostnip.</li>
        <li><strong>Snow-ready vehicle:</strong> Check Daegwallyeong and Dunnae road CCTVs and keep chains in the trunk during January–February cold fronts.</li>
      </ul>
    `;
  }
  return `
    <p class="guide-lead">모나 용평, 알펜시아, 하이원, 휘닉스 평창, 웰리힐리, 비발디파크, 엘리시안 강촌까지 국내 대표 스키장이 모여 있는 강원도는 12월부터 3월까지 스키어와 보더들의 발길이 끊이지 않습니다. 출발 전 <strong>공식 라이브·웹캠, 정상부 체감온도·풍속, 진입 고속도로 CCTV</strong>를 한 번에 점검하는 요령을 정리했습니다.</p>

    <h2>1. 강원도 대표 스키장 한눈에 비교하기</h2>
    <p>평창(대관령·봉평)과 정선(고한) 고지대 스키장은 해발 700~1,458m에 자리해 설질이 우수하고 시즌이 길며, 홍천·춘천권 스키장은 수도권 접근성이 뛰어나 당일치기·야간 스키에 유리합니다.</p>
    <div class="guide-table-wrap">
      <table class="guide-table">
        <thead>
          <tr><th>스키장</th><th>위치 (정상/베이스)</th><th>실시간 확인 수단</th><th>주요 진입 도로</th></tr>
        </thead>
        <tbody>
          <tr><td>알펜시아 리조트</td><td>강원 평창 (750m)</td><td>📺 공식 YouTube 라이브</td><td>영동고속도로 대관령IC</td></tr>
          <tr><td>모나 용평 &amp; 발왕산</td><td>강원 평창 (1,458m)</td><td>🔗 모나용평 공식 웹캠</td><td>영동고속도로 대관령IC</td></tr>
          <tr><td>하이원 리조트</td><td>강원 정선 (1,340m)</td><td>✨ 기상청 실황·적설 연동</td><td>국도 38호선 (고한·두문동재)</td></tr>
          <tr><td>휘닉스 평창</td><td>강원 평창 (1,050m)</td><td>✨ 기상청 실황·적설 연동</td><td>영동고속도로 면온IC·평창IC</td></tr>
          <tr><td>웰리힐리·비발디·엘리시안</td><td>횡성·홍천·춘천</td><td>✨ 기상청 실황·적설 연동</td><td>영동선 둔내IC / 서울양양선</td></tr>
        </tbody>
      </table>
    </div>

    <h2>2. 스키장 출발 전 2단계 실전 점검법</h2>
    <h3>1단계: 정상부 풍속과 체감온도 확인</h3>
    <p>발왕산 정상(용평), 마운틴탑(하이원), 몽블랑(휘닉스)처럼 해발 1,000m가 넘는 정상부는 강풍 시 곤돌라 운행이 일시 중단되거나 체감온도가 영하 15°C 아래로 급락합니다. 거점 상세 페이지에서 기상청 실황 풍속과 체감온도를 먼저 확인하면 복장과 고글 렌즈 선택이 훨씬 쉬워집니다.</p>
    <h3>2단계: 스키장 직전 IC·국도 CCTV로 노면 확인</h3>
    <p>슬로프 눈 소식이 반가운 날일수록 대관령IC, 진부IC, 둔내IC, 정선 38번 국도 진입로가 미끄러울 수 있습니다. 각 스키장 상세 페이지 하단의 <strong>주변 가까운 거점 4곳</strong>에서 인근 <strong>🎥 도로 CCTV</strong>를 열어 실제 아스팔트 노면과 제설 상태를 확인하고 출발하세요.</p>

    <h2>3. 강원도 스키장 방문 체크리스트</h2>
    <ul class="guide-checklist">
      <li><strong>고글 &amp; 바라클라바:</strong> 눈이 내리거나 흐린 날은 시야 확보가 쉬운 밝은 렌즈를, 강풍·한파 예보 시에는 안면 보온용 바라클라바를 챙기세요.</li>
      <li><strong>스마트폰 보온:</strong> 리프트 탑승 중 영하권에 노출되면 배터리 잔량이 급감하므로 방수 파우치와 핫팩을 함께 휴대하는 것이 좋습니다.</li>
      <li><strong>월동장구 준비:</strong> 1~2월 폭설 예보가 있을 때는 스노우체인과 동절기용 워셔액을 꼭 점검하고 출발하세요.</li>
    </ul>

    <h2>4. 취향별 스키장 선택 기준과 주말 귀경 정체 회피 팁</h2>
    <p>긴 중·상급자 슬로프와 압도적인 설경을 원한다면 <strong>모나 용평(발왕산)</strong>과 <strong>하이원(마운틴탑)</strong>이 만족도가 높고, 완만한 슬로프와 가족 단위 리조트 휴양을 함께 즐기려면 <strong>알펜시아·휘닉스 평창·웰리힐리</strong>가 균형이 좋습니다. 주말 오후 4시 이후에는 영동고속도로 둔내~여주 구간과 서울양양고속도로 홍천~가평 구간에 귀경 차량이 집중되므로, 주간권을 마친 뒤 야간 식사를 하고 저녁 8시 이후 출발하거나 Kviewmap에서 영동선·서울양양선 실시간 도로 CCTV를 확인해 한산한 시간대를 선택하는 것이 효율적입니다.</p>
  `;
}

export function renderGuideHubPage({
  lang = 'ko',
  cameras = [],
  onlineCount = 0,
  liveCount = null,
  totalCount = 0,
  siteUrl = 'https://kviewmap.com',
  adsenseClientId = '',
}) {
  const isEn = lang === 'en';
  const koUrl = `${siteUrl}/guide/`;
  const enUrl = `${siteUrl}/en/guide/`;
  const canonicalUrl = isEn ? enUrl : koUrl;
  const alternates = [
    { hreflang: 'ko', href: koUrl },
    { hreflang: 'en', href: enUrl },
    { hreflang: 'x-default', href: koUrl },
  ];

  const title = isEn
    ? 'Korea Stargazing, Winter Driving & Live CCTV Travel Guides | Kviewmap'
    : '한국 별보기·강원 겨울 운전·동해안·스키장 가이드 모음 | Kviewmap';
  const description = isEn
    ? 'Practical field guides for South Korea’s top 9 dark-sky stargazing spots, Gangwon winter mountain driving, Bortle scale readings, East Coast beaches, and ski resorts.'
    : '한국 별보기 성지 TOP 9, 강원도 겨울 운전·결빙 주의 구간, Bortle 빛공해 등급 해석, 동해안 일출·서핑, 강원 스키장 설경 확인 가이드를 한눈에 보세요.';

  const cardsHtml = GUIDE_SLUGS.map((slug) => {
    const g = GUIDE_META[slug];
    const href = isEn ? `/en/guide/${slug}/` : `/guide/${slug}/`;
    return `
      <a class="guide-hub-card" href="${escapeHtml(href)}">
        <div class="guide-hub-meta">
          <span class="badge badge--spot">${escapeHtml(isEn ? g.badgeEn : g.badgeKo)}</span>
          <span>${escapeHtml(isEn ? g.readMinEn : g.readMinKo)}</span>
        </div>
        <h2>${escapeHtml(isEn ? g.titleEn : g.titleKo)}</h2>
        <p>${escapeHtml(isEn ? g.descEn : g.descKo)}</p>
        <span class="guide-hub-cta">${isEn ? 'Read Guide →' : '가이드 자세히 보기 →'}</span>
      </a>`;
  }).join('');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    description,
    url: canonicalUrl,
    inLanguage: isEn ? 'en' : 'ko',
    hasPart: GUIDE_SLUGS.map((slug) => ({
      '@type': 'Article',
      headline: isEn ? GUIDE_META[slug].titleEn : GUIDE_META[slug].titleKo,
      url: isEn ? `${siteUrl}/en/guide/${slug}/` : `${siteUrl}/guide/${slug}/`,
    })),
  };

  const bodyHtml = `
    <main class="container guide-container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${isEn ? '/en/' : '/'}">${isEn ? 'Live Map Home' : '실시간 지도 홈'}</a>
        <span>/</span>
        <span>${isEn ? 'Guides' : '가이드'}</span>
      </nav>

      <header class="guide-hub-hero">
        <h1>${isEn ? 'Live Travel, Stargazing & Winter Road Guides' : '실시간 CCTV·날씨·별보기 완벽 가이드'}</h1>
        <p>${
          isEn
            ? `Actionable field guides connected directly to ${cameras.length} live road CCTVs, official beach/resort streams, and dark-sky stargazing points across South Korea.`
            : `전국 ${cameras.length}개 실시간 도로 CCTV·공식 라이브·별보기 성지 데이터와 바로 연결되는 실전 여행·관측·안전 가이드입니다.`
        }</p>
      </header>

      <section class="guide-hub-grid" aria-label="${isEn ? 'Guide Articles' : '가이드 목록'}">
        ${cardsHtml}
      </section>
    </main>
  `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalUrl,
    alternates,
    jsonLd,
    onlineCount,
    liveCount,
    totalCount,
    switchLangHref: isEn ? '/guide/' : '/en/guide/',
    adsenseClientId,
    bodyHtml,
  });
}

export function renderGuideArticlePage({
  slug,
  lang = 'ko',
  cameras = [],
  weatherById = {},
  onlineCount = 0,
  liveCount = null,
  totalCount = 0,
  siteUrl = 'https://kviewmap.com',
  adsenseClientId = '',
  updatedIso = new Date().toISOString(),
}) {
  const meta = GUIDE_META[slug];
  if (!meta) throw new Error(`Unknown guide slug: ${slug}`);

  const isEn = lang === 'en';
  const koUrl = `${siteUrl}/guide/${slug}/`;
  const enUrl = `${siteUrl}/en/guide/${slug}/`;
  const hasZhTw = slug === 'busan-live-weather-guide';
  const zhUrl = `${siteUrl}/zh-tw/guide/${slug}/`;
  const canonicalUrl = isEn ? enUrl : koUrl;
  const alternates = [
    { hreflang: 'ko', href: koUrl },
    { hreflang: 'en', href: enUrl },
    ...(hasZhTw ? [{ hreflang: 'zh-Hant', href: zhUrl }] : []),
    { hreflang: 'x-default', href: koUrl },
  ];

  const headline = isEn ? meta.titleEn : meta.titleKo;
  const description = isEn ? meta.descEn : meta.descKo;
  const title = `${headline} | Kviewmap`;
  const datePublished = '2026-12-21';
  const dateModified = String(updatedIso).slice(0, 10);

  const otherGuidesHtml = GUIDE_SLUGS.filter((s) => s !== slug)
    .map((s) => {
      const g = GUIDE_META[s];
      const href = isEn ? `/en/guide/${s}/` : `/guide/${s}/`;
      return `<a class="guide-other-link" href="${escapeHtml(href)}">
        <span>${escapeHtml(isEn ? g.badgeEn : g.badgeKo)}</span>
        <strong>${escapeHtml(isEn ? g.titleEn : g.titleKo)}</strong>
      </a>`;
    })
    .join('');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    inLanguage: isEn ? 'en' : 'ko',
    datePublished,
    dateModified,
    author: {
      '@type': 'Organization',
      name: 'Kviewmap Editorial Team',
      url: siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Kviewmap',
      url: siteUrl,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
  };

  const bodyHtml = `
    <main class="container guide-container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${isEn ? '/en/' : '/'}">${isEn ? 'Live Map Home' : '실시간 지도 홈'}</a>
        <span>/</span>
        <a href="${isEn ? '/en/guide/' : '/guide/'}">${isEn ? 'Guides' : '가이드'}</a>
        <span>/</span>
        <span>${escapeHtml(isEn ? meta.badgeEn : meta.badgeKo)}</span>
      </nav>

      <article class="panel guide-article">
        <div class="guide-article-meta">
          <span class="badge badge--spot">${escapeHtml(isEn ? meta.badgeEn : meta.badgeKo)}</span>
          <span>${escapeHtml(isEn ? meta.readMinEn : meta.readMinKo)}</span>
          <span>${isEn ? `Updated ${dateModified}` : `최종 업데이트 ${dateModified}`}</span>
        </div>
        <h1 class="guide-h1">${escapeHtml(headline)}</h1>
        <div class="guide-prose">
          ${getGuideBodyHtml(slug, isEn)}
        </div>
        <div class="guide-map-cta-box">
          <div>
            <strong>${isEn ? 'Explore All Live CCTVs &amp; Dark-Sky Scores on One Map' : '실시간 CCTV·날씨·별보기 점수를 지도에서 한눈에 확인하세요'}</strong>
            <p>${
              isEn
                ? 'Switch between Cartoon Map, Stargazing Mode (Bortle 1–3 halos), and VWorld Real Map.'
                : '카툰 지도 · ✨ 별보기 모드(Bortle 1~3 오버레이) · 실제 도로 지도를 자유롭게 전환할 수 있습니다.'
            }</p>
          </div>
          <a class="btn btn-primary" href="${isEn ? '/en/#map' : '/#map'}">${
            isEn ? 'Open Interactive Map →' : '실시간 지도 바로 열기 →'
          }</a>
        </div>
      </article>

      ${renderLinkedSpotCards(meta.relatedSlugs, cameras, weatherById, isEn)}

      <section class="guide-more-section" aria-label="${isEn ? 'More Guides' : '다른 가이드 더 보기'}">
        <h2>${isEn ? 'More Kviewmap Guides' : '다른 가이드 더 보기'}</h2>
        <div class="guide-other-grid">
          ${otherGuidesHtml}
        </div>
      </section>
    </main>
  `;

  return renderLayout({
    lang,
    title,
    description,
    canonicalUrl,
    alternates,
    jsonLd,
    onlineCount,
    liveCount,
    totalCount,
    switchLangHref: isEn ? `/guide/${slug}/` : `/en/guide/${slug}/`,
    extraLangLinks: hasZhTw ? [{ label: '繁體中文', href: `/zh-tw/guide/${slug}/` }] : [],
    adsenseClientId,
    bodyHtml,
  });
}
