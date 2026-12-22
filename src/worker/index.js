/**
 * src/worker/index.js
 *
 * Cloudflare Workers Static Assets + /api/live-streams 동적 ITS HLS 토큰 갱신 엔드포인트
 * - 영상 바이트는 절대 프록시하지 않으며, 최신 ITS HTTPS HLS URL 맵만 2시간 엣지 캐시로 반환
 * - 캐시 TTL 7200초(2시간): 월 최대 720회 이하 호출로 국토부 ITS 무료 한도(월 1,000회) 안전 보호
 */

const CACHE_TTL_SEC = 7200; // 2시간
const GANGWON_BBOX = {
  minX: '127.1',
  maxX: '129.4',
  minY: '37.0',
  maxY: '38.6',
};

async function fetchItsMap(apiKey) {
  const byName = {};
  const errors = [];

  for (const roadType of ['ex', 'its']) {
    const params = new URLSearchParams({
      apiKey,
      type: roadType,
      cctvType: '4',
      minX: GANGWON_BBOX.minX,
      maxX: GANGWON_BBOX.maxX,
      minY: GANGWON_BBOX.minY,
      maxY: GANGWON_BBOX.maxY,
      getType: 'json',
    });

    const endpoint = `https://openapi.its.go.kr:9443/cctvInfo?${params.toString()}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(endpoint, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timer);
      if (!res.ok) {
        errors.push(`${roadType}:http-${res.status}`);
        continue;
      }
      const payload = await res.json();
      const rows = payload?.response?.data || payload?.data || [];
      if (!Array.isArray(rows)) continue;

      for (const item of rows) {
        const name = String(item.cctvname || '').trim();
        const url = String(item.cctvurl || '').trim();
        if (name && url.startsWith('https://')) {
          byName[name] = url;
        }
      }
    } catch (err) {
      clearTimeout(timer);
      errors.push(`${roadType}:${err?.name || 'error'}:${err?.message || ''}`);
    }
  }

  return { byName, count: Object.keys(byName).length, errors };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/live-streams') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method Not Allowed', { status: 405 });
      }

      const cache = caches.default;
      const cacheKey = new Request(`${url.origin}/api/live-streams`, { method: 'GET' });
      const bypassCache = url.searchParams.get('refresh') === '1';

      if (!bypassCache) {
        const cached = await cache.match(cacheKey);
        if (cached) {
          return cached;
        }
      }

      const apiKey = (env.ITS_API_KEY || '').trim();
      if (!apiKey) {
        return Response.json(
          { ok: false, error: 'ITS_API_KEY not configured', count: 0, byName: {} },
          { status: 503, headers: { 'Cache-Control': 'no-store' } }
        );
      }

      const result = await fetchItsMap(apiKey);
      const body = {
        ok: result.count > 0,
        updatedAt: new Date().toISOString(),
        colo: request.cf?.colo || 'unknown',
        count: result.count,
        errors: result.errors,
        byName: result.byName,
      };

      const response = new Response(JSON.stringify(body), {
        status: result.count > 0 ? 200 : 502,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control':
            result.count > 0
              ? `public, max-age=${CACHE_TTL_SEC}, s-maxage=${CACHE_TTL_SEC}`
              : 'no-store',
        },
      });

      if (result.count > 0) {
        ctx.waitUntil(cache.put(cacheKey, response.clone()));
      }
      return response;
    }

    return env.ASSETS.fetch(request);
  },
};
