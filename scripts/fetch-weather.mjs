#!/usr/bin/env node
/**
 * scripts/fetch-weather.mjs
 *
 * 백그라운드/CI 전용 기상 수집 스크립트 (KMA_API_KEY는 프론트엔드 번들에 절대 노출되지 않음)
 * - 1순위: 기상청(KMA) 단기예보 조회서비스 초단기실황(getUltraSrtNcst) — weatherGrid { nx, ny } 사용
 *   - Encoding/Decoding 키 혼용 자동 대응 (%XX 인코딩 여부 판별)
 *   - 발표 지연(NO_DATA 03) 시 1시간 이전 기준시각으로 자동 재시도
 * - 2순위: 무료 Open-Meteo API (KMA_API_KEY 미설정 또는 호출 실패 시 자동 폴백)
 * - 3순위: 오프라인 환경 시 기존 캐시 또는 고도 기반 겨울철 기본값 폴백
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from './lib/env.mjs';
import { buildFallbackAstro, compute5DayAstro } from './lib/astro.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const CAMERAS_PATH = path.join(DATA_DIR, 'cameras.json');
const WEATHER_PATH = path.join(DATA_DIR, 'weather.json');

loadEnv(ROOT_DIR);

const RAW_KMA_KEY = (process.env.KMA_API_KEY || '').trim();
const KMA_API_KEY =
  RAW_KMA_KEY && RAW_KMA_KEY !== 'your_kma_api_key_here' ? RAW_KMA_KEY : '';
const TIMEOUT_MS = 10000;

/**
 * 겨울철 체감온도 계산 (기상청 공식: 기온 <= 10°C, 풍속 >= 1.3m/s)
 */
function calcFeelsLike(tempC, windMs) {
  const windKmh = Math.max(0, windMs * 3.6);
  if (tempC <= 10 && windKmh >= 4.8) {
    const vPow = Math.pow(windKmh, 0.16);
    return Number((13.12 + 0.6215 * tempC - 11.37 * vPow + 0.3965 * tempC * vPow).toFixed(1));
  }
  return Number(tempC.toFixed(1));
}

function parseKmaNumeric(val, fallback = 0) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  const s = String(val ?? '').trim();
  if (!s || s === '강수없음' || s === '적설없음') return 0;
  if (s.includes('미만')) return 0.5;
  const num = Number(s.replace(/[^0-9.-]/g, ''));
  return Number.isFinite(num) ? num : fallback;
}

function mapKmaPty(ptyCode) {
  const code = Number(ptyCode);
  switch (code) {
    case 1:
      return {
        precipTypeKo: '비',
        precipTypeEn: 'Rain',
        conditionKo: '비',
        conditionEn: 'Rain',
        isSnow: false,
        icon: 'rain',
      };
    case 2:
      return {
        precipTypeKo: '비/눈',
        precipTypeEn: 'Sleet',
        conditionKo: '비/눈',
        conditionEn: 'Sleet',
        isSnow: true,
        icon: 'snow',
      };
    case 3:
      return {
        precipTypeKo: '눈',
        precipTypeEn: 'Snow',
        conditionKo: '눈',
        conditionEn: 'Snow',
        isSnow: true,
        icon: 'snow',
      };
    case 5:
      return {
        precipTypeKo: '빗방울',
        precipTypeEn: 'Drizzle',
        conditionKo: '빗방울',
        conditionEn: 'Light Rain',
        isSnow: false,
        icon: 'rain',
      };
    case 6:
      return {
        precipTypeKo: '진눈깨비',
        precipTypeEn: 'Snow Flurries',
        conditionKo: '진눈깨비',
        conditionEn: 'Snow Flurries',
        isSnow: true,
        icon: 'snow',
      };
    case 7:
      return {
        precipTypeKo: '눈날림',
        precipTypeEn: 'Light Snow',
        conditionKo: '눈날림',
        conditionEn: 'Light Snow',
        isSnow: true,
        icon: 'snow',
      };
    default:
      return {
        precipTypeKo: '없음',
        precipTypeEn: 'None',
        conditionKo: '강수없음',
        conditionEn: 'Dry / No Precip',
        isSnow: false,
        icon: 'clear',
      };
  }
}

function mapWmoCode(wmoCode) {
  const code = Number(wmoCode);
  if (code === 0)
    return { precipTypeKo: '없음', precipTypeEn: 'None', conditionKo: '맑음', conditionEn: 'Clear', isSnow: false, icon: 'clear' };
  if ([1, 2].includes(code))
    return { precipTypeKo: '없음', precipTypeEn: 'None', conditionKo: '구름 조금', conditionEn: 'Partly Cloudy', isSnow: false, icon: 'partly' };
  if (code === 3)
    return { precipTypeKo: '없음', precipTypeEn: 'None', conditionKo: '흐림', conditionEn: 'Overcast', isSnow: false, icon: 'cloudy' };
  if ([45, 48].includes(code))
    return { precipTypeKo: '없음', precipTypeEn: 'None', conditionKo: '안개', conditionEn: 'Fog', isSnow: false, icon: 'fog' };
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code))
    return { precipTypeKo: '비', precipTypeEn: 'Rain', conditionKo: '비', conditionEn: 'Rain', isSnow: false, icon: 'rain' };
  if ([56, 57, 66, 67].includes(code))
    return { precipTypeKo: '비/눈', precipTypeEn: 'Freezing Rain', conditionKo: '어는 비·결빙 주의', conditionEn: 'Freezing Rain', isSnow: true, icon: 'snow' };
  if ([71, 73, 77, 85].includes(code))
    return { precipTypeKo: '눈', precipTypeEn: 'Snow', conditionKo: '눈', conditionEn: 'Snow', isSnow: true, icon: 'snow' };
  if ([75, 86].includes(code))
    return { precipTypeKo: '눈', precipTypeEn: 'Heavy Snow', conditionKo: '강한 눈', conditionEn: 'Heavy Snow', isSnow: true, icon: 'snow' };
  return { precipTypeKo: '없음', precipTypeEn: 'None', conditionKo: '흐림', conditionEn: 'Cloudy', isSnow: false, icon: 'cloudy' };
}

/**
 * 기상청 초단기실황 발표 시각(KST) 계산 (offsetMinutes만큼 이전 시각 기준)
 */
function getKmaBaseDateTime(offsetMinutes = 45) {
  const now = new Date();
  const kstMs = now.getTime() + 9 * 60 * 60 * 1000 - offsetMinutes * 60 * 1000;
  const kst = new Date(kstMs);
  const yyyy = kst.getUTCFullYear();
  const mm = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(kst.getUTCDate()).padStart(2, '0');
  const hh = String(kst.getUTCHours()).padStart(2, '0');
  return {
    baseDate: `${yyyy}${mm}${dd}`,
    baseTime: `${hh}00`,
    isoObserved: `${yyyy}-${mm}-${dd}T${hh}:00:00+09:00`,
  };
}

/**
 * 이미 퍼센트 인코딩(%XX)된 Encoding 키는 이중 인코딩하지 않고,
 * Decoding 키는 안전하게 encodeURIComponent를 적용한다.
 */
function formatKmaServiceKey(rawKey) {
  return /%[0-9A-Fa-f]{2}/.test(rawKey) ? rawKey : encodeURIComponent(rawKey);
}

async function fetchTextWithTimeout(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    const text = await res.text();
    return { status: res.status, ok: res.ok, text };
  } finally {
    clearTimeout(timer);
  }
}

async function requestKmaUltraSrtNcst(nx, ny, offsetMinutes) {
  const { baseDate, baseTime, isoObserved } = getKmaBaseDateTime(offsetMinutes);
  const query = new URLSearchParams({
    pageNo: '1',
    numOfRows: '20',
    dataType: 'JSON',
    base_date: baseDate,
    base_time: baseTime,
    nx: String(nx),
    ny: String(ny),
  });
  const encodedKey = formatKmaServiceKey(KMA_API_KEY);
  const url = `https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getUltraSrtNcst?serviceKey=${encodedKey}&${query.toString()}`;

  const { status, ok, text } = await fetchTextWithTimeout(url);
  if (!ok) {
    throw new Error(`KMA HTTP ${status}`);
  }

  // 공공데이터포털은 인증 오류 시 dataType=JSON이어도 XML로 에러를 반환할 수 있음
  if (text.trim().startsWith('<')) {
    const reasonMatch = text.match(/<returnAuthMsg>([^<]+)<\/returnAuthMsg>/i);
    const codeMatch = text.match(/<returnReasonCode>([^<]+)<\/returnReasonCode>/i);
    throw new Error(
      `KMA XML error (${codeMatch?.[1] || 'unknown'}: ${reasonMatch?.[1] || 'auth/gateway error'})`
    );
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('KMA invalid JSON response');
  }

  const header = data?.response?.header;
  if (header?.resultCode && header.resultCode !== '00') {
    const err = new Error(`KMA API ${header.resultCode}: ${header.resultMsg || 'error'}`);
    err.kmaCode = header.resultCode;
    throw err;
  }

  const items = data?.response?.body?.items?.item;
  if (!Array.isArray(items) || items.length === 0) {
    const err = new Error('KMA empty items');
    err.kmaCode = '03';
    throw err;
  }

  const values = Object.fromEntries(items.map((it) => [it.category, it.obsrValue]));
  const tempC = parseKmaNumeric(values.T1H, Number.NaN);
  if (!Number.isFinite(tempC) || tempC <= -50 || tempC >= 60) {
    throw new Error(`KMA sentinel/out-of-range tempC: ${values.T1H}`);
  }
  const rawWind = parseKmaNumeric(values.WSD, 0);
  const windMs = rawWind >= 0 && rawWind < 100 ? rawWind : 0;
  const rawPrecip = parseKmaNumeric(values.RN1, 0);
  const precipMm = rawPrecip >= 0 && rawPrecip < 500 ? rawPrecip : 0;
  const rawReh = values.REH !== undefined ? parseKmaNumeric(values.REH, Number.NaN) : Number.NaN;
  const humidityPct =
    Number.isFinite(rawReh) && rawReh >= 0 && rawReh <= 100 ? Math.round(rawReh) : null;
  const pty = mapKmaPty(parseKmaNumeric(values.PTY, 0));

  return {
    tempC: Number(tempC.toFixed(1)),
    feelsLikeC: calcFeelsLike(tempC, windMs),
    windMs: Number(windMs.toFixed(1)),
    precipMm: Number(precipMm.toFixed(1)),
    snowfallCm: pty.isSnow ? Number((precipMm * 0.8).toFixed(1)) : 0,
    precipTypeKo: pty.precipTypeKo,
    precipTypeEn: pty.precipTypeEn,
    humidityPct,
    conditionKo: pty.conditionKo,
    conditionEn: pty.conditionEn,
    icon: pty.icon,
    provider: '기상청(KMA)',
    providerEn: 'Korea Meteorological Administration (KMA)',
    observedAt: isoObserved,
  };
}

async function fetchFromKma(nx, ny) {
  try {
    return await requestKmaUltraSrtNcst(nx, ny, 45);
  } catch (err) {
    // 정시 직후 데이터 미생성(03 NO_DATA) 시 1시간 이전 기준시각으로 재시도
    if (err.kmaCode === '03') {
      return await requestKmaUltraSrtNcst(nx, ny, 105);
    }
    throw err;
  }
}

async function fetchOpenMeteoForecast(lat, lng) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    current:
      'temperature_2m,apparent_temperature,precipitation,snowfall,weather_code,wind_speed_10m,relative_humidity_2m',
    hourly:
      'temperature_2m,cloud_cover,precipitation,precipitation_probability,relative_humidity_2m,wind_speed_10m',
    forecast_days: '6',
    wind_speed_unit: 'ms',
    timezone: 'Asia/Seoul',
  });
  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const { status, ok, text } = await fetchTextWithTimeout(url);
  if (!ok) throw new Error(`Open-Meteo HTTP ${status}`);
  return JSON.parse(text);
}

function parseOpenMeteoCurrent(data) {
  const cur = data?.current;
  if (!cur) throw new Error('Open-Meteo missing current');

  const tempC = Number(cur.temperature_2m ?? 0);
  const windMs = Number(cur.wind_speed_10m ?? 0);
  const feelsLikeC = Number.isFinite(Number(cur.apparent_temperature))
    ? Number(cur.apparent_temperature)
    : calcFeelsLike(tempC, windMs);
  const precipMm = Number(cur.precipitation ?? 0);
  const snowfallCm = Number(cur.snowfall ?? 0);
  const humidityPct = Number.isFinite(Number(cur.relative_humidity_2m))
    ? Math.round(Number(cur.relative_humidity_2m))
    : null;
  const mapped = mapWmoCode(cur.weather_code ?? 0);

  return {
    tempC: Number(tempC.toFixed(1)),
    feelsLikeC: Number(feelsLikeC.toFixed(1)),
    windMs: Number(windMs.toFixed(1)),
    precipMm: Number(precipMm.toFixed(1)),
    snowfallCm: Number(snowfallCm.toFixed(1)),
    precipTypeKo: snowfallCm > 0 ? '눈' : mapped.precipTypeKo,
    precipTypeEn: snowfallCm > 0 ? 'Snow' : mapped.precipTypeEn,
    humidityPct,
    conditionKo: snowfallCm > 0 ? '눈' : mapped.conditionKo,
    conditionEn: snowfallCm > 0 ? 'Snow' : mapped.conditionEn,
    icon: snowfallCm > 0 ? 'snow' : mapped.icon,
    provider: 'Open-Meteo',
    providerEn: 'Open-Meteo',
    observedAt: cur.time ? `${cur.time}+09:00` : new Date().toISOString(),
  };
}

/**
 * 네트워크 차단 환경에서도 UI/SEO 빌드가 중단되지 않도록 고도 기반 겨울철 기본 기상 생성
 */
function buildOfflineFallbackWeather(cam) {
  const elev = Number(cam.elevationM || 120);
  const isCoast = cam.category === 'coast';
  const baseTemp = isCoast ? 2.4 : 0.8 - (elev / 100) * 0.65;
  const tempC = Number(baseTemp.toFixed(1));
  const windMs = Number((isCoast ? 4.2 : elev >= 700 ? 5.1 : 2.8).toFixed(1));
  const isSnow = !isCoast && elev >= 700;

  return {
    tempC,
    feelsLikeC: calcFeelsLike(tempC, windMs),
    windMs,
    precipMm: isSnow ? 0.6 : 0,
    snowfallCm: isSnow ? 0.8 : 0,
    precipTypeKo: isSnow ? '눈날림' : '없음',
    precipTypeEn: isSnow ? 'Light Snow' : 'None',
    humidityPct: null,
    conditionKo: isSnow ? '눈날림 (오프라인 샘플)' : '맑음 (오프라인 샘플)',
    conditionEn: isSnow ? 'Light Snow (Offline Sample)' : 'Clear (Offline Sample)',
    icon: isSnow ? 'snow' : 'clear',
    provider: '오프라인 샘플 (네트워크 연결 시 자동 갱신)',
    providerEn: 'Offline Sample (Auto-updates online)',
    observedAt: new Date().toISOString(),
  };
}

async function readExistingWeather() {
  try {
    const raw = await fs.readFile(WEATHER_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function main() {
  const cameras = JSON.parse(await fs.readFile(CAMERAS_PATH, 'utf8'));
  const existing = await readExistingWeather();

  // 동일 기상청 격자(nx, ny) 카메라를 묶어 API 호출 최소화
  const groups = new Map();
  for (const cam of cameras) {
    const key = cam.weatherGrid
      ? `${cam.weatherGrid.nx}_${cam.weatherGrid.ny}`
      : `${cam.lat.toFixed(2)}_${cam.lng.toFixed(2)}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        nx: cam.weatherGrid?.nx,
        ny: cam.weatherGrid?.ny,
        lat: cam.lat,
        lng: cam.lng,
        cameras: [],
      });
    }
    groups.get(key).cameras.push(cam);
  }

  console.log(
    `[weather] 카메라 ${cameras.length}대 -> 고유 격자 ${groups.size}곳 기상 수집 시작 (모드: ${
      KMA_API_KEY ? '기상청 KMA + Open-Meteo 자동 폴백' : 'Open-Meteo 무료 API'
    })`
  );

  const byCameraId = {};
  let kmaSuccess = 0;
  let openMeteoSuccess = 0;
  let offlineFallback = 0;

  const groupEntries = Array.from(groups.values());
  const CONCURRENCY = 4;
  let cursor = 0;

  async function worker() {
    while (cursor < groupEntries.length) {
      const group = groupEntries[cursor];
      cursor += 1;

      let weather = null;
      let hourlyForecast = null;

      // 5일 야간 별보기 예보(구름량/강수확률)는 Open-Meteo 무료 API에서 병행 수집
      let openMeteoRaw = null;
      try {
        openMeteoRaw = await fetchOpenMeteoForecast(group.lat, group.lng);
        hourlyForecast = openMeteoRaw?.hourly || null;
      } catch (err) {
        console.warn(`[weather] Open-Meteo 예보(${group.key}) 실패: ${err.message}`);
      }

      if (KMA_API_KEY && group.nx && group.ny) {
        try {
          weather = await fetchFromKma(group.nx, group.ny);
          kmaSuccess += 1;
        } catch (err) {
          console.warn(`[weather] KMA(${group.key}) 실패 -> Open-Meteo 폴백: ${err.message}`);
        }
      }

      if (!weather && openMeteoRaw) {
        try {
          weather = parseOpenMeteoCurrent(openMeteoRaw);
          openMeteoSuccess += 1;
        } catch (err) {
          offlineFallback += 1;
          console.warn(`[weather] Open-Meteo 실황 파싱(${group.key}) 실패 -> 캐시/샘플 사용: ${err.message}`);
        }
      } else if (!weather) {
        offlineFallback += 1;
      }

      for (const cam of group.cameras) {
        const baseWeather =
          weather ||
          existing?.byCameraId?.[cam.id] ||
          buildOfflineFallbackWeather(cam);
        const bortle = Number(cam.bortle || 4);
        const astro = hourlyForecast
          ? compute5DayAstro(hourlyForecast, bortle, baseWeather.tempC)
          : existing?.byCameraId?.[cam.id]?.astro || buildFallbackAstro(bortle, baseWeather.tempC);

        byCameraId[cam.id] = {
          ...baseWeather,
          astro,
        };
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, groupEntries.length) }, () => worker())
  );

  const output = {
    updatedAt: new Date().toISOString(),
    sourceMode: kmaSuccess > 0 ? 'kma' : 'open-meteo',
    gridCount: groups.size,
    stats: {
      kma: kmaSuccess,
      openMeteo: openMeteoSuccess,
      fallback: offlineFallback,
    },
    byCameraId,
  };

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(WEATHER_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(
    `[weather] data/weather.json 저장 완료 (기상청 KMA ${kmaSuccess}곳, Open-Meteo ${openMeteoSuccess}곳, 오프라인 폴백 ${offlineFallback}곳)`
  );
}

main().catch((err) => {
  console.error('[weather] 오류 발생:', err.message || err);
  process.exit(1);
});
