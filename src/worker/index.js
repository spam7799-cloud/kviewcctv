/**
 * src/worker/index.js
 *
 * Cloudflare Workers Static Assets + /api/live-streams 동적 ITS HLS 토큰 갱신 엔드포인트
 * - 영상 바이트는 절대 프록시하지 않으며, 최신 ITS HTTPS HLS URL 맵만 2시간 엣지 캐시로 반환
 * - 캐시 TTL 7200초(2시간): 월 최대 720회 이하 호출로 국토부 ITS 무료 한도(월 1,000회) 안전 보호
 */

const CACHE_TTL_SEC = 7200; // 2시간

// 숫자 ID만 쓰이던 레거시 URL → 설명형 슬러그 301 영구 리다이렉트
const LEGACY_NUMERIC_REDIRECTS = {
  '1': 'donghae-gujeong-1-bridge',
  '1-2': 'yeongdong-hyeoncheon-1-bridge',
  '4': 'jungang-wonchang-4-bridge',
  '61': 'seoul-yangyang-seomyeon-6-tunnel',
  '18': 'seoul-yangyang-bukbang-1-tunnel',
  '32': 'seoul-yangyang-bukbang-3-tunnel',
  '115115': 'seoul-yangyang-inje-yangyang-tunnel-115',
  '2': 'donghae-songrim-2-bridge',
  '2-2': 'donghae-gangdong-2-bridge',
  '1-3': 'seoul-yangyang-haengchon-1-bridge',
  '1-4': 'yeongdong-saemal-1',
  '2-3': 'jungang-worun-2-bridge',
  '4-2': 'jungang-geumdae-4-bridge',
};

// 전국 단일 조회(ex 4,700+건)는 해외 엣지에서 타임아웃 위험이 커 실제 운영 중인 3대 권역(강원·서울·부산)으로 분할 조회
const ITS_REGION_QUERIES = [
  { id: 'ex-gangwon', roadType: 'ex', minX: '127.2', maxX: '129.4', minY: '37.0', maxY: '38.6' },
  { id: 'ex-seoul', roadType: 'ex', minX: '126.6', maxX: '127.35', minY: '37.35', maxY: '37.78' },
  { id: 'ex-busan', roadType: 'ex', minX: '128.8', maxX: '129.38', minY: '35.0', maxY: '35.38' },
  { id: 'its-gangwon', roadType: 'its', minX: '127.2', maxX: '129.4', minY: '37.0', maxY: '38.6' },
];

async function fetchItsMap(apiKey, allowedNames = null) {
  const byName = {};
  const errors = [];

  await Promise.all(
    ITS_REGION_QUERIES.map(async (q) => {
      const params = new URLSearchParams({
        apiKey,
        type: q.roadType,
        cctvType: '4',
        minX: q.minX,
        maxX: q.maxX,
        minY: q.minY,
        maxY: q.maxY,
        getType: 'json',
      });

      const endpoint = `https://openapi.its.go.kr:9443/cctvInfo?${params.toString()}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      try {
        const res = await fetch(endpoint, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        clearTimeout(timer);
        if (!res.ok) {
          errors.push(`${q.id}:http-${res.status}`);
          return;
        }
        const payload = await res.json();
        const rows = payload?.response?.data || payload?.data || [];
        if (!Array.isArray(rows)) return;

        for (const item of rows) {
          const name = String(item.cctvname || '').trim();
          const url = String(item.cctvurl || '').trim();
          if (!name || !url.startsWith('https://')) continue;
          if (allowedNames && allowedNames.size > 0 && !allowedNames.has(name)) continue;
          byName[name] = url;
        }
      } catch (err) {
        clearTimeout(timer);
        errors.push(`${q.id}:${err?.name || 'error'}:${err?.message || ''}`);
      }
    })
  );

  return { byName, count: Object.keys(byName).length, errors };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 숫자 ID 레거시 경로(/cam/1/, /en/cam/115115/ 등) 301 영구 리다이렉트
    const legacyMatch = url.pathname.match(/^\/(en\/)?cam\/([0-9]+(?:-[0-9]+)?)\/?$/);
    if (legacyMatch) {
      const langPrefix = legacyMatch[1] || '';
      const oldSlug = legacyMatch[2];
      const newSlug = LEGACY_NUMERIC_REDIRECTS[oldSlug];
      if (newSlug) {
        const dest = `${url.origin}/${langPrefix}cam/${newSlug}/${url.search || ''}`;
        return Response.redirect(dest, 301);
      }
    }

    if (url.pathname === '/api/live-streams') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method Not Allowed', { status: 405 });
      }

      const cache = caches.default;
      const cacheKey = new Request(`${url.origin}/api/live-streams`, { method: 'GET' });
      const cached = await cache.match(cacheKey);
      if (cached) {
        return cached;
      }

      const apiKey = (env.ITS_API_KEY || '').trim();
      if (!apiKey) {
        return Response.json(
          { ok: false, error: 'ITS_API_KEY not configured', count: 0, byName: {} },
          { status: 503, headers: { 'Cache-Control': 'no-store' } }
        );
      }

      // 현재 배포된 cameras.json에서 실제 사용 중인 HLS 카메라 명칭만 추출해 응답 크기 초경량화
      const allowedNames = new Set();
      const staticFallbackMap = {};
      try {
        const assetRes = await env.ASSETS.fetch(new Request(`${url.origin}/data/cameras.json`));
        if (assetRes.ok) {
          const cams = await assetRes.json();
          if (Array.isArray(cams)) {
            for (const c of cams) {
              if (c.sourceType !== 'hls') continue;
              const m = String(c.sourceAttribution || '').match(/국토교통부 ITS \((.+)\)/);
              const key = (m && m[1] ? m[1] : c.titleKo || '').trim();
              if (key) {
                allowedNames.add(key);
                if (c.streamUrl) staticFallbackMap[key] = c.streamUrl;
              }
            }
          }
        }
      } catch {
        // 무시
      }

      const result = await fetchItsMap(apiKey, allowedNames);
      let byName = result.byName;
      let count = result.count;
      let source = 'live-its';

      // 해외 엣지 등에서 국토부 ITS가 차단/타임아웃된 경우 정적 cameras.json의 HLS URL로 200 폴백
      if (count === 0 && Object.keys(staticFallbackMap).length > 0) {
        byName = staticFallbackMap;
        count = Object.keys(staticFallbackMap).length;
        source = 'static-fallback';
      }

      const body = {
        ok: count > 0,
        source,
        updatedAt: new Date().toISOString(),
        colo: request.cf?.colo || 'unknown',
        count,
        errors: result.errors,
        byName,
      };

      const response = new Response(JSON.stringify(body), {
        status: count > 0 ? 200 : 502,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control':
            source === 'live-its'
              ? `public, max-age=${CACHE_TTL_SEC}, s-maxage=${CACHE_TTL_SEC}`
              : 'public, max-age=300, s-maxage=300',
        },
      });

      if (source === 'live-its') {
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
      }
      return response;
    }

    if (url.pathname === '/favicon.ico') {
      const iconRes = await env.ASSETS.fetch(new Request(`${url.origin}/assets/kviewmap-logo-light.svg`));
      if (iconRes.ok) {
        return new Response(iconRes.body, {
          status: 200,
          headers: {
            'Content-Type': 'image/svg+xml; charset=utf-8',
            'Cache-Control': 'public, max-age=86400',
          },
        });
      }
    }

    return env.ASSETS.fetch(request);
  },
};
