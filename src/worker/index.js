/**
 * src/worker/index.js
 *
 * Cloudflare Workers Static Assets + /api/live-streams 동적 ITS HLS 토큰 갱신 엔드포인트
 * - 영상 바이트는 절대 프록시하지 않으며, 최신 ITS HTTPS HLS URL 맵만 2시간 엣지 캐시로 반환
 * - 캐시 TTL 7200초(2시간): 월 최대 720회 이하 호출로 국토부 ITS 무료 한도(월 1,000회) 안전 보호
 */

const CACHE_TTL_SEC = 7200; // 2시간
const KOREA_BBOX = {
  minX: '126.0',
  maxX: '129.6',
  minY: '33.0',
  maxY: '38.6',
};

// 국도(type=its)는 전국 요청 시 응답량이 커서 해외 엣지 타임아웃이 발생하므로 강원 집중 범위로 조회
const GANGWON_ITS_BBOX = {
  minX: '127.2',
  maxX: '129.4',
  minY: '37.0',
  maxY: '38.6',
};

async function fetchItsMap(apiKey, allowedNames = null) {
  const byName = {};
  const errors = [];

  await Promise.all(
    ['ex', 'its'].map(async (roadType) => {
      const bbox = roadType === 'its' ? GANGWON_ITS_BBOX : KOREA_BBOX;
      const params = new URLSearchParams({
        apiKey,
        type: roadType,
        cctvType: '4',
        minX: bbox.minX,
        maxX: bbox.maxX,
        minY: bbox.minY,
        maxY: bbox.maxY,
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
          errors.push(`${roadType}:http-${res.status}`);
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
        errors.push(`${roadType}:${err?.name || 'error'}:${err?.message || ''}`);
      }
    })
  );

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
