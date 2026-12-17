/**
 * src/client/map-app.js
 *
 * Leaflet + MarkerCluster 기반 강원도 실시간 CCTV 지도 컨트롤러
 * - 초기 진입 시 자동 영상 재생 금지 (클릭 시에만 hls.js / YouTube iframe 지연 로드)
 * - 모달 닫힘 시 HLS 인스턴스 및 iframe 즉시 해제
 * - OSM 기본 타일 + 지형 + VWorld 타일 전환 옵션 지원
 */

(function () {
  const config = window.__APP_CONFIG__ || {
    lang: 'ko',
    vworldApiKey: '',
    adsenseClientId: '',
  };

  const isEn = config.lang === 'en';

  const TEXT = isEn
    ? {
        all: 'All',
        road: 'Road / Pass',
        ski: 'Ski Resort',
        mountain: 'Mountain',
        coast: 'Coast',
        online: 'Online',
        offline: 'Offline',
        temp: 'Temperature',
        feelsLike: 'Feels Like',
        wind: 'Wind Speed',
        precip: 'Precip / Snow',
        elevation: 'Elevation',
        openDetail: 'Open Full SEO Page & Nearby 4 Cams',
        openExternal: 'Open Official Live Stream',
        externalNote:
          'This camera is hosted on an official external portal or non-embeddable source. Open it safely in a new tab.',
        hlsLoading: 'Loading live HLS stream...',
        hlsError:
          'Stream temporarily unavailable or token expired. Try opening the official source below.',
        vworldNoKey:
          'VWorld API key is not configured — automatically using OpenStreetMap.',
        vworldFallback:
          'VWorld tiles failed to load — automatically switched to OpenStreetMap.',
        affRoadTitle: 'Winter Driving & Mountain Safety Gear',
        affRoadDesc:
          'Snow chains, de-icers, and thermal layers are recommended before crossing Gangwon mountain passes.',
        affRoadCta1: 'Snow Chains & Winter Tire Gear',
        affRoadCta2: 'Thermal Gloves & Crampons',
        affStayTitle: 'Nearby Ski & Ocean-View Stays',
        affStayDesc:
          'Check real-time availability at hotels and resorts near this camera location.',
        affStayCta1: 'Compare Nearby Resorts & Hotels',
        affStayCta2: 'Gangwon Winter Stay Deals',
        adLabel: 'Advertisement (Non-intrusive AdSense Slot)',
        attributionPrefix: 'Source',
        weatherPrefix: 'Weather',
        visibleCount: (n) => `${n} cameras shown`,
      }
    : {
        all: '전체',
        road: '도로·고개',
        ski: '스키장',
        mountain: '산악',
        coast: '해안',
        online: '온라인',
        offline: '오프라인',
        temp: '현재 기온',
        feelsLike: '체감온도',
        wind: '풍속',
        precip: '강수·적설',
        elevation: '해발고도',
        openDetail: '상세 페이지 · 주변 카메라 4곳 보기',
        openExternal: '공식 실시간 영상 열기 (새 창)',
        externalNote:
          '브라우저 보안 정책(Mixed Content) 또는 공식 사이트 정책으로 외부 공식 페이지에서 실시간 영상을 제공합니다.',
        hlsLoading: '실시간 HLS 스트림 연결 중...',
        hlsError:
          '실시간 스트림이 일시 중단되었거나 토큰이 만료되었습니다. 공식 출처 링크를 이용하거나 잠시 후 다시 시도해 주세요.',
        vworldNoKey:
          'VWORLD_API_KEY가 설정되지 않아 OpenStreetMap으로 자동 전환했습니다.',
        vworldFallback:
          '브이월드 타일 로딩에 실패해 OpenStreetMap으로 자동 폴백했습니다.',
        affRoadTitle: '강원도 겨울 도로·산악 월동 장비 체크',
        affRoadDesc:
          '대관령·미시령·한계령 등 결빙 구간 진입 전 스노우체인과 방한용품을 미리 준비하세요.',
        affRoadCta1: '스노우체인 · 스프레이체인 보기',
        affRoadCta2: '겨울 산행 아이젠 · 방한용품',
        affStayTitle: '주변 스키장 리조트 · 동해안 숙소 특가',
        affStayDesc:
          '실시간 설경과 파도를 확인한 뒤 인근 평창·강릉·속초·양양 숙소를 바로 비교해 보세요.',
        affStayCta1: '주변 리조트·펜션 최저가 비교',
        affStayCta2: '강원도 겨울 여행 숙소 보기',
        adLabel: '광고 영역 (비침해적 Google AdSense 슬롯)',
        attributionPrefix: '영상 출처',
        weatherPrefix: '기상 출처',
        visibleCount: (n) => `표시 중 ${n}대`,
      };

  const QUICK_JUMPS = {
    daegwallyeong: { lat: 37.684, lng: 128.738, zoom: 12 },
    misiryeong: { lat: 38.185, lng: 128.495, zoom: 11 },
    pyeongchang: { lat: 37.61, lng: 128.56, zoom: 11 },
    gangneung: { lat: 37.75, lng: 128.95, zoom: 11 },
  };

  let allCameras = [];
  let weatherMap = {};
  let activeCategory = 'all';
  let onlineOnly = true;
  let activeHlsInstance = null;
  let hlsScriptPromise = null;

  const mapEl = document.getElementById('cctv-map');
  if (!mapEl || typeof L === 'undefined') return;

  const map = L.map('cctv-map', {
    center: [37.72, 128.45],
    zoom: 9,
    minZoom: 7,
    maxZoom: 18,
    zoomControl: true,
  });

  const vworldKey = String(config.vworldApiKey || '').trim();
  const hasVworldKey = Boolean(vworldKey && vworldKey !== 'your_vworld_api_key_here');

  const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
  });

  // 기본 타일: 브이월드(VWorld) 우선, 키 미설정 또는 로딩 실패 시 OpenStreetMap 자동 폴백
  const tileLayers = {
    vworldBase: hasVworldKey
      ? L.tileLayer(
          `https://api.vworld.kr/req/wmts/1.0.0/${encodeURIComponent(
            vworldKey
          )}/Base/{z}/{y}/{x}.png`,
          {
            minZoom: 6,
            maxZoom: 19,
            attribution: '&copy; 국토정보플랫폼 VWorld',
          }
        )
      : null,
    vworldSat: hasVworldKey
      ? L.tileLayer(
          `https://api.vworld.kr/req/wmts/1.0.0/${encodeURIComponent(
            vworldKey
          )}/Satellite/{z}/{y}/{x}.jpeg`,
          {
            minZoom: 6,
            maxZoom: 19,
            attribution: '&copy; 국토정보플랫폼 VWorld',
          }
        )
      : null,
    osm: osmLayer,
    topo: L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
      maxZoom: 17,
      attribution: '&copy; OpenTopoMap (CC-BY-SA)',
    }),
  };

  let currentTileKey = hasVworldKey ? 'vworldBase' : 'osm';
  let currentTile = tileLayers[currentTileKey].addTo(map);
  const tileSelect = document.getElementById('tile-layer-select');
  if (tileSelect) {
    tileSelect.value = currentTileKey;
  }

  let vworldConsecutiveErrors = 0;
  let vworldFallbackTriggered = false;

  function switchToTile(key) {
    const nextLayer = tileLayers[key];
    if (!nextLayer) {
      if (currentTile !== tileLayers.osm) {
        map.removeLayer(currentTile);
        currentTile = tileLayers.osm.addTo(map);
      }
      currentTileKey = 'osm';
      if (tileSelect) tileSelect.value = 'osm';
      showToast(TEXT.vworldNoKey);
      return;
    }

    if (currentTile !== nextLayer) {
      map.removeLayer(currentTile);
      currentTile = nextLayer.addTo(map);
    }
    currentTileKey = key;
    if (tileSelect) tileSelect.value = key;
  }

  // 브이월드 타일 로딩 실패(키 오류·도메인 제한·장애 등) 감지 시 OpenStreetMap으로 자동 폴백
  ['vworldBase', 'vworldSat'].forEach((vKey) => {
    const layer = tileLayers[vKey];
    if (!layer) return;

    layer.on('tileload', () => {
      vworldConsecutiveErrors = 0;
    });

    layer.on('tileerror', () => {
      if (currentTileKey !== vKey) return;
      vworldConsecutiveErrors += 1;
      if (vworldConsecutiveErrors >= 3 && !vworldFallbackTriggered) {
        vworldFallbackTriggered = true;
        switchToTile('osm');
        showToast(TEXT.vworldFallback);
      }
    });
  });

  const clusterGroup = L.markerClusterGroup({
    maxClusterRadius: 46,
    showCoverageOnHover: false,
    spiderfyOnMaxZoom: true,
  });
  map.addLayer(clusterGroup);

  const toastEl = document.getElementById('map-toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 3400);
  }

  function loadHlsLibrary() {
    if (window.Hls) return Promise.resolve(window.Hls);
    if (!hlsScriptPromise) {
      hlsScriptPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.18/dist/hls.min.js';
        script.async = true;
        script.onload = () => resolve(window.Hls);
        script.onerror = () => reject(new Error('Failed to load hls.js'));
        document.head.appendChild(script);
      });
    }
    return hlsScriptPromise;
  }

  function categoryBadgeLabel(cat) {
    return TEXT[cat] || cat;
  }

  function categorySymbol(cat) {
    if (cat === 'road') return 'R';
    if (cat === 'ski') return 'S';
    if (cat === 'mountain') return 'M';
    if (cat === 'coast') return 'C';
    return '•';
  }

  function createMarkerIcon(cam) {
    const cls =
      cam.status === 'offline'
        ? 'cam-marker cam-marker--offline'
        : `cam-marker cam-marker--${cam.category}`;
    return L.divIcon({
      className: 'cam-marker-wrap',
      html: `<div class="${cls}" aria-label="${escapeHtml(
        isEn ? cam.titleEn : cam.titleKo
      )}">${categorySymbol(cam.category)}</div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function matchesFilter(cam) {
    if (onlineOnly && cam.status !== 'online') return false;
    if (activeCategory === 'all') return true;
    if (activeCategory === 'road') return cam.category === 'road';
    if (activeCategory === 'ski-mountain') {
      return cam.category === 'ski' || cam.category === 'mountain';
    }
    if (activeCategory === 'coast') return cam.category === 'coast';
    return true;
  }

  function renderMarkers() {
    clusterGroup.clearLayers();
    const visible = allCameras.filter(matchesFilter);

    for (const cam of visible) {
      const w = weatherMap[cam.id];
      const title = isEn ? cam.titleEn : cam.titleKo;
      const tempLabel = w ? ` · ${w.tempC}°C` : '';

      const marker = L.marker([cam.lat, cam.lng], { icon: createMarkerIcon(cam) });
      marker.bindTooltip(`${escapeHtml(title)}${tempLabel}`, {
        direction: 'top',
        offset: [0, -14],
      });
      marker.on('click', () => openDrawer(cam));
      clusterGroup.addLayer(marker);
    }

    const counterEl = document.getElementById('visible-cam-count');
    if (counterEl) {
      counterEl.textContent = TEXT.visibleCount(visible.length);
    }
  }

  // Drawer DOM references
  const drawerEl = document.getElementById('cam-drawer');
  const drawerTitle = document.getElementById('drawer-title');
  const drawerSub = document.getElementById('drawer-sub');
  const drawerPlayer = document.getElementById('drawer-player');
  const drawerWeather = document.getElementById('drawer-weather');
  const drawerActions = document.getElementById('drawer-actions');
  const drawerAffiliate = document.getElementById('drawer-affiliate');
  const drawerAttribution = document.getElementById('drawer-attribution');
  const drawerCloseBtn = document.getElementById('drawer-close');

  function teardownPlayer() {
    if (activeHlsInstance) {
      try {
        activeHlsInstance.destroy();
      } catch {
        // ignore
      }
      activeHlsInstance = null;
    }
    if (drawerPlayer) {
      const vid = drawerPlayer.querySelector('video');
      if (vid) {
        vid.pause();
        vid.removeAttribute('src');
        vid.load();
      }
      drawerPlayer.innerHTML = '';
    }
  }

  function closeDrawer() {
    teardownPlayer();
    drawerEl?.classList.remove('is-open');
    drawerEl?.setAttribute('aria-hidden', 'true');
  }

  function renderExternalFallback(cam, message) {
    if (!drawerPlayer) return;
    drawerPlayer.innerHTML = `
      <div class="player-fallback">
        <p>${escapeHtml(message)}</p>
        <a class="btn btn-primary" href="${escapeHtml(
          cam.streamUrl
        )}" target="_blank" rel="noopener noreferrer nofollow">
          ${escapeHtml(TEXT.openExternal)} &nearr;
        </a>
      </div>
    `;
  }

  async function mountLazyStream(cam) {
    teardownPlayer();
    if (!drawerPlayer) return;

    if (cam.sourceType === 'youtube' && cam.embedId) {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
        cam.embedId
      )}?autoplay=1&mute=1&rel=0`;
      iframe.title = isEn ? cam.titleEn : cam.titleKo;
      iframe.allow =
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.loading = 'lazy';
      drawerPlayer.appendChild(iframe);
      return;
    }

    if (cam.sourceType === 'mp4' && cam.playbackSupport === 'inline') {
      const video = document.createElement('video');
      video.controls = true;
      video.muted = true;
      video.playsInline = true;
      video.autoplay = true;
      video.src = cam.streamUrl;
      video.onerror = () => renderExternalFallback(cam, TEXT.hlsError);
      drawerPlayer.appendChild(video);
      return;
    }

    if (cam.sourceType === 'hls' && cam.playbackSupport === 'inline') {
      drawerPlayer.innerHTML = `<div class="player-fallback"><p>${escapeHtml(
        TEXT.hlsLoading
      )}</p></div>`;
      const video = document.createElement('video');
      video.controls = true;
      video.muted = true;
      video.playsInline = true;
      video.autoplay = true;

      try {
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          drawerPlayer.innerHTML = '';
          drawerPlayer.appendChild(video);
          video.src = cam.streamUrl;
          video.onerror = () => renderExternalFallback(cam, TEXT.hlsError);
          return;
        }

        const Hls = await loadHlsLibrary();
        if (!Hls || !Hls.isSupported()) {
          renderExternalFallback(cam, TEXT.hlsError);
          return;
        }

        drawerPlayer.innerHTML = '';
        drawerPlayer.appendChild(video);
        const hls = new Hls({ lowLatencyMode: true, maxBufferLength: 15 });
        activeHlsInstance = hls;
        hls.loadSource(cam.streamUrl);
        hls.attachMedia(video);
        hls.on(Hls.Events.ERROR, (_evt, data) => {
          if (data?.fatal) {
            teardownPlayer();
            renderExternalFallback(cam, TEXT.hlsError);
          }
        });
      } catch {
        renderExternalFallback(cam, TEXT.hlsError);
      }
      return;
    }

    renderExternalFallback(cam, TEXT.externalNote);
  }

  function renderAffiliateBlock(cam) {
    if (!drawerAffiliate) return;
    const isStay = cam.category === 'ski' || cam.category === 'coast';
    const query = encodeURIComponent(
      isStay
        ? `${isEn ? cam.regionEn : cam.region} 숙소 호텔`
        : '차량 스노우체인 방한장비'
    );

    drawerAffiliate.className = isStay
      ? 'affiliate-card affiliate-card--stay'
      : 'affiliate-card';

    drawerAffiliate.innerHTML = isStay
      ? `
        <h4>${escapeHtml(TEXT.affStayTitle)}</h4>
        <p>${escapeHtml(TEXT.affStayDesc)}</p>
        <div class="affiliate-links">
          <a class="btn btn-primary" href="https://www.agoda.com/search?text=${query}" target="_blank" rel="noopener noreferrer sponsored nofollow">${escapeHtml(
            TEXT.affStayCta1
          )}</a>
          <a class="btn btn-outline" href="https://www.booking.com/searchresults.html?ss=${query}" target="_blank" rel="noopener noreferrer sponsored nofollow">${escapeHtml(
            TEXT.affStayCta2
          )}</a>
        </div>
      `
      : `
        <h4>${escapeHtml(TEXT.affRoadTitle)}</h4>
        <p>${escapeHtml(TEXT.affRoadDesc)}</p>
        <div class="affiliate-links">
          <a class="btn btn-primary" href="https://www.coupang.com/np/search?q=${encodeURIComponent(
            '자동차 스노우체인'
          )}" target="_blank" rel="noopener noreferrer sponsored nofollow">${escapeHtml(
            TEXT.affRoadCta1
          )}</a>
          <a class="btn btn-outline" href="https://www.coupang.com/np/search?q=${encodeURIComponent(
            '등산 아이젠 방한장갑'
          )}" target="_blank" rel="noopener noreferrer sponsored nofollow">${escapeHtml(
            TEXT.affRoadCta2
          )}</a>
        </div>
      `;
  }

  function openDrawer(cam) {
    const title = isEn ? cam.titleEn : cam.titleKo;
    const region = isEn ? cam.regionEn || cam.region : cam.region;
    const w = weatherMap[cam.id];

    if (drawerTitle) drawerTitle.textContent = title;
    if (drawerSub) {
      const statusBadge =
        cam.status === 'online'
          ? `<span class="badge badge--online">${escapeHtml(TEXT.online)}</span>`
          : `<span class="badge badge--offline">${escapeHtml(TEXT.offline)}</span>`;
      const elevText =
        cam.elevationM !== null && cam.elevationM !== undefined
          ? `<span>${escapeHtml(TEXT.elevation)} ${cam.elevationM}m</span>`
          : '';
      drawerSub.innerHTML = `${statusBadge} <span class="badge badge--cat">${escapeHtml(
        categoryBadgeLabel(cam.category)
      )}</span> <span>${escapeHtml(region)}</span> ${elevText}`;
    }

    if (drawerWeather) {
      if (w) {
        const cond = isEn ? w.conditionEn : w.conditionKo;
        const pType = isEn ? w.precipTypeEn || '' : w.precipTypeKo || '';
        const amountText =
          w.snowfallCm > 0
            ? `${w.snowfallCm} cm`
            : w.precipMm > 0
              ? `${w.precipMm} mm`
              : '0 mm';
        const snowText =
          pType && pType !== '없음' && pType !== 'None'
            ? `${pType} (${amountText})`
            : `${pType || (isEn ? 'None' : '없음')} (${amountText})`;
        drawerWeather.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.86rem;font-weight:700;">
            <span>${escapeHtml(cond)}</span>
            <span style="font-size:0.75rem;color:#64748b;">${escapeHtml(
              isEn ? w.providerEn : w.provider
            )}</span>
          </div>
          <div class="weather-grid">
            <div class="weather-stat"><span class="label">${escapeHtml(
              TEXT.temp
            )}</span><span class="value">${w.tempC}°C</span></div>
            <div class="weather-stat"><span class="label">${escapeHtml(
              TEXT.feelsLike
            )}</span><span class="value">${w.feelsLikeC}°C</span></div>
            <div class="weather-stat"><span class="label">${escapeHtml(
              TEXT.wind
            )}</span><span class="value">${w.windMs} m/s</span></div>
            <div class="weather-stat"><span class="label">${escapeHtml(
              TEXT.precip
            )}</span><span class="value">${escapeHtml(snowText)}</span></div>
          </div>
        `;
      } else {
        drawerWeather.innerHTML = '';
      }
    }

    const detailHref =
      isEn && cam.isFeaturedEn ? `/en/cam/${cam.slug}/` : `/cam/${cam.slug}/`;
    if (drawerActions) {
      drawerActions.innerHTML = `
        <a class="btn btn-primary" style="width:100%;" href="${escapeHtml(detailHref)}">
          ${escapeHtml(TEXT.openDetail)} &rarr;
        </a>
      `;
    }

    renderAffiliateBlock(cam);

    if (drawerAttribution) {
      drawerAttribution.textContent = `${TEXT.attributionPrefix}: ${
        cam.sourceAttribution
      } · ${TEXT.weatherPrefix}: ${w ? (isEn ? w.providerEn : w.provider) : '-'}`;
    }

    drawerEl?.classList.add('is-open');
    drawerEl?.setAttribute('aria-hidden', 'false');

    // 클릭 시에만 스트림/Embed 지연 로드
    mountLazyStream(cam);
  }

  drawerCloseBtn?.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  // 카테고리 필터 칩 바인딩
  document.querySelectorAll('[data-category-chip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-category-chip') || 'all';
      document
        .querySelectorAll('[data-category-chip]')
        .forEach((el) => el.classList.toggle('is-active', el === btn));
      renderMarkers();
    });
  });

  // 온라인 카메라만 보기 토글 (기본 ON)
  const onlineToggle = document.getElementById('online-only-toggle');
  if (onlineToggle) {
    onlineToggle.checked = true;
    onlineToggle.addEventListener('change', () => {
      onlineOnly = onlineToggle.checked;
      renderMarkers();
    });
  }

  // 지역 퀵 점프 버튼
  document.querySelectorAll('[data-quick-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-quick-jump');
      const target = QUICK_JUMPS[key];
      if (!target) return;
      map.flyTo([target.lat, target.lng], target.zoom, { duration: 0.7 });
    });
  });

  // 타일 전환기 (VWorld 일반 / VWorld 위성 / OSM / 지형)
  tileSelect?.addEventListener('change', () => {
    const key = tileSelect.value;
    vworldConsecutiveErrors = 0;
    vworldFallbackTriggered = false;
    switchToTile(key);
  });

  // 초기 데이터 로드
  async function init() {
    try {
      const [camRes, weatherRes] = await Promise.all([
        fetch('/data/cameras.json'),
        fetch('/data/weather.json'),
      ]);
      allCameras = await camRes.json();
      const weatherPayload = await weatherRes.json();
      weatherMap = weatherPayload?.byCameraId || {};
      renderMarkers();
    } catch (err) {
      console.error('Failed to load CCTV data:', err);
      showToast(isEn ? 'Failed to load camera data.' : '카메라 데이터를 불러오지 못했습니다.');
    }
  }

  init();
})();
