#!/usr/bin/env node
/**
 * scripts/healthcheck.mjs
 *
 * 단순 HTTP 200 OK를 넘어 실제 스트림 재생 가능 여부를 검증한다.
 * - HLS (.m3u8): #EXTM3U 헤더 + 마스터/미디어 플레이리스트 파싱 + 첫 미디어 세그먼트(.ts/.m4s) HEAD/Range 200·206 검증
 * - YouTube Live: oEmbed API 200 확인 + watch HTML 내 isLive / liveBroadcastDetails 확인(종료/비공개/삭제 필터링)
 * - MP4: HEAD 또는 Range(0-1024) 200/206 및 video content-type 확인
 * - External: HEAD/GET 2xx~3xx 응답 확인
 *
 * 플래핑 방지 규칙:
 * - 1회 실패 시 consecutiveFailures + 1 (즉시 offline 전환 금지)
 * - 2회 연속 실패 시 status = "offline"
 * - 1회라도 성공 시 consecutiveFailures = 0, status = "online"
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from './lib/env.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CAMERAS_PATH = path.join(ROOT_DIR, 'data', 'cameras.json');

loadEnv(ROOT_DIR);

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has('--dry-run');
const SKIP_NOOP_WRITE = args.has('--skip-noop-write');
const TIMEOUT_MS = Number(process.env.HEALTHCHECK_TIMEOUT_MS || 8000);
const CONCURRENCY = Number(process.env.HEALTHCHECK_CONCURRENCY || 5);
const LIVE_STREAMS_API_URL =
  process.env.LIVE_STREAMS_API_URL || 'https://kviewmap.com/api/live-streams';

function extractItsName(cam) {
  if (!cam || cam.sourceType !== 'hls') return null;
  const attr = String(cam.sourceAttribution || '');
  const m = attr.match(/국토교통부 ITS \((.+)\)/);
  if (m && m[1]) return m[1].trim();
  return cam.titleKo || null;
}

async function fetchFreshItsStreams() {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const res = await fetchWithTimeout(LIVE_STREAMS_API_URL, { method: 'GET' }, 25000);
      if (!res.ok) {
        console.warn(
          `[healthcheck] 최신 ITS 스트림 API 응답 실패 (attempt=${attempt}, HTTP ${res.status})`
        );
        continue;
      }
      const payload = await res.json();
      if (payload?.ok && payload?.byName && typeof payload.byName === 'object') {
        const isLive = payload.source !== 'static-fallback';
        console.log(
          `[healthcheck] ITS 스트림 ${Object.keys(payload.byName).length}건 수신 (source=${payload.source || 'live-its'}, ${LIVE_STREAMS_API_URL})`
        );
        return { byName: payload.byName, isLive };
      }
    } catch (err) {
      console.warn(
        `[healthcheck] 최신 ITS 스트림 API 호출 오류 (attempt=${attempt}, ${err.message || err})`
      );
    }
  }
  console.warn('[healthcheck] 최신 ITS 스트림 API 수신 실패, 기존 URL로 검증 진행');
  return { byName: {}, isLive: false };
}

const DEFAULT_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (compatible; KViewMapHealthBot/1.0; +https://kviewmap.com)',
  Accept: '*/*',
};

async function fetchWithTimeout(url, options = {}, timeoutMs = TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        ...DEFAULT_HEADERS,
        ...(options.headers || {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 플레이리스트 텍스트에서 첫 번째 세그먼트 URL 또는 변형 플레이리스트 URL을 추출한다.
 */
function parseM3u8(body, baseUrl) {
  const lines = body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length || !lines[0].startsWith('#EXTM3U')) {
    return { valid: false, reason: 'missing-#EXTM3U' };
  }

  const isMaster = lines.some((l) => l.startsWith('#EXT-X-STREAM-INF'));
  const urls = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.startsWith('#')) continue;
    try {
      urls.push(new URL(line, baseUrl).href);
    } catch {
      // 잘못된 상대경로 무시
    }
  }

  if (isMaster) {
    return {
      valid: urls.length > 0,
      isMaster: true,
      variantUrl: urls[0] || null,
      reason: urls.length > 0 ? 'master-playlist' : 'master-without-variants',
    };
  }

  // 미디어 플레이리스트: .ts / .m4s / .mp4 또는 #EXTINF 뒤의 URI 최소 1개 확인
  const hasExtInf = lines.some((l) => l.startsWith('#EXTINF'));
  const mediaSegments = urls.filter(
    (u) => /\.(ts|m4s|mp4|aac|cmf[av])(\?|$)/i.test(u) || hasExtInf
  );

  return {
    valid: mediaSegments.length > 0,
    isMaster: false,
    // 라이브 슬라이딩 윈도우에서 가장 오래된 [0]은 요청 중 만료(404)될 수 있으므로 최신 세그먼트를 우선 검증
    firstSegmentUrl: mediaSegments[mediaSegments.length - 1] || null,
    reason: mediaSegments.length > 0 ? 'media-playlist' : 'no-media-segments',
  };
}

/**
 * 미디어 세그먼트 1건에 대해 HEAD 또는 Range(0-1024) 요청으로 실제 데이터 응답(200/206) 검증
 */
async function probeSegment(segmentUrl) {
  try {
    const headRes = await fetchWithTimeout(segmentUrl, { method: 'HEAD' });
    if (headRes.status === 200 || headRes.status === 206) {
      return { ok: true, detail: `segment-head-${headRes.status}` };
    }
    // 일부 CDN은 HEAD를 차단(403/405/501)하거나 회전 중 404를 반환하므로 Range GET으로 1회 재시도
    if ([403, 404, 405, 501].includes(headRes.status)) {
      const rangeRes = await fetchWithTimeout(segmentUrl, {
        method: 'GET',
        headers: { Range: 'bytes=0-1024' },
      });
      await rangeRes.body?.cancel?.();
      if (rangeRes.status === 200 || rangeRes.status === 206) {
        return { ok: true, detail: `segment-range-${rangeRes.status}` };
      }
      return { ok: false, detail: `segment-range-http-${rangeRes.status}` };
    }
    return { ok: false, detail: `segment-head-http-${headRes.status}` };
  } catch (err) {
    return { ok: false, detail: `segment-err-${err.name || 'fetch'}` };
  }
}

async function checkHls(streamUrl) {
  const res = await fetchWithTimeout(streamUrl, { method: 'GET' });
  if (!res.ok) {
    return { ok: false, detail: `hls-http-${res.status}` };
  }
  const body = await res.text();
  const parsed = parseM3u8(body, res.url || streamUrl);
  if (!parsed.valid) {
    return { ok: false, detail: `hls-${parsed.reason}` };
  }

  let firstSegmentUrl = parsed.firstSegmentUrl;

  if (parsed.isMaster && parsed.variantUrl) {
    const varRes = await fetchWithTimeout(parsed.variantUrl, { method: 'GET' });
    if (!varRes.ok) {
      return { ok: false, detail: `hls-variant-http-${varRes.status}` };
    }
    const varBody = await varRes.text();
    const varParsed = parseM3u8(varBody, varRes.url || parsed.variantUrl);
    if (!varParsed.valid || !varParsed.firstSegmentUrl) {
      return { ok: false, detail: `hls-variant-${varParsed.reason}` };
    }
    firstSegmentUrl = varParsed.firstSegmentUrl;
  }

  if (!firstSegmentUrl) {
    return { ok: false, detail: 'hls-no-segment-url' };
  }

  return probeSegment(firstSegmentUrl);
}

async function checkYouTubeLive(cam) {
  const videoId = cam.embedId;
  if (!videoId) {
    return { ok: false, detail: 'yt-missing-embedId' };
  }

  const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;

  // 1단계: oEmbed 200 확인 (삭제·비공개 영상 1차 필터링)
  const oembedRes = await fetchWithTimeout(oembedUrl, { method: 'GET' });
  if (oembedRes.status !== 200) {
    return { ok: false, detail: `yt-oembed-http-${oembedRes.status}` };
  }

  // 2단계: watch HTML 메타데이터에서 실시간 방송 상태 확인
  const pageRes = await fetchWithTimeout(watchUrl, {
    method: 'GET',
    headers: { 'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8' },
  });
  if (!pageRes.ok) {
    return { ok: false, detail: `yt-watch-http-${pageRes.status}` };
  }

  const html = await pageRes.text();

  // 재생 불가 / 삭제 / 오프라인 / 녹화 불가 방송 명시적 차단
  if (
    /"playabilityStatus"\s*:\s*\{\s*"status"\s*:\s*"(ERROR|UNPLAYABLE|LIVE_STREAM_OFFLINE)"/.test(
      html
    )
  ) {
    return { ok: false, detail: 'yt-unplayable-or-offline' };
  }

  if (
    /"playableInEmbed"\s*:\s*false/.test(html) ||
    /Live stream recording is not available|실시간 스트림 녹화를 볼 수 없습니다|동영상을 재생할 수 없음|Video unavailable/i.test(
      html
    )
  ) {
    return { ok: false, detail: 'yt-embed-or-recording-blocked' };
  }

  const hasEndTimestamp = /"liveBroadcastDetails"\s*:\s*\{[^}]*"endTimestamp"\s*:/.test(html);
  if (hasEndTimestamp) {
    return { ok: false, detail: 'yt-broadcast-ended' };
  }

  const isLive =
    /"isLive"\s*:\s*true/.test(html) ||
    /"isLiveNow"\s*:\s*true/.test(html) ||
    /"liveBroadcastDetails"\s*:\s*\{[^}]*"isLiveNow"\s*:\s*true/.test(html);

  if (!isLive) {
    if (/"playabilityStatus"\s*:\s*\{\s*"status"\s*:\s*"LOGIN_REQUIRED"/.test(html)) {
      return { ok: false, detail: 'yt-login-required-or-not-live' };
    }
    return { ok: false, detail: 'yt-not-live' };
  }

  return { ok: true, detail: 'yt-live-ok' };
}

async function checkMp4(streamUrl) {
  const res = await fetchWithTimeout(streamUrl, {
    method: 'GET',
    headers: { Range: 'bytes=0-1024' },
  });
  await res.body?.cancel?.();

  if (res.status !== 200 && res.status !== 206) {
    return { ok: false, detail: `mp4-http-${res.status}` };
  }
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('text/html')) {
    return { ok: false, detail: 'mp4-html-response' };
  }
  return { ok: true, detail: `mp4-ok-${res.status}` };
}

async function checkExternal(streamUrl) {
  if (!streamUrl || !streamUrl.startsWith('https://')) {
    return { ok: false, detail: 'external-non-https' };
  }
  let res = await fetchWithTimeout(streamUrl, { method: 'HEAD' });
  if ([403, 405, 501].includes(res.status)) {
    res = await fetchWithTimeout(streamUrl, { method: 'GET' });
    await res.body?.cancel?.();
  }
  if (res.status >= 200 && res.status < 400) {
    return { ok: true, detail: `external-http-${res.status}` };
  }
  return { ok: false, detail: `external-http-${res.status}` };
}

async function checkCamera(cam) {
  try {
    if (
      cam.streamType === 'stargazing_only' ||
      cam.sourceType === 'stargazing_only' ||
      cam.sourceKind === 'weather_spot' ||
      cam.sourceKind === 'official_link'
    ) {
      return { ok: true, detail: 'weather-or-link-skip' };
    }
    if (cam.sourceKind === 'live_embed' && cam.fallbackToWeather) {
      return { ok: true, detail: 'managed-by-live-health-check' };
    }
    if (cam.sourceType === 'hls') return await checkHls(cam.streamUrl);
    if (cam.sourceType === 'youtube') return await checkYouTubeLive(cam);
    if (cam.sourceType === 'mp4') return await checkMp4(cam.streamUrl);
    return await checkExternal(cam.streamUrl);
  } catch (err) {
    const reason = err.name === 'AbortError' ? 'timeout-8s' : err.message || 'network-error';
    return { ok: false, detail: reason };
  }
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;

  async function next() {
    while (cursor < items.length) {
      const idx = cursor;
      cursor += 1;
      results[idx] = await worker(items[idx], idx);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, () => next())
  );
  return results;
}

async function main() {
  const raw = await fs.readFile(CAMERAS_PATH, 'utf8');
  const cameras = JSON.parse(raw);
  const nowIso = new Date().toISOString();

  let stateChangedCount = 0;
  let onlineCount = 0;
  let offlineCount = 0;

  const { byName: freshItsByName, isLive: hasLiveItsTokens } = await fetchFreshItsStreams();
  let refreshedUrlCount = 0;

  console.log(
    `[healthcheck] 총 ${cameras.length}대 점검 시작 (timeout=${TIMEOUT_MS}ms, concurrency=${CONCURRENCY}, liveIts=${hasLiveItsTokens})`
  );

  const updated = await runPool(cameras, CONCURRENCY, async (cam) => {
    const itsKey = extractItsName(cam);
    const freshUrl =
      hasLiveItsTokens && itsKey && freshItsByName[itsKey] ? freshItsByName[itsKey] : null;
    const effectiveStreamUrl = freshUrl || cam.streamUrl;
    const urlUpdated = Boolean(freshUrl && freshUrl !== cam.streamUrl);
    if (urlUpdated) refreshedUrlCount += 1;

    const targetCam = urlUpdated ? { ...cam, streamUrl: effectiveStreamUrl } : cam;
    let result = await checkCamera(targetCam);

    // 해외 러너 등에서 최신 ITS 토큰을 못 받은 상태에서 발생한 401/403 만료는
    // 실제 한국 엣지 Worker(/api/live-streams)가 실시간 갱신하므로 오프라인 오탐 방지
    if (
      !result.ok &&
      !hasLiveItsTokens &&
      cam.sourceType === 'hls' &&
      /^hls-http-(401|403)$/.test(result.detail || '')
    ) {
      result = { ok: true, detail: `${result.detail}-ignored-managed-by-worker` };
    }
    const prevStatus = cam.status || 'online';
    const prevFailures = Number(cam.consecutiveFailures || 0);

    let nextStatus = prevStatus;
    let nextFailures = prevFailures;

    if (result.ok) {
      nextFailures = 0;
      nextStatus = 'online';
    } else {
      nextFailures = prevFailures + 1;
      if (nextFailures >= 2) {
        nextStatus = 'offline';
      }
      // 1회 실패 시에는 기존 status 유지 (플래핑 방지)
    }

    const changed = nextStatus !== prevStatus || nextFailures !== prevFailures || urlUpdated;
    if (changed) stateChangedCount += 1;

    if (nextStatus === 'online') onlineCount += 1;
    else offlineCount += 1;

    const tag = result.ok ? 'OK  ' : 'FAIL';
    console.log(
      `  [${tag}] ${cam.slug} (${cam.sourceType}) -> ${nextStatus} (fail=${nextFailures}, ${result.detail})`
    );

    return {
      ...cam,
      streamUrl: effectiveStreamUrl,
      status: nextStatus,
      consecutiveFailures: nextFailures,
      lastChecked: nowIso,
    };
  });

  console.log(
    `[healthcheck] 완료: 온라인 ${onlineCount}대 / 오프라인 ${offlineCount}대 / URL갱신 ${refreshedUrlCount}대 / 상태변동 ${stateChangedCount}건`
  );

  if (DRY_RUN) {
    console.log('[healthcheck] --dry-run 모드이므로 파일을 저장하지 않았습니다.');
    return;
  }

  if (SKIP_NOOP_WRITE && stateChangedCount === 0) {
    console.log('[healthcheck] 상태 변동이 없어 data/cameras.json 쓰기를 생략했습니다.');
    return;
  }

  await fs.writeFile(CAMERAS_PATH, `${JSON.stringify(updated, null, 2)}\n`, 'utf8');
  console.log('[healthcheck] data/cameras.json 갱신 완료');
}

main().catch((err) => {
  console.error('[healthcheck] 오류 발생:', err);
  process.exit(1);
});
