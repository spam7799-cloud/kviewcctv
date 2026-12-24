/**
 * src/templates/cam-page.mjs
 * 정적 SEO 거점 상세 페이지(/cam/{slug}, /en/cam/{slug}) 렌더링
 * - 실시간 기상 + Bortle 빛공해 + 5일 최적 별보기 시간대 SEO 메타 자동 생성
 * - streamType: "stargazing_only" (CCTV 없는 별보기 전용 명소) 안전 지원
 */

import { escapeHtml, renderLayout } from './layout.mjs';
import { getRecommendedGuideForCam } from './guide-page.mjs';
import { buildFallbackAstro } from '../../scripts/lib/astro.mjs';

const CATEGORY_LABELS = {
  ko: { road: '도로·고개', ski: '스키장', mountain: '산악·설경', coast: '동해안·해변' },
  en: { road: 'Road & Pass', ski: 'Ski Resort', mountain: 'Mountain & Snow', coast: 'East Coast Beach' },
};

const SPOT_LOCAL_TIPS = {
  'anbandegi-stargazing': {
    ko: {
      title: '안반데기 별보기 · 주차 · 접근 체크포인트',
      points: [
        '해발 1,100m 고랭지 배추밭 능선으로 평지보다 기온이 6~8°C 낮고 바람이 강합니다. 여름철에도 바람막이와 담요, 겨울철에는 완전 방한 복장이 필수입니다.',
        '멍에전망대 주차장 진입로는 야간에 가로등이 거의 없고 겨울철 결빙 구간이 잦으므로 출발 전 대관령·강릉 기온과 강수 여부를 반드시 확인하세요.',
        '은하수 관측은 5~9월 월몰 이후(달 밝기 30% 미만, 구름량 20% 이하)가 최적이며, 현장에서는 전조등·손전등을 최소화하는 별보기 에티켓을 지켜야 합니다.',
      ],
    },
    en: {
      title: 'Anbandegi Stargazing, Parking & Access Tips',
      points: [
        'At 1,100 m elevation, Anbandegi is typically 6–8°C colder and much windier than coastal Gangneung. Bring a windproof jacket even in summer and full winter gear from Nov to Mar.',
        'The mountain access road to Meonge Observatory has minimal lighting and frequent winter black ice; check nearby Daegwallyeong road conditions before driving up.',
        'Best Milky Way visibility runs May–September on low-moon nights (<30% illumination) with under 20% cloud cover. Dim headlights near the parking lot.',
      ],
    },
  },
  'balwangsan-peak-cablecar': {
    ko: {
      title: '발왕산 정상(1,458m) 케이블카 · 설경 체크포인트',
      points: [
        '발왕산 정상 기온은 용평 리조트 베이스보다 5~7°C 이상 낮고 체감온도가 급격히 떨어집니다. 강풍 시 케이블카 운행이 일시 중단될 수 있으니 풍속을 꼭 확인하세요.',
        '눈이 내린 다음 날 맑은 오전에는 스카이워크 일대에 상고대(눈꽃)가 가장 선명하게 피어납니다.',
        '모나 용평 리조트 드래곤프라자에서 케이블카로 편도 약 18분 소요되며, 무료 대형 주차장을 이용할 수 있습니다.',
      ],
    },
    en: {
      title: 'Balwangsan Peak (1,458 m) Cable Car & Snow Tips',
      points: [
        'Summit temperatures average 5–7°C colder than the Yongpyong base, and strong gusts can temporarily pause cable car operations—check wind speed before visiting.',
        'Clear mornings right after snowfall offer the best hoarfrost (snow-flower) views from the Skywalk.',
        'The 18-minute gondola departs from Dragon Plaza at Mona Yongpyong Resort, with spacious on-site parking.',
      ],
    },
  },
  'daegwallyeong-sheep-ranch': {
    ko: {
      title: '대관령 양떼목장 방문 · 복장 · 주차 팁',
      points: [
        '해발 850m 능선 산책로는 나무 그늘과 바람막이가 적어 실제 기온보다 체감온도가 훨씬 낮습니다. 겨울철 눈길에는 방수 등산화나 아이젠 착용을 권장합니다.',
        '영동고속도로 대관령IC에서 차량 5~10분 거리이며, 폭설 직후에는 대관령IC 실시간 CCTV로 제설 상태를 먼저 확인하면 안전합니다.',
        '맑은 날 오후에는 설원과 백두대간 능선 조망이 뛰어나며, 야간에는 인근 안반데기·대관령 고개와 연계해 별보기 코스로도 인기가 높습니다.',
      ],
    },
    en: {
      title: 'Daegwallyeong Sheep Ranch Visit & Gear Tips',
      points: [
        'The exposed 850 m ridge trail feels much colder than the air temperature due to wind chill. Waterproof boots or microspikes are recommended after snowfall.',
        'Located 5–10 minutes from Daegwallyeong IC on the Yeongdong Expressway; check the nearby Daegwallyeong IC live road CCTV after heavy snow.',
        'Clear winter afternoons offer sweeping snowy ridge views, and nearby passes are popular for evening stargazing.',
      ],
    },
  },
  'daegwallyeong-pass': {
    ko: {
      title: '대관령 고개 실시간 도로 · 겨울 결빙 주의 팁',
      points: [
        '영동고속도로 및 옛 대관령 고개는 강원 영서와 영동의 기상 경계 지점으로, 평창 쪽이 맑아도 강릉 방면 내리막에서 급격한 눈보라·안개가 발생할 수 있습니다.',
        '기온이 0°C 전후이거나 새벽 04~08시 사이에는 교량과 터널 출구 부근에 블랙아이스가 형성되기 쉬우니 실시간 CCTV 노면 상태를 꼭 확인하세요.',
        '강설 예보 시 스노우체인·윈터타이어를 준비하고, 급제동 대신 엔진브레이크를 사용해 서행 운전하는 것이 안전합니다.',
      ],
    },
    en: {
      title: 'Daegwallyeong Pass Live Road & Winter Driving Tips',
      points: [
        'Daegwallyeong sits on the weather divide between inland Pyeongchang and coastal Gangneung—heavy snow or fog can appear suddenly on the eastern descent.',
        'Black ice frequently forms near bridges and tunnel exits around 0°C, especially between 04:00 and 08:00. Check the live road CCTV surface before departure.',
        'Carry snow chains or winter tires during snow advisories and use engine braking on steep descents.',
      ],
    },
  },
  'yeongdong-daegwallyeong-ic': {
    ko: {
      title: '영동고속도로 대관령IC 진입 · 스키장/목장 이동 팁',
      points: [
        '용평·알펜시아 스키장, 삼양라운드힐, 대관령 양떼목장으로 진입하는 핵심 관문으로 겨울 주말 오전(08~11시)과 오후(16~19시) 정체가 잦습니다.',
        '폭설 시 IC 진출입 램프와 지방도 456호선 구간이 빠르게 결빙될 수 있으므로 실시간 도로 CCTV와 현재 강설량을 함께 확인하세요.',
        '인근 횡계 시내에서 주유·월동장구 점검을 마친 뒤 고지대 명소로 이동하면 한파 대비에 유리합니다.',
      ],
    },
    en: {
      title: 'Yeongdong Expy Daegwallyeong IC Access Tips',
      points: [
        'Main highway gateway to Yongpyong, Alpensia, and Daegwallyeong ranches; expect winter weekend traffic between 08:00–11:00 and 16:00–19:00.',
        'Exit ramps and Local Road 456 freeze quickly during snowfall—verify live CCTV pavement conditions before exiting.',
        'Refuel and check winter gear in nearby Hoenggye town before heading up to higher mountain roads.',
      ],
    },
  },
  'hangyeryeong-pass': {
    ko: {
      title: '설악산 한계령(44번 국도) 주행 · 조망 팁',
      points: [
        '해발 920m 급경사·급커브가 연속되는 산악 도로로, 짙은 안개나 적설 시 시야 확보가 어렵습니다. 출발 전 실시간 도로 CCTV로 노면과 안개 유무를 확인하세요.',
        '한계령 휴게소 주차장은 설악산 서북능선과 남설악 계곡을 한눈에 조망할 수 있는 대표 포인트이며, 기온이 평지보다 크게 낮습니다.',
        '겨울 폭설 시 일시 통제될 수 있으므로 대안 경로인 서울양양고속도로 인제양양터널 구간 CCTV도 함께 참고하세요.',
      ],
    },
    en: {
      title: 'Hangyeryeong Pass (Route 44) Driving & View Tips',
      points: [
        'Steep switchbacks at 920 m elevation frequently experience dense mountain fog and icy corners—check the live CCTV before taking Route 44.',
        'Hangyeryeong Rest Area offers dramatic views of Seoraksan’s ridges, with noticeably colder wind chill than Inje or Yangyang.',
        'During heavy snowstorms, check the Seoul–Yangyang Expressway (Inje Tunnel) as a safer alternative route.',
      ],
    },
  },
  'ulsanbawi-misiryeong-live': {
    ko: {
      title: '울산바위 · 미시령 관통도로 실시간 확인 팁',
      points: [
        '미시령터널 요금소 방향 공식 라이브를 통해 설악산 울산바위의 구름·안개·적설 상태를 실시간으로 확인할 수 있습니다.',
        '미시령 구간은 영동 지역 대표 강풍 지대(양간지풍)로, 풍속이 10m/s 이상일 때는 차선 이탈에 주의하며 서행해야 합니다.',
        '속초·고성 방면 여행 시 미시령 옛길은 겨울 결빙·통제가 잦으므로 미시령 관통도로(터널) 이용을 권장합니다.',
      ],
    },
    en: {
      title: 'Ulsanbawi Rock & Misiryeong Tunnel Live Tips',
      points: [
        'Use the official Misiryeong Tollgate live stream to check real-time cloud cover, fog, and snow on Seoraksan’s iconic Ulsanbawi Rock.',
        'Misiryeong is known for strong mountain crosswinds—watch wind speed and keep both hands on the wheel when gusts exceed 10 m/s.',
        'In winter, take the Misiryeong Tunnel rather than the old mountain pass, which is prone to ice closures.',
      ],
    },
  },
  'elysian-gangchon-ski': {
    ko: {
      title: '엘리시안 강촌 스키장 접근 · 설질 확인 팁',
      points: [
        '경춘선 전철 및 ITX-청춘 백양리역에서 무료 셔틀로 바로 연결되어 서울·수도권에서 자차 없이도 당일치기·야간 스키 방문이 편리합니다.',
        '낮 기온이 영상으로 올라가는 날에는 오후 슬로프 설질이 부드러워지므로, 야간 정설 직후 시간대와 현재 기온을 확인하면 좋습니다.',
        '자차 이동 시 서울양양고속도로 강촌IC 인근 도로 결빙 및 주말 귀경 정체를 주변 도로 CCTV로 미리 체크하세요.',
      ],
    },
    en: {
      title: 'Elysian Gangchon Ski Access & Snow Tips',
      points: [
        'Directly accessible via ITX-Cheongchun or Gyeongchun Line to Baegyang-ri Station with a free resort shuttle—ideal for day trips from Seoul.',
        'On mild afternoons above 0°C, snow softens quickly; check temperatures and aim for freshly groomed night-ski sessions.',
        'If driving, monitor nearby Seoul–Yangyang Expressway road CCTVs for weekend return traffic and winter patches.',
      ],
    },
  },
};

export function renderCamPage({
  lang = 'ko',
  cam,
  weather,
  nearestCameras,
  recommendedSpots = [],
  weatherById,
  onlineCount,
  totalCount,
  siteUrl,
  adsenseClientId = '',
  enableAffiliate = false,
}) {
  const isEn = lang === 'en';
  const siteBrand = isEn ? 'Gangwon Live' : '강원 라이브';
  const name = isEn ? cam.titleEn : cam.titleKo;
  const subRegion = isEn
    ? cam.subRegionEn || cam.regionEn || cam.region
    : cam.subRegion || cam.region;
  const catLabel = CATEGORY_LABELS[lang]?.[cam.category] || cam.category;
  const displayKind =
    cam.displayKind ||
    cam.sourceKind ||
    (cam.streamType === 'stargazing_only' || cam.sourceType === 'stargazing_only'
      ? 'weather_spot'
      : cam.sourceType === 'youtube'
        ? 'live_embed'
        : 'its');
  const isLiveFallback =
    (cam.sourceKind === 'live_embed' || cam.sourceKind === 'official_link') &&
    displayKind === 'weather_spot';
  const isStargazingOnly = displayKind === 'weather_spot';
  const isOfficialLink = displayKind === 'official_link';
  const isLiveEmbed = displayKind === 'live_embed';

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

  const sourceAttributionLabel = isEn
    ? displayKind === 'its'
      ? 'MOLIT ITS Open API (Korea Road Traffic)'
      : displayKind === 'live_embed'
        ? 'Official YouTube Live Stream & KMA Weather'
        : displayKind === 'official_link'
          ? 'Official Resort Webcam & KMA Weather'
          : 'KMA Live Weather & Dark-Sky Observation Point'
    : cam.sourceAttribution;

  // 별보기·빛공해(Bortle) & 향후 5일 최적 시간대 메타 계산
  const astro =
    weather?.astro || buildFallbackAstro(Number(cam.bortle || 4), Number(weather?.tempC ?? 0));
  const bortle = astro.bortle ?? cam.bortle ?? 4;
  const bortleLabel = isEn ? astro.bortleLabelEn : astro.bortleLabelKo;
  const best = astro.bestWindow;
  const bestWindowSummaryKo = best
    ? `${best.dateLabelKo} ${best.timeRange} (${best.score}점)`
    : `오늘 밤 ${astro.tonightTimeRange} (${astro.tonightScore}점)`;
  const bestWindowSummaryEn = best
    ? `${best.dateLabelEn} ${best.timeRange} (${best.score}/100)`
    : `Tonight ${astro.tonightTimeRange} (${astro.tonightScore}/100)`;

  const title = isEn
    ? isStargazingOnly
      ? `${name} Stargazing Score, Weather & Bortle ${bortle} | ${siteBrand}`
      : `${name} Live View · Weather · Stargazing Score & Bortle ${bortle} | ${siteBrand}`
    : isStargazingOnly
      ? `${name} 별보기 점수 · 날씨 & 빛공해(Bortle ${bortle}) | ${siteBrand}`
      : `${name} 실시간 뷰 · 날씨 · 별보기 점수 & 빛공해(Bortle ${bortle}) | ${siteBrand}`;

  const description = isEn
    ? `Live ${name} view & weather in ${subRegion}: currently ${tempStr}, precip ${precipStr}, light pollution Bortle ${bortle} (${bortleLabel}, tonight stargazing score ${astro.tonightScore}/100). Best 5-day stargazing window: ${bestWindowSummaryEn}.`
    : `현재 ${name}(${subRegion}) 기온 ${tempStr}, 강수 ${precipStr}, 빛공해 등급 Bortle ${bortle}(${bortleLabel}, 오늘 밤 별보기 ${astro.tonightScore}점). 향후 5일 최적 별보기 시간대: ${bestWindowSummaryKo}. 실시간 상태 및 주변 4곳 현황.`;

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
  const stayQuery = encodeURIComponent(`${subRegion} hotel resort`);
  const affiliateHtml = isStay
    ? `
      <div class="affiliate-card affiliate-card--stay">
        <h4>${isEn ? `Nearby Stays in ${escapeHtml(subRegion)}` : `${escapeHtml(subRegion)} 주변 스키장·해변 숙소 특가`}</h4>
        <p>${
          isEn
            ? 'Compare hotels, resorts, and winter stay deals close to this spot.'
            : '실시간 설경·밤하늘과 바다 상황을 확인한 뒤 인근 리조트·펜션 최저가를 비교해 보세요.'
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
        <h4>${isEn ? 'Winter Driving & Stargazing Cold-Weather Gear' : '겨울 도로·산악·별보기 방한 장비'}</h4>
        <p>${
          isEn
            ? 'High-elevation passes and night-sky spots drop below freezing rapidly. Prepare snow chains and warm layers.'
            : '고갯길과 별보기 명소는 야간 기온이 급강하합니다. 스노우체인·방한장갑·핫팩 등 월동장비를 미리 준비하세요.'
        }</p>
        <div class="affiliate-links">
          <a class="btn btn-primary" href="https://www.coupang.com/np/search?q=${encodeURIComponent(
            '자동차 스노우체인'
          )}" target="_blank" rel="noopener noreferrer sponsored nofollow">${
            isEn ? 'Snow Chains & De-icer' : '스노우체인 · 월동용품 보기'
          }</a>
          <a class="btn btn-outline" href="https://www.coupang.com/np/search?q=${encodeURIComponent(
            '겨울 방한장갑 별보기 침낭 핫팩'
          )}" target="_blank" rel="noopener noreferrer sponsored nofollow">${
            isEn ? 'Thermal & Night-Sky Gear' : '방한용품 · 야간 관측 장비'
          }</a>
        </div>
      </div>`;

  const nearestHtml = nearestCameras
    .map((near) => {
      const nw = weatherById[near.id];
      const nearHref =
        isEn && near.isFeaturedEn ? `/en/cam/${near.slug}/` : `/cam/${near.slug}/`;
      const nearName = isEn ? near.titleEn : near.titleKo;
      const nearSub = isEn
        ? near.subRegionEn || near.regionEn || near.region
        : near.subRegion || near.region;
      const nearTemp = nw ? `${nw.tempC}°C` : '-';
      const nearKind =
        near.displayKind ||
        near.sourceKind ||
        (near.hasLiveVideo || near.playbackSupport === 'inline' ? 'its' : 'weather_spot');
      let nearBadge = `<span class="badge badge--spot">${isEn ? '✨ Weather/Stars' : '✨ 날씨·별보기'}</span>`;
      if (nearKind === 'its') {
        nearBadge = `<span class="badge badge--online">${isEn ? '🎥 Road CCTV' : '🎥 도로 CCTV'}</span>`;
      } else if (nearKind === 'live_embed') {
        nearBadge = `<span class="badge badge--live">${isEn ? '📺 Official Live' : '📺 공식 라이브'}</span>`;
      } else if (nearKind === 'official_link') {
        nearBadge = `<span class="badge badge--link">${isEn ? '🔗 Official Webcam' : '🔗 공식 웹캠'}</span>`;
      }

      return `
      <a class="cam-card" href="${escapeHtml(nearHref)}">
        <div class="cam-card-meta">
          <span>${escapeHtml(nearSub)}</span>
          <strong>${near.distanceKm} km</strong>
        </div>
        <h3 class="cam-card-title">${escapeHtml(nearName)}</h3>
        <div class="cam-card-meta">
          <span>${escapeHtml(nearTemp)}</span>
          ${nearBadge}
        </div>
      </a>`;
    })
    .join('');

  const recommendedHtml = recommendedSpots
    .map((spot) => {
      const sw = weatherById[spot.id];
      const spotHref =
        isEn && spot.isFeaturedEn ? `/en/cam/${spot.slug}/` : `/cam/${spot.slug}/`;
      const spotName = isEn ? spot.titleEn : spot.titleKo;
      const spotSub = isEn
        ? spot.subRegionEn || spot.regionEn || spot.region
        : spot.subRegion || spot.region;
      const spotTemp = sw ? `${sw.tempC}°C` : '-';
      const spotBortle = sw?.astro?.bortle ?? spot.bortle ?? 4;
      const spotScore = sw?.astro?.tonightScore ?? '-';
      return `
      <a class="cam-card" href="${escapeHtml(spotHref)}">
        <div class="cam-card-meta">
          <span>${escapeHtml(spotSub)}</span>
          <span class="badge badge--spot">✨ B${spotBortle} · ${spotScore}${isEn ? '/100' : '점'}</span>
        </div>
        <h3 class="cam-card-title">${escapeHtml(spotName)}</h3>
        <div class="cam-card-meta">
          <span>${escapeHtml(spotTemp)}</span>
          <span style="font-size:0.78rem;font-weight:700;color:#0071e3;">${
            isEn ? 'View 5-Day Forecast →' : '5일 예보 보기 →'
          }</span>
        </div>
      </a>`;
    })
    .join('');

  const nights = Array.isArray(astro.nightlyForecast) ? astro.nightlyForecast : [];
  const firstNight = nights[0] || null;
  const firstSlots = Array.isArray(firstNight?.slots) ? firstNight.slots : [];
  const initialSlotIdx = firstSlots.length
    ? Math.min(firstSlots.length - 1, firstNight.bestSlotIdx || 0)
    : 0;
  const initialSlot = firstSlots[initialSlotIdx] || null;

  const astro5DayHtml = nights
    .map((d, idx) => {
      const isBest = best && d.date === best.date;
      return `<button type="button" class="astro-day-chip ${isBest ? 'is-best' : ''} ${
        idx === 0 ? 'is-active' : ''
      }" data-page-astro-day="${idx}">
        <span>${escapeHtml(isEn ? d.dateLabelEn : d.dateLabelKo)}</span>
        <strong>${d.score}${isEn ? '' : '점'}</strong>
        <span>${escapeHtml(d.timeRange.slice(0, 5))}</span>
      </button>`;
    })
    .join('');

  const seasonText = isEn ? cam.bestSeasonEn || cam.bestSeason : cam.bestSeason;
  const seasonMonths = Array.isArray(cam.bestMonths) ? new Set(cam.bestMonths) : new Set();
  const seasonBlockHtml = seasonText
    ? `<div class="season-badge">
        <div class="season-badge-top">
          <span class="season-pill-tag">🗓️ ${isEn ? 'Best Season' : '추천 시즌'}</span>
          <span>${escapeHtml(seasonText)}</span>
        </div>
        ${
          seasonMonths.size > 0
            ? `<div class="season-months" aria-label="${isEn ? 'Recommended Months' : '월별 추천 시기'}">${Array.from(
                { length: 12 },
                (_, i) => {
                  const m = i + 1;
                  return `<span class="season-month-dot ${seasonMonths.has(m) ? 'is-peak' : ''}">${m}</span>`;
                }
              ).join('')}</div>`
            : ''
        }
      </div>`
    : '';

  const astroObsTip = (() => {
    const c = Number(astro.tonightCloudPct ?? 0);
    const m = Number(astro.moonPct ?? 0);
    if (c >= 30) {
      return isEn
        ? 'Heavy clouds limit stargazing tonight. Check the slider for a clearer hour.'
        : '구름이 많아 별을 보기 어렵습니다. 구름이 걷히는 시간대를 확인해 보세요.';
    }
    if (m >= 70) {
      return isEn
        ? 'The bright moon washes out the Milky Way, but bright constellations and planets look crisp.'
        : '달이 매우 밝아 은하수는 어렵지만, 밝은 별자리와 행성 관측에는 좋습니다.';
    }
    if (m >= 30) {
      return isEn
        ? 'Decent conditions. Aim for hours after moonset for sharper, darker skies.'
        : '적당한 조건입니다. 월몰(달이 진 뒤) 시간대를 노리면 더 선명합니다.';
    }
    return isEn
      ? 'Dark skies with minimal moonlight—ideal for Milky Way viewing and astrophotography.'
      : '달빛 영향이 적은 최적의 밤하늘입니다. 은하수·별사진 출사에 추천합니다.';
  })();

  const sliderBlockHtml = initialSlot
    ? `<div class="astro-slider-box">
        <div class="astro-slider-head">
          <span id="page-slot-label">${escapeHtml(
            `${isEn ? firstNight.dateLabelEn : firstNight.dateLabelKo} ${initialSlot.h}`
          )}</span>
          <span id="page-slot-score" class="astro-slider-score">${
            isEn
              ? `At this hour ${initialSlot.s} (${firstNight.gradeEn})`
              : `이 시각 ${initialSlot.s}점 (${firstNight.gradeKo})`
          }</span>
        </div>
        <input id="page-astro-range" class="astro-range-input" type="range" min="0" max="${
          firstSlots.length - 1
        }" step="1" value="${initialSlotIdx}" aria-label="${
        isEn ? 'Select stargazing time' : '별보기 시간대 선택'
      }" />
        <div id="page-slider-ticks" class="astro-slider-ticks">
          <span>${escapeHtml(firstSlots[0].h)}</span>
          <span>${escapeHtml(firstSlots[Math.floor(firstSlots.length / 2)].h)}</span>
          <span>${escapeHtml(firstSlots[firstSlots.length - 1].h)}</span>
        </div>
        <div class="astro-slot-metrics">
          <div class="astro-slot-stat"><span>${isEn ? 'Clouds' : '구름량'}</span><strong id="page-slot-cloud">☁️ ${initialSlot.c}%</strong></div>
          <div class="astro-slot-stat"><span>${isEn ? 'Temp' : '예상 기온'}</span><strong id="page-slot-temp">${initialSlot.t}°C</strong></div>
          <div class="astro-slot-stat"><span>${isEn ? 'Moon' : '달·월출/월몰'}</span><strong id="page-slot-moon">${firstNight.moonEmoji || '🌙'} ${
        initialSlot.mu
          ? isEn
            ? `Up ${firstNight.moonPct}%`
            : `${firstNight.moonPct}% 월출`
          : isEn
            ? 'Moonset'
            : '달 없음'
      }</strong></div>
        </div>
      </div>`
    : '';

  const astroSectionHtml = `
    <section class="astro-card" id="page-astro-widget" data-lang="${lang}" style="margin-top:16px;" aria-label="${
      isEn ? 'Stargazing & Light Pollution Forecast' : '별보기 및 빛공해 예보'
    }">
      <div class="astro-card-header">
        <strong>✨ ${
          isEn
            ? `Stargazing & Light Pollution · Bortle ${bortle}`
            : `별보기 점수 & 빛공해 · Bortle ${bortle}`
        }</strong>
        <span class="astro-score-pill">${
          isEn
            ? `Tonight Avg ${astro.tonightScore} (${astro.tonightGradeEn})`
            : `오늘 밤 평균 ${astro.tonightScore}점 (${astro.tonightGradeKo})`
        }</span>
      </div>
      <div class="astro-meta-row">
        <span>🌌 ${escapeHtml(bortleLabel)}</span>
        <span>${astro.moonEmoji || '🌙'} ${
          isEn
            ? `Moon ${astro.moonPct}% (${astro.moonPhaseEn})`
            : `달 밝기 ${astro.moonPct}% (${astro.moonPhaseKo})`
        }</span>
        <span>☁️ ${
          isEn ? `Night Clouds ${astro.tonightCloudPct}%` : `야간 구름량 ${astro.tonightCloudPct}%`
        }</span>
      </div>
      <p class="astro-obs-tip">💡 ${escapeHtml(astroObsTip)}</p>
      <div class="astro-best-window">
        ${
          isEn
            ? `Best 5-Day Stargazing Window: <strong>${escapeHtml(bestWindowSummaryEn)}</strong>`
            : `향후 5일 최적 별보기 시간대: <strong>${escapeHtml(bestWindowSummaryKo)}</strong>`
        }
      </div>
      <div class="astro-5day-grid">${astro5DayHtml}</div>
      ${sliderBlockHtml}
      ${seasonBlockHtml}
      <script id="page-astro-data" type="application/json">${JSON.stringify(
        isEn
          ? nights.map((n) => ({
              date: n.date,
              dateLabelEn: n.dateLabelEn,
              score: n.score,
              gradeEn: n.gradeEn,
              timeRange: n.timeRange,
              moonPct: n.moonPct,
              moonEmoji: n.moonEmoji,
              bestSlotIdx: n.bestSlotIdx,
              slots: n.slots,
            }))
          : nights
      ).replace(/</g, '\\u003c')}</script>
    </section>`;

  const canInline = (displayKind === 'its' || isLiveEmbed) && cam.playbackSupport === 'inline';
  const playButtonLabel = isLiveEmbed
    ? isEn
      ? 'Load Official YouTube Live'
      : '공식 실시간 라이브 불러오기'
    : canInline
      ? isEn
        ? 'Load Live Video Stream'
        : '실시간 CCTV 영상 불러오기'
      : isEn
        ? 'Open Official Webcam Page (New Tab)'
        : '공식 웹캠 페이지 열기 (새 창)';

  const webcamTargetUrl = cam.liveUrl || cam.officialUrl || '';
  const officialLinkBtn = webcamTargetUrl
    ? `<a class="btn btn-primary" style="margin-top:8px;" href="${escapeHtml(
        webcamTargetUrl
      )}" target="_blank" rel="noopener noreferrer nofollow">${
        isEn ? '🔗 Open Official Webcam' : '🔗 공식 웹캠 페이지 열기'
      } &nearr;</a>`
    : '';

  const fallbackNoticeHtml = isLiveFallback
    ? `<div class="live-fallback-banner">${
        isEn
          ? 'Live stream is currently inactive (off-season or provider schedule). Showing live KMA weather & stargazing data.'
          : '현재 라이브가 비활성 상태입니다(시즌/기관 사정). 기상청 실황 날씨·별보기 정보로 자동 전환되었습니다.'
      }</div>`
    : '';

  const playerBlockHtml = isStargazingOnly
    ? `<div class="player-shell">
        <div class="stargazing-only-hero">
          <div style="font-size:2.1rem;">✨</div>
          <h3>${
            isEn
              ? `Weather & Stargazing Spot · Bortle ${bortle}`
              : `실시간 날씨·별보기 관측 거점 · Bortle ${bortle}`
          }</h3>
          ${fallbackNoticeHtml}
          <p>${
            isEn
              ? `This summit/resort point tracks live KMA weather, snow, cloud cover, and lunar illumination. Check nearby 🎥 Road CCTV or 📺 Official Live cards below.`
              : `기상청 실황·적설·5일 별보기 예보를 제공합니다. 인근 실시간 영상은 아래 🎥 도로 CCTV 또는 📺 공식 라이브 카드에서 확인하세요.`
          }</p>
          ${cam.officialUrl && !isLiveFallback ? `<a class="btn btn-outline" style="margin-top:6px;" href="${escapeHtml(cam.officialUrl)}" target="_blank" rel="noopener noreferrer nofollow">${isEn ? 'Official Site Info' : '공식 홈페이지 안내'} &nearr;</a>` : ''}
        </div>
      </div>`
    : isOfficialLink
      ? `<div class="player-shell">
          <div class="stargazing-only-hero">
            <div style="font-size:2.1rem;">🔗</div>
            <h3>${
              isEn
                ? 'Official Webcam Page'
                : '공식 웹캠 페이지 안내'
            }</h3>
            <p>${
              isEn
                ? 'This resort provides its official multi-angle live webcams directly on its own website. Open the official page below while checking live KMA weather here.'
                : '리조트 공식 홈페이지에서 슬로프·정상 실시간 웹캠을 직접 제공하고 있습니다. 아래 버튼으로 공식 웹캠을 확인하실 수 있습니다.'
            }</p>
            ${officialLinkBtn}
          </div>
        </div>`
      : `<div
        id="static-cam-player"
        class="player-shell"
        data-source-type="${escapeHtml(cam.sourceType)}"
        data-source-kind="${escapeHtml(displayKind)}"
        data-playback-support="${escapeHtml(cam.playbackSupport)}"
        data-stream-url="${escapeHtml(cam.liveUrl || cam.streamUrl)}"
        data-its-name="${escapeHtml(
          (() => {
            if (cam.sourceType !== 'hls') return '';
            const m = String(cam.sourceAttribution || '').match(/국토교통부 ITS \((.+)\)/);
            return m && m[1] ? m[1].trim() : cam.titleKo || '';
          })()
        )}"
        data-embed-id="${escapeHtml(cam.embedId || '')}"
        data-bortle="${bortle}"
        data-title="${escapeHtml(name)}"
        data-lang="${lang}"
      >
        <div class="player-fallback">
          <p>${
            canInline
              ? isEn
                ? 'Connecting to live stream automatically (muted)...'
                : '실시간 영상을 음소거 상태로 자동 연결하고 있습니다...'
              : isEn
                ? 'This camera streams on its official provider website for security & compatibility.'
                : '브라우저 보안(HTTPS) 및 공식 사이트 정책상 공식 실시간 페이지에서 시청할 수 있습니다.'
          }</p>
          <button id="load-stream-btn" type="button" class="btn btn-primary">
            ${escapeHtml(playButtonLabel)}
          </button>
        </div>
      </div>`;

  const recGuide = getRecommendedGuideForCam(cam);
  const recGuideHref = isEn ? `/en/guide/${recGuide.slug}/` : `/guide/${recGuide.slug}/`;
  const recGuideBannerHtml = `
    <section class="cam-guide-banner" aria-label="${isEn ? 'Recommended Travel Guide' : '관련 추천 가이드'}">
      <div class="cam-guide-banner__text">
        <span class="badge badge--spot">${escapeHtml(isEn ? recGuide.badgeEn : recGuide.badgeKo)}</span>
        <strong>${escapeHtml(isEn ? recGuide.titleEn : recGuide.titleKo)}</strong>
        <p>${escapeHtml(isEn ? recGuide.descEn : recGuide.descKo)}</p>
      </div>
      <a class="btn btn-primary" href="${escapeHtml(recGuideHref)}">${
        isEn ? 'Read Field Guide →' : '가이드 보기 →'
      }</a>
    </section>
  `;

  const localTip = SPOT_LOCAL_TIPS[cam.slug]?.[isEn ? 'en' : 'ko'] || null;
  const localTipsHtml = localTip
    ? `<section class="spot-local-tips" aria-label="${escapeHtml(localTip.title)}">
        <h2 class="spot-local-tips-title">🧭 ${escapeHtml(localTip.title)}</h2>
        <ul class="spot-local-tips-list">
          ${localTip.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}
        </ul>
      </section>`
    : '';

  const bodyHtml = `
  <main class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="${isEn ? '/en/' : '/'}">${isEn ? 'Gangwon Live Map' : '강원 실시간 지도'}</a>
      <span>/</span>
      <span>${escapeHtml(catLabel)}</span>
      <span>/</span>
      <span>${escapeHtml(name)}</span>
    </nav>

    <div class="detail-layout">
      <article class="panel">
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          <span class="badge ${
            isStargazingOnly
              ? 'badge--spot'
              : isLiveEmbed
                ? 'badge--live'
                : isOfficialLink
                  ? 'badge--link'
                  : cam.status === 'online'
                    ? 'badge--online'
                    : 'badge--offline'
          }">
            ${
              isStargazingOnly
                ? isEn
                  ? '✨ Weather & Stars'
                  : '✨ 날씨·별보기 거점'
                : isLiveEmbed
                  ? isEn
                    ? '📺 Official Live'
                    : '📺 공식 라이브'
                  : isOfficialLink
                    ? isEn
                      ? '🔗 Official Webcam'
                      : '🔗 공식 웹캠'
                    : cam.status === 'online'
                      ? isEn
                        ? '🎥 Road CCTV'
                        : '🎥 도로 CCTV'
                      : isEn
                        ? 'Offline'
                        : '오프라인'
            }
          </span>
          <span class="badge badge--cat">${escapeHtml(catLabel)}</span>
          <span class="badge badge--cat">${escapeHtml(subRegion)}</span>
          <span class="badge badge--cat">✨ Bortle ${bortle}</span>
          ${
            cam.elevationM !== null && cam.elevationM !== undefined
              ? `<span class="badge badge--cat">${isEn ? 'Elev.' : '해발'} ${cam.elevationM}m</span>`
              : ''
          }
        </div>

        <h1 class="detail-h1">${escapeHtml(name)}</h1>
        <p class="detail-summary">${escapeHtml(description)}</p>

        ${playerBlockHtml}

        ${astroSectionHtml}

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

        ${localTipsHtml}

        <div style="margin-top:16px;font-size:0.82rem;color:#64748b;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;">
          <span>${isEn ? 'Coordinates' : '위치 좌표'}: ${cam.lat}, ${cam.lng} (KMA Grid ${cam.weatherGrid?.nx ?? '-'}, ${cam.weatherGrid?.ny ?? '-'})</span>
          <span>${isEn ? 'Source' : '출처'}: ${escapeHtml(sourceAttributionLabel)}</span>
        </div>
      </article>

      <aside style="display:flex;flex-direction:column;gap:14px;">
        <div class="panel">
          <a class="btn btn-outline" style="width:100%;" href="${isEn ? '/en/#map' : '/#map'}">
            &larr; ${isEn ? 'Back to Interactive Map' : '실시간 카툰·별보기 지도로 돌아가기'}
          </a>
        </div>

        ${enableAffiliate ? affiliateHtml : ''}

        ${
          adsenseClientId
            ? `<div class="ad-slot" data-ad-slot="cam-detail-sidebar"><ins class="adsbygoogle" style="display:block" data-ad-client="${escapeHtml(
                adsenseClientId
              )}" data-ad-slot="0000000000" data-ad-format="auto" data-full-width-responsive="true"></ins></div>`
            : ''
        }

        <div class="panel" style="font-size:0.82rem;color:#475569;">
          <strong>${isEn ? 'Status & Attribution' : '점검 상태 및 출처 안내'}</strong>
          <p style="margin:6px 0 0;">
            ${
              isEn
                ? `Last check: ${escapeHtml(cam.lastChecked)}. Source: ${escapeHtml(
                    sourceAttributionLabel
                  )}. Weather: ${escapeHtml(weatherProvider)} & Open-Meteo 5-day night forecast.`
                : `최근 자동 점검: ${escapeHtml(cam.lastChecked)} · 출처: ${escapeHtml(
                    cam.sourceAttribution
                  )} · 기상: ${escapeHtml(weatherProvider)} 및 Open-Meteo 5일 야간 예보`
            }
          </p>
        </div>
      </aside>
    </div>

    ${recGuideBannerHtml}

    ${
      recommendedHtml
        ? `<section style="margin-top:36px;" aria-labelledby="recommended-heading">
      <h2 id="recommended-heading" class="section-heading">
        ${isEn ? '✨ Top 3 Recommended Spots (Same Region & Nearby)' : '✨ 같은 지역·주변 추천 명소 3곳'}
      </h2>
      <p class="section-desc">
        ${
          isEn
            ? 'Highest-scoring stargazing and live weather destinations to explore next.'
            : '오늘 밤 별보기 점수와 관측 조건이 좋은 주변 추천 명소를 이어서 확인해 보세요.'
        }
      </p>
      <div class="cam-grid">
        ${recommendedHtml}
      </div>
    </section>`
        : ''
    }

    <section style="margin-top:36px;" aria-labelledby="nearby-heading">
      <h2 id="nearby-heading" class="section-heading">
        ${isEn ? '4 Nearest Spots & Cameras' : '주변 가까운 거점 4곳'}
      </h2>
      <p class="section-desc">
        ${
          isEn
            ? `Compare live weather, snow, and stargazing conditions around ${escapeHtml(name)}.`
            : `${escapeHtml(name)} 인근 거점의 실시간 도로·적설·별보기 상태를 함께 확인하세요.`
        }
      </p>
      <div class="cam-grid">
        ${nearestHtml}
      </div>
    </section>
  </main>`;

  const graph = [
    {
      '@type': ['Place', 'TouristAttraction'],
      name,
      description,
      address: {
        '@type': 'PostalAddress',
        addressRegion: subRegion,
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
      additionalProperty: [
        {
          '@type': 'PropertyValue',
          name: 'Bortle Light Pollution Scale',
          value: `Bortle ${bortle} (${bortleLabel})`,
        },
        {
          '@type': 'PropertyValue',
          name: 'Tonight Stargazing Score',
          value: `${astro.tonightScore}/100`,
        },
        {
          '@type': 'PropertyValue',
          name: 'Best 5-Day Stargazing Window',
          value: isEn ? bestWindowSummaryEn : bestWindowSummaryKo,
        },
      ],
      url: canonicalUrl,
    },
  ];

  if (!isStargazingOnly && cam.streamUrl) {
    graph.push({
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
        name: sourceAttributionLabel,
      },
    });
  }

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
