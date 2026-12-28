#!/usr/bin/env node
/**
 * scripts/health-check.mjs
 *
 * 전체 공식 라이브(live_embed) 및 공공기관·리조트 공식 웹캠(official_link) 통합 경량 헬스체크
 * - YouTube: oEmbed 200 확인 (401/403 -> embed_blocked, 404 -> offline) + watch isLive 확인
 * - 공공/리조트 웹캠: HTTP 상태 코드(7초 타임아웃) + X-Frame-Options / CSP(frame-ancestors) 분석
 * - Soft-Fail 무중단: 일부 소스가 오프라인이어도 exit 0으로 종료하고 data/health-status.json에 기록
 * - 3회 연속 실패(consecutiveFailures >= 3, 약 6시간 지속 장애) 시에만 --alert-file 경고 리포트 생성
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CURATED_PATH = path.join(ROOT_DIR, 'data', 'curated-sources.json');
const OUTPUT_PATH = path.join(ROOT_DIR, 'data', 'health-status.json');

const TIMEOUT_MS = Number(process.env.HEALTH_CHECK_TIMEOUT_MS || 12000);
const PERSISTENT_FAIL_THRESHOLD = Number(process.env.PERSISTENT_FAIL_THRESHOLD || 3);

const DEFAULT_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8',
};

function getArgValue(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) return process.argv[idx + 1];
  return null;
}

const REPORT_MD_PATH = getArgValue('--report-markdown');
const ALERT_FILE_PATH = getArgValue('--alert-file');
const DRY_RUN = process.argv.includes('--dry-run');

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

function isYouTubeUrl(url) {
  return /(?:youtube\.com|youtu\.be)/i.test(String(url || ''));
}

async function checkYouTubeTarget(item) {
  const targetUrl = item.liveUrl || item.streamUrl || '';
  if (!targetUrl) {
    return { ok: false, failType: 'offline', reason: 'missing-live-url', resolvedEmbedId: null };
  }

  let pageRes;
  try {
    pageRes = await fetchWithTimeout(targetUrl, { method: 'GET' });
  } catch (err) {
    return {
      ok: false,
      failType: 'offline',
      reason: err.name === 'AbortError' ? 'timeout' : `fetch-error:${err.message}`,
      resolvedEmbedId: item.embedId || null,
    };
  }

  if (pageRes.status === 404) {
    return { ok: false, failType: 'offline', reason: 'yt-page-http-404', resolvedEmbedId: null };
  }
  if (pageRes.status !== 200) {
    return {
      ok: false,
      failType: 'offline',
      reason: `yt-page-http-${pageRes.status}`,
      resolvedEmbedId: item.embedId || null,
    };
  }

  const html = await pageRes.text();
  const canonicalMatch = html.match(
    /<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})"/
  );
  const resolvedEmbedId = canonicalMatch?.[1] || item.embedId || null;

  if (
    /"playabilityStatus"\s*:\s*\{\s*"status"\s*:\s*"(ERROR|UNPLAYABLE|LIVE_STREAM_OFFLINE)"/.test(
      html
    )
  ) {
    return { ok: false, failType: 'offline', reason: 'yt-stream-offline-or-unplayable', resolvedEmbedId };
  }

  if (
    /"playableInEmbed"\s*:\s*false/.test(html) ||
    /Live stream recording is not available|실시간 스트림 녹화를 볼 수 없습니다|Video unavailable/i.test(
      html
    )
  ) {
    return { ok: false, failType: 'embed_blocked', reason: 'yt-embed-disabled', resolvedEmbedId };
  }

  if (/"liveBroadcastDetails"\s*:\s*\{[^}]*"endTimestamp"\s*:/.test(html)) {
    return { ok: false, failType: 'offline', reason: 'yt-broadcast-ended', resolvedEmbedId };
  }

  const isLive =
    /"isLiveNow"\s*:\s*true/.test(html) ||
    /"isLive"\s*:\s*true/.test(html) ||
    /"liveBroadcastDetails"\s*:\s*\{[^}]*"isLiveNow"\s*:\s*true/.test(html);

  if (!isLive) {
    return { ok: false, failType: 'offline', reason: 'yt-not-currently-live', resolvedEmbedId };
  }

  // YouTube oEmbed API (무키)로 정상 응답(200) 및 임베드 허용 여부 검증
  const watchUrl = resolvedEmbedId
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(resolvedEmbedId)}`
    : targetUrl;
  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;

  try {
    const oembedRes = await fetchWithTimeout(oembedUrl, { method: 'GET' });
    if (oembedRes.status === 401 || oembedRes.status === 403) {
      return {
        ok: false,
        failType: 'embed_blocked',
        reason: `yt-oembed-http-${oembedRes.status}`,
        resolvedEmbedId,
      };
    }
    if (oembedRes.status === 404) {
      return {
        ok: false,
        failType: 'offline',
        reason: 'yt-oembed-http-404',
        resolvedEmbedId,
      };
    }
    if (oembedRes.status !== 200) {
      return {
        ok: false,
        failType: 'offline',
        reason: `yt-oembed-http-${oembedRes.status}`,
        resolvedEmbedId,
      };
    }
  } catch (err) {
    return {
      ok: false,
      failType: 'offline',
      reason: err.name === 'AbortError' ? 'yt-oembed-timeout' : 'yt-oembed-error',
      resolvedEmbedId,
    };
  }

  return { ok: true, failType: null, reason: 'yt-live-oembed-ok', resolvedEmbedId, embedAllowed: true };
}

async function checkOfficialLinkTarget(item) {
  const targetUrl = item.liveUrl || item.officialUrl || '';
  if (!targetUrl || !targetUrl.startsWith('https://')) {
    return { ok: false, failType: 'offline', reason: 'invalid-or-non-https-url', embedAllowed: false };
  }

  let res;
  let lastErr = null;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      res = await fetchWithTimeout(targetUrl, { method: 'GET' });
      lastErr = null;
      break;
    } catch (err) {
      lastErr = err;
      if (err.name !== 'AbortError' || attempt === 2) break;
    }
  }
  if (!res) {
    return {
      ok: false,
      failType: 'offline',
      reason: lastErr?.name === 'AbortError' ? 'timeout' : `fetch-error:${lastErr?.message || 'unknown'}`,
      embedAllowed: false,
    };
  }

  if (res.status < 200 || res.status >= 400) {
    return { ok: false, failType: 'offline', reason: `http-${res.status}`, embedAllowed: false };
  }

  const xfo = (res.headers.get('x-frame-options') || '').trim();
  const csp = (res.headers.get('content-security-policy') || '').trim();
  const blockedByXfo = /deny|sameorigin/i.test(xfo);
  const blockedByCsp = /frame-ancestors\s+[^;]*('none'|'self')/i.test(csp);
  const embedAllowed = !blockedByXfo && !blockedByCsp;
  const framePolicy = blockedByXfo
    ? `xfo:${xfo.toLowerCase()}`
    : blockedByCsp
      ? 'csp:frame-ancestors-restricted'
      : 'open-external';

  const finalUrl = res.url || targetUrl;
  if (/\/error\.html|\/common\/error/i.test(finalUrl)) {
    return { ok: false, failType: 'offline', reason: 'redirected-to-error-page', embedAllowed: false };
  }

  const html = await res.text();
  const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1]?.trim() || '';
  if (/에러페이지|404\s*error|not found/i.test(title)) {
    return { ok: false, failType: 'offline', reason: `error-page-title:${title.slice(0, 40)}`, embedAllowed: false };
  }
  if (/비밀번호찾기|아이디찾기|회원가입.*로그인/i.test(title)) {
    return { ok: false, failType: 'offline', reason: `login-or-pwd-page:${title.slice(0, 40)}`, embedAllowed: false };
  }
  const headingsText = (html.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi) || [])
    .map((h) => h.replace(/<[^>]+>/g, '').trim())
    .join(' ');
  if (/프로그램을 실행하는데 문제가 있습니다|서비스 점검 중입니다/i.test(headingsText)) {
    return { ok: false, failType: 'offline', reason: 'app-error-heading', embedAllowed: false };
  }

  const downgradedToHttp = targetUrl.startsWith('https://') && finalUrl.startsWith('http://');

  return {
    ok: true,
    failType: null,
    reason: downgradedToHttp ? `http-${res.status}-ok-http-downgrade` : `http-${res.status}-ok`,
    embedAllowed,
    framePolicy,
    downgradedToHttp,
  };
}

function buildMarkdownReport(payload) {
  const rows = Object.values(payload.byId);
  const persistent = payload.persistentFailures || [];
  const lines = [
    `# Kviewmap 공식 라이브·웹캠 통합 헬스체크 리포트`,
    '',
    `- 점검 시각 (UTC): \`${payload.checkedAt}\``,
    `- 전체 대상: **${payload.summary.total}건** (정상 \`online\`: ${payload.summary.online}, 폴백 \`fallback\`: ${payload.summary.fallback}, 임베드 차단 \`embed_blocked\`: ${payload.summary.embedBlocked}, 오프라인 \`offline\`: ${payload.summary.offline})`,
    `- 3회 연속 장애(알림 대상): **${persistent.length}건**`,
    '',
    `| 거점 | 유형 | 상태 | 연속실패 | 임베드정책 | 사유 |`,
    `| --- | --- | --- | ---: | --- | --- |`,
    ...rows.map(
      (r) =>
        `| ${r.titleKo} (\`${r.slug}\`) | \`${r.sourceKind}\` | **${r.status}** | ${r.consecutiveFailures || 0} | \`${r.framePolicy || (r.embedAllowed ? 'embed-ok' : 'external-only')}\` | \`${r.reason}\` |`
    ),
    '',
  ];

  if (persistent.length > 0) {
    lines.push(`## ⚠️ 3회 이상 연속 실패 항목 (${persistent.length}건 — 약 6시간 이상 지속)`, '');
    for (const item of persistent) {
      lines.push(
        `- **${item.titleKo}** (\`${item.slug}\`): \`${item.status}\` (${item.consecutiveFailures}회 연속) — \`${item.reason}\` (${item.liveUrl || '-'})`
      );
    }
  } else {
    lines.push('3회 이상 연속 장애가 감지된 공식 라이브/웹캠 항목이 없습니다.');
  }

  return `${lines.join('\n')}\n`;
}

async function main() {
  const raw = await fs.readFile(CURATED_PATH, 'utf8');
  const curated = JSON.parse(raw);
  const targets = curated.filter(
    (item) => item.sourceKind === 'live_embed' || item.sourceKind === 'official_link'
  );

  // 기존 consecutiveFailures 카운트 로드
  let prevById = {};
  try {
    const prevRaw = await fs.readFile(OUTPUT_PATH, 'utf8');
    prevById = JSON.parse(prevRaw)?.byId || {};
  } catch {
    prevById = {};
  }

  const checkedAt = new Date().toISOString();
  const byId = {};
  const persistentFailures = [];
  let online = 0;
  let offline = 0;
  let fallback = 0;
  let embedBlocked = 0;

  const CONCURRENCY = Number(process.env.HEALTH_CHECK_CONCURRENCY || 6);
  console.log(
    `[health-check] 공식 라이브·웹캠 ${targets.length}건 통합 점검 시작 (timeout=${TIMEOUT_MS}ms, concurrency=${CONCURRENCY})`
  );

  for (let i = 0; i < targets.length; i += CONCURRENCY) {
    const batch = targets.slice(i, i + CONCURRENCY);
    const batchResults = await Promise.all(
      batch.map(async (item) => {
        const result =
          item.sourceKind === 'live_embed' || isYouTubeUrl(item.liveUrl)
            ? await checkYouTubeTarget(item)
            : await checkOfficialLinkTarget(item);
        return { item, result };
      })
    );

    for (const { item, result } of batchResults) {
      const prevFails = Number(prevById[item.id]?.consecutiveFailures || 0);
      const isNetDrop =
        result.reason === 'timeout' || String(result.reason || '').startsWith('fetch-error:');
      const isCiGeoBlocked =
        item.sourceKind === 'official_link' && item.allowCiGeoBlock === true && !result.ok && isNetDrop;
      const consecutiveFailures = result.ok || isCiGeoBlocked ? 0 : prevFails + 1;
      const isTransientOfficialNetError =
        item.sourceKind === 'official_link' &&
        !result.ok &&
        isNetDrop &&
        consecutiveFailures < PERSISTENT_FAIL_THRESHOLD;

      let status = 'online';
      let effectiveReason = result.reason;
      if (!result.ok) {
        if (isCiGeoBlocked) {
          status = 'online';
          effectiveReason = 'ci-geo-blocked-retained';
        } else if (isTransientOfficialNetError) {
          status = 'online';
          effectiveReason = `transient-${result.reason}-retained`;
        } else if (result.failType === 'embed_blocked') {
          status = 'embed_blocked';
        } else {
          status = item.fallbackToWeather !== false ? 'fallback' : 'offline';
        }
      }

      if (status === 'online') online += 1;
      else if (status === 'embed_blocked') embedBlocked += 1;
      else if (status === 'fallback') fallback += 1;
      else offline += 1;

      const entry = {
        id: item.id,
        slug: item.slug,
        titleKo: item.titleKo,
        sourceKind: item.sourceKind,
        liveUrl: item.liveUrl || item.officialUrl || null,
        status,
        consecutiveFailures,
        embedAllowed: Boolean(result.embedAllowed),
        framePolicy: result.framePolicy || (result.embedAllowed ? 'embed-ok' : 'external-only'),
        checkedAt,
        reason: effectiveReason,
        resolvedEmbedId: result.resolvedEmbedId || item.embedId || null,
      };

      byId[item.id] = entry;
      if (!result.ok && !isCiGeoBlocked && consecutiveFailures >= PERSISTENT_FAIL_THRESHOLD) {
        persistentFailures.push(entry);
      }

      console.log(
        `  [${result.ok || isCiGeoBlocked ? 'OK  ' : 'FAIL'}] ${item.slug} (${item.sourceKind}) -> ${status} (fail=${consecutiveFailures}, ${effectiveReason})`
      );
    }
  }

  const payload = {
    checkedAt,
    summary: {
      total: targets.length,
      online,
      fallback,
      embedBlocked,
      offline,
      persistentFailures: persistentFailures.length,
    },
    persistentFailures,
    byId,
  };

  if (!DRY_RUN) {
    await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
    console.log(
      `[health-check] data/health-status.json 저장 완료 (online=${online}, fallback=${fallback}, embed_blocked=${embedBlocked}, offline=${offline}, persistent=${persistentFailures.length})`
    );
  }

  const md = buildMarkdownReport(payload);
  if (REPORT_MD_PATH) {
    await fs.writeFile(REPORT_MD_PATH, md, 'utf8');
  }
  if (ALERT_FILE_PATH && persistentFailures.length > 0) {
    await fs.writeFile(ALERT_FILE_PATH, md, 'utf8');
    console.log(`[health-check] ⚠️ 3회 연속 장애 ${persistentFailures.length}건 -> ${ALERT_FILE_PATH} 기록`);
  }
}

main().catch((err) => {
  console.error('[health-check] Soft-Fail 오류(빌드 중단 방지):', err.message || err);
  process.exit(0);
});
