#!/usr/bin/env node
/**
 * scripts/collect-cameras.mjs
 *
 * 1. 국토교통부 ITS Open API(환경변수 ITS_API_KEY)에서 강원도 바운딩 박스 내 CCTV 목록 수집
 * 2. HTTPS 지원 여부 및 스트림 형식(.m3u8, hls, mp4) 필터링 (Mixed Content 차단 링크 제외 또는 external 처리)
 * 3. data/curated-sources.json 병합 및 ID/좌표 반경 중복 제거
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

const ITS_API_KEY = (process.env.ITS_API_KEY || '').trim();
const INCLUDE_EXTERNAL_HTTP = process.env.INCLUDE_EXTERNAL_HTTP === 'true';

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
  const isHttps = parsed.protocol === 'https:';
  const isHttp = parsed.protocol === 'http:';

  if (!isHttps && !isHttp) {
    return { allowed: false, reason: 'unsupported-protocol' };
  }

  // 유튜브 URL 처리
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
    preferredType === 'hls';
  const isMp4 = lowerUrl.includes('.mp4') || preferredType === 'mp4';

  // HTTP(비암호화) 스트림은 브라우저 Mixed Content 정책에 의해 차단됨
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
 * 국토교통부 ITS Open API 호출 (고속도로 ex + 국도 its)
 */
async function fetchItsCameras() {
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
      cctvType: '1', // 1: HLS 실시간 스트리밍, 2: MP4 동영상
      minX: String(GANGWON_BBOX.minX),
      maxX: String(GANGWON_BBOX.maxX),
      minY: String(GANGWON_BBOX.minY),
      maxY: String(GANGWON_BBOX.maxY),
      getType: 'json',
    });

    const endpoint = `https://openapi.its.go.kr:9443/cctvInfo?${params.toString()}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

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
      for (const item of rows) {
        const lat = Number(item.coordy);
        const lng = Number(item.coordx);
        const name = String(item.cctvname || '').trim();
        const url = String(item.cctvurl || '').trim();

        if (!Number.isFinite(lat) || !Number.isFinite(lng) || !name || !url) continue;

        const classified = classifyStreamUrl(url, item.cctvformat?.toLowerCase());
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
          region: 'gangwon',
          subRegion: region,
          subRegionEn: regionEn,
          regionEn,
          category: 'road',
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
          elevationM: null,
          bortle: 4,
          stargazingSpot: false,
          sourceType: classified.sourceType,
          streamType: classified.sourceType,
          playbackSupport: classified.playbackSupport,
          streamUrl: classified.streamUrl,
          embedId: classified.embedId,
          titleKo: name,
          titleEn: `${name} (${roadType === 'ex' ? 'Expressway' : 'Highway'} CCTV)`,
          isFeaturedEn: false,
          weatherGrid: latLngToKmaGrid(lat, lng),
          status: 'online',
          consecutiveFailures: 0,
          lastChecked: new Date().toISOString(),
          sourceAttribution: '국토교통부 ITS',
          tags: [roadType === 'ex' ? '고속도로' : '국도', 'ITS'],
        });
      }

      console.log(
        `[collect] ITS(${roadType}) 수집 완료: 유효 ${collected.length}건 누적 (HTTP 차단 제외 ${skippedHttp}건)`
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
      streamType,
      playbackSupport: isStargazingOnly
        ? 'stargazing_only'
        : item.playbackSupport || (streamType === 'external' ? 'external' : 'inline'),
      streamUrl: isStargazingOnly ? '' : item.streamUrl || '',
      embedId: item.embedId ?? null,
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
 * 큐레이션 목록과 ITS 수집 목록을 병합하며 ID 및 좌표 반경 중복을 제거한다.
 */
function mergeAndDeduplicate(curatedList, itsList, existingById) {
  const merged = curatedList.map((cam) => ({ ...cam }));
  const seenIds = new Set(merged.map((c) => c.id));

  for (const itsCam of itsList) {
    if (seenIds.has(itsCam.id)) continue;

    // 250m 이내에 external 상태의 큐레이션 도로 카메라가 있으면 실시간 ITS HLS 스트림으로 승격
    const nearbyCurated = merged.find(
      (c) =>
        c.category === 'road' &&
        haversineKm(c.lat, c.lng, itsCam.lat, itsCam.lng) <= 0.25
    );

    if (nearbyCurated) {
      if (
        nearbyCurated.streamType !== 'stargazing_only' &&
        nearbyCurated.playbackSupport === 'external' &&
        itsCam.playbackSupport === 'inline'
      ) {
        nearbyCurated.sourceType = itsCam.sourceType;
        nearbyCurated.streamType = itsCam.sourceType;
        nearbyCurated.playbackSupport = 'inline';
        nearbyCurated.streamUrl = itsCam.streamUrl;
        nearbyCurated.sourceAttribution = '국토교통부 ITS';
      }
      continue;
    }

    // 일반 150m 반경 중복 제거
    const isDuplicateNearby = merged.some(
      (c) => haversineKm(c.lat, c.lng, itsCam.lat, itsCam.lng) <= 0.15
    );
    if (isDuplicateNearby) continue;

    const prev = existingById.get(itsCam.id);
    if (prev) {
      itsCam.status = prev.status;
      itsCam.consecutiveFailures = prev.consecutiveFailures;
      itsCam.lastChecked = prev.lastChecked;
    }

    seenIds.add(itsCam.id);
    merged.push(itsCam);
  }

  // 슬러그 유일성 보장
  const slugCount = new Map();
  for (const cam of merged) {
    const base = cam.slug || toSlug(cam.titleEn || cam.titleKo, 'cam');
    const count = slugCount.get(base) || 0;
    slugCount.set(base, count + 1);
    cam.slug = count === 0 ? base : `${base}-${count + 1}`;
  }

  return merged;
}

async function main() {
  const curatedRaw = await readJsonIfExists(CURATED_PATH, []);
  const existingCameras = await readJsonIfExists(OUTPUT_PATH, []);
  const existingById = new Map(existingCameras.map((c) => [c.id, c]));

  const curatedNormalized = normalizeCurated(curatedRaw, existingById);
  const itsCameras = await fetchItsCameras();
  const finalCameras = mergeAndDeduplicate(
    curatedNormalized,
    itsCameras,
    existingById
  );

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(finalCameras, null, 2)}\n`, 'utf8');

  const featuredEnCount = finalCameras.filter((c) => c.isFeaturedEn).length;
  const onlineCount = finalCameras.filter((c) => c.status === 'online').length;
  console.log(
    `[collect] data/cameras.json 저장 완료: 총 ${finalCameras.length}대 (온라인 ${onlineCount}대, 영문 핵심 ${featuredEnCount}곳)`
  );
}

main().catch((err) => {
  console.error('[collect] 오류 발생:', err);
  process.exit(1);
});
