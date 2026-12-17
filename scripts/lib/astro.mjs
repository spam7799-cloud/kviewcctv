/**
 * scripts/lib/astro.mjs
 *
 * 달 위상/조도·월출/월몰 추정, Bortle 빛공해 등급, 구름량·강수·습도 기반 별보기 점수(0~100) 및
 * 향후 5일 시간대별(20:00~04:00) 인터랙티브 슬라이더용 야간 예보 계산 모듈 (외부 의존성 0개)
 */

const SYNODIC_MONTH_DAYS = 29.530588853;
const KNOWN_NEW_MOON_UTC = Date.UTC(2000, 0, 6, 18, 14, 0);

const DAY_NAMES_KO = ['일', '월', '화', '수', '목', '금', '토'];
const DAY_NAMES_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * 특정 날짜(Date)의 달 위상, 조도(0~100%), 월령 비율(0~1)을 계산한다.
 */
export function getMoonPhase(date = new Date()) {
  const daysSince = (date.getTime() - KNOWN_NEW_MOON_UTC) / 86400000;
  const age = ((daysSince % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) % SYNODIC_MONTH_DAYS;
  const fraction = age / SYNODIC_MONTH_DAYS;
  const illuminationPct = Math.round(((1 - Math.cos(2 * Math.PI * fraction)) / 2) * 100);

  let phaseKo = '초승달';
  let phaseEn = 'Waxing Crescent';
  let emoji = '🌒';

  if (fraction < 0.03 || fraction > 0.97) {
    phaseKo = '삭(그믐)';
    phaseEn = 'New Moon';
    emoji = '🌑';
  } else if (fraction < 0.22) {
    phaseKo = '초승달';
    phaseEn = 'Waxing Crescent';
    emoji = '🌒';
  } else if (fraction < 0.28) {
    phaseKo = '상현달';
    phaseEn = 'First Quarter';
    emoji = '🌓';
  } else if (fraction < 0.47) {
    phaseKo = '상현망간달';
    phaseEn = 'Waxing Gibbous';
    emoji = '🌔';
  } else if (fraction < 0.53) {
    phaseKo = '보름달';
    phaseEn = 'Full Moon';
    emoji = '🌕';
  } else if (fraction < 0.72) {
    phaseKo = '하현망간달';
    phaseEn = 'Waning Gibbous';
    emoji = '🌖';
  } else if (fraction < 0.78) {
    phaseKo = '하현달';
    phaseEn = 'Last Quarter';
    emoji = '🌗';
  } else {
    phaseKo = '그믐달';
    phaseEn = 'Waning Crescent';
    emoji = '🌘';
  }

  // 월령 기반 대략적 월출/월몰 시각(KST): 남중 ≈ (12 + fraction * 24) % 24
  const transitHour = (12 + fraction * 24) % 24;
  const moonriseHour = (transitHour - 6 + 24) % 24;
  const moonsetHour = (transitHour + 6) % 24;

  return {
    illuminationPct,
    fraction,
    phaseKo,
    phaseEn,
    emoji,
    moonriseHour: Math.round(moonriseHour) % 24,
    moonsetHour: Math.round(moonsetHour) % 24,
  };
}

/**
 * 특정 지역 시각(0~23시)에 달이 지평선 위에 떠 있는지(월출 중) 추정한다.
 */
export function isMoonAboveHorizon(hour, moon) {
  if (!moon || moon.illuminationPct <= 3) return false;
  const transit = (12 + moon.fraction * 24) % 24;
  let diff = Math.abs(hour - transit);
  if (diff > 12) diff = 24 - diff;
  return diff <= 6;
}

export function getBortleLabel(bortle) {
  const b = Number(bortle || 4);
  if (b <= 2) return { ko: '최상급 암흑하늘', en: 'Truly Dark Sky' };
  if (b === 3) return { ko: '시골 암흑하늘', en: 'Rural Dark Sky' };
  if (b === 4) return { ko: '외곽·리조트 하늘', en: 'Rural / Suburban Transition' };
  if (b === 5) return { ko: '교외 하늘', en: 'Suburban Sky' };
  return { ko: '도심 외곽 하늘', en: 'Bright Suburban Sky' };
}

/**
 * 시간대별 별보기 점수(0~100) 계산
 * - 구름량(45점) + 빛공해 Bortle(25점) + 달 밝기(20점, 월몰 시 만점) + 습도·풍속(10점) - 강수 페널티
 */
export function scoreStargazingHour({
  cloudPct = 30,
  precipMm = 0,
  precipProbPct = 0,
  humidityPct = 60,
  windMs = 3,
  bortle = 4,
  moonPct = 30,
  moonUp = true,
}) {
  const cloud = Math.max(0, Math.min(100, Number(cloudPct) || 0));
  const cloudScore = ((100 - cloud) / 100) * 45;

  const b = Math.max(1, Math.min(9, Number(bortle) || 4));
  const bortleTable = { 1: 25, 2: 24, 3: 22, 4: 17, 5: 12, 6: 8, 7: 5, 8: 3, 9: 1 };
  const bortleScore = bortleTable[b] ?? 12;

  const effectiveMoon = moonUp ? Math.max(0, Math.min(100, Number(moonPct) || 0)) : 0;
  const moonScore = 4 + ((100 - effectiveMoon) / 100) * 16;

  const hum = Math.max(0, Math.min(100, Number(humidityPct) || 60));
  const humScore = hum <= 65 ? 7 : Math.max(1, 7 - ((hum - 65) / 35) * 6);
  const windScore = Number(windMs || 0) <= 6 ? 3 : Math.max(0.5, 3 - (Number(windMs) - 6) * 0.4);

  let precipPenalty = 0;
  if (Number(precipMm || 0) > 0.1) precipPenalty += 28;
  else if (Number(precipProbPct || 0) >= 50) precipPenalty += 15;
  else if (Number(precipProbPct || 0) >= 30) precipPenalty += 7;

  return Math.max(
    0,
    Math.min(100, Math.round(cloudScore + bortleScore + moonScore + humScore + windScore - precipPenalty))
  );
}

export function gradeFromScore(score) {
  if (score >= 82) return { gradeKo: '최적', gradeEn: 'Prime' };
  if (score >= 66) return { gradeKo: '좋음', gradeEn: 'Good' };
  if (score >= 48) return { gradeKo: '보통', gradeEn: 'Fair' };
  return { gradeKo: '흐림', gradeEn: 'Poor' };
}

function formatDateLabel(isoDateStr) {
  const [y, m, d] = isoDateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const dow = dt.getUTCDay();
  return {
    ko: `${m}/${d}(${DAY_NAMES_KO[dow]})`,
    en: `${DAY_NAMES_EN[dow]} ${m}/${d}`,
  };
}

/**
 * Open-Meteo 5일 시간별(hourly) 예보 배열을 받아 오늘 밤 및 향후 5일 최적 별보기 시간대와
 * 시간대 슬라이더용 야간 슬롯(slots)을 산출한다.
 */
export function compute5DayAstro(hourly, bortle = 4, fallbackTempC = 0) {
  if (!hourly || !Array.isArray(hourly.time) || hourly.time.length === 0) {
    return buildFallbackAstro(bortle, fallbackTempC);
  }

  const nights = new Map();
  const len = hourly.time.length;
  const kstNow = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const currentKstHourStr = kstNow.toISOString().slice(0, 13); // "YYYY-MM-DDTHH"

  for (let i = 0; i < len; i += 1) {
    const ts = String(hourly.time[i]);
    if (ts.slice(0, 13) < currentKstHourStr) continue;
    const [datePart, timePart] = ts.split('T');
    if (!datePart || !timePart) continue;
    const hour = Number(timePart.slice(0, 2));
    if (!(hour >= 20 || hour <= 4)) continue;

    let nightKey = datePart;
    if (hour <= 4) {
      const [y, m, d] = datePart.split('-').map(Number);
      const prev = new Date(Date.UTC(y, m - 1, d - 1));
      nightKey = prev.toISOString().slice(0, 10);
    }

    const [ny, nm, nd] = nightKey.split('-').map(Number);
    const moon = getMoonPhase(new Date(Date.UTC(ny, nm - 1, nd, 14, 0, 0)));
    const moonUp = isMoonAboveHorizon(hour, moon);

    const cloudPct = Math.round(Number(hourly.cloud_cover?.[i] ?? 35));
    const precipMm = Number(Number(hourly.precipitation?.[i] ?? 0).toFixed(1));
    const precipProbPct = Number(hourly.precipitation_probability?.[i] ?? 0);
    const humidityPct = Number(hourly.relative_humidity_2m?.[i] ?? 65);
    const windMs = Number(hourly.wind_speed_10m?.[i] ?? 3);
    const tempC = Number(Number(hourly.temperature_2m?.[i] ?? fallbackTempC).toFixed(1));

    const score = scoreStargazingHour({
      cloudPct,
      precipMm,
      precipProbPct,
      humidityPct,
      windMs,
      bortle,
      moonPct: moon.illuminationPct,
      moonUp,
    });

    if (!nights.has(nightKey)) {
      nights.set(nightKey, { date: nightKey, moon, hours: [] });
    }
    nights.get(nightKey).hours.push({
      hour,
      h: `${String(hour).padStart(2, '0')}:00`,
      s: score,
      c: cloudPct,
      t: tempC,
      p: precipMm,
      mu: moonUp,
    });
  }

  const nightlyForecast = Array.from(nights.values())
    .filter((n) => n.hours.length >= 2)
    .slice(0, 5)
    .map((night) => {
      let bestIdx = 0;
      let bestAvg = -1;
      for (let i = 0; i < night.hours.length; i += 1) {
        const slice = night.hours.slice(i, Math.min(i + 3, night.hours.length));
        const avg = slice.reduce((acc, h) => acc + h.s, 0) / slice.length;
        if (avg > bestAvg) {
          bestAvg = avg;
          bestIdx = i;
        }
      }

      const bestSlice = night.hours.slice(bestIdx, Math.min(bestIdx + 3, night.hours.length));
      const startH = String(bestSlice[0].hour).padStart(2, '0');
      const endH = String((bestSlice[bestSlice.length - 1].hour + 1) % 24).padStart(2, '0');
      const score = Math.round(bestAvg);
      const cloudPct = Math.round(
        bestSlice.reduce((acc, h) => acc + h.c, 0) / bestSlice.length
      );
      const tempC = Number(
        (bestSlice.reduce((acc, h) => acc + h.t, 0) / bestSlice.length).toFixed(1)
      );
      const labels = formatDateLabel(night.date);
      const grade = gradeFromScore(score);

      // 슬라이더용 시간대별 슬롯(콤팩트 JSON)
      const slots = night.hours.map(({ h, s, c, t, p, mu }) => ({ h, s, c, t, p, mu }));

      return {
        date: night.date,
        dateLabelKo: labels.ko,
        dateLabelEn: labels.en,
        timeRange: `${startH}:00~${endH}:00`,
        score,
        cloudPct,
        tempC,
        moonPct: night.moon.illuminationPct,
        moonEmoji: night.moon.emoji,
        moonPhaseKo: night.moon.phaseKo,
        moonPhaseEn: night.moon.phaseEn,
        gradeKo: grade.gradeKo,
        gradeEn: grade.gradeEn,
        bestSlotIdx: bestIdx,
        slots,
      };
    });

  if (nightlyForecast.length === 0) {
    return buildFallbackAstro(bortle, fallbackTempC);
  }

  const tonight = nightlyForecast[0];
  const bestWindow = nightlyForecast.reduce(
    (best, cur) => (cur.score > best.score ? cur : best),
    nightlyForecast[0]
  );
  const bortleInfo = getBortleLabel(bortle);

  return {
    bortle: Number(bortle || 4),
    bortleLabelKo: bortleInfo.ko,
    bortleLabelEn: bortleInfo.en,
    tonightScore: tonight.score,
    tonightGradeKo: tonight.gradeKo,
    tonightGradeEn: tonight.gradeEn,
    tonightCloudPct: tonight.cloudPct,
    tonightTimeRange: tonight.timeRange,
    moonPct: tonight.moonPct,
    moonEmoji: tonight.moonEmoji,
    moonPhaseKo: tonight.moonPhaseKo,
    moonPhaseEn: tonight.moonPhaseEn,
    bestWindow: {
      date: bestWindow.date,
      dateLabelKo: bestWindow.dateLabelKo,
      dateLabelEn: bestWindow.dateLabelEn,
      timeRange: bestWindow.timeRange,
      score: bestWindow.score,
    },
    nightlyForecast,
  };
}

export function buildFallbackAstro(bortle = 4, fallbackTempC = 0) {
  const now = new Date();
  const kstNow = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const nightlyForecast = [];
  const sampleHours = [20, 21, 22, 23, 0, 1, 2, 3, 4];

  for (let d = 0; d < 5; d += 1) {
    const dt = new Date(kstNow.getTime() + d * 86400000);
    const dateStr = dt.toISOString().slice(0, 10);
    const moon = getMoonPhase(dt);
    const baseCloud = [25, 15, 40, 20, 30][d];

    const slots = sampleHours.map((hour, idx) => {
      const moonUp = isMoonAboveHorizon(hour, moon);
      const c = Math.max(5, Math.min(95, baseCloud + (idx % 3) * 5 - 5));
      const t = Number((fallbackTempC - 1.5 - idx * 0.4).toFixed(1));
      const s = scoreStargazingHour({
        cloudPct: c,
        precipMm: 0,
        humidityPct: 58,
        windMs: 3,
        bortle,
        moonPct: moon.illuminationPct,
        moonUp,
      });
      return { h: `${String(hour).padStart(2, '0')}:00`, s, c, t, p: 0, mu: moonUp };
    });

    const bestSlot = slots.reduce((b, cur) => (cur.s > b.s ? cur : b), slots[0]);
    const bestIdx = slots.indexOf(bestSlot);
    const labels = formatDateLabel(dateStr);
    const grade = gradeFromScore(bestSlot.s);

    nightlyForecast.push({
      date: dateStr,
      dateLabelKo: labels.ko,
      dateLabelEn: labels.en,
      timeRange: '22:00~01:00',
      score: bestSlot.s,
      cloudPct: bestSlot.c,
      tempC: bestSlot.t,
      moonPct: moon.illuminationPct,
      moonEmoji: moon.emoji,
      moonPhaseKo: moon.phaseKo,
      moonPhaseEn: moon.phaseEn,
      gradeKo: grade.gradeKo,
      gradeEn: grade.gradeEn,
      bestSlotIdx: bestIdx,
      slots,
    });
  }

  const tonight = nightlyForecast[0];
  const bestWindow = nightlyForecast.reduce(
    (best, cur) => (cur.score > best.score ? cur : best),
    nightlyForecast[0]
  );
  const bortleInfo = getBortleLabel(bortle);

  return {
    bortle: Number(bortle || 4),
    bortleLabelKo: bortleInfo.ko,
    bortleLabelEn: bortleInfo.en,
    tonightScore: tonight.score,
    tonightGradeKo: tonight.gradeKo,
    tonightGradeEn: tonight.gradeEn,
    tonightCloudPct: tonight.cloudPct,
    tonightTimeRange: tonight.timeRange,
    moonPct: tonight.moonPct,
    moonEmoji: tonight.moonEmoji,
    moonPhaseKo: tonight.moonPhaseKo,
    moonPhaseEn: tonight.moonPhaseEn,
    bestWindow: {
      date: bestWindow.date,
      dateLabelKo: bestWindow.dateLabelKo,
      dateLabelEn: bestWindow.dateLabelEn,
      timeRange: bestWindow.timeRange,
      score: bestWindow.score,
    },
    nightlyForecast,
  };
}
