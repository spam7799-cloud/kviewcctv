#!/usr/bin/env node
/**
 * scripts/cf-analytics.mjs
 *
 * Cloudflare GraphQL Analytics + Web Analytics (RUM) 접속기록 분석 스크립트
 * - .env 의 CLOUDFLARE_ANALYTICS_TOKEN (읽기 전용), CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_ZONE_ID 사용
 * - 사용법: node scripts/cf-analytics.mjs [--days 7]
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from './lib/env.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
loadEnv(ROOT_DIR);

const TOKEN = (process.env.CLOUDFLARE_ANALYTICS_TOKEN || '').trim();
const ACCOUNT_ID = (process.env.CLOUDFLARE_ACCOUNT_ID || '').trim();
const ZONE_ID = (process.env.CLOUDFLARE_ZONE_ID || '').trim();

const args = process.argv.slice(2);
const daysIdx = args.indexOf('--days');
const DAYS = Math.max(1, Math.min(30, Number(daysIdx !== -1 ? args[daysIdx + 1] : 7) || 7));

if (!TOKEN || !ACCOUNT_ID || !ZONE_ID) {
  console.error(
    '[cf-analytics] .env에 CLOUDFLARE_ANALYTICS_TOKEN, CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_ZONE_ID가 필요합니다.'
  );
  process.exit(1);
}

async function cfRest(apiPath) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${apiPath}`, {
    headers: { Authorization: `Bearer ${TOKEN}`, Accept: 'application/json' },
  });
  const data = await res.json();
  if (!res.ok || data.success === false) {
    throw new Error(`REST ${apiPath} HTTP ${res.status}: ${JSON.stringify(data.errors || data)}`);
  }
  return data.result;
}

async function cfGraphQL(query, variables) {
  const res = await fetch('https://api.cloudflare.com/client/v4/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  if (!res.ok || (data.errors && data.errors.length > 0)) {
    throw new Error(`GraphQL error: ${JSON.stringify(data.errors || data)}`);
  }
  return data.data;
}

function fmtDate(d) {
  return d.toISOString().slice(0, 10);
}

async function main() {
  const now = new Date();
  const since = new Date(now.getTime() - (DAYS - 1) * 86400 * 1000);
  const sinceDate = fmtDate(since);
  const untilDate = fmtDate(now);
  const sinceIso = new Date(now.getTime() - DAYS * 86400 * 1000).toISOString();
  const untilIso = now.toISOString();

  console.log(`\n=== kviewmap.com Cloudflare 접속기록 분석 (최근 ${DAYS}일: ${sinceDate} ~ ${untilDate}) ===\n`);

  // 1. Zone HTTP Analytics
  const zoneData = await cfGraphQL(
    `query($zoneTag: String!, $since: Date!, $until: Date!) {
      viewer {
        zones(filter: { zoneTag: $zoneTag }) {
          httpRequests1dGroups(limit: 31, filter: { date_geq: $since, date_leq: $until }, orderBy: [date_ASC]) {
            dimensions { date }
            sum {
              requests
              cachedRequests
              bytes
              pageViews
              threats
              countryMap { clientCountryName requests }
              responseStatusMap { edgeResponseStatus requests }
            }
            uniq { uniques }
          }
        }
      }
    }`,
    { zoneTag: ZONE_ID, since: sinceDate, until: untilDate }
  );

  const days = zoneData?.viewer?.zones?.[0]?.httpRequests1dGroups || [];
  let totalReq = 0;
  let totalCached = 0;
  let totalBytes = 0;
  let totalPv = 0;
  let totalThreats = 0;
  const countryTotals = {};
  const statusTotals = {};

  console.log('## 1. 일별 트래픽 추이 (Zone HTTP)');
  console.log('| 날짜 | 요청 수 | 캐시율 | 페이지뷰 | 고유 방문자 | 대역폭(MB) | 위협 차단 |');
  console.log('|---|---:|---:|---:|---:|---:|---:|');
  for (const row of days) {
    const s = row.sum || {};
    const u = row.uniq?.uniques || 0;
    const req = s.requests || 0;
    const cached = s.cachedRequests || 0;
    const cachePct = req > 0 ? ((cached / req) * 100).toFixed(1) : '0.0';
    const mb = ((s.bytes || 0) / (1024 * 1024)).toFixed(2);
    totalReq += req;
    totalCached += cached;
    totalBytes += s.bytes || 0;
    totalPv += s.pageViews || 0;
    totalThreats += s.threats || 0;

    for (const c of s.countryMap || []) {
      countryTotals[c.clientCountryName] = (countryTotals[c.clientCountryName] || 0) + (c.requests || 0);
    }
    for (const st of s.responseStatusMap || []) {
      statusTotals[st.edgeResponseStatus] = (statusTotals[st.edgeResponseStatus] || 0) + (st.requests || 0);
    }

    console.log(`| ${row.dimensions.date} | ${req.toLocaleString()} | ${cachePct}% | ${(s.pageViews || 0).toLocaleString()} | ${u.toLocaleString()} | ${mb} | ${s.threats || 0} |`);
  }
  const avgCache = totalReq > 0 ? ((totalCached / totalReq) * 100).toFixed(1) : '0.0';
  console.log(
    `\n합계: 요청 ${totalReq.toLocaleString()}건 / 캐시율 ${avgCache}% / 페이지뷰 ${totalPv.toLocaleString()} / 대역폭 ${(totalBytes / (1024 * 1024)).toFixed(2)} MB / 위협 차단 ${totalThreats}건\n`
  );

  const topCountries = Object.entries(countryTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  console.log('## 2. 국가별 요청 TOP 10');
  for (const [cc, cnt] of topCountries) {
    const pct = totalReq > 0 ? ((cnt / totalReq) * 100).toFixed(1) : '0.0';
    console.log(`- ${cc}: ${cnt.toLocaleString()}건 (${pct}%)`);
  }

  const topStatuses = Object.entries(statusTotals).sort((a, b) => b[1] - a[1]);
  console.log('\n## 3. HTTP 상태 코드 분포');
  for (const [code, cnt] of topStatuses) {
    const pct = totalReq > 0 ? ((cnt / totalReq) * 100).toFixed(1) : '0.0';
    console.log(`- HTTP ${code}: ${cnt.toLocaleString()}건 (${pct}%)`);
  }

  // 2. Web Analytics (RUM)
  console.log('\n## 4. Cloudflare Web Analytics (실제 브라우저 RUM)');
  try {
    const sites = await cfRest(`/accounts/${ACCOUNT_ID}/rum/site_info/list?per_page=50`);
    const target = (sites || []).find(
      (s) =>
        s.ruleset?.zone_tag === ZONE_ID ||
        String(s.ruleset?.zone_name || s.host || '').includes('kviewmap.com')
    );
    if (!target) {
      console.log('- kviewmap.com Web Analytics 사이트가 아직 등록되지 않았습니다.');
      return;
    }

    const siteTag = target.site_tag;
    const rumData = await cfGraphQL(
      `query($accountTag: String!, $siteTag: String!, $since: Time!, $until: Time!) {
        viewer {
          accounts(filter: { accountTag: $accountTag }) {
            totals: rumPageloadEventsAdaptiveGroups(
              limit: 1
              filter: { siteTag: $siteTag, datetime_geq: $since, datetime_leq: $until, bot: 0 }
            ) {
              count
              sum { visits }
            }
            paths: rumPageloadEventsAdaptiveGroups(
              limit: 15
              filter: { siteTag: $siteTag, datetime_geq: $since, datetime_leq: $until, bot: 0 }
              orderBy: [count_DESC]
            ) {
              count
              sum { visits }
              dimensions { requestPath }
            }
            referers: rumPageloadEventsAdaptiveGroups(
              limit: 10
              filter: { siteTag: $siteTag, datetime_geq: $since, datetime_leq: $until, bot: 0 }
              orderBy: [count_DESC]
            ) {
              count
              sum { visits }
              dimensions { refererHost }
            }
            devices: rumPageloadEventsAdaptiveGroups(
              limit: 10
              filter: { siteTag: $siteTag, datetime_geq: $since, datetime_leq: $until, bot: 0 }
              orderBy: [count_DESC]
            ) {
              count
              sum { visits }
              dimensions { deviceType }
            }
            countries: rumPageloadEventsAdaptiveGroups(
              limit: 10
              filter: { siteTag: $siteTag, datetime_geq: $since, datetime_leq: $until, bot: 0 }
              orderBy: [count_DESC]
            ) {
              count
              sum { visits }
              dimensions { countryName }
            }
            vitals: rumWebVitalsEventsAdaptiveGroups(
              limit: 1
              filter: { siteTag: $siteTag, datetime_geq: $since, datetime_leq: $until, bot: 0 }
            ) {
              count
              quantiles {
                largestContentfulPaintP75
                interactionToNextPaintP75
                cumulativeLayoutShiftP75
                firstContentfulPaintP75
              }
            }
          }
        }
      }`,
      { accountTag: ACCOUNT_ID, siteTag, since: sinceIso, until: untilIso }
    );

    const acc = rumData?.viewer?.accounts?.[0] || {};
    const tot = acc.totals?.[0];
    const pv = tot?.count || 0;
    const visits = tot?.sum?.visits || 0;
    const pvPerVisit = visits > 0 ? (pv / visits).toFixed(2) : '0.00';
    console.log(`- 사이트: ${target.ruleset?.zone_name || target.host || 'kviewmap.com'} (siteTag=${siteTag})`);
    console.log(`- 실제 페이지뷰: ${pv.toLocaleString()} / 방문(Visits): ${visits.toLocaleString()} / 방문당 페이지뷰: ${pvPerVisit}`);

    const vq = acc.vitals?.[0]?.quantiles;
    if (vq) {
      const toMs = (v) => (v != null ? `${Math.round(v / 1000)}ms` : 'N/A');
      const lcp = toMs(vq.largestContentfulPaintP75);
      const inp = toMs(vq.interactionToNextPaintP75);
      const cls = vq.cumulativeLayoutShiftP75 != null ? Number(vq.cumulativeLayoutShiftP75).toFixed(3) : 'N/A';
      const fcp = toMs(vq.firstContentfulPaintP75);
      console.log(`- Core Web Vitals (p75): LCP ${lcp} | INP ${inp} | CLS ${cls} | FCP ${fcp}`);
    }

    console.log('\n### 인기 페이지 TOP 15');
    for (const r of acc.paths || []) {
      console.log(`- ${r.dimensions.requestPath || '/'}: PV ${r.count} (방문 ${r.sum?.visits || 0})`);
    }

    console.log('\n### 유입 경로 (Referrer) TOP 10');
    for (const r of acc.referers || []) {
      console.log(`- ${r.dimensions.refererHost || '(직접 유입 / Direct)'}: PV ${r.count} (방문 ${r.sum?.visits || 0})`);
    }

    console.log('\n### 기기 유형');
    for (const r of acc.devices || []) {
      console.log(`- ${r.dimensions.deviceType || 'unknown'}: PV ${r.count} (방문 ${r.sum?.visits || 0})`);
    }

    console.log('\n### 실제 방문 국가');
    for (const r of acc.countries || []) {
      console.log(`- ${r.dimensions.countryName || 'unknown'}: PV ${r.count} (방문 ${r.sum?.visits || 0})`);
    }
  } catch (err) {
    console.error('- Web Analytics 조회 오류:', err.message);
  }
}

main().catch((err) => {
  console.error('[cf-analytics] 오류:', err.message);
  process.exit(1);
});
