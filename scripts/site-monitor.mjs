#!/usr/bin/env node
/**
 * scripts/site-monitor.mjs
 *
 * kviewmap.com 프로덕션 라이브 사이트 자동 종합 감시 (Smoke Test)
 * - 핵심 페이지 200 OK (/ , /en/ , /guide/ , /sitemap.xml , /cam/daegwallyeong-pass/)
 * - www -> 루트 301 리다이렉트 확인
 * - /data/cameras.json 전체 수 / 온라인 수 / 도로 CCTV(hls) 온라인 수 확인
 * - /data/weather.json 커버리지 및 최근 갱신 시각(8시간 이내) 확인
 * - /api/live-streams 정상 응답 및 실시간 스트림 개수 확인
 *
 * 이상 발견 시 exit code 1 반환 + 마크다운 리포트(--report-file) 및 GITHUB_STEP_SUMMARY 기록
 */

import fs from 'node:fs/promises';

const SITE_URL = (process.env.SITE_URL || 'https://kviewmap.com').replace(/\/+$/, '');
const MIN_TOTAL_CAMERAS = Number(process.env.MONITOR_MIN_TOTAL || 80);
const MIN_ONLINE_CAMERAS = Number(process.env.MONITOR_MIN_ONLINE || 70);
const MIN_ONLINE_ROAD_HLS = Number(process.env.MONITOR_MIN_ROAD_HLS || 40);
const MIN_LIVE_STREAMS = Number(process.env.MONITOR_MIN_LIVE_STREAMS || 50);
const MAX_WEATHER_AGE_HOURS = Number(process.env.MONITOR_MAX_WEATHER_AGE_H || 8);

const args = process.argv.slice(2);
const reportIdx = args.indexOf('--report-file');
const REPORT_FILE = reportIdx !== -1 ? args[reportIdx + 1] : null;

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': 'KViewMapMonitor/1.0 (+https://kviewmap.com)',
        ...(options.headers || {}),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function runCheck(name, fn) {
  const started = Date.now();
  try {
    const detail = await fn();
    return { name, ok: true, detail, ms: Date.now() - started };
  } catch (err) {
    return {
      name,
      ok: false,
      detail: err?.message || String(err),
      ms: Date.now() - started,
    };
  }
}

async function main() {
  const checks = [];
  const bust = `t=${Date.now()}`;

  // 1. 핵심 페이지 200 OK
  const pages = ['/', '/en/', '/guide/', '/sitemap.xml', '/cam/daegwallyeong-pass/'];
  for (const p of pages) {
    checks.push(
      await runCheck(`페이지 ${p}`, async () => {
        const res = await fetchWithTimeout(`${SITE_URL}${p}`, { method: 'GET' });
        if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (text.length < 500) throw new Error(`응답 본문이 너무 짧음 (${text.length}B)`);
        return `200 OK (${text.length.toLocaleString()}B)`;
      })
    );
  }

  // 2. www -> 루트 301 리다이렉트
  if (SITE_URL === 'https://kviewmap.com') {
    checks.push(
      await runCheck('www → 루트 301 리다이렉트', async () => {
        const res = await fetchWithTimeout('https://www.kviewmap.com/guide/', {
          method: 'GET',
          redirect: 'manual',
        });
        const loc = res.headers.get('location') || '';
        if (res.status !== 301 || loc !== 'https://kviewmap.com/guide/') {
          throw new Error(`예상(301 -> https://kviewmap.com/guide/), 실제(${res.status} -> ${loc})`);
        }
        return `301 -> ${loc}`;
      })
    );
  }

  // 3. cameras.json 상태 및 도로 CCTV 온라인 수
  checks.push(
    await runCheck('cameras.json (도로 CCTV 온라인)', async () => {
      const res = await fetchWithTimeout(`${SITE_URL}/data/cameras.json?${bust}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const list = await res.json();
      if (!Array.isArray(list)) throw new Error('배열 형식이 아님');

      const total = list.length;
      const online = list.filter((c) => c.status === 'online').length;
      const roadTotal = list.filter((c) => c.sourceType === 'hls').length;
      const roadOnline = list.filter((c) => c.sourceType === 'hls' && c.status === 'online').length;

      const summary = `전체 ${total} / 온라인 ${online} / 도로 CCTV ${roadOnline}/${roadTotal}`;
      if (total < MIN_TOTAL_CAMERAS) throw new Error(`전체 수 부족 (${summary})`);
      if (online < MIN_ONLINE_CAMERAS) throw new Error(`온라인 수 부족 (${summary})`);
      if (roadOnline < MIN_ONLINE_ROAD_HLS) {
        throw new Error(`도로 CCTV 온라인 수 기준(${MIN_ONLINE_ROAD_HLS}) 미달 (${summary})`);
      }
      return summary;
    })
  );

  // 4. weather.json 커버리지 및 신선도 (배포 직후 엣지 전파 지연 대비 최대 3회 재시도)
  checks.push(
    await runCheck('weather.json (기상 갱신)', async () => {
      let lastErr = null;
      for (let attempt = 1; attempt <= 3; attempt += 1) {
        const res = await fetchWithTimeout(`${SITE_URL}/data/weather.json?t=${Date.now()}&a=${attempt}`);
        if (!res.ok) {
          lastErr = new Error(`HTTP ${res.status}`);
        } else {
          const payload = await res.json();
          const count = Object.keys(payload?.byCameraId || {}).length;
          const updatedAt = payload?.updatedAt ? new Date(payload.updatedAt) : null;
          if (!updatedAt || Number.isNaN(updatedAt.getTime())) {
            throw new Error('updatedAt 누락');
          }
          const ageHours = (Date.now() - updatedAt.getTime()) / (1000 * 60 * 60);
          const summary = `${count}곳, ${ageHours.toFixed(1)}시간 전 갱신 (${payload.sourceMode || 'unknown'})`;
          if (count < MIN_TOTAL_CAMERAS) throw new Error(`기상 항목 수 부족 (${summary})`);
          if (ageHours <= MAX_WEATHER_AGE_HOURS) {
            return summary;
          }
          lastErr = new Error(`기상 갱신 지연 (${ageHours.toFixed(1)}시간 > ${MAX_WEATHER_AGE_HOURS}시간)`);
        }
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, 5000));
        }
      }
      throw lastErr || new Error('weather.json 확인 실패');
    })
  );

  // 5. /api/live-streams (1회 재시도 포함)
  checks.push(
    await runCheck('/api/live-streams (실시간 ITS)', async () => {
      let lastErr = null;
      for (let attempt = 1; attempt <= 2; attempt += 1) {
        try {
          const res = await fetchWithTimeout(`${SITE_URL}/api/live-streams`, {}, 25000);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const payload = await res.json();
          const minRequired = payload?.source === 'static-fallback' ? 50 : MIN_LIVE_STREAMS;
          if (!payload?.ok || Number(payload.count || 0) < minRequired) {
            throw new Error(`ok=${payload?.ok}, source=${payload?.source}, count=${payload?.count}`);
          }
          return `ok=true, ${payload.count}개 (${payload.source || 'live-its'}, ${payload.colo || '-'})`;
        } catch (err) {
          lastErr = err;
        }
      }
      throw lastErr || new Error('응답 실패');
    })
  );

  // 6. FAQPage JSON-LD 출력 및 유효성 확인
  checks.push(
    await runCheck('FAQPage JSON-LD (리치 스니펫)', async () => {
      const res = await fetchWithTimeout(`${SITE_URL}/cam/anbandegi-stargazing/?${bust}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
      if (!scripts.length) throw new Error('JSON-LD 스크립트 없음');
      let faqCount = 0;
      for (const m of scripts) {
        const parsed = JSON.parse(m[1]);
        const nodes = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
        for (const n of nodes) {
          if (n?.['@type'] === 'FAQPage' && Array.isArray(n.mainEntity)) {
            faqCount = n.mainEntity.length;
          }
        }
      }
      if (faqCount < 3) throw new Error(`FAQPage 항목 부족 (${faqCount}건)`);
      return `FAQPage 유효 (Q&A ${faqCount}건)`;
    })
  );

  const failed = checks.filter((c) => !c.ok);
  const nowKst = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });

  const lines = [
    `### ${failed.length === 0 ? '✅' : '🚨'} kviewmap.com 라이브 자동 점검 결과 (${nowKst} KST)`,
    '',
    '| 항목 | 상태 | 상세 | 응답시간 |',
    '|---|---|---|---|',
    ...checks.map(
      (c) => `| ${c.name} | ${c.ok ? '✅ 정상' : '❌ 실패'} | ${c.detail} | ${c.ms}ms |`
    ),
    '',
    failed.length === 0
      ? `총 ${checks.length}개 항목 모두 정상입니다.`
      : `**총 ${failed.length}개 항목에서 이상이 감지되었습니다.** 확인이 필요합니다.`,
  ];

  const markdown = `${lines.join('\n')}\n`;
  console.log(markdown);

  if (REPORT_FILE) {
    await fs.writeFile(REPORT_FILE, markdown, 'utf8');
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    await fs.appendFile(process.env.GITHUB_STEP_SUMMARY, markdown, 'utf8');
  }

  if (failed.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('[site-monitor] 치명적 오류:', err);
  process.exit(1);
});
