#!/usr/bin/env node
/**
 * scripts/collect-cameras.mjs
 *
 * 1. 국토교통부 ITS Open API(환경변수 ITS_API_KEY, cctvType=4 HTTPS HLS)에서 강원도 CCTV 목록 수집
 * 2. HTTPS 지원 여부 및 스트림 형식(.m3u8, hls, mp4) 필터링 (Mixed Content 차단 링크 제외 또는 external 처리)
 * 3. 강원도 주요 고속도로·국도 거점 선별 + 기존 큐레이션 도로 거점에 실제 ITS HTTPS HLS 스트림 자동 업그레이드
 * 4. 표준 스키마로 data/cameras.json 저장 (API 키 없을 시 curated 데이터 fallback)
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from './lib/env.mjs';
import {
  GANGWON_BBOX,
  haversineKm,
  inferGangwonRegion,
  latLngToKmaGrid,
  toSlug,
} from './lib/geo.mjs';
import { normalizeRegionCode } from './lib/regions.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const CURATED_PATH = path.join(DATA_DIR, 'curated-sources.json');
const OUTPUT_PATH = path.join(DATA_DIR, 'cameras.json');

loadEnv(ROOT_DIR);

const RAW_ITS_KEY = (process.env.ITS_API_KEY || '').trim();
const ITS_API_KEY =
  RAW_ITS_KEY && RAW_ITS_KEY !== 'your_its_api_key_here' ? RAW_ITS_KEY : '';
const INCLUDE_EXTERNAL_HTTP = process.env.INCLUDE_EXTERNAL_HTTP === 'true';
const ITS_MIN_SPACING_KM = Number(process.env.ITS_MIN_SPACING_KM || 4.0);
const ITS_MAX_ADDITIONAL = Number(process.env.ITS_MAX_ADDITIONAL || 45);

const GANGWON_ITS_KEYWORDS = [
  '영동선',
  '서울양양선',
  '동해선',
  '중앙선',
  '광주원주선',
  '대관령',
  '미시령',
  '한계령',
  '진부령',
  '싸리재',
  '두문동재',
  '평창',
  '강릉',
  '속초',
  '양양',
  '인제',
  '홍천',
  '횡성',
  '태백',
  '정선',
  '춘천',
  '원주',
  '동해',
  '삼척',
  '고성',
  '영월',
  '철원',
  '화천',
  '양구',
  '주문진',
  '진부',
  '둔내',
  '문막',
  '옥계',
  '망상',
  '근덕',
  '북강릉',
  '남양양',
  '하조대',
];

const NON_GANGWON_EXCLUSIONS = [
  '용인',
  '이천',
  '여주',
  '호법',
  '덕평',
  '마성',
  '신갈',
  '군포',
  '안산',
  '수원',
  '가평',
  '설악IC',
  '[서울양양선] 설악',
  '설악영업소',
  '멱곡',
  '남한강',
  '신천리',
  '장평리',
  '월림',
  '청평',
  '양평',
  '제천',
  '충주',
  '단양',
  '영주',
  '봉화',
  '울진',
  '안동',
  '포천',
  '연천',
  '남양주',
  '화도',
  '서종',
  '강일',
  '미사',
  '덕소',
];

async function readJsonIfExists(filePath, fallback) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * URL 프로토콜과 확장자/스트림 형식을 판별해 Mixed Content 안전성을 분류한다.
 */
function classifyStreamUrl(rawUrl, preferredType = '') {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { allowed: false, reason: 'empty-url' };
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { allowed: false, reason: 'invalid-url' };
  }

  const lowerUrl = parsed.href.toLowerCase();
  const pref = String(preferredType || '').toLowerCase();
  const isHttps = parsed.protocol === 'https:';
  const isHttp = parsed.protocol === 'http:';

  if (!isHttps && !isHttp) {
    return { allowed: false, reason: 'unsupported-protocol' };
  }

  if (lowerUrl.includes('youtube.com/') || lowerUrl.includes('youtu.be/')) {
    const embedId =
      parsed.searchParams.get('v') ||
      (parsed.hostname.includes('youtu.be') ? parsed.pathname.slice(1) : null);
    if (embedId) {
      return {
        allowed: true,
        sourceType: 'youtube',
        playbackSupport: 'inline',
        streamUrl: `https://www.youtube.com/watch?v=${embedId}`,
        embedId,
      };
    }
  }

  const isHls =
    lowerUrl.includes('.m3u8') ||
    lowerUrl.includes('hls') ||
    pref === 'hls';
  const isMp4 = lowerUrl.includes('.mp4') || pref === 'mp4';

  if (isHttp) {
    if (!INCLUDE_EXTERNAL_HTTP) {
      return { allowed: false, reason: 'mixed-content-http-excluded' };
    }
    return {
      allowed: true,
      sourceType: 'external',
      playbackSupport: 'external',
      streamUrl: parsed.href,
      embedId: null,
    };
  }

  if (isHls) {
    return {
      allowed: true,
      sourceType: 'hls',
      playbackSupport: 'inline',
      streamUrl: parsed.href,
      embedId: null,
    };
  }

  if (isMp4) {
    return {
      allowed: true,
      sourceType: 'mp4',
      playbackSupport: 'inline',
      streamUrl: parsed.href,
      embedId: null,
    };
  }

  return {
    allowed: true,
    sourceType: 'external',
    playbackSupport: 'external',
    streamUrl: parsed.href,
    embedId: null,
  };
}

/**
 * 사각형 바운딩 박스 응답 중 강원도 실제 관내 도로 CCTV만 판별한다.
 */
function isGangwonRoadCamera(name, lat, lng) {
  if (lat < 37.05 || lat > 38.56 || lng < 127.2 || lng > 129.36) return false;
  if (NON_GANGWON_EXCLUSIONS.some((kw) => name.includes(kw))) return false;
  // 서측 경계(경기 여주·가평·양평 인접) 보수 필터링
  if (lng < 127.72 && lat < 37.55) return false;
  if (lng < 127.58 && lat < 37.95) return false;
  // 남서측 경계(충북 제천·단양 인접) 보수 필터링
  if (lat < 37.18 && lng < 128.25) return false;
  // 남측 경계(경북 울진·봉화 인접) 보수 필터링
  if (lat < 37.16 && lng > 129.15) return false;

  const hasKeyword = GANGWON_ITS_KEYWORDS.some((kw) => name.includes(kw));
  // 강원 핵심 내륙·영동 영역(lng >= 127.8)은 모두 허용, 서측 경계는 키워드 매칭 시 허용
  return lng >= 127.8 || hasKeyword;
}

/**
 * 국토교통부 ITS Open API 호출 (고속도로 ex + 국도 its, cctvType=4 HTTPS HLS)
 */
const KOREA_BBOX = { minX: 126.0, maxX: 129.6, minY: 33.0, maxY: 38.6 };

async function fetchItsCameras(preferredNames = new Set()) {
  if (!ITS_API_KEY) {
    console.log('[collect] ITS_API_KEY가 설정되지 않아 큐레이션 데이터 기반으로 실행합니다.');
    return [];
  }

  const roadTypes = ['ex', 'its'];
  const collected = [];

  for (const roadType of roadTypes) {
    const params = new URLSearchParams({
      apiKey: ITS_API_KEY,
      type: roadType,
      cctvType: '4', // 4: HTTPS HLS 실시간 스트리밍 (Mixed Content 안전)
      minX: String(KOREA_BBOX.minX),
      maxX: String(KOREA_BBOX.maxX),
      minY: String(KOREA_BBOX.minY),
      maxY: String(KOREA_BBOX.maxY),
      getType: 'json',
    });

    const endpoint = `https://openapi.its.go.kr:9443/cctvInfo?${params.toString()}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch(endpoint, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timer);

      if (!res.ok) {
        console.warn(`[collect] ITS API(${roadType}) HTTP ${res.status} 응답`);
        continue;
      }

      const payload = await res.json();
      const rows = payload?.response?.data || payload?.data || [];
      if (!Array.isArray(rows)) continue;

      let skippedHttp = 0;
      let skippedOutside = 0;
      let addedHere = 0;

      for (const item of rows) {
        const lat = Number(item.coordy);
        const lng = Number(item.coordx);
        const name = String(item.cctvname || '').trim();
        const url = String(item.cctvurl || '').trim();

        if (!Number.isFinite(lat) || !Number.isFinite(lng) || !name || !url) continue;
        const isPreferred = preferredNames.has(name);
        const isGangwon = isGangwonRoadCamera(name, lat, lng);
        if (!isGangwon && !isPreferred) {
          skippedOutside += 1;
          continue;
        }

        const classified = classifyStreamUrl(url, item.cctvformat || 'hls');
        if (!classified.allowed) {
          if (classified.reason === 'mixed-content-http-excluded') skippedHttp += 1;
          continue;
        }

        const { region, regionEn } = inferGangwonRegion(lat, lng);
        const idSeed = `${roadType}-${name}-${lat.toFixed(4)}-${lng.toFixed(4)}`;
        const slugBase = toSlug(name, `its-${roadType}`);

        collected.push({
          id: `its-${toSlug(idSeed, roadType)}`,
          slug: slugBase,
          region: isGangwon ? 'gangwon' : 'nationwide',
          subRegion: region,
          subRegionEn: regionEn,
          regionEn,
          category: 'road',
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
          elevationM: null,
          bortle: 4,
          stargazingSpot: false,
          bestSeason: '11~3월 (겨울 결빙·적설 확인) / 연중 상시',
          bestSeasonEn: 'Nov–Mar (Winter Road & Snow Check) / Year-round',
          bestMonths: [11, 12, 1, 2, 3],
          sourceType: classified.sourceType,
          sourceKind: 'its',
          streamType: classified.sourceType,
          playbackSupport: classified.playbackSupport,
          hasLiveVideo: classified.playbackSupport === 'inline',
          streamUrl: classified.streamUrl,
          liveUrl: null,
          officialUrl: null,
          embedId: classified.embedId,
          embedChannelId: null,
          fallbackToWeather: false,
          verifiedAt: null,
          titleKo: name,
          titleEn: `${name} (${roadType === 'ex' ? 'Expressway' : 'Highway'} CCTV)`,
          isFeaturedEn: false,
          weatherGrid: latLngToKmaGrid(lat, lng),
          status: 'online',
          consecutiveFailures: 0,
          lastChecked: new Date().toISOString(),
          sourceAttribution: '국토교통부 ITS',
          tags: [roadType === 'ex' ? '고속도로' : '국도', 'ITS'],
          _roadType: roadType,
        });
        addedHere += 1;
      }

      console.log(
        `[collect] ITS(${roadType}) 수집 완료: 강원 HTTPS ${addedHere}건 (타지역 제외 ${skippedOutside}건, HTTP 제외 ${skippedHttp}건)`
      );
    } catch (err) {
      clearTimeout(timer);
      console.warn(`[collect] ITS API(${roadType}) 호출 실패: ${err.message}`);
    }
  }

  return collected;
}

function normalizeCurated(rawItems, existingById) {
  const nowIso = new Date().toISOString();
  return rawItems.map((item) => {
    const prev = existingById.get(item.id);
    const lat = Number(item.lat);
    const lng = Number(item.lng);
    const inferred = inferGangwonRegion(lat, lng);
    const initialStatus = item.initialStatus === 'offline' ? 'offline' : 'online';
    const initialFailures = initialStatus === 'offline' ? 2 : 0;

    const streamType = item.streamType || item.sourceType || 'external';
    const isStargazingOnly = streamType === 'stargazing_only';
    const sourceKind =
      item.sourceKind ||
      (item.allowNearbyIts && (item.category || 'road') === 'road'
        ? 'its'
        : streamType === 'youtube'
          ? 'live_embed'
          : item.officialUrl
            ? 'official_link'
            : 'weather_spot');
    const bortle = Number.isFinite(Number(item.bortle)) ? Number(item.bortle) : 4;
    const subRegion = item.subRegion || inferred.region;
    const subRegionEn = item.subRegionEn || item.regionEn || inferred.regionEn;

    return {
      id: item.id,
      slug: item.slug || toSlug(item.titleEn || item.titleKo, 'cam'),
      region: normalizeRegionCode(item.region || subRegion),
      subRegion,
      subRegionEn,
      regionEn: subRegionEn,
      category: item.category || 'road',
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
      elevationM: item.elevationM ?? null,
      bortle,
      stargazingSpot: Boolean(item.stargazingSpot ?? bortle <= 3),
      bestSeason: item.bestSeason || null,
      bestSeasonEn: item.bestSeasonEn || null,
      bestMonths: Array.isArray(item.bestMonths) ? item.bestMonths : null,
      sourceType: streamType,
      sourceKind,
      streamType,
      playbackSupport: isStargazingOnly
        ? 'stargazing_only'
        : item.playbackSupport || (streamType === 'external' ? 'external' : 'inline'),
      hasLiveVideo: !isStargazingOnly && item.playbackSupport === 'inline',
      streamUrl: isStargazingOnly ? '' : item.streamUrl || item.liveUrl || '',
      liveUrl: item.liveUrl || null,
      officialUrl: item.officialUrl || null,
      allowNearbyIts: Boolean(item.allowNearbyIts) && (item.category || 'road') === 'road',
      preferredItsName: item.preferredItsName || null,
      embedId: item.embedId ?? null,
      embedChannelId: item.embedChannelId ?? null,
      fallbackToWeather: item.fallbackToWeather !== false,
      verifiedAt: item.verifiedAt || null,
      titleKo: item.titleKo,
      titleEn: item.titleEn || item.titleKo,
      isFeaturedEn: Boolean(item.isFeaturedEn),
      weatherGrid: item.weatherGrid || latLngToKmaGrid(lat, lng),
      status: prev?.status || initialStatus,
      consecutiveFailures: prev?.consecutiveFailures ?? initialFailures,
      lastChecked: prev?.lastChecked || nowIso,
      sourceAttribution: item.sourceAttribution || '큐레이션 공공/공식 출처',
      tags: Array.isArray(item.tags) ? item.tags : [],
    };
  });
}

/**
 * 1) 큐레이션 도로 거점을 가장 가까운 실제 ITS HTTPS HLS 스트림(반경 3.5km)으로 업그레이드
 * 2) 나머지 강원 ITS 카메라 중 고속도로 우선·공간 간격(ITS_MIN_SPACING_KM) 중복 제거 후 상위 N대 추가
 */
function mergeAndDeduplicate(curatedList, itsList, existingById) {
  const merged = curatedList.map((cam) => ({ ...cam }));
  const seenIds = new Set(merged.map((c) => c.id));
  const usedItsIds = new Set();

  // 1단계: 큐레이션 도로 거점(allowNearbyIts && road)에 정확 일치(preferredItsName) 또는 반경 내 실제 ITS HTTPS HLS 스트림 매칭
  let upgradedCount = 0;
  for (const curated of merged) {
    if (!curated.allowNearbyIts || curated.category !== 'road') continue;

    let bestMatch = null;
    if (curated.preferredItsName) {
      bestMatch = itsList.find(
        (itsCam) =>
          itsCam.playbackSupport === 'inline' &&
          !usedItsIds.has(itsCam.id) &&
          (itsCam.titleKo === curated.preferredItsName ||
            itsCam.titleKo.includes(curated.preferredItsName))
      );
    }

    if (!bestMatch) {
      const maxRadiusKm = 3.5;
      let bestDist = maxRadiusKm;
      for (const itsCam of itsList) {
        if (itsCam.playbackSupport !== 'inline' || usedItsIds.has(itsCam.id)) continue;
        const d = haversineKm(curated.lat, curated.lng, itsCam.lat, itsCam.lng);
        if (d < bestDist) {
          bestDist = d;
          bestMatch = itsCam;
        }
      }
    }

    if (bestMatch) {
      curated.sourceType = bestMatch.sourceType;
      curated.sourceKind = 'its';
      curated.streamType = bestMatch.streamType;
      curated.playbackSupport = 'inline';
      curated.hasLiveVideo = true;
      curated.streamUrl = bestMatch.streamUrl;
      curated.fallbackToWeather = false;
      curated.lat = bestMatch.lat;
      curated.lng = bestMatch.lng;
      curated.weatherGrid = bestMatch.weatherGrid;
      curated.sourceAttribution = `국토교통부 ITS (${bestMatch.titleKo})`;
      usedItsIds.add(bestMatch.id);
      upgradedCount += 1;
    }
  }

  for (const c of merged) {
    delete c.allowNearbyIts;
    delete c.preferredItsName;
  }

  // 2단계: 고속도로(ex) 우선 정렬 후 최소 간격 필터로 주요 강원 도로 거점 추가
  const sortedIts = [...itsList].sort((a, b) => {
    const aEx = a._roadType === 'ex' ? 0 : 1;
    const bEx = b._roadType === 'ex' ? 0 : 1;
    return aEx - bEx;
  });

  let addedItsCount = 0;
  for (const itsCam of sortedIts) {
    if (addedItsCount >= ITS_MAX_ADDITIONAL) break;
    if (itsCam.region !== 'gangwon') continue;
    if (seenIds.has(itsCam.id) || usedItsIds.has(itsCam.id)) continue;

    const isTooClose = merged.some(
      (c) => haversineKm(c.lat, c.lng, itsCam.lat, itsCam.lng) < ITS_MIN_SPACING_KM
    );
    if (isTooClose) continue;

    const cleanCam = { ...itsCam };
    delete cleanCam._roadType;

    const prev = existingById.get(cleanCam.id);
    if (prev) {
      cleanCam.status = prev.status;
      cleanCam.consecutiveFailures = prev.consecutiveFailures;
      cleanCam.lastChecked = prev.lastChecked;
    }

    seenIds.add(cleanCam.id);
    merged.push(cleanCam);
    addedItsCount += 1;
  }

  // 슬러그 유일성 보장
  const slugCount = new Map();
  for (const cam of merged) {
    const base = cam.slug || toSlug(cam.titleEn || cam.titleKo, 'cam');
    const count = slugCount.get(base) || 0;
    slugCount.set(base, count + 1);
    cam.slug = count === 0 ? base : `${base}-${count + 1}`;
  }

  console.log(
    `[collect] ITS 병합 요약: 기존 큐레이션 도로 실시간 업그레이드 ${upgradedCount}곳, 신규 강원 ITS 추가 ${addedItsCount}곳`
  );

  return merged;
}

async function main() {
  const curatedRaw = await readJsonIfExists(CURATED_PATH, []);
  const existingCameras = await readJsonIfExists(OUTPUT_PATH, []);
  const existingById = new Map(existingCameras.map((c) => [c.id, c]));

  const curatedNormalized = normalizeCurated(curatedRaw, existingById);
  const preferredNames = new Set(
    curatedRaw
      .map((c) => String(c.preferredItsName || '').trim())
      .filter(Boolean)
  );
  const itsCameras = await fetchItsCameras(preferredNames);

  // 안전장치: ITS_API_KEY가 설정되어 있는데 해외 IP 차단·일시 장애로 0건 수집되면 기존 실시간 도로 CCTV 목록을 절대 덮어쓰지 않음
  const hadExistingHls = existingCameras.some((c) => c.sourceType === 'hls' && c.streamUrl);
  if (ITS_API_KEY && itsCameras.length === 0 && hadExistingHls) {
    console.warn(
      '[collect] ⚠️ ITS API 수집 결과가 0건입니다(해외 IP 차단 또는 일시 장애). 기존 data/cameras.json의 실시간 도로 CCTV 목록을 보존합니다.'
    );
    return;
  }

  const finalCameras = mergeAndDeduplicate(
    curatedNormalized,
    itsCameras,
    existingById
  );

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(finalCameras, null, 2)}\n`, 'utf8');

  const featuredEnCount = finalCameras.filter((c) => c.isFeaturedEn).length;
  const onlineCount = finalCameras.filter((c) => c.status === 'online').length;
  const inlineHlsCount = finalCameras.filter(
    (c) => c.sourceType === 'hls' && c.playbackSupport === 'inline'
  ).length;
  console.log(
    `[collect] data/cameras.json 저장 완료: 총 ${finalCameras.length}대 (온라인 ${onlineCount}대, 실시간 인라인 HLS ${inlineHlsCount}대, 영문 핵심 ${featuredEnCount}곳)`
  );
}

main().catch((err) => {
  console.error('[collect] 오류 발생:', err);
  process.exit(1);
});
