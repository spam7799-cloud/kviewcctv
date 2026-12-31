#!/usr/bin/env node
/**
 * scripts/build.mjs
 *
 * data/cameras.json + data/weather.json을 기반으로 Cloudflare Pages 배포용 정적 사이트(dist/)를 생성한다.
 * - 국문 지도: dist/index.html
 * - 영문 지도: dist/en/index.html
 * - 국문 거점 페이지: dist/cam/{slug}/index.html (전체 카메라)
 * - 영문 거점 페이지: dist/en/cam/{slug}/index.html (isFeaturedEn === true 핵심 명소만)
 * - sitemap.xml (hreflang 포함), robots.txt, 404.html, 에셋 및 JSON 데이터 복사
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from './lib/env.mjs';
import { findNearestCameras } from './lib/geo.mjs';
import { renderMapPage } from '../src/templates/map-page.mjs';
import { renderCamPage } from '../src/templates/cam-page.mjs';
import { renderLayout } from '../src/templates/layout.mjs';
import { renderInfoPage } from '../src/templates/info-pages.mjs';
import {
  GUIDE_SLUGS,
  renderGuideArticlePage,
  renderGuideHubPage,
} from '../src/templates/guide-page.mjs';
import { EN_FEATURED_OVERRIDES } from '../src/data/en-featured-overrides.mjs';
import { ZH_TW_BUSAN_GUIDE, ZH_TW_BUSAN_SPOTS } from '../src/data/zh-tw-busan.mjs';
import { renderZhTwBusanGuidePage, renderZhTwCamPage } from '../src/templates/zh-tw-pages.mjs';
import {
  computeSiteCounts,
  isLiveCamera,
  LEGACY_EN_NUMERIC_SLUGS,
  LEGACY_NUMERIC_SLUG_MAP,
  resolveCanonicalSlug,
} from '../src/lib/spot-utils.mjs';
import {
  renderFavoritesPage,
  renderRoutesPage,
  renderSpotsDirectoryPage,
  renderStargazingRankPage,
} from '../src/templates/feature-pages.mjs';

const INFO_PAGE_KEYS = ['about', 'privacy', 'terms'];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

loadEnv(ROOT_DIR);

const SITE_URL = (
  process.env.SITE_URL ||
  process.env.CF_PAGES_URL ||
  'https://kviewmap.com'
).replace(/\/+$/, '');
const RAW_VWORLD_KEY = (process.env.VWORLD_API_KEY || '').trim();
const VWORLD_API_KEY =
  RAW_VWORLD_KEY && RAW_VWORLD_KEY !== 'your_vworld_api_key_here' ? RAW_VWORLD_KEY : '';
const ADSENSE_CLIENT_ID = (process.env.ADSENSE_CLIENT_ID || '').trim();
const ENABLE_AFFILIATE = process.env.ENABLE_AFFILIATE === 'true';

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function writeHtml(relPath, html) {
  const fullPath = path.join(DIST_DIR, relPath);
  await ensureDir(path.dirname(fullPath));
  await fs.writeFile(fullPath, html, 'utf8');
}

function buildSitemapXml(cameras, lastmod) {
  const urls = [];

  // 메인 지도 KO / EN
  urls.push({
    loc: `${SITE_URL}/`,
    lastmod,
    changefreq: 'hourly',
    priority: '1.0',
    alternates: [
      { hreflang: 'ko', href: `${SITE_URL}/` },
      { hreflang: 'en', href: `${SITE_URL}/en/` },
      { hreflang: 'x-default', href: `${SITE_URL}/` },
    ],
  });

  urls.push({
    loc: `${SITE_URL}/en/`,
    lastmod,
    changefreq: 'hourly',
    priority: '0.9',
    alternates: [
      { hreflang: 'ko', href: `${SITE_URL}/` },
      { hreflang: 'en', href: `${SITE_URL}/en/` },
      { hreflang: 'x-default', href: `${SITE_URL}/` },
    ],
  });

  // 신규 기능 허브 페이지 (/spots/, /stargazing/, /routes/, KO & EN)
  for (const key of ['spots', 'stargazing', 'routes']) {
    const koUrl = `${SITE_URL}/${key}/`;
    const enUrl = `${SITE_URL}/en/${key}/`;
    const alts = [
      { hreflang: 'ko', href: koUrl },
      { hreflang: 'en', href: enUrl },
      { hreflang: 'x-default', href: koUrl },
    ];
    urls.push({ loc: koUrl, lastmod, changefreq: 'hourly', priority: '0.85', alternates: alts });
    urls.push({ loc: enUrl, lastmod, changefreq: 'hourly', priority: '0.85', alternates: alts });
  }

  // 가이드 허브 및 5개 가이드 페이지 (KO & EN)
  const guideHubKo = `${SITE_URL}/guide/`;
  const guideHubEn = `${SITE_URL}/en/guide/`;
  const guideHubAlts = [
    { hreflang: 'ko', href: guideHubKo },
    { hreflang: 'en', href: guideHubEn },
    { hreflang: 'x-default', href: guideHubKo },
  ];
  urls.push({ loc: guideHubKo, lastmod, changefreq: 'weekly', priority: '0.85', alternates: guideHubAlts });
  urls.push({ loc: guideHubEn, lastmod, changefreq: 'weekly', priority: '0.85', alternates: guideHubAlts });

  for (const slug of GUIDE_SLUGS) {
    const gKo = `${SITE_URL}/guide/${slug}/`;
    const gEn = `${SITE_URL}/en/guide/${slug}/`;
    const hasZh = slug === ZH_TW_BUSAN_GUIDE.slug;
    const gZh = `${SITE_URL}/zh-tw/guide/${slug}/`;
    const gAlts = [
      { hreflang: 'ko', href: gKo },
      { hreflang: 'en', href: gEn },
      ...(hasZh ? [{ hreflang: 'zh-Hant', href: gZh }] : []),
      { hreflang: 'x-default', href: gKo },
    ];
    urls.push({ loc: gKo, lastmod, changefreq: 'weekly', priority: '0.85', alternates: gAlts });
    urls.push({ loc: gEn, lastmod, changefreq: 'weekly', priority: '0.85', alternates: gAlts });
    if (hasZh) {
      urls.push({ loc: gZh, lastmod, changefreq: 'weekly', priority: '0.85', alternates: gAlts });
    }
  }

  // 기본 안내·정책 페이지 (about / privacy / terms, KO & EN)
  for (const key of INFO_PAGE_KEYS) {
    const koUrl = `${SITE_URL}/${key}/`;
    const enUrl = `${SITE_URL}/en/${key}/`;
    const alts = [
      { hreflang: 'ko', href: koUrl },
      { hreflang: 'en', href: enUrl },
      { hreflang: 'x-default', href: koUrl },
    ];
    urls.push({ loc: koUrl, lastmod, changefreq: 'monthly', priority: '0.4', alternates: alts });
    urls.push({ loc: enUrl, lastmod, changefreq: 'monthly', priority: '0.4', alternates: alts });
  }

  for (const cam of cameras) {
    const koUrl = `${SITE_URL}/cam/${cam.slug}/`;
    const enUrl = `${SITE_URL}/en/cam/${cam.slug}/`;
    const hasZh = Boolean(ZH_TW_BUSAN_SPOTS[cam.slug]);
    const zhUrl = `${SITE_URL}/zh-tw/cam/${cam.slug}/`;
    const alts = cam.isFeaturedEn
      ? [
          { hreflang: 'ko', href: koUrl },
          { hreflang: 'en', href: enUrl },
          ...(hasZh ? [{ hreflang: 'zh-Hant', href: zhUrl }] : []),
          { hreflang: 'x-default', href: koUrl },
        ]
      : [];

    urls.push({
      loc: koUrl,
      lastmod: cam.lastChecked || lastmod,
      changefreq: 'hourly',
      priority: cam.isFeaturedEn ? '0.8' : '0.7',
      alternates: alts,
    });

    if (cam.isFeaturedEn) {
      urls.push({
        loc: enUrl,
        lastmod: cam.lastChecked || lastmod,
        changefreq: 'hourly',
        priority: '0.8',
        alternates: alts,
      });
    }

    if (hasZh) {
      urls.push({
        loc: zhUrl,
        lastmod: cam.lastChecked || lastmod,
        changefreq: 'hourly',
        priority: '0.8',
        alternates: alts,
      });
    }
  }

  const entries = urls
    .map((u) => {
      const altTags = u.alternates
        .map(
          (a) =>
            `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`
        )
        .join('\n');
      return `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${altTags ? `\n${altTags}` : ''}
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries}
</urlset>
`;
}

function buildRobotsTxt() {
  return `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
}

async function main() {
  const camerasRaw = await fs.readFile(path.join(DATA_DIR, 'cameras.json'), 'utf8');
  const cameras = JSON.parse(camerasRaw);

  let weatherPayload = { updatedAt: new Date().toISOString(), byCameraId: {} };
  try {
    const weatherRaw = await fs.readFile(path.join(DATA_DIR, 'weather.json'), 'utf8');
    weatherPayload = JSON.parse(weatherRaw);
  } catch {
    console.warn('[build] data/weather.json이 없어 빈 기상 정보로 빌드합니다.');
  }

  const weatherById = weatherPayload.byCameraId || {};

  let healthStatusPayload = {
    checkedAt: null,
    summary: { total: 0, online: 0, offline: 0, fallback: 0 },
    byId: {},
  };
  try {
    const hsRaw = await fs.readFile(path.join(DATA_DIR, 'health-status.json'), 'utf8');
    healthStatusPayload = JSON.parse(hsRaw);
  } catch {
    console.warn('[build] data/health-status.json이 없어 기본 상태로 빌드합니다.');
  }
  const healthById = healthStatusPayload.byId || {};

  let affiliatesPayload = { partner: 'KKday', spots: {}, common: {} };
  try {
    const affRaw = await fs.readFile(path.join(DATA_DIR, 'affiliates.json'), 'utf8');
    affiliatesPayload = JSON.parse(affRaw);
  } catch {
    console.warn('[build] data/affiliates.json이 없어 제휴 슬롯 비활성 상태로 빌드합니다.');
  }

  // 각 카메라에 숫자 ID 슬러그 변환 + 영문 확장 오버라이드 + 최종 표시 유형(displayKind) 및 헬스 상태 결합
  const enrichedCameras = cameras.map((rawCam) => {
    const canonicalSlug = resolveCanonicalSlug(rawCam.slug);
    const legacySlug = canonicalSlug !== rawCam.slug ? rawCam.slug : undefined;
    const enOverride = EN_FEATURED_OVERRIDES[canonicalSlug] || EN_FEATURED_OVERRIDES[rawCam.slug] || null;
    const cam = enOverride
      ? { ...rawCam, ...enOverride, slug: canonicalSlug, ...(legacySlug ? { legacySlug } : {}) }
      : { ...rawCam, slug: canonicalSlug, ...(legacySlug ? { legacySlug } : {}) };
    const kind =
      cam.sourceKind ||
      (cam.sourceType === 'hls'
        ? 'its'
        : cam.sourceType === 'youtube'
          ? 'live_embed'
          : cam.officialUrl
            ? 'official_link'
            : 'weather_spot');
    const hs = healthById[cam.id] || null;
    let displayKind = kind;
    let liveHealthStatus = hs?.status || (kind === 'its' ? cam.status : 'online');
    let liveHealthReason = hs?.reason || null;
    let embedId = cam.embedId || null;

    if (kind === 'live_embed' || kind === 'official_link') {
      if (hs && hs.status !== 'online') {
        displayKind = 'weather_spot';
        liveHealthStatus = hs.status;
      } else if (hs?.resolvedEmbedId && kind === 'live_embed') {
        embedId = hs.resolvedEmbedId;
      }
    }

    return {
      ...cam,
      sourceKind: kind,
      displayKind,
      liveHealthStatus,
      liveHealthReason,
      embedId,
    };
  });

  const siteCounts = computeSiteCounts(enrichedCameras);
  const { onlineCount, totalCount, liveVideoCount: liveCount } = siteCounts;
  const liveOnlineCameras = enrichedCameras.filter((c) => isLiveCamera(c));

  await fs.rm(DIST_DIR, { recursive: true, force: true });
  await ensureDir(path.join(DIST_DIR, 'assets'));
  await ensureDir(path.join(DIST_DIR, 'data'));

  // 정적 에셋 및 데이터 복사
  await fs.copyFile(path.join(SRC_DIR, 'styles', 'main.css'), path.join(DIST_DIR, 'assets', 'main.css'));
  await fs.copyFile(path.join(SRC_DIR, 'client', 'map-app.js'), path.join(DIST_DIR, 'assets', 'map-app.js'));
  await fs.copyFile(path.join(SRC_DIR, 'client', 'cam-player.js'), path.join(DIST_DIR, 'assets', 'cam-player.js'));
  await fs.copyFile(path.join(SRC_DIR, 'client', 'favorites.js'), path.join(DIST_DIR, 'assets', 'favorites.js'));
  await fs.copyFile(
    path.join(SRC_DIR, 'assets', 'gangwon-cartoon-map.svg'),
    path.join(DIST_DIR, 'assets', 'gangwon-cartoon-map.svg')
  );
  await fs.copyFile(
    path.join(SRC_DIR, 'assets', 'gangwon-cartoon-map-night.svg'),
    path.join(DIST_DIR, 'assets', 'gangwon-cartoon-map-night.svg')
  );
  await fs.copyFile(
    path.join(SRC_DIR, 'assets', 'busan-cartoon-detail.svg'),
    path.join(DIST_DIR, 'assets', 'busan-cartoon-detail.svg')
  );
  await fs.copyFile(
    path.join(SRC_DIR, 'assets', 'busan-cartoon-detail-night.svg'),
    path.join(DIST_DIR, 'assets', 'busan-cartoon-detail-night.svg')
  );
  await fs.copyFile(
    path.join(SRC_DIR, 'assets', 'seoul-cartoon-detail.svg'),
    path.join(DIST_DIR, 'assets', 'seoul-cartoon-detail.svg')
  );
  await fs.copyFile(
    path.join(SRC_DIR, 'assets', 'seoul-cartoon-detail-night.svg'),
    path.join(DIST_DIR, 'assets', 'seoul-cartoon-detail-night.svg')
  );
  await fs.copyFile(
    path.join(SRC_DIR, 'assets', 'kviewmap-logo-light.svg'),
    path.join(DIST_DIR, 'assets', 'kviewmap-logo-light.svg')
  );
  await fs.copyFile(
    path.join(SRC_DIR, 'assets', 'kviewmap-video-thumb.png'),
    path.join(DIST_DIR, 'assets', 'kviewmap-video-thumb.png')
  );
  await fs.writeFile(
    path.join(DIST_DIR, 'data', 'cameras.json'),
    `${JSON.stringify(enrichedCameras, null, 2)}\n`,
    'utf8'
  );
  await fs.writeFile(
    path.join(DIST_DIR, 'data', 'health-status.json'),
    `${JSON.stringify(healthStatusPayload, null, 2)}\n`,
    'utf8'
  );
  await fs.writeFile(
    path.join(DIST_DIR, 'data', 'weather.json'),
    `${JSON.stringify(weatherPayload, null, 2)}\n`,
    'utf8'
  );
  await fs.writeFile(
    path.join(DIST_DIR, 'data', 'affiliates.json'),
    `${JSON.stringify(affiliatesPayload, null, 2)}\n`,
    'utf8'
  );

  // 1. 메인 지도 페이지 (KO / EN)
  await writeHtml(
    'index.html',
    renderMapPage({
      lang: 'ko',
      cameras: enrichedCameras,
      weatherById,
      weatherUpdatedAt: weatherPayload.updatedAt,
      siteUrl: SITE_URL,
      vworldApiKey: VWORLD_API_KEY,
      adsenseClientId: ADSENSE_CLIENT_ID,
      enableAffiliate: ENABLE_AFFILIATE,
    })
  );

  await writeHtml(
    'en/index.html',
    renderMapPage({
      lang: 'en',
      cameras: enrichedCameras,
      weatherById,
      weatherUpdatedAt: weatherPayload.updatedAt,
      siteUrl: SITE_URL,
      vworldApiKey: VWORLD_API_KEY,
      adsenseClientId: ADSENSE_CLIENT_ID,
      enableAffiliate: ENABLE_AFFILIATE,
    })
  );

  // 1-B. v2.0 전용 기능 페이지 4종 (KO & EN: /spots/, /stargazing/, /favorites/, /routes/)
  for (const l of ['ko', 'en']) {
    const prefix = l === 'en' ? 'en/' : '';
    await writeHtml(
      `${prefix}spots/index.html`,
      renderSpotsDirectoryPage({
        lang: l,
        cameras: enrichedCameras,
        weatherById,
        siteUrl: SITE_URL,
        adsenseClientId: ADSENSE_CLIENT_ID,
      })
    );
    await writeHtml(
      `${prefix}stargazing/index.html`,
      renderStargazingRankPage({
        lang: l,
        cameras: enrichedCameras,
        weatherById,
        updatedAt: weatherPayload.updatedAt,
        siteUrl: SITE_URL,
        adsenseClientId: ADSENSE_CLIENT_ID,
      })
    );
    await writeHtml(
      `${prefix}favorites/index.html`,
      renderFavoritesPage({
        lang: l,
        cameras: enrichedCameras,
        siteUrl: SITE_URL,
        adsenseClientId: ADSENSE_CLIENT_ID,
      })
    );
    await writeHtml(
      `${prefix}routes/index.html`,
      renderRoutesPage({
        lang: l,
        cameras: enrichedCameras,
        weatherById,
        updatedAt: weatherPayload.updatedAt,
        siteUrl: SITE_URL,
        adsenseClientId: ADSENSE_CLIENT_ID,
      })
    );
  }

  // 2. 거점별 정적 SEO 페이지 (KO 전체 / EN 핵심 명소만)
  let koPages = 0;
  let enPages = 0;

  function pickRecommendedSpots(targetCam, allList, weatherLookup, limit = 3) {
    const others = allList.filter((c) => c.id !== targetCam.id && c.status === 'online');
    const sameRegion = others.filter((c) => c.region === targetCam.region);
    const pool = sameRegion.length >= limit ? sameRegion : others;
    return [...pool]
      .sort((a, b) => {
        const sameA = a.region === targetCam.region ? 1 : 0;
        const sameB = b.region === targetCam.region ? 1 : 0;
        if (sameA !== sameB) return sameB - sameA;
        const scoreA = weatherLookup[a.id]?.astro?.tonightScore ?? 0;
        const scoreB = weatherLookup[b.id]?.astro?.tonightScore ?? 0;
        if (scoreA !== scoreB) return scoreB - scoreA;
        const bortleA = a.bortle ?? 5;
        const bortleB = b.bortle ?? 5;
        return bortleA - bortleB;
      })
      .slice(0, limit);
  }

  const enFeaturedCameras = enrichedCameras.filter((c) => c.isFeaturedEn);

  for (const cam of enrichedCameras) {
    const nearest = findNearestCameras(cam, enrichedCameras, 4);
    const nearestLive = findNearestCameras(cam, liveOnlineCameras, 3);
    const recommendedSpots = pickRecommendedSpots(cam, enrichedCameras, weatherById, 3);
    const weather = weatherById[cam.id] || null;

    await writeHtml(
      `cam/${cam.slug}/index.html`,
      renderCamPage({
        lang: 'ko',
        cam,
        weather,
        nearestCameras: nearest,
        nearestLiveCameras: nearestLive,
        recommendedSpots,
        weatherById,
        weatherUpdatedAt: weatherPayload.updatedAt,
        onlineCount,
        liveCount,
        totalCount,
        siteUrl: SITE_URL,
        adsenseClientId: ADSENSE_CLIENT_ID,
        enableAffiliate: ENABLE_AFFILIATE,
        affiliates: affiliatesPayload,
      })
    );
    koPages += 1;

    if (cam.isFeaturedEn) {
      const nearestEn = findNearestCameras(cam, enFeaturedCameras, 4);
      const nearestLiveEn = findNearestCameras(
        cam,
        liveOnlineCameras.filter((c) => c.isFeaturedEn),
        3
      );
      const recommendedEn = pickRecommendedSpots(cam, enFeaturedCameras, weatherById, 3);
      await writeHtml(
        `en/cam/${cam.slug}/index.html`,
        renderCamPage({
          lang: 'en',
          cam,
          weather,
          nearestCameras: nearestEn,
          nearestLiveCameras: nearestLiveEn.length ? nearestLiveEn : nearestLive,
          recommendedSpots: recommendedEn,
          weatherById,
          weatherUpdatedAt: weatherPayload.updatedAt,
          onlineCount,
          liveCount,
          totalCount,
          siteUrl: SITE_URL,
          adsenseClientId: ADSENSE_CLIENT_ID,
          enableAffiliate: ENABLE_AFFILIATE,
          affiliates: affiliatesPayload,
        })
      );
      enPages += 1;
    }
  }

  // 3-A. SEO 가이드 허브 및 5종 가이드 페이지 (KO & EN 총 12개)
  const guideUpdatedIso = weatherPayload.updatedAt || new Date().toISOString();
  await writeHtml(
    'guide/index.html',
    renderGuideHubPage({
      lang: 'ko',
      cameras: enrichedCameras,
      onlineCount,
      totalCount,
      siteUrl: SITE_URL,
      adsenseClientId: ADSENSE_CLIENT_ID,
    })
  );
  await writeHtml(
    'en/guide/index.html',
    renderGuideHubPage({
      lang: 'en',
      cameras: enrichedCameras,
      onlineCount,
      totalCount,
      siteUrl: SITE_URL,
      adsenseClientId: ADSENSE_CLIENT_ID,
    })
  );
  for (const slug of GUIDE_SLUGS) {
    await writeHtml(
      `guide/${slug}/index.html`,
      renderGuideArticlePage({
        slug,
        lang: 'ko',
        cameras: enrichedCameras,
        weatherById,
        onlineCount,
        liveCount,
        totalCount,
        siteUrl: SITE_URL,
        adsenseClientId: ADSENSE_CLIENT_ID,
        updatedIso: guideUpdatedIso,
      })
    );
    await writeHtml(
      `en/guide/${slug}/index.html`,
      renderGuideArticlePage({
        slug,
        lang: 'en',
        cameras: enrichedCameras,
        weatherById,
        onlineCount,
        liveCount,
        totalCount,
        siteUrl: SITE_URL,
        adsenseClientId: ADSENSE_CLIENT_ID,
        updatedIso: guideUpdatedIso,
      })
    );
  }

  // 3-A. 번체 중국어(/zh-tw/) 부산 7곳 + 부산 가이드 1편 (총 8페이지)
  const busanCameras = enrichedCameras.filter((c) => Boolean(ZH_TW_BUSAN_SPOTS[c.slug]));
  let zhTwPages = 0;
  for (const cam of busanCameras) {
    await writeHtml(
      `zh-tw/cam/${cam.slug}/index.html`,
      renderZhTwCamPage({
        cam,
        weather: weatherById[cam.id] || null,
        busanCameras,
        weatherById,
        onlineCount,
        liveCount,
        totalCount,
        siteUrl: SITE_URL,
        adsenseClientId: ADSENSE_CLIENT_ID,
        affiliates: affiliatesPayload,
      })
    );
    zhTwPages += 1;
  }
  await writeHtml(
    `zh-tw/guide/${ZH_TW_BUSAN_GUIDE.slug}/index.html`,
    renderZhTwBusanGuidePage({
      busanCameras,
      weatherById,
      onlineCount,
      totalCount,
      siteUrl: SITE_URL,
      adsenseClientId: ADSENSE_CLIENT_ID,
      updatedIso: guideUpdatedIso,
      affiliates: affiliatesPayload,
    })
  );
  zhTwPages += 1;

  // 3-B. 애드센스 심사 대비 기본 안내·정책 페이지 (KO & EN: about / privacy / terms)
  for (const pageKey of INFO_PAGE_KEYS) {
    await writeHtml(
      `${pageKey}/index.html`,
      renderInfoPage({
        pageKey,
        lang: 'ko',
        onlineCount,
        liveCount,
        totalCount,
        siteUrl: SITE_URL,
        adsenseClientId: ADSENSE_CLIENT_ID,
      })
    );
    await writeHtml(
      `en/${pageKey}/index.html`,
      renderInfoPage({
        pageKey,
        lang: 'en',
        onlineCount,
        liveCount,
        totalCount,
        siteUrl: SITE_URL,
        adsenseClientId: ADSENSE_CLIENT_ID,
      })
    );
  }

  // 4. 404 페이지
  await writeHtml(
    '404.html',
    renderLayout({
      lang: 'ko',
      title: '페이지를 찾을 수 없습니다 | Kviewmap',
      description: '요청하신 거점 페이지를 찾을 수 없습니다.',
      canonicalUrl: `${SITE_URL}/404.html`,
      onlineCount,
      totalCount,
      switchLangHref: '/en/',
      bodyHtml: `<main class="container" style="text-align:center;padding:80px 16px;">
        <h1 class="detail-h1">404 - 페이지를 찾을 수 없습니다</h1>
        <p class="detail-summary">삭제되었거나 주소가 변경된 페이지입니다. Kviewmap 지도에서 실시간 거점을 다시 확인해 주세요.</p>
        <a class="btn btn-primary" href="/">Kviewmap 실시간 지도로 이동</a>
      </main>`,
    })
  );

  // 4. sitemap.xml, robots.txt, _redirects (숫자 ID 301) & Cloudflare _headers
  const lastmod = weatherPayload.updatedAt || new Date().toISOString();
  await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), buildSitemapXml(enrichedCameras, lastmod), 'utf8');
  await fs.writeFile(path.join(DIST_DIR, 'robots.txt'), buildRobotsTxt(), 'utf8');

  const redirectLines = ['# Legacy numeric-only camera slugs -> descriptive slugs (301)'];
  for (const [oldSlug, newSlug] of Object.entries(LEGACY_NUMERIC_SLUG_MAP)) {
    redirectLines.push(`/cam/${oldSlug} /cam/${newSlug}/ 301`);
    redirectLines.push(`/cam/${oldSlug}/ /cam/${newSlug}/ 301`);
    if (LEGACY_EN_NUMERIC_SLUGS.has(oldSlug)) {
      redirectLines.push(`/en/cam/${oldSlug} /en/cam/${newSlug}/ 301`);
      redirectLines.push(`/en/cam/${oldSlug}/ /en/cam/${newSlug}/ 301`);
    }
  }
  await fs.writeFile(path.join(DIST_DIR, '_redirects'), `${redirectLines.join('\n')}\n`, 'utf8');
  await fs.writeFile(
    path.join(DIST_DIR, '_headers'),
    [
      '/*',
      '  X-Content-Type-Options: nosniff',
      '  Referrer-Policy: strict-origin-when-cross-origin',
      '',
      '/assets/*',
      '  Cache-Control: public, max-age=86400, stale-while-revalidate=604800',
      '',
      '/data/*',
      '  Cache-Control: public, max-age=300, stale-while-revalidate=600',
      '',
    ].join('\n'),
    'utf8'
  );

  console.log(
    `[build] dist/ 생성 완료: KO 상세 ${koPages}개, EN 핵심 상세 ${enPages}개, ZH-TW 부산 ${zhTwPages}개, 가이드 ${
      (GUIDE_SLUGS.length + 1) * 2
    }개, 안내/정책 6개, 지도 2개, sitemap.xml & robots.txt (기본 타일: ${
      VWORLD_API_KEY ? 'VWorld + OSM 자동 폴백' : 'OpenStreetMap 폴백'
    })`
  );
}

main().catch((err) => {
  console.error('[build] 빌드 오류:', err);
  process.exit(1);
});
