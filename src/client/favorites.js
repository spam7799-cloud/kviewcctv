/**
 * src/client/favorites.js
 *
 * Kviewmap v2.0 무로그인·무DB 클라이언트 유틸리티
 * 1) localStorage 기반 즐겨찾기 저장/해제/목록 렌더링 (/favorites/, /en/favorites/ 및 모든 거점 버튼)
 * 2) 오늘 밤 별보기 순위(/stargazing/) 선택적 브라우저 위치(Geolocation) 거리 계산 (권한 거부 시 안전 폴백)
 * 3) 전체 거점 목록(/spots/) 검색·LIVE 필터·모두 펼치기/접기 컨트롤
 */

(function () {
  const STORAGE_KEY = 'kviewmap_favorites_v1';

  function loadFavorites() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = JSON.parse(raw || '[]');
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string' && x.trim()) : [];
    } catch {
      return [];
    }
  }

  function saveFavorites(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // 스토리지 비활성(사생활 보호 모드 등) 시 조용히 무시
    }
  }

  function isFavorite(slug) {
    return loadFavorites().includes(slug);
  }

  function toggleFavorite(slug) {
    const list = loadFavorites();
    const idx = list.indexOf(slug);
    let added = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.unshift(slug);
      added = true;
    }
    saveFavorites(list);
    syncAllFavButtons();
    window.dispatchEvent(new CustomEvent('kviewmap:favorites-changed', { detail: { list, slug, added } }));
    return added;
  }

  function syncAllFavButtons() {
    const favSet = new Set(loadFavorites());
    document.querySelectorAll('[data-fav-slug]').forEach((btn) => {
      const slug = btn.getAttribute('data-fav-slug');
      if (!slug) return;
      const active = favSet.has(slug);
      btn.classList.toggle('is-favorited', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      const isEn = btn.getAttribute('data-fav-lang') === 'en';
      const compact = btn.getAttribute('data-fav-compact') === '1';
      if (compact) {
        btn.textContent = active ? '★' : '☆';
        btn.title = active
          ? isEn ? 'Remove from Favorites' : '즐겨찾기 해제'
          : isEn ? 'Save to Favorites' : '즐겨찾기 저장';
      } else {
        btn.textContent = active
          ? isEn ? '★ Saved' : '★ 즐겨찾기됨'
          : isEn ? '☆ Save Spot' : '☆ 즐겨찾기';
      }
    });
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav-slug]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const slug = btn.getAttribute('data-fav-slug');
    if (slug) toggleFavorite(slug);
  });

  window.KviewmapFavorites = {
    load: loadFavorites,
    toggle: toggleFavorite,
    isFavorite,
    sync: syncAllFavButtons,
  };

  // ===== /favorites/ 전용 목록 렌더러 =====
  function initFavoritesPage() {
    const root = document.getElementById('favorites-list-root');
    if (!root) return;
    const isEn = root.dataset.lang === 'en';
    const emptyEl = document.getElementById('favorites-empty');
    const clearBtn = document.getElementById('favorites-clear-btn');

    let camBySlug = {};
    let weatherById = {};

    async function loadData() {
      try {
        const [camRes, wxRes] = await Promise.all([
          fetch('/data/cameras.json'),
          fetch('/data/weather.json'),
        ]);
        if (camRes.ok) {
          const cams = await camRes.json();
          if (Array.isArray(cams)) {
            cams.forEach((c) => {
              camBySlug[c.slug] = c;
            });
          }
        }
        if (wxRes.ok) {
          const wx = await wxRes.json();
          weatherById = wx?.byId || {};
        }
      } catch {
        // 무시
      }
      render();
    }

    function escapeH(s) {
      return String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function render() {
      const slugs = loadFavorites();
      if (clearBtn) clearBtn.hidden = slugs.length === 0;
      if (slugs.length === 0) {
        root.innerHTML = '';
        if (emptyEl) emptyEl.hidden = false;
        return;
      }
      if (emptyEl) emptyEl.hidden = true;

      root.innerHTML = slugs
        .map((slug) => {
          const cam = camBySlug[slug];
          if (!cam) return '';
          const w = weatherById[cam.id];
          const title = isEn ? cam.titleEn : cam.titleKo;
          const region = isEn ? cam.subRegionEn || cam.region : cam.subRegion || cam.region;
          const href = isEn && cam.isFeaturedEn ? `/en/cam/${cam.slug}/` : `/cam/${cam.slug}/`;
          const isLive =
            cam.status === 'online' &&
            cam.liveHealthStatus !== 'offline' &&
            cam.liveHealthStatus !== 'embed_blocked' &&
            (cam.displayKind === 'its' || cam.displayKind === 'live_embed');
          const tempStr =
            w && Number.isFinite(Number(w.tempC)) ? `${Number(w.tempC).toFixed(1)}°C` : '-';
          const starStr =
            w?.astro && Number.isFinite(Number(w.astro.tonightScore))
              ? `${isEn ? 'Sky' : '별보기'} ${w.astro.tonightScore}${isEn ? '/100' : '점'}`
              : '';
          return `
            <article class="fav-spot-card">
              <div class="fav-spot-card__top">
                <span class="badge ${isLive ? 'badge--online' : 'badge--spot'}">${
            isLive ? 'LIVE' : isEn ? 'WEATHER' : '기상·별보기'
          }</span>
                <button type="button" class="fav-toggle-btn is-favorited" data-fav-slug="${escapeH(
                  cam.slug
                )}" data-fav-lang="${isEn ? 'en' : 'ko'}">${
            isEn ? '★ Saved' : '★ 즐겨찾기됨'
          }</button>
              </div>
              <a class="fav-spot-card__link" href="${escapeH(href)}">
                <h3>${escapeH(title)}</h3>
                <p class="fav-spot-card__meta">${escapeH(region)} · ${escapeH(tempStr)}${
            starStr ? ` · ✨ ${escapeH(starStr)}` : ''
          }</p>
              </a>
            </article>`;
        })
        .filter(Boolean)
        .join('');
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        saveFavorites([]);
        syncAllFavButtons();
        render();
      });
    }

    window.addEventListener('kviewmap:favorites-changed', render);
    loadData();
  }

  // ===== /stargazing/ 선택적 내 위치 거리 계산 (권한 거부 시 깔끔하게 폴백) =====
  function initStargazingGeo() {
    const geoBtn = document.getElementById('star-geo-btn');
    const statusEl = document.getElementById('star-geo-status');
    const sortSelect = document.getElementById('star-sort-select');
    const listEl = document.getElementById('star-rank-list');
    if (!listEl) return;
    const isEn = listEl.dataset.lang === 'en';

    function haversineKm(lat1, lng1, lat2, lng2) {
      const R = 6371;
      const toRad = (d) => (d * Math.PI) / 180;
      const dLat = toRad(lat2 - lat1);
      const dLng = toRad(lng2 - lng1);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    function applySort(mode) {
      const cards = Array.from(listEl.querySelectorAll('[data-star-card]'));
      cards.sort((a, b) => {
        if (mode === 'distance') {
          const da = Number(a.dataset.distanceKm || 99999);
          const db = Number(b.dataset.distanceKm || 99999);
          return da - db;
        }
        if (mode === 'bortle') {
          return Number(a.dataset.bortle || 9) - Number(b.dataset.bortle || 9);
        }
        return Number(b.dataset.score || 0) - Number(a.dataset.score || 0);
      });
      cards.forEach((card, i) => {
        const rankBadge = card.querySelector('[data-rank-num]');
        if (rankBadge) rankBadge.textContent = `#${i + 1}`;
        listEl.appendChild(card);
      });
    }

    sortSelect?.addEventListener('change', () => {
      applySort(sortSelect.value);
    });

    geoBtn?.addEventListener('click', () => {
      if (!navigator.geolocation) {
        if (statusEl) {
          statusEl.textContent = isEn
            ? 'Geolocation is not supported in this browser. Showing score order.'
            : '이 브라우저에서는 위치 기능을 지원하지 않아 점수순으로 표시합니다.';
        }
        return;
      }
      if (statusEl) {
        statusEl.textContent = isEn ? 'Checking approximate location...' : '내 위치 기준 거리를 계산하는 중...';
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          listEl.querySelectorAll('[data-star-card]').forEach((card) => {
            const lat = Number(card.dataset.lat);
            const lng = Number(card.dataset.lng);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
            const km = Math.round(haversineKm(latitude, longitude, lat, lng));
            card.dataset.distanceKm = String(km);
            const distEl = card.querySelector('[data-star-dist]');
            if (distEl) {
              distEl.textContent = isEn ? `~${km} km away` : `직선 약 ${km}km`;
              distEl.hidden = false;
            }
          });
          if (statusEl) {
            statusEl.textContent = isEn
              ? 'Distances updated (straight-line). You can sort by nearest.'
              : '내 위치 기준 직선 거리를 표시했습니다. 가까운 순 정렬이 가능합니다.';
          }
          if (sortSelect) {
            const opt = sortSelect.querySelector('option[value="distance"]');
            if (opt) opt.disabled = false;
          }
        },
        () => {
          if (statusEl) {
            statusEl.textContent = isEn
              ? 'Location permission declined — showing stargazing score ranking.'
              : '위치 권한이 허용되지 않아 별보기 점수 순위만 표시합니다.';
          }
        },
        { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
      );
    });
  }

  // ===== /spots/ 및 아코디언 디렉터리 검색/필터 컨트롤 =====
  function initHubDirectoryControls() {
    const searchInput = document.getElementById('hub-search-input');
    const liveOnlyBtn = document.getElementById('hub-live-only-btn');
    const toggleAllBtn = document.getElementById('hub-toggle-all-btn');
    const accordionList = document.getElementById('hub-accordion-list');
    const emptyEl = document.getElementById('hub-search-empty');
    if (!accordionList) return;

    let liveOnly = false;
    const isEn = document.documentElement.lang === 'en';

    function applyFilter() {
      const q = String(searchInput?.value || '').trim().toLowerCase();
      let totalVisible = 0;
      accordionList.querySelectorAll('[data-hub-group]').forEach((details) => {
        let groupVisible = 0;
        details.querySelectorAll('[data-hub-row]').forEach((row) => {
          const isLive = row.getAttribute('data-is-live') === '1';
          const text = row.getAttribute('data-search') || '';
          const ok = (!liveOnly || isLive) && (!q || text.includes(q));
          row.hidden = !ok;
          if (ok) groupVisible += 1;
        });
        details.hidden = groupVisible === 0;
        if ((q || liveOnly) && groupVisible > 0) details.open = true;
        totalVisible += groupVisible;
      });
      if (emptyEl) emptyEl.hidden = totalVisible > 0;
    }

    searchInput?.addEventListener('input', applyFilter);
    liveOnlyBtn?.addEventListener('click', () => {
      liveOnly = !liveOnly;
      liveOnlyBtn.classList.toggle('is-active', liveOnly);
      liveOnlyBtn.setAttribute('aria-pressed', liveOnly ? 'true' : 'false');
      applyFilter();
    });
    toggleAllBtn?.addEventListener('click', () => {
      const expanded = toggleAllBtn.getAttribute('data-expanded') === '1';
      const next = !expanded;
      toggleAllBtn.setAttribute('data-expanded', next ? '1' : '0');
      toggleAllBtn.textContent = next
        ? isEn ? 'Collapse All' : '모두 접기'
        : isEn ? 'Expand All' : '모두 펼치기';
      accordionList.querySelectorAll('[data-hub-group]').forEach((d) => {
        if (!d.hidden) d.open = next;
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    syncAllFavButtons();
    initFavoritesPage();
    initStargazingGeo();
    initHubDirectoryControls();
  });
})();
