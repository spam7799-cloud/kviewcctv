#!/usr/bin/env node
/**
 * scripts/health-check.mjs
 *
 * data/curated-sources.json의 공식 라이브(live_embed) 및 공식 웹캠(official_link) 상태를 점검한다.
 * - HTTP 응답 상태 코드(200 OK 등) 및 5초 타임아웃 체크
 * - YouTube URL(/channel/.../live, /watch?v=...)인 경우 라이브 활성 여부 + oEmbed 200 + 임베드 가능 여부 검증
 * - 결과를 data/health-status.json에 저장 (status: "online" | "offline" | "fallback")
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CURATED_PATH = path.join(ROOT_DIR, 'data', 'curated-sources.json');
const OUTPUT_PATH = path.join(ROOT_DIR, 'data', 'health-status.json');

const TIMEOUT_MS = Number(process.env.HEALTH_CHECK_TIMEOUT_MS || 5000);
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
    return { ok: false, reason: 'missing-live-url', resolvedEmbedId: null };
  }

  let pageRes;
  try {
    pageRes = await fetchWithTimeout(targetUrl, { method: 'GET' });
  } catch (err) {
    return {
      ok: false,
      reason: err.name === 'AbortError' ? 'timeout-5s' : `fetch-error:${err.message}`,
      resolvedEmbedId: null,
    };
  }

  if (pageRes.status !== 200) {
    return { ok: false, reason: `yt-page-http-${pageRes.status}`, resolvedEmbedId: null };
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
    return { ok: false, reason: 'yt-stream-offline-or-unplayable', resolvedEmbedId };
  }

  if (
    /"playableInEmbed"\s*:\s*false/.test(html) ||
    /Live stream recording is not available|실시간 스트림 녹화를 볼 수 없습니다|Video unavailable/i.test(
      html
    )
  ) {
    return { ok: false, reason: 'yt-embed-disabled', resolvedEmbedId };
  }

  if (/"liveBroadcastDetails"\s*:\s*\{[^}]*"endTimestamp"\s*:/.test(html)) {
    return { ok: false, reason: 'yt-broadcast-ended', resolvedEmbedId };
  }

  const isLive =
    /"isLiveNow"\s*:\s*true/.test(html) ||
    /"isLive"\s*:\s*true/.test(html) ||
    /"liveBroadcastDetails"\s*:\s*\{[^}]*"isLiveNow"\s*:\s*true/.test(html);

  if (!isLive) {
    return { ok: false, reason: 'yt-not-currently-live', resolvedEmbedId };
  }

  // YouTube oEmbed 200 및 임베드 허용 확인
  const watchUrl = resolvedEmbedId
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(resolvedEmbedId)}`
    : targetUrl;
  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;

  try {
    const oembedRes = await fetchWithTimeout(oembedUrl, { method: 'GET' });
    if (oembedRes.status !== 200) {
      return {
        ok: false,
        reason: `yt-oembed-http-${oembedRes.status}`,
        resolvedEmbedId,
      };
    }
  } catch (err) {
    return {
      ok: false,
      reason: err.name === 'AbortError' ? 'yt-oembed-timeout-5s' : `yt-oembed-error`,
      resolvedEmbedId,
    };
  }

  return { ok: true, reason: 'yt-live-oembed-ok', resolvedEmbedId };
}

async function checkOfficialLinkTarget(item) {
  const targetUrl = item.liveUrl || item.officialUrl || '';
  if (!targetUrl || !targetUrl.startsWith('https://')) {
    return { ok: false, reason: 'invalid-or-non-https-url' };
  }

  let res;
  try {
    res = await fetchWithTimeout(targetUrl, { method: 'GET' });
  } catch (err) {
    return {
      ok: false,
      reason: err.name === 'AbortError' ? 'timeout-5s' : `fetch-error:${err.message}`,
    };
  }

  if (res.status < 200 || res.status >= 400) {
    return { ok: false, reason: `http-${res.status}` };
  }

  const finalUrl = res.url || targetUrl;
  if (/\/error\.html|\/common\/error/i.test(finalUrl)) {
    return { ok: false, reason: 'redirected-to-error-page' };
  }

  const html = await res.text();
  const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1]?.trim() || '';
  if (/에러페이지|404\s*error|not found/i.test(title)) {
    return { ok: false, reason: `error-page-title:${title.slice(0, 40)}` };
  }

  return { ok: true, reason: `http-${res.status}-ok` };
}

function buildMarkdownReport(payload) {
  const rows = Object.values(payload.byId);
  const issues = rows.filter((r) => r.status !== 'online');
  const lines = [
    `# Kviewmap 공식 라이브·웹캠 주간 헬스체크 리포트`,
    '',
    `- 점검 시각 (UTC): \`${payload.checkedAt}\``,
    `- 전체 대상: **${payload.summary.total}건** (정상 \`online\`: ${payload.summary.online}, 폴백 \`fallback\`: ${payload.summary.fallback}, 오프라인 \`offline\`: ${payload.summary.offline})`,
    '',
    `| 거점 | 유형 | 상태 | 사유 | URL |`,
    `| --- | --- | --- | --- | --- |`,
    ...rows.map(
      (r) =>
        `| ${r.titleKo} (\`${r.id}\`) | \`${r.sourceKind}\` | **${r.status}** | \`${r.reason}\` | ${r.liveUrl || '-'} |`
    ),
    '',
  ];

  if (issues.length > 0) {
    lines.push(
      `## 조치 필요 항목 (${issues.length}건)`,
      '',
      `아래 항목이 비활성(\`fallback\` / \`offline\`) 상태로 감지되었습니다. 자동 커밋은 수행하지 않았으니 확인 후 \`data/curated-sources.json\` 및 \`data/health-status.json\` 갱신 여부를 승인해 주세요.`,
      ''
    );
    for (const item of issues) {
      lines.push(`- **${item.titleKo}** (\`${item.id}\`): \`${item.status}\` — \`${item.reason}\``);
    }
  } else {
    lines.push('모든 공식 라이브 및 공식 웹캠 링크가 정상(`online`) 응답 중입니다.');
  }

  return `${lines.join('\n')}\n`;
}

async function main() {
  const raw = await fs.readFile(CURATED_PATH, 'utf8');
  const curated = JSON.parse(raw);
  const targets = curated.filter(
    (item) => item.sourceKind === 'live_embed' || item.sourceKind === 'official_link'
  );

  const checkedAt = new Date().toISOString();
  const byId = {};
  let online = 0;
  let offline = 0;
  let fallback = 0;

  console.log(`[health-check] 공식 라이브·웹캠 ${targets.length}건 점검 시작 (timeout=${TIMEOUT_MS}ms)`);

  for (const item of targets) {
    const result =
      item.sourceKind === 'live_embed' || isYouTubeUrl(item.liveUrl)
        ? await checkYouTubeTarget(item)
        : await checkOfficialLinkTarget(item);

    let status = 'online';
    if (!result.ok) {
      status = item.fallbackToWeather !== false ? 'fallback' : 'offline';
    }

    if (status === 'online') online += 1;
    else if (status === 'fallback') fallback += 1;
    else offline += 1;

    byId[item.id] = {
      id: item.id,
      slug: item.slug,
      titleKo: item.titleKo,
      sourceKind: item.sourceKind,
      liveUrl: item.liveUrl || item.officialUrl || null,
      status,
      checkedAt,
      reason: result.reason,
      resolvedEmbedId: result.resolvedEmbedId || item.embedId || null,
    };

    const tag = status === 'online' ? 'OK      ' : status === 'fallback' ? 'FALLBACK' : 'OFFLINE ';
    console.log(`  [${tag}] ${item.id} (${item.sourceKind}) -> ${status} (${result.reason})`);
  }

  const payload = {
    checkedAt,
    summary: {
      total: targets.length,
      online,
      offline,
      fallback,
    },
    byId,
  };

  if (!DRY_RUN) {
    await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
    console.log(`[health-check] data/health-status.json 저장 완료 (online=${online}, fallback=${fallback}, offline=${offline})`);
  }

  if (REPORT_MD_PATH) {
    const md = buildMarkdownReport(payload);
    await fs.writeFile(REPORT_MD_PATH, md, 'utf8');
    console.log(`[health-check] 리포트 저장 완료: ${REPORT_MD_PATH}`);
  }
}

main().catch((err) => {
  console.error('[health-check] 오류 발생:', err);
  process.exit(1);
});
