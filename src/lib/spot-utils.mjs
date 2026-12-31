/**
 * src/lib/spot-utils.mjs
 *
 * Kviewmap v2.0 단일 소스(Single Source of Truth) 유틸리티
 * 1) 거점 수 · LIVE 수 단일 집계 (KO/EN/ZH-TW 전역 일치)
 * 2) 별보기 점수 공식 투명화 및 한 줄 결론 단일 판정
 * 3) 숫자 ID 전용 URL(13개) → 설명형 슬러그 변환 및 301 리다이렉트 규칙
 */

export const LEGACY_NUMERIC_SLUG_MAP = {
  '1': 'donghae-gujeong-1-bridge',
  '1-2': 'yeongdong-hyeoncheon-1-bridge',
  '4': 'jungang-wonchang-4-bridge',
  '61': 'seoul-yangyang-seomyeon-6-tunnel',
  '18': 'seoul-yangyang-bukbang-1-tunnel',
  '32': 'seoul-yangyang-bukbang-3-tunnel',
  '115115': 'seoul-yangyang-inje-yangyang-tunnel-115',
  '2': 'donghae-songrim-2-bridge',
  '2-2': 'donghae-gangdong-2-bridge',
  '1-3': 'seoul-yangyang-haengchon-1-bridge',
  '1-4': 'yeongdong-saemal-1',
  '2-3': 'jungang-worun-2-bridge',
  '4-2': 'jungang-geumdae-4-bridge',
};

export const LEGACY_EN_NUMERIC_SLUGS = new Set(['115115']);

export function resolveCanonicalSlug(slug) {
  const key = String(slug || '').trim();
  return LEGACY_NUMERIC_SLUG_MAP[key] || key;
}

export function getDisplayKind(cam) {
  if (!cam) return 'weather_spot';
  if (cam.displayKind) return cam.displayKind;
  if (cam.sourceKind) return cam.sourceKind;
  if (cam.hasLiveVideo || cam.playbackSupport === 'inline') return 'its';
  return 'weather_spot';
}

/**
 * LIVE 배지 ON/OFF 판정 (클라이언트 영상 재생 여부와 완전 분리, 헬스체크 결과 기준)
 */
export function isLiveCamera(cam) {
  if (!cam || cam.status !== 'online') return false;
  if (cam.liveHealthStatus === 'offline' || cam.liveHealthStatus === 'embed_blocked') {
    return false;
  }
  const kind = getDisplayKind(cam);
  return kind === 'its' || kind === 'live_embed';
}

/**
 * 공식 외부 웹캠 링크 포함 영상 제공 여부
 */
export function hasVideoSource(cam) {
  if (!cam || cam.status !== 'online') return false;
  const kind = getDisplayKind(cam);
  if (kind === 'its' || kind === 'live_embed') return isLiveCamera(cam);
  if (kind === 'official_link') {
    return cam.liveHealthStatus !== 'offline';
  }
  return false;
}

/**
 * 전국 거점 수 · LIVE 수 단일 집계 헬퍼
 * 모든 템플릿(홈/헤더/거점 목록/상세/가이드/맵 JS)이 이 숫자를 동일하게 참조한다.
 */
export function computeSiteCounts(cameras = []) {
  const list = Array.isArray(cameras) ? cameras : [];
  let onlineCount = 0;
  let itsCount = 0;
  let liveEmbedCount = 0;
  let officialLinkCount = 0;
  let weatherSpotCount = 0;
  let liveVideoCount = 0;

  for (const c of list) {
    if (c.status === 'online') onlineCount += 1;
    const kind = getDisplayKind(c);
    if (c.status === 'online') {
      if (kind === 'its') itsCount += 1;
      else if (kind === 'live_embed') liveEmbedCount += 1;
      else if (kind === 'official_link') officialLinkCount += 1;
      else weatherSpotCount += 1;
    }
    if (isLiveCamera(c)) liveVideoCount += 1;
  }

  return {
    totalCount: list.length,
    onlineCount,
    liveVideoCount,
    itsCount,
    liveEmbedCount,
    officialLinkCount,
    weatherSpotCount,
    liveTotalCount: itsCount + liveEmbedCount + officialLinkCount,
  };
}

/**
 * KST(UTC+9) 기준 갱신 시각 문자열 포맷팅
 */
export function formatKstTimestamp(isoStr) {
  if (!isoStr) return '-';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return String(isoStr).slice(0, 16);
  const kst = new Date(d.getTime() + 9 * 60 * 60 * 1000);
  const yyyy = kst.getUTCFullYear();
  const mm = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(kst.getUTCDate()).padStart(2, '0');
  const hh = String(kst.getUTCHours()).padStart(2, '0');
  const min = String(kst.getUTCMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min} KST`;
}

/**
 * 별보기 점수 공식 가중치 메타데이터 (scripts/lib/astro.mjs 계산식과 100% 일치)
 */
export const STARGAZING_FORMULA_WEIGHTS = {
  ko: '구름량 45% + 빛공해(Bortle) 25% + 달 밝기 20% + 습도·풍속 10% (강수 시 −7~−28점 감점)',
  en: 'Cloud Cover 45% + Light Pollution (Bortle) 25% + Moon Brightness 20% + Humidity & Wind 10% (Precip penalty −7 to −28)',
  zhTw: '雲量 45% + 光害(Bortle) 25% + 月亮亮度 20% + 濕度與風速 10%（降雨雪扣 7~28 分）',
};

export const ROAD_DISCLAIMER = {
  ko: '참고용 정보이며 출발 전 공식 교통정보를 확인하세요.',
  en: 'For reference only. Please check official traffic updates before departure.',
  zhTw: '僅供參考，出發前請確認官方即時交通資訊。',
};

/**
 * 단일 판정 함수: 거점별 '지금 가도 될까?' 한 줄 결론 + 별보기 판정 + 도로 주의 여부
 * 점수와 문구가 항상 동일한 규칙에서 나오므로 서로 모순되지 않는다.
 */
export function evaluateSpotVerdict(cam, weather, lang = 'ko') {
  const isEn = lang === 'en';
  const isZh = lang === 'zh-tw';
  const w = weather || {};
  const temp = Number.isFinite(Number(w.tempC)) ? Number(w.tempC) : null;
  const wind = Number.isFinite(Number(w.windMs)) ? Number(w.windMs) : null;
  const precipMm = Number(w.precipMm || 0);
  const snowCm = Number(w.snowfallCm || 0);
  const pType = String(w.precipTypeKo || '');
  const hasSnow = snowCm > 0 || pType.includes('눈') || pType.includes('진눈깨비') || w.icon === 'snow';
  const hasRain = !hasSnow && (precipMm > 0 || pType.includes('비') || w.icon === 'rain');
  const hasFog = w.icon === 'fog';
  const astro = w.astro || null;
  const starScore = astro && Number.isFinite(Number(astro.tonightScore)) ? Number(astro.tonightScore) : null;
  const nightCloud = astro && Number.isFinite(Number(astro.tonightCloudPct)) ? Number(astro.tonightCloudPct) : null;
  const moonPct = astro && Number.isFinite(Number(astro.moonPct)) ? Number(astro.moonPct) : null;

  // 1) 별보기 점수 기반 단일 판정 문구 (astro.mjs 기준: >=82 최적, >=66 좋음, >=48 보통, <48 흐림)
  let starVerdictKo = '기상 예보를 불러오는 중입니다.';
  let starVerdictEn = 'Loading night-sky forecast.';
  let starVerdictZh = '正在載入夜間觀星預報。';
  let starTone = 'neutral';

  if (starScore !== null) {
    if (starScore >= 82) {
      starTone = 'good';
      starVerdictKo = `오늘 밤 별보기 최적(${starScore}점) · 구름 ${nightCloud ?? '-'}%, 달 밝기 ${moonPct ?? '-'}%로 은하수·별사진 출사에 좋습니다.`;
      starVerdictEn = `Prime stargazing tonight (${starScore}/100) — ${nightCloud ?? '-'}% clouds, ${moonPct ?? '-'}% moon. Great for Milky Way & astrophotography.`;
      starVerdictZh = `今晚極適合觀星（${starScore}分）· 雲量 ${nightCloud ?? '-'}%、月亮亮度 ${moonPct ?? '-'}%。`;
    } else if (starScore >= 66) {
      starTone = 'good';
      starVerdictKo = `오늘 밤 별보기 좋음(${starScore}점) · ${
        moonPct !== null && moonPct >= 70
          ? '달빛이 밝아 은하수보다 밝은 별자리·행성 관측에 적합합니다.'
          : '구름이 적어 별자리 관측하기 좋은 조건입니다.'
      }`;
      starVerdictEn = `Good stargazing tonight (${starScore}/100) — ${
        moonPct !== null && moonPct >= 70
          ? 'bright moonlight favors constellations and planets over the Milky Way.'
          : 'low clouds offer clear constellation views.'
      }`;
      starVerdictZh = `今晚觀星條件良好（${starScore}分）· 雲量偏低，適合欣賞星空。`;
    } else if (starScore >= 48) {
      starTone = 'warn';
      starVerdictKo = `오늘 밤 별보기 보통(${starScore}점) · 구름(${nightCloud ?? '-'}%)이나 달빛 영향을 받으니 5일 슬라이더에서 구름 걷히는 시각을 노리세요.`;
      starVerdictEn = `Fair stargazing tonight (${starScore}/100) — clouds (${nightCloud ?? '-'}%) or moonlight limit clarity; check the 5-day slider for clearer hours.`;
      starVerdictZh = `今晚觀星條件普通（${starScore}分）· 受雲量或月光影響，建議參考 5 日預報挑選雲散時段。`;
    } else {
      starTone = 'bad';
      starVerdictKo = `오늘 밤 별보기 어려움(${starScore}점) · 구름(${nightCloud ?? '-'}%) 또는 빛공해 영향이 큽니다. 다른 날짜나 Bortle 1~2 성지를 확인하세요.`;
      starVerdictEn = `Poor stargazing tonight (${starScore}/100) — high cloud cover (${nightCloud ?? '-'}%) or light pollution. Check another date or Bortle 1–2 spots.`;
      starVerdictZh = `今晚不適合觀星（${starScore}分）· 雲量（${nightCloud ?? '-'}%）或光害偏高，建議改日或查看暗空景點。`;
    }
  }

  // 2) 거점 성격별 '지금 가도 될까?' 한 줄 결론
  const isRoad = cam?.category === 'road';
  const isStarSpot = Boolean(cam?.stargazingSpot);
  const isStrongWind = wind !== null && wind >= 9;
  const isFreezing = temp !== null && temp <= 1;
  const needsRoadDisclaimer = isRoad || hasSnow || (isFreezing && (hasRain || hasFog));

  let tone = 'good';
  let verdictKo = '';
  let verdictEn = '';
  let verdictZh = '';

  if (isStarSpot && starScore !== null) {
    tone = starTone;
    verdictKo = starVerdictKo;
    verdictEn = starVerdictEn;
    verdictZh = starVerdictZh;
  } else if (hasSnow) {
    tone = 'bad';
    verdictKo = isRoad
      ? `현재 눈·적설 감지(${temp !== null ? `${temp}°C` : '영하권'}) — 노면 결빙과 감속 운행에 주의하세요.`
      : `현재 눈이 내리고 있습니다(${temp !== null ? `${temp}°C` : ''}) — 방한·미끄럼 대비 후 이동하세요.`;
    verdictEn = isRoad
      ? `Active snow detected (${temp !== null ? `${temp}°C` : 'near freezing'}) — watch for icy pavement and slow down.`
      : `Snowing now (${temp !== null ? `${temp}°C` : ''}) — pack winter traction and warm layers.`;
    verdictZh = `目前偵測到降雪（${temp !== null ? `${temp}°C` : ''}）— 請留意路面結冰與保暖防滑。`;
  } else if (isRoad && isFreezing && (hasRain || hasFog)) {
    tone = 'bad';
    verdictKo = `기온 ${temp}°C · ${hasFog ? '안개' : '강수'} 감지 — 교량·터널 출구 블랙아이스 위험이 높습니다.`;
    verdictEn = `Temp ${temp}°C with ${hasFog ? 'fog' : 'rain'} — high black-ice risk on bridges and pass exits.`;
    verdictZh = `氣溫 ${temp}°C 伴隨${hasFog ? '起霧' : '降雨'} — 橋梁與隧道口路面結冰風險高。`;
  } else if (isStrongWind) {
    tone = 'warn';
    verdictKo = `강풍 주의(풍속 ${wind}m/s${temp !== null ? `, 기온 ${temp}°C` : ''}) — 체감온도가 낮고 케이블카·야외 활동이 제한될 수 있습니다.`;
    verdictEn = `Strong wind advisory (${wind} m/s${temp !== null ? `, ${temp}°C` : ''}) — outdoor rides/cable cars may be affected; wear windproof layers.`;
    verdictZh = `強風注意（風速 ${wind} m/s${temp !== null ? `、氣溫 ${temp}°C` : ''}）— 體感偏冷，纜車或戶外活動可能受影響。`;
  } else if (hasRain) {
    tone = 'warn';
    verdictKo = `현재 비 감지(${precipMm > 0 ? `${precipMm}mm` : '강수'}) — 우산·방수 겉옷을 챙기고 노면 미끄럼에 주의하세요.`;
    verdictEn = `Rain detected (${precipMm > 0 ? `${precipMm} mm` : 'wet'}) — bring rain gear and watch slippery paths.`;
    verdictZh = `目前降雨中（${precipMm > 0 ? `${precipMm} mm` : '有雨'}）— 建議攜帶雨具並留意路面濕滑。`;
  } else if (hasFog) {
    tone = 'warn';
    verdictKo = `안개·시정 저하 주의${temp !== null ? `(${temp}°C)` : ''} — 전망·야경 시야가 제한될 수 있습니다.`;
    verdictEn = `Fog / reduced visibility${temp !== null ? ` (${temp}°C)` : ''} — scenic views may be partially obscured.`;
    verdictZh = `目前起霧能見度較低${temp !== null ? `（${temp}°C）` : ''} — 展望台或海景視野可能受限。`;
  } else if (isRoad && isFreezing) {
    tone = 'warn';
    verdictKo = `강수 없으나 영하권(${temp}°C) — 그늘진 고갯길·새벽 노면 결빙에 유의하세요.`;
    verdictEn = `Dry but freezing (${temp}°C) — watch for shaded frost and early-morning ice.`;
    verdictZh = `雖無降雨但氣溫偏低（${temp}°C）— 請留意山路背陰處結霜。`;
  } else {
    tone = 'good';
    verdictKo = `현재 강수 없음${temp !== null ? `(${temp}°C` : ''}${wind !== null ? `, 풍속 ${wind}m/s)` : temp !== null ? ')' : ''} — 이동·방문하기 무난한 날씨입니다.`;
    verdictEn = `Clear / no precipitation${temp !== null ? ` (${temp}°C` : ''}${wind !== null ? `, wind ${wind} m/s)` : temp !== null ? ')' : ''} — good conditions to visit.`;
    verdictZh = `目前無降雨${temp !== null ? `（${temp}°C` : ''}${wind !== null ? `、風速 ${wind} m/s）` : temp !== null ? '）' : ''} — 天氣穩定適合前往。`;
  }

  return {
    tone,
    verdict: isZh ? verdictZh : isEn ? verdictEn : verdictKo,
    starVerdict: isZh ? starVerdictZh : isEn ? starVerdictEn : starVerdictKo,
    starScore,
    starTone,
    needsRoadDisclaimer,
    roadDisclaimer: needsRoadDisclaimer
      ? isZh
        ? ROAD_DISCLAIMER.zhTw
        : isEn
          ? ROAD_DISCLAIMER.en
          : ROAD_DISCLAIMER.ko
      : '',
    formulaSummary: isZh
      ? STARGAZING_FORMULA_WEIGHTS.zhTw
      : isEn
        ? STARGAZING_FORMULA_WEIGHTS.en
        : STARGAZING_FORMULA_WEIGHTS.ko,
  };
}

/**
 * 오늘의 추천 3곳 자동 선정 (실제 기상·별보기·LIVE 데이터 기반, 창작 금지)
 * 1) 오늘 밤 별보기 1위 성지
 * 2) 실시간 LIVE 영상 정상 가동 중인 대표 산악/도로/스키 거점
 * 3) 강수 없고 방문하기 좋은 대표 해변/도시 랜드마크
 */
export function pickTodaysTop3(cameras = [], weatherById = {}, lang = 'ko') {
  const isEn = lang === 'en';
  const online = cameras.filter((c) => c.status === 'online');
  const picks = [];
  const used = new Set();

  // 1) 오늘 밤 별보기 최고점 거점
  const starPool = online
    .filter((c) => c.stargazingSpot && weatherById[c.id]?.astro)
    .sort(
      (a, b) =>
        (weatherById[b.id]?.astro?.tonightScore ?? 0) -
        (weatherById[a.id]?.astro?.tonightScore ?? 0)
    );
  if (starPool[0]) {
    const c = starPool[0];
    const w = weatherById[c.id];
    const score = w?.astro?.tonightScore ?? 0;
    const cloud = w?.astro?.tonightCloudPct ?? '-';
    used.add(c.id);
    picks.push({
      cam: c,
      tag: isEn ? '✨ Top Stargazing' : '✨ 오늘 밤 별보기 1위',
      reason: isEn
        ? `Tonight score ${score}/100 · Bortle ${c.bortle ?? 2} · Night clouds ${cloud}%`
        : `오늘 밤 ${score}점 · Bortle ${c.bortle ?? 2} · 야간 구름 ${cloud}%`,
    });
  }

  // 2) 실시간 LIVE 영상이 온라인인 대표 명소/고갯길
  const livePreferredSlugs = [
    'daegwallyeong-pass',
    'balwangsan-peak-cablecar',
    'haeundae-beach',
    'banpo-hangang-park',
    'ulsanbawi-misiryeong-live',
  ];
  const livePick =
    livePreferredSlugs
      .map((slug) => online.find((c) => c.slug === slug && isLiveCamera(c) && !used.has(c.id)))
      .find(Boolean) || online.find((c) => isLiveCamera(c) && !used.has(c.id));
  if (livePick) {
    const w = weatherById[livePick.id];
    const v = evaluateSpotVerdict(livePick, w, lang);
    used.add(livePick.id);
    picks.push({
      cam: livePick,
      tag: isEn ? '📹 LIVE Video Check' : '📹 실시간 LIVE 확인',
      reason: v.verdict,
    });
  }

  // 3) 강수 없고 바람이 잔잔한 대표 관광/해변/랜드마크
  const scenicPreferredSlugs = [
    'seongsan-ilchulbong',
    'namsan-seoul-tower',
    'gwangalli-beach',
    'gyeongbokgung-palace',
    'jeongdongjin-beach',
  ];
  const scenicPool = scenicPreferredSlugs
    .map((slug) => online.find((c) => c.slug === slug && !used.has(c.id)))
    .filter(Boolean);
  const calmScenic =
    scenicPool.find((c) => {
      const w = weatherById[c.id];
      return w && Number(w.precipMm || 0) === 0 && Number(w.snowfallCm || 0) === 0;
    }) || scenicPool[0];
  if (calmScenic) {
    const w = weatherById[calmScenic.id];
    const v = evaluateSpotVerdict(calmScenic, w, lang);
    used.add(calmScenic.id);
    picks.push({
      cam: calmScenic,
      tag: isEn ? '🌤️ Clear Visit Pick' : '🌤️ 오늘 방문 추천',
      reason: v.verdict,
    });
  }

  return picks;
}
