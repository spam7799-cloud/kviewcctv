/**
 * src/templates/cam-page.mjs
 * 정적 SEO 거점 상세 페이지(/cam/{slug}, /en/cam/{slug}) 렌더링
 * - 실시간 기상 + Bortle 빛공해 + 5일 최적 별보기 시간대 SEO 메타 자동 생성
 * - streamType: "stargazing_only" (CCTV 없는 별보기 전용 명소) 안전 지원
 */

import { ASSET_VERSION, escapeHtml, renderLayout } from './layout.mjs';
import { getRecommendedGuideForCam } from './guide-page.mjs';
import { buildFallbackAstro } from '../../scripts/lib/astro.mjs';
import { SPOT_LOCAL_TIPS } from '../data/spot-local-tips.mjs';
import { ZH_TW_BUSAN_SPOTS } from '../data/zh-tw-busan.mjs';
import {
  evaluateSpotVerdict,
  formatKstTimestamp,
  isLiveCamera,
} from '../lib/spot-utils.mjs';

const CATEGORY_LABELS = {
  ko: { road: '도로·고개', ski: '스키장', mountain: '산악·설경', coast: '동해안·해변' },
  en: { road: 'Road & Pass', ski: 'Ski Resort', mountain: 'Mountain & Snow', coast: 'East Coast Beach' },
};

export function renderCamPage({
  lang = 'ko',
  cam,
  weather,
  nearestCameras,
  nearestLiveCameras = [],
  recommendedSpots = [],
  weatherById,
  weatherUpdatedAt = '',
  onlineCount,
  liveCount = null,
  totalCount,
  siteUrl,
  adsenseClientId = '',
  enableAffiliate = false,
  affiliates = null,
}) {
  const isEn = lang === 'en';
  const siteBrand = 'Kviewmap';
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

  const hasZhTw = Boolean(ZH_TW_BUSAN_SPOTS[cam.slug]);
  const zhTwUrl = `${siteUrl}/zh-tw/cam/${cam.slug}/`;
  const alternates = cam.isFeaturedEn
    ? [
        { hreflang: 'ko', href: koUrl },
        { hreflang: 'en', href: enUrl },
        ...(hasZhTw ? [{ hreflang: 'zh-Hant', href: zhTwUrl }] : []),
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

  const verdictInfo = evaluateSpotVerdict(cam, { ...(weather || {}), astro }, lang);
  const astroObsTip = verdictInfo.starVerdict;
  const updatedTimeStr = formatKstTimestamp(weatherUpdatedAt || weather?.updatedAt || cam.lastChecked);
  const isLiveNow = isLiveCamera(cam);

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
      <p class="astro-formula-note">${
        isEn ? 'Score Formula: ' : '점수 산정 기준: '
      }${escapeHtml(verdictInfo.formulaSummary)}</p>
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
      )}" target="_blank" rel="noopener noreferrer">${
        isEn ? 'Open Live Video on Official Site' : '공식 사이트에서 실시간 영상 보기'
      } &nearr;</a>`
    : '';

  const fallbackNoticeHtml = isLiveFallback
    ? `<div class="live-fallback-banner">${
        isEn
          ? 'Live stream is currently inactive (off-season or provider schedule). Showing live KMA weather & stargazing data.'
          : '현재 라이브가 비활성 상태입니다(시즌/기관 사정). 기상청 실황 날씨·별보기 정보로 자동 전환되었습니다.'
      }</div>`
    : '';

  // 모든 영상 소스(ITS 69대 + YouTube 라이브 + 공식 웹캠) 아래 표준 출처 바 일괄 생성
  const rawProviderKo = String(cam.sourceAttribution || '공식 기관')
    .replace(/\s*\(.+?\)\s*/g, '')
    .split('·')[0]
    .trim();
  const isYtAttr = /YouTube/i.test(rawProviderKo) || displayKind === 'live_embed';
  const cleanProviderKo = rawProviderKo
    .replace(/\s*공식\s*YouTube\s*라이브\s*/gi, '')
    .replace(/\s*공식\s*라이브\s*/gi, '')
    .trim() || '공식 기관';
  const providerNameEn =
    displayKind === 'its'
      ? 'MOLIT ITS'
      : /Busan Haeundae Live/i.test(rawProviderKo)
        ? 'Busan Haeundae Live'
        : /247 Seoul Live Cam/i.test(rawProviderKo)
          ? '247 Seoul Live Cam'
          : /Daily Seoul Live Camera/i.test(rawProviderKo)
            ? 'Daily Seoul Live Camera'
            : /국립부경대/.test(rawProviderKo)
              ? 'Pukyong National University'
              : /TOPIS/i.test(rawProviderKo)
                ? 'Seoul TOPIS'
                : /해양수산부/.test(rawProviderKo)
                  ? 'Ministry of Oceans & Fisheries (Coast Portal)'
                  : /부산안전ON/.test(rawProviderKo)
                    ? 'Busan Safe ON'
                  : /제주특별자치도.*교통정보센터/.test(rawProviderKo)
                    ? 'Jeju Traffic Info Center (ITS)'
                    : /제주특별자치도/.test(rawProviderKo)
                      ? 'Jeju Disaster Safety HQ'
                    : /하이원/.test(rawProviderKo)
                      ? 'High1 Resort'
                      : /휘닉스/.test(rawProviderKo)
                        ? 'Phoenix Pyeongchang'
                        : /웰리힐리/.test(rawProviderKo)
                          ? 'Welli Hilli Park'
                          : /비발디/.test(rawProviderKo)
                            ? 'Vivaldi Park'
                            : /엘리시안/.test(rawProviderKo)
                              ? 'Elysian Gangchon'
                              : String(sourceAttributionLabel || 'Official Provider')
                                  .replace(/Official YouTube Live|Official Live|Official Webcam|Official/gi, '')
                                  .split('·')[0]
                                  .trim() || 'Official Provider';
  const sourceLinkUrl =
    displayKind === 'its'
      ? ''
      : cam.officialUrl && /youtube\.com/i.test(cam.officialUrl)
        ? cam.officialUrl
        : cam.liveUrl ||
          cam.officialUrl ||
          (cam.embedId ? `https://www.youtube.com/watch?v=${cam.embedId}` : '');

  const attributionBarHtml = isStargazingOnly
    ? ''
    : displayKind === 'its'
      ? `<div class="player-attribution-bar">
          <span>${isEn ? 'Source: MOLIT ITS' : '출처: 국토교통부 ITS'}</span>
        </div>`
      : `<div class="player-attribution-bar">
          <span>${
            isEn
              ? `Source: ${escapeHtml(providerNameEn)} ${isYtAttr ? 'Official YouTube Live' : 'Official Live'}`
              : `출처: ${escapeHtml(cleanProviderKo)} ${isYtAttr ? '공식 YouTube 라이브' : '공식 라이브'}`
          }</span>
          ${
            sourceLinkUrl
              ? `<a href="${escapeHtml(
                  sourceLinkUrl
                )}" target="_blank" rel="noopener noreferrer">${
                  isEn ? 'Watch on Source' : '원문 보기'
                } &nearr;</a>`
              : ''
          }
        </div>`;

  const viewerHintText = cam.viewerHint
    ? isEn
      ? cam.viewerHint.en || ''
      : cam.viewerHint.ko || ''
    : '';
  const viewerHintHtml = viewerHintText
    ? `<p class="viewer-hint-note">💡 ${escapeHtml(viewerHintText)}</p>`
    : '';

  const nearestLiveHtml =
    Array.isArray(nearestLiveCameras) && nearestLiveCameras.length > 0
      ? `<div class="nearest-live-box">
          <div class="nearest-live-title">📹 ${
            isEn ? 'Nearest Online LIVE CCTVs' : '가장 가까운 정상 LIVE CCTV'
          }</div>
          <div class="nearest-live-list">
            ${nearestLiveCameras
              .slice(0, 3)
              .map((nc) => {
                const nhref = isEn && nc.isFeaturedEn ? `/en/cam/${nc.slug}/` : `/cam/${nc.slug}/`;
                const nname = isEn ? nc.titleEn : nc.titleKo;
                const dist = Number.isFinite(Number(nc.distanceKm)) ? ` (${nc.distanceKm}km)` : '';
                return `<a class="nearest-live-chip" href="${escapeHtml(nhref)}">🟢 ${escapeHtml(nname)}${escapeHtml(dist)} &rarr;</a>`;
              })
              .join('')}
          </div>
        </div>`
      : '';

  const playerBlockHtml = isStargazingOnly
    ? `<div class="player-shell">
        <div class="stargazing-only-hero">
          <div style="font-size:1.85rem;">📷</div>
          <h3>${
            isEn
              ? `No Live Video · Weather & Stargazing Spot (Bortle ${bortle})`
              : `영상 없음 · 실시간 날씨·별보기 관측 거점 (Bortle ${bortle})`
          }</h3>
          ${fallbackNoticeHtml}
          <p>${
            isEn
              ? `This point tracks live KMA weather, snow, cloud cover, and lunar illumination without an inline CCTV stream.`
              : `이 거점은 실시간 CCTV 영상이 제공되지 않는 기상·별보기 관측 지점입니다. 아래 가장 가까운 정상 LIVE CCTV와 기상청 실황을 함께 확인하세요.`
          }</p>
          ${nearestLiveHtml}
          ${
            (cam.officialUrl || cam.liveUrl) && isLiveFallback
              ? `<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px;">
                  <a class="btn btn-outline" href="${escapeHtml(
                    cam.officialUrl || cam.liveUrl
                  )}" target="_blank" rel="noopener noreferrer">${
                    isEn ? 'Watch Live Video on YouTube' : 'YouTube에서 실시간 영상 보기'
                  } &nearr;</a>
                  ${
                    cam.backupOfficialUrl
                      ? `<a class="btn btn-outline" href="${escapeHtml(
                          cam.backupOfficialUrl
                        )}" target="_blank" rel="noopener noreferrer">${
                          isEn
                            ? escapeHtml(cam.backupProviderEn || 'Official Backup CCTV')
                            : `${escapeHtml(cam.backupProviderKo || '공식 백업 CCTV')} 보기`
                        } &nearr;</a>`
                      : ''
                  }
                </div>`
              : cam.officialUrl && !isLiveFallback
                ? `<a class="btn btn-outline" style="margin-top:8px;" href="${escapeHtml(
                    cam.officialUrl
                  )}" target="_blank" rel="noopener noreferrer">${
                    isEn ? 'Open Live Video on Official Site' : '공식 사이트에서 실시간 영상 보기'
                  } &nearr;</a>`
                : ''
          }
        </div>
      </div>`
    : isOfficialLink
      ? `<div class="player-shell">
          <div class="stargazing-only-hero">
            <div style="font-size:2.1rem;">🔗</div>
            <h3>${
              isEn
                ? 'Official Public / Resort Live Webcam'
                : '공식 기관·리조트 실시간 웹캠'
            }</h3>
            <p>${
              isEn
                ? 'To respect official embed policies, view the live video directly on the provider website below while checking live KMA weather and forecasts here.'
                : '공식 기관·리조트의 외부 임베드 정책을 준수해 공식 사이트로 바로 연결합니다. 실시간 기상청 날씨·풍속·예보는 이 페이지에서 함께 확인하세요.'
            }</p>
            ${officialLinkBtn}
            ${viewerHintHtml}
          </div>
        </div>
        ${attributionBarHtml}`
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
        data-embed-channel-id="${escapeHtml(cam.embedChannelId || '')}"
        data-bortle="${bortle}"
        data-title="${escapeHtml(name)}"
        data-lang="${lang}"
      >
        <div class="player-fallback">
          <p>${
            canInline
              ? isEn
                ? 'Click below to load the live video stream on demand (saves mobile data & boosts page speed).'
                : '모바일 데이터와 로딩 속도 보호를 위해 버튼을 누르면 실시간 영상이 로드됩니다.'
              : isEn
                ? 'This camera streams on its official provider website for security & compatibility.'
                : '브라우저 보안(HTTPS) 및 공식 사이트 정책상 공식 실시간 페이지에서 시청할 수 있습니다.'
          }</p>
          <button id="load-stream-btn" type="button" class="btn btn-primary">
            ▶ ${escapeHtml(playButtonLabel)}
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
    : `<section class="spot-local-tips spot-local-tips--pending" aria-label="${
        isEn ? 'Parking, Access & Gear' : '주차 · 접근 · 준비물 안내'
      }">
        <h2 class="spot-local-tips-title">🧭 ${
          isEn ? 'Parking, Access & Preparation' : '주차 · 접근 · 준비물 안내'
        }</h2>
        <ul class="spot-local-tips-list">
          <li><strong>${isEn ? 'Parking / Access' : '주차·접근로'}:</strong> ${
            isEn ? '[Verification Needed] Please check official local maps before visiting.' : '[확인 필요] 현장 주차·접근 여부는 방문 전 공식 안내를 확인하세요.'
          }</li>
          <li><strong>${isEn ? 'Recommended Gear' : '준비물·복장'}:</strong> ${
            isEn ? '[Verification Needed] Dress according to live temperature and wind above.' : '[확인 필요] 상단 실시간 기온·풍속·강수 여부에 맞춰 복장을 준비하세요.'
          }</li>
        </ul>
      </section>`;

  // 현장 팁이 보강된 주요 거점(23곳)에 FAQ 3문 3답 아코디언 + FAQPage JSON-LD 자동 생성
  const faqItems = localTip
    ? isEn
      ? [
          {
            q: `What should I check if the live video for ${name} is temporarily unavailable?`,
            a: isStargazingOnly
              ? `${name} is operated as a live weather and stargazing spot rather than a road CCTV. Use the KMA current weather card (temperature, wind, precipitation), the 5-day hourly cloud-cover slider, and the 4 nearest live cameras below.`
              : `If the external stream pauses for maintenance or seasonal reasons, refresh or click Reconnect first. Even without video, this page continuously updates KMA live weather, 5-day night forecasts, and 4 nearby live cameras.`,
          },
          {
            q: `When is the best season to visit ${name}, and what are the key parking or access tips?`,
            a: `${seasonText ? `Recommended season: ${seasonText}. ` : ''}${localTip.points[1] || localTip.points[0]}`,
          },
          {
            q:
              cam.category === 'road'
                ? `How can I judge winter road icing and weather safety around ${name}?`
                : `How should I read the stargazing score and Bortle ${bortle} rating for ${name}?`,
            a:
              cam.category === 'road'
                ? `Check both the live road surface and the current temperature/precipitation above. When temperatures hover near 0°C with snow or fog, black ice forms rapidly on bridges and passes. ${localTip.points[0]}`
                : `${name} has a Bortle ${bortle} (${bortleLabel}) night-sky rating, with tonight's average score at ${astro.tonightScore}/100. Use the 5-day slider to target hours with under 20% cloud cover and moonset (low moonlight) for the sharpest views.`,
          },
        ]
      : [
          {
            q: `${name}의 실시간 영상이 보이지 않을 때는 어떻게 확인하나요?`,
            a: isStargazingOnly
              ? `${name}은 실시간 기상·별보기 전용 거점으로 운영됩니다. 상단의 기상청 실시간 기온·풍속·강수 정보와 향후 5일 야간 구름량 슬라이더, 하단의 주변 가까운 CCTV 4곳을 함께 확인하시면 현장 상황을 정확히 파악할 수 있습니다.`
              : `기관 점검이나 일시적 네트워크 오류로 영상이 끊길 경우 '다시 연결' 버튼을 누르거나 공식 출처 링크를 이용해 주세요. 영상이 잠시 중단되어도 기상청 실황(기온·풍속·적설)과 5일 예보, 주변 카메라 4곳은 2시간 주기로 계속 갱신됩니다.`,
          },
          {
            q: `${name} 방문에 가장 좋은 시기·시간대와 주차 및 접근 팁은 무엇인가요?`,
            a: `${seasonText ? `추천 시즌은 ${seasonText}입니다. ` : ''}${localTip.points[1] || localTip.points[0]}`,
          },
          {
            q:
              cam.category === 'road'
                ? `${name} 구간의 겨울철 결빙·폭설 주의 여부는 어떻게 판단하나요?`
                : `${name}의 오늘 밤 별보기 점수와 Bortle ${bortle} 등급은 어떻게 해석하나요?`,
            a:
              cam.category === 'road'
                ? `실시간 CCTV 노면 상태와 현재 기온·강수량을 함께 확인하세요. 기온이 0°C 전후이거나 눈·안개가 낀 새벽 시간대는 블랙아이스 위험이 높습니다. ${localTip.points[0]}`
                : `${name}의 빛공해 등급은 Bortle ${bortle}(${bortleLabel})이며 오늘 밤 평균 별보기 점수는 ${astro.tonightScore}점입니다. 5일 예보 슬라이더에서 구름량 20% 이하이면서 월몰(달 없음) 시간대를 고르면 가장 선명한 밤하늘을 볼 수 있습니다.`,
          },
        ]
    : [];

  const faqSectionHtml = faqItems.length
    ? `<section class="spot-faq" aria-labelledby="spot-faq-heading">
        <h2 id="spot-faq-heading" class="spot-faq-title">❓ ${
          isEn ? `Frequently Asked Questions about ${escapeHtml(name)}` : `${escapeHtml(name)} 자주 묻는 질문 (FAQ)`
        }</h2>
        <div class="spot-faq-list">
          ${faqItems
            .map(
              (item, idx) => `<details class="spot-faq-item"${idx === 0 ? ' open' : ''}>
            <summary>${escapeHtml(item.q)}</summary>
            <p>${escapeHtml(item.a)}</p>
          </details>`
            )
            .join('')}
        </div>
      </section>`
    : '';

  const bodyHtml = `
  <main class="container">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="${isEn ? '/en/' : '/'}">${isEn ? 'Kviewmap Korea Map' : 'Kviewmap 실시간 지도'}</a>
      <span>/</span>
      <span>${escapeHtml(catLabel)}</span>
      <span>/</span>
      <span>${escapeHtml(name)}</span>
    </nav>

    <div class="detail-layout">
      <article class="panel">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:10px;">
          <span class="badge ${
            isLiveNow
              ? isLiveEmbed
                ? 'badge--live'
                : 'badge--online'
              : isOfficialLink
                ? 'badge--link'
                : 'badge--spot'
          }">
            ${
              isLiveNow
                ? isLiveEmbed
                  ? isEn
                    ? 'LIVE CAM · Official Live'
                    : 'LIVE 영상 · 공식 라이브'
                  : isEn
                    ? 'LIVE CAM · Road CCTV'
                    : 'LIVE 영상 · 도로 CCTV'
                : isOfficialLink
                  ? isEn
                    ? 'Official Webcam'
                    : '공식 웹캠 링크'
                  : isEn
                    ? 'No Video · Weather'
                    : '영상 없음 · 기상·별보기'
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
          <button type="button" class="fav-toggle-btn" data-fav-slug="${escapeHtml(
            cam.slug
          )}" data-fav-lang="${lang}" aria-pressed="false" style="margin-left:auto;">${
            isEn ? '☆ Save Spot' : '☆ 즐겨찾기'
          }</button>
        </div>

        <h1 class="detail-h1">${escapeHtml(name)}</h1>

        <!-- 1. Quick Verdict -->
        <section class="verdict-hero-box verdict-tone--${verdictInfo.tone}" aria-label="${
          isEn ? 'Quick Verdict' : '한 줄 결론'
        }">
          <div class="verdict-hero-label">${isEn ? 'Quick Verdict' : '지금 가도 될까? 한 줄 결론'}</div>
          <p class="verdict-hero-text">${escapeHtml(verdictInfo.verdict)}</p>
          ${
            verdictInfo.roadDisclaimer
              ? `<p class="verdict-hero-disclaimer">⚠️ ${escapeHtml(verdictInfo.roadDisclaimer)}</p>`
              : ''
          }
        </section>

        <p class="detail-summary">${escapeHtml(description)}</p>

        <!-- 2. Click-to-Load Player or Nearest Online LIVE CCTVs -->
        ${playerBlockHtml}
        ${!isStargazingOnly && !isOfficialLink ? attributionBarHtml : ''}

        <!-- 3. Current Weather & 5-Day Stargazing Forecast -->
        <section class="weather-box" style="margin-top:16px;" aria-label="${isEn ? 'Current Weather' : '현재 기상 정보'}">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
            <strong>${isEn ? `Current Weather · ${escapeHtml(condStr)}` : `실시간 기상 요약 · ${escapeHtml(condStr)}`}</strong>
            <span style="font-size:0.78rem;color:#64748b;">${isEn ? 'Source' : '출처'}: ${escapeHtml(weatherProvider)} · ${isEn ? 'Updated' : '갱신'}: ${escapeHtml(updatedTimeStr)}</span>
          </div>
          <div class="weather-grid weather-grid--four">
            <div class="weather-stat"><span class="label">${isEn ? 'Temp' : '기온'}</span><span class="value">${escapeHtml(tempStr)}</span></div>
            <div class="weather-stat"><span class="label">${isEn ? 'Feels Like' : '체감온도'}</span><span class="value">${escapeHtml(feelsStr)}</span></div>
            <div class="weather-stat"><span class="label">${isEn ? 'Wind' : '풍속'}</span><span class="value">${escapeHtml(windStr)}</span></div>
            <div class="weather-stat"><span class="label">${isEn ? 'Precip / Snow' : '강수·적설'}</span><span class="value">${escapeHtml(precipStr)}</span></div>
          </div>
          ${
            cam.region === 'busan'
              ? isEn
                ? `<div class="outfit-sns-row" aria-label="Live street outfits search">
                    <a class="outfit-sns-chip" href="https://www.threads.net/search?q=Busan+weather" target="_blank" rel="noopener noreferrer">👕 Check Live Street Outfits (Threads &nearr;)</a>
                  </div>`
                : `<div class="outfit-sns-row" aria-label="실시간 현장 옷차림 검색">
                    <a class="outfit-sns-chip" href="https://www.threads.net/search?q=%EB%B6%80%EC%82%B0%EB%82%A0%EC%94%A8" target="_blank" rel="noopener noreferrer">👕 실시간 현장 옷차림 보기 (Threads &nearr;)</a>
                    <a class="outfit-sns-chip outfit-sns-chip--sub" href="https://www.instagram.com/explore/tags/%EB%B6%80%EC%82%B0%EB%82%A0%EC%94%A8/" target="_blank" rel="noopener noreferrer">📸 인스타그램 &nearr;</a>
                  </div>`
              : ''
          }
        </section>

        ${astroSectionHtml}

        ${
          (() => {
            const isValidUrl = (u) => /^https:\/\/.+/.test(String(u || '').trim()) && !String(u || '').includes('REPLACE_');
            if (!isEn) return '';
            const spotAff = affiliates?.spots?.[cam.slug];
            const gangwonAff = cam.region === 'gangwon' ? affiliates?.common?.gangwon_common?.[0] : null;
            const item = isValidUrl(spotAff?.url) ? spotAff : isValidUrl(gangwonAff?.url) ? gangwonAff : null;
            if (!item) return '';
            return `
        <section class="kkday-rec-card" aria-label="${escapeHtml(item.titleEn || 'KKday Recommended')}">
          <div class="kkday-rec-body">
            <span class="kkday-rec-badge">${escapeHtml(item.badgeEn || 'KKday Recommended')}</span>
            <h2 class="kkday-rec-title">${escapeHtml(item.titleEn)}</h2>
            <p class="kkday-rec-desc">${escapeHtml(item.descEn || '')}</p>
          </div>
          <div class="kkday-rec-actions">
            <a class="kkday-rec-btn" href="${escapeHtml(item.url)}" target="_blank" rel="sponsored noopener noreferrer">
              ${escapeHtml(item.ctaEn || 'Book on KKday')} &nearr;
            </a>
          </div>
          <p class="kkday-rec-note">※ Booking via this link helps support our server costs at no extra cost to you.</p>
        </section>`;
          })()
        }

        ${localTipsHtml}

        ${faqSectionHtml}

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

  const hasInlineVideo =
    !isStargazingOnly &&
    Boolean(cam.streamUrl) &&
    (cam.sourceType === 'hls' || cam.sourceType === 'youtube' || cam.playbackSupport === 'inline');

  if (hasInlineVideo) {
    const defaultThumbUrl = `${siteUrl}/assets/kviewmap-video-thumb.png`;
    const thumbnailUrl = cam.embedId
      ? [`https://i.ytimg.com/vi/${cam.embedId}/hqdefault.jpg`, defaultThumbUrl]
      : [defaultThumbUrl];
    const uploadDate = cam.lastChecked || new Date().toISOString();

    graph.push({
      '@type': 'VideoObject',
      name: title,
      description,
      thumbnailUrl,
      uploadDate,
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

  if (faqItems.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqItems.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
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
    liveCount,
    totalCount,
    switchLangHref,
    extraLangLinks: hasZhTw ? [{ label: '繁體中文', href: `/zh-tw/cam/${cam.slug}/` }] : [],
    adsenseClientId,
    bodyHtml,
    extraScripts: `<script src="/assets/cam-player.js?v=${ASSET_VERSION}" defer></script>`,
  });
}
