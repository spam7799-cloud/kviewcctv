/**
 * src/client/map-app.js
 *
 * Apple Maps / Weather 스타일 강원도 실시간 CCTV 지도 컨트롤러
 * - 시작화면(Hero Overlay) <-> 전체 화면 지도 부드러운 전환 + 인기 거점 바로 점프
 * - 브이월드(VWorld) 파스텔/카툰 스타일 기본 타일 + 백지도/위성/OSM/지형 전환 + OSM 자동 폴백
 * - 알파벳 마커 폐기 -> [카메라 점 + 카테고리 아이콘 + 날씨 이모지 + 현재 기온] 둥근 흰색 알약 마커
 * - 클릭 시에만 hls.js / YouTube iframe 지연 로드 및 닫힘 시 즉시 해제
 */

(function () {
  const config = window.__APP_CONFIG__ || {
    lang: 'ko',
    vworldApiKey: '',
    adsenseClientId: '',
  };

  const urlParamsInit = new URLSearchParams(window.location.search);
  const queryLangRaw = String(urlParamsInit.get('lang') || '').trim().toLowerCase();
  const isZh = queryLangRaw === 'zh-tw' || queryLangRaw === 'zh-hant' || config.lang === 'zh-tw';
  const isEn = !isZh && (queryLangRaw === 'en' || config.lang === 'en');

  const ZH_BUSAN_SPOTS_MAP = {
    'haeundae-beach': { title: '海雲台海水浴場・X the SKY', region: '釜山海雲台區' },
    'cheongsapo-blueline-park': { title: '青沙浦・海雲台膠囊列車', region: '釜山海雲台區' },
    'gwangalli-beach': { title: '廣安里海水浴場・廣安大橋無人機秀', region: '釜山水營區' },
    'songdo-marine-cable-car': { title: '松島海上纜車・岩南公園', region: '釜山西區' },
    taejongdae: { title: '太宗台遊園區・影島燈塔', region: '釜山影島區' },
    'gijang-osiria-skyline-luge': { title: '機張奧西利亞・斜坡滑車・海東龍宮寺', region: '釜山機張郡' },
    'dadaepo-beach': { title: '多大浦海水浴場・夢幻夕陽噴泉', region: '釜山沙下區' },
    'busan-haeundae-expy-cctv': { title: '釜山蔚山高速公路 海雲台即時路況 CCTV', region: '釜山海雲台' },
    'busan-gijang-osiria-cctv': { title: '釜山蔚山高速公路 機張・奧西利亞 CCTV', region: '釜山機張' },
    'busan-ilgwang-coast-cctv': { title: '釜山蔚山高速公路 日光海岸方向 CCTV', region: '釜山機張' },
    'busan-guseo-gateway-cctv': { title: '京釜高速公路 釜山久瑞入口 CCTV', region: '釜山金井區' },
    'busan-tollgate-cctv': { title: '京釜高速公路 釜山收費站 CCTV', region: '釜山金井區' },
    'busan-nakdong-bridge-cctv': { title: '南海二支線 西釜山洛東江橋 CCTV', region: '釜山沙上區' },
  };

  function getLocalizedCamTitle(cam) {
    if (isZh && ZH_BUSAN_SPOTS_MAP[cam.slug]?.title) return ZH_BUSAN_SPOTS_MAP[cam.slug].title;
    return isEn ? cam.titleEn : cam.titleKo;
  }

  function getLocalizedCamRegion(cam) {
    if (isZh && ZH_BUSAN_SPOTS_MAP[cam.slug]?.region) return ZH_BUSAN_SPOTS_MAP[cam.slug].region;
    return isEn ? cam.subRegionEn || cam.regionEn || cam.region : cam.subRegion || cam.region;
  }

  function getLocalizedDetailHref(cam) {
    if (isZh && ZH_BUSAN_SPOTS_MAP[cam.slug] && cam.sourceKind !== 'its' && cam.sourceType !== 'hls') {
      return `/zh-tw/cam/${cam.slug}/`;
    }
    if ((isEn || isZh) && cam.isFeaturedEn) return `/en/cam/${cam.slug}/`;
    return `/cam/${cam.slug}/`;
  }

  const TEXT = isZh
    ? {
        road: '道路・高架',
        ski: '滑雪場',
        mountain: '山岳',
        coast: '海灘・海岸',
        online: '即時運作中',
        offline: '暫時離線',
        temp: '目前氣溫',
        feelsLike: '體感溫度',
        wind: '即時風速',
        precip: '降雨・降雪',
        elevation: '海拔',
        openDetail: '查看完整預報與在地攻略',
        openExternal: '開啟官方即時影像（新視窗）',
        ytFallback: '無法播放？前往 YouTube 觀看 ↗',
        externalNote: '為確保連線穩定與瀏覽器安全，本影像將引導至官方網站觀看。',
        hlsLoading: '正在連線即時 HLS 路況影像...',
        hlsError: '即時串流暫時中斷或憑證逾時，請使用下方官方來源。',
        vworldNoKey: '未設定 VWorld 金鑰，已自動切換為 OpenStreetMap。',
        vworldFallback: 'VWorld 地圖載入失敗，已自動切換為 OpenStreetMap。',
        affRoadTitle: '冬季自駕與山區防寒裝備',
        affRoadDesc: '行經山區路段前建議準備雪鏈與防風保暖裝備。',
        affRoadCta1: '雪鏈與冬季裝備',
        affRoadCta2: '保暖手套與裝備',
        affStayTitle: '附近海景飯店與度假村',
        affStayDesc: '查看此景點周邊住宿即時房價與空房。',
        affStayCta1: '比較周邊住宿',
        affStayCta2: '釜山・韓國住宿優惠',
        attributionPrefix: '影像來源',
        weatherPrefix: '氣象來源',
        visibleCount: (n) => `列表 (${n})`,
      }
    : isEn
    ? {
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
        openDetail: 'Open Full Page & 4 Nearby Cams',
        openExternal: 'Open Official Live Stream',
        ytFallback: 'Playback issue? Open on YouTube ↗',
        externalNote:
          'This camera is provided via an official external portal for reliability and browser security.',
        hlsLoading: 'Connecting to live HLS stream...',
        hlsError:
          'Stream temporarily unavailable or token expired. Open the official source below.',
        vworldNoKey:
          'VWorld API key is not configured — automatically using OpenStreetMap.',
        vworldFallback:
          'VWorld tiles failed to load — automatically switched to OpenStreetMap.',
        affRoadTitle: 'Winter Driving & Mountain Safety Gear',
        affRoadDesc:
          'Snow chains, de-icers, and thermal layers are recommended before crossing Gangwon mountain passes.',
        affRoadCta1: 'Snow Chains & Winter Gear',
        affRoadCta2: 'Thermal Gloves & Crampons',
        affStayTitle: 'Nearby Ski & Ocean-View Stays',
        affStayDesc:
          'Check real-time availability at hotels and resorts near this camera location.',
        affStayCta1: 'Compare Nearby Resorts',
        affStayCta2: 'Gangwon Stay Deals',
        attributionPrefix: 'Source',
        weatherPrefix: 'Weather',
        visibleCount: (n) => `${n} cams`,
      }
    : {
        road: '도로·고개',
        ski: '스키장',
        mountain: '산악',
        coast: '해변',
        online: '온라인',
        offline: '오프라인',
        temp: '현재 기온',
        feelsLike: '체감온도',
        wind: '풍속',
        precip: '강수·적설',
        elevation: '해발고도',
        openDetail: '상세 페이지 · 주변 카메라 4곳 보기',
        openExternal: '공식 실시간 영상 열기 (새 창)',
        ytFallback: '영상이 재생되지 않나요? YouTube에서 직접 열기 ↗',
        externalNote:
          '공식 사이트 정책 및 HTTPS 보안 기준에 따라 공식 실시간 웹캠 페이지로 안전하게 연결합니다.',
        hlsLoading: '실시간 HLS 스트림 연결 중...',
        hlsError:
          '실시간 스트림이 일시 중단되었거나 토큰이 만료되었습니다. 공식 출처 링크를 이용해 주세요.',
        vworldNoKey:
          'VWORLD_API_KEY가 설정되지 않아 OpenStreetMap으로 자동 전환했습니다.',
        vworldFallback:
          '브이월드 타일 로딩에 실패해 OpenStreetMap으로 자동 폴백했습니다.',
        affRoadTitle: '강원도 겨울 도로·산악 월동 장비 체크',
        affRoadDesc:
          '대관령·미시령·한계령 등 결빙 구간 진입 전 스노우체인과 방한용품을 미리 준비하세요.',
        affRoadCta1: '스노우체인 · 월동용품 보기',
        affRoadCta2: '겨울 산행 아이젠 · 방한용품',
        affStayTitle: '주변 스키장 리조트 · 동해안 숙소 특가',
        affStayDesc:
          '실시간 설경과 파도를 확인한 뒤 인근 평창·강릉·속초·양양 숙소를 바로 비교해 보세요.',
        affStayCta1: '주변 리조트·펜션 비교',
        affStayCta2: '강원도 여행 숙소 보기',
        attributionPrefix: '영상 출처',
        weatherPrefix: '기상 출처',
        visibleCount: (n) => `목록 (${n})`,
      };

  const QUICK_JUMPS = {
    busan: { lat: 35.15, lng: 129.1, zoom: 11, region: 'busan' },
    jeju: { lat: 33.38, lng: 126.55, zoom: 10, region: 'jeju' },
    seoul: { lat: 37.56, lng: 126.99, zoom: 11, region: 'seoul' },
    daegwallyeong: { lat: 37.684, lng: 128.738, zoom: 12 },
    misiryeong: { lat: 38.185, lng: 128.495, zoom: 11 },
    pyeongchang: { lat: 37.61, lng: 128.56, zoom: 11 },
    gangneung: { lat: 37.75, lng: 128.95, zoom: 11 },
  };

  let allCameras = [];
  let weatherMap = {};
  let healthStatusMap = {};
  let affiliatesData = null;
  let activeCategory = 'all';
  let activeRegion = 'all';
  let activeKind = 'all';
  let isStargazingMode = false;
  let onlineOnly = true;
  let activeHlsInstance = null;
  let activeYtErrorListener = null;
  let hlsScriptPromise = null;

  const mapEl = document.getElementById('cctv-map');
  if (!mapEl || typeof L === 'undefined') return;

  const map = L.map('cctv-map', {
    center: [37.75, 128.42],
    zoom: 9,
    minZoom: 6,
    maxZoom: 12,
    maxBounds: [
      [31.0, 122.2],
      [41.5, 133.8],
    ],
    maxBoundsViscosity: 0.7,
    dragging: true,
    inertia: true,
    inertiaDeceleration: 2200,
    inertiaMaxSpeed: 1800,
    wheelPxPerZoomLevel: 80,
    zoomControl: false, // 우하단 애플 스타일 플로팅 줌 버튼 사용
  });

  // 1단계: 한반도 전역 + 제주도 실제 위경도(Web Mercator)에 맞춘 카툰/일러스트 SVG 오버레이
  const CARTOON_BOUNDS = [
    [32.0, 123.5],
    [40.5, 132.5],
  ];
  const cartoonOverlay = L.imageOverlay('/assets/gangwon-cartoon-map.svg?v=20261227d', CARTOON_BOUNDS, {
    interactive: false,
    opacity: 1,
    attribution: '&copy; Kviewmap Cartoon Illustration',
  });
  const cartoonNightOverlay = L.imageOverlay('/assets/gangwon-cartoon-map-night.svg?v=20261227d', CARTOON_BOUNDS, {
    interactive: false,
    opacity: 1,
    attribution: '&copy; Kviewmap Night-Sky Illustration',
  });

  // 1-B단계: 부산 · 서울 권역 고해상도 줌인 상세 오버레이 (zoom >= 10 & 뷰포트 교차 시 자동 표시)
  const BUSAN_DETAIL_BOUNDS = [
    [34.94, 128.86],
    [35.36, 129.34],
  ];
  const busanDetailLatLngBounds = L.latLngBounds(BUSAN_DETAIL_BOUNDS);
  const busanDetailOverlay = L.imageOverlay('/assets/busan-cartoon-detail.svg?v=20261227d', BUSAN_DETAIL_BOUNDS, {
    interactive: false,
    opacity: 1,
    zIndex: 12,
  });
  const busanDetailNightOverlay = L.imageOverlay(
    '/assets/busan-cartoon-detail-night.svg?v=20261227d',
    BUSAN_DETAIL_BOUNDS,
    {
      interactive: false,
      opacity: 1,
      zIndex: 12,
    }
  );
  let activeBusanDetailLayer = null;

  const SEOUL_DETAIL_BOUNDS = [
    [37.41, 126.74],
    [37.71, 127.21],
  ];
  const seoulDetailLatLngBounds = L.latLngBounds(SEOUL_DETAIL_BOUNDS);
  const seoulDetailOverlay = L.imageOverlay('/assets/seoul-cartoon-detail.svg?v=20261227d', SEOUL_DETAIL_BOUNDS, {
    interactive: false,
    opacity: 1,
    zIndex: 12,
  });
  const seoulDetailNightOverlay = L.imageOverlay(
    '/assets/seoul-cartoon-detail-night.svg?v=20261227d',
    SEOUL_DETAIL_BOUNDS,
    {
      interactive: false,
      opacity: 1,
      zIndex: 12,
    }
  );
  let activeSeoulDetailLayer = null;

  function syncBusanDetailOverlay() {
    const isIllustrated = currentBaseKey === 'cartoon' || currentBaseKey === 'stargazing';
    const z = map.getZoom();
    const bounds = map.getBounds();

    const showBusan = isIllustrated && z >= 10 && bounds.intersects(busanDetailLatLngBounds);
    const desiredBusan = showBusan
      ? currentBaseKey === 'stargazing'
        ? busanDetailNightOverlay
        : busanDetailOverlay
      : null;
    if (activeBusanDetailLayer !== desiredBusan) {
      if (activeBusanDetailLayer && map.hasLayer(activeBusanDetailLayer)) {
        map.removeLayer(activeBusanDetailLayer);
      }
      if (desiredBusan) desiredBusan.addTo(map);
      activeBusanDetailLayer = desiredBusan;
    }

    const showSeoul = isIllustrated && z >= 10 && bounds.intersects(seoulDetailLatLngBounds);
    const desiredSeoul = showSeoul
      ? currentBaseKey === 'stargazing'
        ? seoulDetailNightOverlay
        : seoulDetailOverlay
      : null;
    if (activeSeoulDetailLayer !== desiredSeoul) {
      if (activeSeoulDetailLayer && map.hasLayer(activeSeoulDetailLayer)) {
        map.removeLayer(activeSeoulDetailLayer);
      }
      if (desiredSeoul) desiredSeoul.addTo(map);
      activeSeoulDetailLayer = desiredSeoul;
    }
  }

  function syncViewportRegionChip() {
    if (activeRegion !== 'all') return;
    if (map.getZoom() <= 8) {
      syncJumpChipHighlight('all');
      return;
    }
    const c = map.getCenter();
    const lat = c.lat;
    const lng = c.lng;
    if (lat >= 37.35 && lat <= 37.75 && lng >= 126.7 && lng <= 127.25) {
      syncJumpChipHighlight('seoul');
    } else if (lat >= 34.9 && lat <= 35.38 && lng >= 128.82 && lng <= 129.36) {
      syncJumpChipHighlight('busan');
    } else if (lat >= 33.1 && lat <= 33.65 && lng >= 126.05 && lng <= 127.05) {
      syncJumpChipHighlight('jeju');
    } else if (lat >= 37.0 && lat <= 38.6 && lng >= 127.2 && lng <= 129.4) {
      syncJumpChipHighlight('gangwon');
    } else {
      syncJumpChipHighlight('all');
    }
  }

  map.on('zoomend moveend', () => {
    syncBusanDetailOverlay();
    syncViewportRegionChip();
  });

  map.on('dragend', () => {
    if (activeRegion === 'all') return;
    const bounds = map.getBounds();
    const hasRegionVisible = allCameras.some(
      (cam) => cam.region === activeRegion && bounds.contains([cam.lat, cam.lng])
    );
    if (!hasRegionVisible) {
      activeRegion = 'all';
      if (regionSelect && regionSelect.value !== 'all') {
        regionSelect.value = 'all';
      }
      document.querySelectorAll('[data-region-chip]').forEach((el) => {
        el.classList.toggle('is-active', el.getAttribute('data-region-chip') === 'all');
      });
      renderBortleOverlays();
      renderMarkers();
      syncViewportRegionChip();
    }
  });

  // 2단계: 실제 도로 지도 (VWorld 우선 + OpenStreetMap 자동 폴백)
  const vworldKey = String(config.vworldApiKey || '').trim();
  const hasVworldKey = Boolean(vworldKey && vworldKey !== 'your_vworld_api_key_here');

  const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap',
  });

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
    vworldWhite: hasVworldKey
      ? L.tileLayer(
          `https://api.vworld.kr/req/wmts/1.0.0/${encodeURIComponent(
            vworldKey
          )}/white/{z}/{y}/{x}.png`,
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
      attribution: '&copy; OpenTopoMap',
    }),
  };

  let currentBaseKey = 'cartoon';
  let lastRealTileKey = hasVworldKey ? 'vworldBase' : 'osm';
  let activeBaseLayer = cartoonOverlay.addTo(map);
  const bortleOverlayGroup = L.layerGroup();
  let bortleBuiltRegion = null;
  let pendingYieldTimer = null;
  let pendingYieldRaf = null;

  /**
   * 클릭 직후 버튼 활성(Active) UI가 먼저 페인트되도록 무거운 작업을 다음 프레임으로 양보한다.
   */
  function yieldToNextPaint(task) {
    if (pendingYieldRaf !== null) {
      cancelAnimationFrame(pendingYieldRaf);
      pendingYieldRaf = null;
    }
    if (pendingYieldTimer !== null) {
      clearTimeout(pendingYieldTimer);
      pendingYieldTimer = null;
    }
    pendingYieldRaf = requestAnimationFrame(() => {
      pendingYieldRaf = null;
      pendingYieldTimer = setTimeout(() => {
        pendingYieldTimer = null;
        task();
      }, 0);
    });
  }

  const starfieldVeil = document.getElementById('starfield-veil');
  const stargazingLegend = document.getElementById('stargazing-legend');

  function renderBortleOverlays(forceRebuild = false) {
    if (!isStargazingMode) {
      if (map.hasLayer(bortleOverlayGroup)) map.removeLayer(bortleOverlayGroup);
      return;
    }

    if (forceRebuild || bortleBuiltRegion !== activeRegion) {
      bortleOverlayGroup.clearLayers();
      const darkSpots = allCameras.filter(
        (cam) =>
          (activeRegion === 'all' || cam.region === activeRegion) &&
          (Number(cam.bortle || 9) <= 3 || Boolean(cam.stargazingSpot))
      );

      for (const cam of darkSpots) {
        const isPrime = Number(cam.bortle || 4) <= 2;
        // 1) Leaflet L.circle 암흑하늘 구역
        L.circle([cam.lat, cam.lng], {
          radius: isPrime ? 15500 : 11000,
          color: isPrime ? '#fde047' : '#818cf8',
          weight: 1.2,
          opacity: isPrime ? 0.55 : 0.4,
          dashArray: '4 6',
          fillColor: isPrime ? '#4f46e5' : '#38bdf8',
          fillOpacity: isPrime ? 0.22 : 0.14,
          interactive: false,
        }).addTo(bortleOverlayGroup);

        // 2) 순수 radial-gradient 방사형 별빛 오버레이 (blur 필터 없음)
        L.marker([cam.lat, cam.lng], {
          interactive: false,
          keyboard: false,
          zIndexOffset: -500,
          icon: L.divIcon({
            className: 'bortle-halo-wrap',
            html: `<div class="bortle-halo ${
              isPrime ? 'bortle-halo--prime' : 'bortle-halo--rural'
            }"></div>`,
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          }),
        }).addTo(bortleOverlayGroup);
      }
      bortleBuiltRegion = activeRegion;
    }

    if (!map.hasLayer(bortleOverlayGroup)) {
      bortleOverlayGroup.addTo(map);
    }
  }

  /**
   * 1단계(즉시): 버튼 활성 UI + 루트 CSS 클래스만 전환해 INP를 최소화한다.
   */
  function applyModeClassesImmediate(baseKey) {
    const isCartoon = baseKey === 'cartoon';
    const isAstro = baseKey === 'stargazing';
    isStargazingMode = isAstro;

    mapEl.classList.remove(
      'map-tone--illustrated',
      'map-tone--stargazing',
      'map-tone--real',
      'map-tone--satellite'
    );
    if (isAstro) {
      mapEl.classList.add('map-tone--stargazing');
    } else if (isCartoon) {
      mapEl.classList.add('map-tone--illustrated');
    } else if (baseKey === 'vworldSat') {
      mapEl.classList.add('map-tone--satellite');
    } else {
      mapEl.classList.add('map-tone--real');
    }

    starfieldVeil?.classList.toggle('is-active', isAstro);
    stargazingLegend?.classList.toggle('is-visible', isAstro);

    document.querySelectorAll('[data-map-mode]').forEach((btn) => {
      const m = btn.getAttribute('data-map-mode');
      const active =
        (isAstro && m === 'stargazing') ||
        (isCartoon && m === 'cartoon') ||
        (!isAstro && !isCartoon && m === 'real');
      btn.classList.toggle('is-active', active);
    });

    document.querySelectorAll('[data-tile-option]').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.getAttribute('data-tile-option') === baseKey);
    });
  }

  function syncModeUI(baseKey) {
    applyModeClassesImmediate(baseKey);
    renderBortleOverlays();
  }
  applyModeClassesImmediate('cartoon');

  let vworldConsecutiveErrors = 0;
  let vworldFallbackTriggered = false;

  const toastEl = document.getElementById('map-toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 3400);
  }

  function clearAllBaseLayers() {
    [cartoonOverlay, cartoonNightOverlay, ...Object.values(tileLayers)].forEach((layer) => {
      if (layer && map.hasLayer(layer)) {
        map.removeLayer(layer);
      }
    });
    activeBaseLayer = null;
  }

  function applyBaseLayerSwitch(key) {
    if (key === 'cartoon' || key === 'stargazing') {
      const targetOverlay = key === 'stargazing' ? cartoonNightOverlay : cartoonOverlay;
      if (activeBaseLayer !== targetOverlay || !map.hasLayer(targetOverlay)) {
        clearAllBaseLayers();
        activeBaseLayer = targetOverlay.addTo(map);
      }
      currentBaseKey = key;
      map.setMaxZoom(12);
      if (map.getZoom() > 12) map.setZoom(12);
      renderBortleOverlays();
      syncBusanDetailOverlay();
      return;
    }

    const nextLayer = tileLayers[key];
    if (!nextLayer) {
      if (activeBaseLayer !== tileLayers.osm || !map.hasLayer(tileLayers.osm)) {
        clearAllBaseLayers();
        activeBaseLayer = tileLayers.osm.addTo(map);
      }
      currentBaseKey = 'osm';
      lastRealTileKey = 'osm';
      map.setMaxZoom(18);
      renderBortleOverlays();
      syncBusanDetailOverlay();
      showToast(TEXT.vworldNoKey);
      return;
    }

    if (activeBaseLayer !== nextLayer || !map.hasLayer(nextLayer)) {
      clearAllBaseLayers();
      activeBaseLayer = nextLayer.addTo(map);
    }
    currentBaseKey = key;
    lastRealTileKey = key;
    map.setMaxZoom(18);
    renderBortleOverlays();
    syncBusanDetailOverlay();
  }

  function switchToTile(key) {
    const resolvedKey =
      key === 'cartoon' || key === 'stargazing' || tileLayers[key] ? key : 'osm';
    // 버튼 활성 UI 및 CSS 모드 클래스를 먼저 페인트하고, 무거운 레이어·오버레이 전환은 다음 프레임으로 양보
    applyModeClassesImmediate(resolvedKey);
    yieldToNextPaint(() => applyBaseLayerSwitch(key));
  }

  ['vworldBase', 'vworldWhite', 'vworldSat'].forEach((vKey) => {
    const layer = tileLayers[vKey];
    if (!layer) return;

    layer.on('tileload', () => {
      vworldConsecutiveErrors = 0;
    });

    layer.on('tileerror', () => {
      if (currentBaseKey !== vKey) return;
      vworldConsecutiveErrors += 1;
      if (vworldConsecutiveErrors >= 3 && !vworldFallbackTriggered) {
        vworldFallbackTriggered = true;
        switchToTile('osm');
        showToast(TEXT.vworldFallback);
      }
    });
  });

  // 글래스모피즘 파스텔 / 밤하늘 별빛 클러스터 마커 (줌 11+에서는 반경을 좁혀 부산 등 밀집 거점이 깔끔하게 펼쳐짐)
  const clusterGroup = L.markerClusterGroup({
    maxClusterRadius: (zoom) => (zoom >= 11 ? 24 : 46),
    showCoverageOnHover: false,
    spiderfyOnMaxZoom: true,
    chunkedLoading: true,
    removeOutsideVisibleBounds: true,
    iconCreateFunction: (cluster) => {
      const count = cluster.getChildCount();
      return L.divIcon({
        className: 'glass-cluster-wrap',
        html: `<div class="glass-cluster"><span class="glass-cluster__icon glass-cluster__icon--normal" aria-hidden="true">📷</span><span class="glass-cluster__icon glass-cluster__icon--astro" aria-hidden="true">✨</span><span>${count}</span></div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
    },
  });
  // 마커별 개별 리스너 등록 대신 클러스터 그룹 단일 위임 클릭 리스너 사용
  clusterGroup.on('click', (evt) => {
    const cam = evt.layer?._camData;
    if (cam) openDrawer(cam);
  });
  map.addLayer(clusterGroup);

  // 마커 인스턴스 캐시 (필터 전환 시 DOM·마커 재생성 최소화)
  const markerCache = new Map();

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

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCategoryEmoji(cat) {
    if (cat === 'road') return '🚗';
    if (cat === 'ski') return '🎿';
    if (cat === 'mountain') return '⛰️';
    if (cat === 'coast') return '🌊';
    return '📷';
  }

  function getWeatherEmoji(w) {
    if (!w) return '🌤️';
    const pType = String(w.precipTypeKo || '');
    if (
      w.icon === 'snow' ||
      w.snowfallCm > 0 ||
      pType.includes('눈') ||
      pType.includes('진눈깨비')
    ) {
      return '❄️';
    }
    if (w.icon === 'rain' || w.precipMm > 0 || pType.includes('비')) return '🌧️';
    if (w.icon === 'fog') return '🌫️';
    if (w.icon === 'partly') return '⛅';
    if (w.icon === 'cloudy') return '☁️';
    return '☀️';
  }

  function getSourceKind(cam) {
    if (cam.sourceKind) return cam.sourceKind;
    if (cam.sourceType === 'hls') return 'its';
    if (cam.sourceType === 'youtube') return 'live_embed';
    if (cam.officialUrl) return 'official_link';
    return 'weather_spot';
  }

  function getHealthEntry(cam) {
    return healthStatusMap[cam.id] || null;
  }

  function getDisplayKind(cam) {
    const base = cam.displayKind || getSourceKind(cam);
    const hs = getHealthEntry(cam);
    if ((base === 'live_embed' || base === 'official_link') && hs && hs.status !== 'online') {
      return 'weather_spot';
    }
    return base;
  }

  function isLiveFallbackSpot(cam) {
    const rawKind = getSourceKind(cam);
    if (rawKind !== 'live_embed' && rawKind !== 'official_link') return false;
    return getDisplayKind(cam) === 'weather_spot';
  }

  function isLiveCctv(cam) {
    const kind = getDisplayKind(cam);
    return kind === 'its' || kind === 'live_embed';
  }

  function createPillMarkerIcon(cam, w) {
    const kind = getDisplayKind(cam);
    const astro = w?.astro;
    const bortle = astro?.bortle ?? cam.bortle ?? 4;
    const score = astro?.tonightScore ?? 50;
    const astroTierCls =
      score >= 80
        ? 'pill-marker--astro-prime'
        : score >= 62
          ? 'pill-marker--astro-good'
          : 'pill-marker--astro-fair';
    const scoreSuffix = isEn ? '' : '점';
    const astroLeadIcon =
      kind === 'its' ? '📹' : kind === 'live_embed' ? '📺' : kind === 'official_link' ? '🔗' : '✨';

    const catIcon = getCategoryEmoji(cam.category);
    const wxIcon = getWeatherEmoji(w);
    const windIcon = w && Number(w.windMs) >= 6 ? '💨' : '';
    const rawTemp = w ? Number(w.tempC) : Number.NaN;
    const tempVal =
      Number.isFinite(rawTemp) && rawTemp > -50 && rawTemp < 60
        ? `${Math.round(rawTemp)}°`
        : '';

    let cls = `pill-marker pill-marker--${cam.category} pill-marker--spot ${astroTierCls}`;
    let normalInnerHtml = `
      <span class="pill-marker__wx" aria-hidden="true">${wxIcon}</span>
      ${windIcon ? `<span class="pill-marker__wind" aria-hidden="true">${windIcon}</span>` : ''}
      ${tempVal ? `<span class="pill-marker__temp">${escapeHtml(tempVal)}</span>` : ''}
    `;

    if (cam.status === 'offline') {
      cls = `pill-marker pill-marker--offline ${astroTierCls}`;
      normalInnerHtml = `
        <span class="pill-marker__dot" aria-hidden="true"></span>
        <span class="pill-marker__cam" aria-hidden="true">📹</span>
        ${tempVal ? `<span class="pill-marker__temp">${escapeHtml(tempVal)}</span>` : ''}
      `;
    } else if (kind === 'its') {
      cls = `pill-marker pill-marker--video pill-marker--${cam.category} ${astroTierCls}`;
      normalInnerHtml = `
        <span class="pill-marker__dot" aria-hidden="true"></span>
        <span class="pill-marker__cam" aria-hidden="true">📹</span>
        <span class="pill-marker__wx" aria-hidden="true">${wxIcon}</span>
        ${tempVal ? `<span class="pill-marker__temp">${escapeHtml(tempVal)}</span>` : ''}
      `;
    } else if (kind === 'live_embed') {
      cls = `pill-marker pill-marker--video pill-marker--live pill-marker--${cam.category} ${astroTierCls}`;
      normalInnerHtml = `
        <span class="pill-marker__dot pill-marker__dot--live" aria-hidden="true"></span>
        <span class="pill-marker__cam" aria-hidden="true">📹</span>
        <span class="pill-marker__wx" aria-hidden="true">${wxIcon}</span>
        ${tempVal ? `<span class="pill-marker__temp">${escapeHtml(tempVal)}</span>` : ''}
      `;
    } else if (kind === 'official_link') {
      cls = `pill-marker pill-marker--video pill-marker--link pill-marker--${cam.category} ${astroTierCls}`;
      normalInnerHtml = `
        <span class="pill-marker__dot pill-marker__dot--link" aria-hidden="true"></span>
        <span class="pill-marker__cam" aria-hidden="true">📹</span>
        <span class="pill-marker__cat" aria-hidden="true">${catIcon}</span>
        ${tempVal ? `<span class="pill-marker__temp">${escapeHtml(tempVal)}</span>` : ''}
      `;
    }

    return L.divIcon({
      className: 'pill-marker-wrap',
      html: `<div class="${cls}" aria-label="${escapeHtml(getLocalizedCamTitle(cam))}">
        <span class="pill-mode-normal">
          ${normalInnerHtml}
        </span>
        <span class="pill-mode-astro">
          <span aria-hidden="true">${astroLeadIcon}</span>
          <span class="pill-marker__bortle">B${bortle}</span>
          <span style="opacity:0.45;">·</span>
          <span class="pill-marker__score">${score}${scoreSuffix}</span>
        </span>
      </div>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });
  }

  function getOrCreateMarker(cam) {
    const cached = markerCache.get(cam.id);
    if (cached) return cached;

    const w = weatherMap[cam.id];
    const title = getLocalizedCamTitle(cam);
    const kind = getDisplayKind(cam);
    const typePrefix =
      kind === 'its'
        ? isZh
          ? '🎥 道路即時 CCTV · '
          : isEn
            ? '🎥 Road CCTV · '
            : '🎥 도로 CCTV · '
        : kind === 'live_embed'
          ? isZh
            ? '📺 官方直播 · '
            : isEn
              ? '📺 Official Live · '
              : '📺 공식 라이브 · '
          : kind === 'official_link'
            ? isZh
              ? '🔗 官方攝影機 · '
              : isEn
                ? '🔗 Official Webcam · '
                : '🔗 공식 웹캠 · '
            : isZh
              ? '✨ 即時天氣・觀星 · '
              : isEn
                ? '✨ Weather/Stars · '
                : '✨ 날씨·별보기 · ';
    const tipTemp = w ? ` · ${getWeatherEmoji(w)} ${w.tempC}°C` : '';
    const tipAstro = w?.astro
      ? ` · B${w.astro.bortle} · ${w.astro.tonightScore}${isZh ? '分' : isEn ? '/100' : '점'}`
      : '';

    const marker = L.marker([cam.lat, cam.lng], {
      icon: createPillMarkerIcon(cam, w),
    });
    marker._camData = cam;
    marker.bindTooltip(`${typePrefix}${escapeHtml(title)}${tipTemp}${tipAstro}`, {
      direction: 'top',
      offset: [0, -18],
    });
    markerCache.set(cam.id, marker);
    return marker;
  }

  function matchesBaseFilter(cam) {
    if (onlineOnly && cam.status !== 'online') return false;
    if (activeRegion !== 'all' && cam.region !== activeRegion) return false;
    if (activeCategory === 'all') return true;
    return cam.category === activeCategory;
  }

  function updateKindChipCounts(basePool) {
    const counts = {
      all: basePool.length,
      its: 0,
      live_embed: 0,
      official_link: 0,
      weather_spot: 0,
    };
    for (const cam of basePool) {
      const k = getDisplayKind(cam);
      if (counts[k] !== undefined) counts[k] += 1;
    }
    document.querySelectorAll('[data-kind-count]').forEach((el) => {
      const key = el.getAttribute('data-kind-count');
      if (key && counts[key] !== undefined) {
        el.textContent = String(counts[key]);
      }
    });
    return counts;
  }

  function renderMarkers() {
    clusterGroup.clearLayers();
    const basePool = allCameras.filter(matchesBaseFilter);
    const counts = updateKindChipCounts(basePool);
    const emptyNoticeEl = document.getElementById('live-empty-notice');

    let visible = basePool;
    let showEmptyLiveNotice = false;
    if (activeKind !== 'all') {
      visible = basePool.filter((c) => getDisplayKind(c) === activeKind);
      if (activeKind === 'live_embed' && visible.length === 0) {
        showEmptyLiveNotice = true;
        visible = basePool.filter((c) => getDisplayKind(c) === 'weather_spot');
      }
    }

    if (emptyNoticeEl) {
      if (showEmptyLiveNotice) {
        emptyNoticeEl.hidden = false;
        emptyNoticeEl.textContent = isZh
          ? '目前沒有運作中的官方直播，改為顯示 ✨ 即時天氣・觀星景點。'
          : isEn
            ? 'No active official live streams right now (off-season or provider schedule). Showing ✨ Weather & Stargazing spots instead.'
            : '현재 조건에 활성화된 공식 라이브가 없습니다. 대신 ✨ 날씨·별보기 거점을 함께 안내합니다.';
      } else {
        emptyNoticeEl.hidden = true;
        emptyNoticeEl.textContent = '';
      }
    }

    const batch = new Array(visible.length);
    for (let i = 0; i < visible.length; i += 1) {
      batch[i] = getOrCreateMarker(visible[i]);
    }
    // addLayers() 일괄 추가로 클러스터 재계산 횟수를 81회 -> 1회로 축소
    if (batch.length > 0) {
      clusterGroup.addLayers(batch);
    }

    const counterEl = document.getElementById('visible-cam-count');
    if (counterEl) {
      counterEl.textContent = TEXT.visibleCount(visible.length);
    }
    return counts;
  }

  // Hero Overlay <-> Map 전환
  const heroOverlay = document.getElementById('hero-overlay');
  const enterMapBtn = document.getElementById('enter-map-btn');
  const backToHeroBtn = document.getElementById('back-to-hero-btn');

  function enterMapView() {
    heroOverlay?.classList.add('is-hidden');
    map.invalidateSize({ animate: false });
    setTimeout(() => map.invalidateSize({ animate: false }), 260);
  }

  function showHeroView() {
    closeDrawer();
    closeAllPopovers();
    heroOverlay?.classList.remove('is-hidden');
  }

  enterMapBtn?.addEventListener('click', enterMapView);
  backToHeroBtn?.addEventListener('click', showHeroView);

  document.querySelectorAll('[data-hero-cam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slug = btn.getAttribute('data-hero-cam');
      enterMapView();
      const target = allCameras.find((c) => c.slug === slug);
      if (target) {
        map.flyTo([target.lat, target.lng], 12, { duration: 0.7 });
        setTimeout(() => openDrawer(target), 260);
      }
    });
  });

  // Popover 관리 (지역 이동 / 지도 스타일)
  function closeAllPopovers() {
    document.querySelectorAll('.tool-popover').forEach((el) => el.classList.remove('is-open'));
    document.querySelectorAll('[data-popover-trigger]').forEach((btn) => {
      btn.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    });
  }

  document.querySelectorAll('[data-popover-trigger]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetId = btn.getAttribute('data-popover-trigger');
      const pop = targetId ? document.getElementById(targetId) : null;
      if (!pop) return;
      const wasOpen = pop.classList.contains('is-open');
      closeAllPopovers();
      if (!wasOpen) {
        pop.classList.add('is-open');
        btn.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.popover-anchor')) {
      closeAllPopovers();
    }
  });

  // 줌 버튼
  document.getElementById('zoom-in-btn')?.addEventListener('click', () => map.zoomIn());
  document.getElementById('zoom-out-btn')?.addEventListener('click', () => map.zoomOut());

  // Drawer DOM references
  const drawerEl = document.getElementById('cam-drawer');
  const drawerTitle = document.getElementById('drawer-title');
  const drawerSub = document.getElementById('drawer-sub');
  const drawerPlayer = document.getElementById('drawer-player');
  const drawerAstro = document.getElementById('drawer-astro');
  const drawerWeather = document.getElementById('drawer-weather');
  const drawerActions = document.getElementById('drawer-actions');
  const drawerAffiliate = document.getElementById('drawer-affiliate');
  const drawerAttribution = document.getElementById('drawer-attribution');
  const drawerCloseBtn = document.getElementById('drawer-close');

  function teardownPlayer() {
    if (activeYtErrorListener) {
      window.removeEventListener('message', activeYtErrorListener);
      activeYtErrorListener = null;
    }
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

  function renderWeatherSpotHero(cam, w, inactiveNotice = false) {
    if (!drawerPlayer) return;
    const astro = w?.astro;
    const bortle = astro?.bortle ?? cam.bortle ?? 4;
    const score = astro?.tonightScore ?? '-';
    const noticeHtml = inactiveNotice
      ? `<div class="live-fallback-banner">${
          isZh
            ? '官方直播目前暫停（季節或來源調整），已切換為韓國氣象廳即時天氣與觀星資訊。'
            : isEn
              ? 'Live stream is currently inactive (off-season or provider schedule). Showing live KMA weather & stargazing info.'
              : '현재 라이브가 비활성 상태입니다(시즌/기관 사정). 기상청 실황 날씨·별보기 정보로 전환되었습니다.'
        }</div>`
      : '';
    const officialBtn =
      cam.officialUrl && !inactiveNotice
        ? `<a class="btn btn-outline" style="margin-top:4px;font-size:0.78rem;padding:6px 13px;" href="${escapeHtml(
            cam.officialUrl
          )}" target="_blank" rel="noopener noreferrer nofollow">${
            isZh ? '官方網站資訊' : isEn ? 'Official Site Info' : '공식 홈페이지 안내'
          } &nearr;</a>`
        : '';
    drawerPlayer.innerHTML = `
      <div class="stargazing-only-hero">
        <div style="font-size:1.65rem;">✨</div>
        <h3>${
          isZh
            ? `即時天氣・觀星觀測點 · Bortle ${bortle}`
            : isEn
              ? `Weather & Stargazing Spot · Bortle ${bortle}`
              : `실시간 날씨·별보기 관측 거점 · Bortle ${bortle}`
        }</h3>
        ${noticeHtml}
        <p>${
          isZh
            ? `自動更新韓國氣象廳即時天氣與今晚觀星評分（${score}分）。周邊道路即時影像請點選地圖上的 🎥 圖示。`
            : isEn
              ? `Live KMA weather & tonight's stargazing score (${score}/100) are updated automatically. Check nearby 🎥 Road CCTV markers for live road video.`
              : `기상청 실황·적설·별보기 점수(${score}점)를 실시간 제공합니다. 인근 도로 영상은 지도의 🎥 마커를 확인하세요.`
        }</p>
        ${officialBtn}
      </div>
    `;
  }

  function renderExternalFallback(cam, message, w = null) {
    if (!drawerPlayer) return;
    const isHls = cam.sourceType === 'hls' && cam.playbackSupport === 'inline';
    const hintText = cam.viewerHint
      ? isZh
        ? cam.viewerHint.zhTw || ''
        : isEn
          ? cam.viewerHint.en || ''
          : cam.viewerHint.ko || ''
      : '';
    drawerPlayer.innerHTML = `
      <div class="player-fallback">
        <p>${escapeHtml(message)}</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">
          ${
            isHls
              ? `<button type="button" id="drawer-retry-hls-btn" class="btn btn-primary">🔄 ${
                  isEn ? 'Retry Stream' : '다시 연결'
                }</button>`
              : ''
          }
          <a class="btn ${isHls ? 'btn-outline' : 'btn-primary'}" href="${escapeHtml(
            cam.liveUrl || cam.streamUrl
          )}" target="_blank" rel="noopener noreferrer nofollow">
            ${escapeHtml(TEXT.openExternal)} &nearr;
          </a>
        </div>
        ${hintText ? `<p class="viewer-hint-note">💡 ${escapeHtml(hintText)}</p>` : ''}
      </div>
    `;
    const retryBtn = document.getElementById('drawer-retry-hls-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => mountLazyStream(cam, w));
    }
  }

  function updateDrawerAttributionBar(cam, kind) {
    let bar = document.getElementById('drawer-source-bar');
    if (!bar && drawerPlayer && drawerPlayer.parentNode) {
      bar = document.createElement('div');
      bar.id = 'drawer-source-bar';
      bar.className = 'player-attribution-bar';
      drawerPlayer.insertAdjacentElement('afterend', bar);
    }
    if (!bar) return;

    if (kind === 'weather_spot') {
      bar.style.display = 'none';
      bar.innerHTML = '';
      return;
    }

    bar.style.display = 'flex';
    if (kind === 'its') {
      bar.innerHTML = `<span>${
        isZh ? '來源：韓國國土交通部 ITS' : isEn ? 'Source: MOLIT ITS' : '출처: 국토교통부 ITS'
      }</span>`;
      return;
    }

    const attrText = String(cam.sourceAttribution || '');
    const isYtSource = /YouTube/i.test(attrText) || kind === 'live_embed';
    const providerKo = String(cam.sourceAttribution || '공식 기관')
      .replace(/\s*\(.+?\)\s*/g, '')
      .split('·')[0]
      .replace(/\s*공식\s*YouTube\s*라이브\s*/gi, '')
      .replace(/\s*공식\s*라이브\s*/gi, '')
      .trim() || '공식 기관';
    const providerEn = /Busan Haeundae Live/i.test(attrText)
      ? 'Busan Haeundae Live'
      : /247 Seoul Live Cam/i.test(attrText)
        ? '247 Seoul Live Cam'
        : /Daily Seoul Live Camera/i.test(attrText)
          ? 'Daily Seoul Live Camera'
          : attrText.includes('국립부경대')
            ? 'Pukyong National University'
            : attrText.includes('부산시설공단')
              ? 'Busan Infrastructure Corp (BISCO)'
              : /TOPIS/i.test(attrText)
                ? 'Seoul TOPIS'
                : attrText.includes('해양수산부')
                  ? 'Ministry of Oceans & Fisheries'
                  : attrText.includes('부산안전ON')
                    ? 'Busan Safe ON'
                  : attrText.includes('제주특별자치도 교통정보센터')
                    ? 'Jeju Traffic Info Center (ITS)'
                    : attrText.includes('제주특별자치도')
                      ? 'Jeju Disaster Safety HQ'
                    : attrText.includes('하이원')
                      ? 'High1 Resort'
                      : attrText.includes('휘닉스')
                        ? 'Phoenix Pyeongchang'
                        : attrText.includes('웰리힐리')
                          ? 'Welli Hilli Park'
                          : attrText.includes('비발디')
                            ? 'Vivaldi Park'
                            : attrText.includes('엘리시안')
                              ? 'Elysian Gangchon'
                              : attrText.includes('국립공원공단')
                                ? 'KNPS'
                                : attrText.includes('한라산')
                                  ? 'Hallasan National Park'
                                  : attrText.includes('용평')
                                    ? 'Mona Yongpyong'
                                    : attrText.includes('알펜시아')
                                      ? 'Alpensia'
                                      : attrText.includes('고성')
                                        ? 'Goseong County'
                                        : attrText.includes('미시령')
                                          ? 'Misiryeong Tunnel'
                                          : 'Official Provider';
    const providerZh = /Busan Haeundae Live/i.test(attrText)
      ? 'Busan Haeundae Live'
      : /247 Seoul Live Cam/i.test(attrText)
        ? '247 Seoul Live Cam'
        : /Daily Seoul Live Camera/i.test(attrText)
          ? 'Daily Seoul Live Camera'
          : attrText.includes('국립부경대')
            ? '國立釜慶大學'
            : attrText.includes('부산안전ON')
              ? '釜山安全ON'
              : attrText.includes('부산시설공단')
                ? '釜山設施公團'
                : providerEn;
    const srcUrl =
      (cam.officialUrl && /youtube\.com/i.test(cam.officialUrl) ? cam.officialUrl : '') ||
      cam.liveUrl ||
      cam.officialUrl ||
      (cam.embedId ? `https://www.youtube.com/watch?v=${cam.embedId}` : '');
    bar.innerHTML = `
      <span>${
        isZh
          ? `來源：${escapeHtml(providerZh)} ${isYtSource ? '官方 YouTube 直播' : '官方直播'}`
          : isEn
            ? `Source: ${escapeHtml(providerEn)} ${isYtSource ? 'Official YouTube Live' : 'Official Live'}`
            : `출처: ${escapeHtml(providerKo)} ${isYtSource ? '공식 YouTube 라이브' : '공식 라이브'}`
      }</span>
      ${
        srcUrl
          ? `<a href="${escapeHtml(srcUrl)}" target="_blank" rel="noopener noreferrer">${
              isZh ? '前往原始來源' : isEn ? 'Watch on Source' : '원문 보기'
            } &nearr;</a>`
          : ''
      }
    `;
  }

  async function mountLazyStream(cam, w) {
    teardownPlayer();
    if (!drawerPlayer) return;

    const kind = getDisplayKind(cam);
    updateDrawerAttributionBar(cam, kind);

    if (kind === 'weather_spot') {
      renderWeatherSpotHero(cam, w, isLiveFallbackSpot(cam));
      return;
    }

    if (kind === 'official_link') {
      const targetUrl = cam.liveUrl || cam.officialUrl || '';
      const hintText = cam.viewerHint
        ? isZh
          ? cam.viewerHint.zhTw || ''
          : isEn
            ? cam.viewerHint.en || ''
            : cam.viewerHint.ko || ''
        : '';
      drawerPlayer.innerHTML = `
        <div class="stargazing-only-hero">
          <div style="font-size:1.65rem;">🔗</div>
          <h3>${
            isZh
              ? '官方機構・度假村即時攝影機'
              : isEn
                ? 'Official Public / Resort Webcam'
                : '공식 기관·리조트 실시간 웹캠'
          }</h3>
          <p>${
            isZh
              ? '配合外部嵌入政策，請透過下方連結前往官方網站觀看即時影像，並於下方查看即時天氣與風速。'
              : isEn
                ? 'View the official live video on the provider website below while checking live KMA weather and forecasts here.'
                : '외부 임베드 정책을 준수해 공식 사이트로 바로 연결합니다. 실시간 기상청 날씨·풍속은 아래에서 함께 확인하세요.'
          }</p>
          ${
            targetUrl
              ? `<a class="btn btn-primary" style="margin-top:6px;font-size:0.82rem;padding:8px 15px;" href="${escapeHtml(
                  targetUrl
                )}" target="_blank" rel="noopener noreferrer">${
                  isZh
                    ? '前往官方網站觀看即時影像'
                    : isEn
                      ? 'Open Live Video on Official Site'
                      : '공식 사이트에서 실시간 영상 보기'
                } &nearr;</a>`
              : ''
          }
          ${hintText ? `<p class="viewer-hint-note">💡 ${escapeHtml(hintText)}</p>` : ''}
        </div>
      `;
      return;
    }

    if (kind === 'live_embed' && (cam.embedChannelId || cam.embedId)) {
      const iframe = document.createElement('iframe');
      iframe.src = cam.embedChannelId
        ? `https://www.youtube.com/embed/live_stream?channel=${encodeURIComponent(
            cam.embedChannelId
          )}&autoplay=1&mute=1&rel=0&enablejsapi=1`
        : `https://www.youtube.com/embed/${encodeURIComponent(
            cam.embedId
          )}?autoplay=1&mute=1&rel=0&enablejsapi=1`;
      iframe.title = isEn ? cam.titleEn : cam.titleKo;
      iframe.allow =
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.loading = 'lazy';
      iframe.onerror = () => {
        teardownPlayer();
        renderWeatherSpotHero(cam, w, true);
      };

      activeYtErrorListener = (evt) => {
        if (!evt.origin || !evt.origin.includes('youtube')) return;
        try {
          const payload = typeof evt.data === 'string' ? JSON.parse(evt.data) : evt.data;
          if (payload?.event === 'onError') {
            teardownPlayer();
            renderWeatherSpotHero(cam, w, true);
          }
        } catch {
          // ignore non-JSON messages
        }
      };
      window.addEventListener('message', activeYtErrorListener);

      drawerPlayer.appendChild(iframe);

      const help = document.createElement('a');
      help.className = 'player-yt-fallback-bar';
      help.href = cam.liveUrl || cam.streamUrl;
      help.target = '_blank';
      help.rel = 'noopener noreferrer nofollow';
      help.textContent = TEXT.ytFallback;
      drawerPlayer.appendChild(help);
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
      video.defaultMuted = true;
      video.playsInline = true;
      video.autoplay = true;

      try {
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          drawerPlayer.innerHTML = '';
          drawerPlayer.appendChild(video);
          video.src = cam.streamUrl;
          video.play().catch(() => {});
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
        let retriedNetwork = false;
        let retriedMedia = false;
        hls.loadSource(cam.streamUrl);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          video.play().catch(() => {});
        });
        hls.on(Hls.Events.ERROR, (_evt, data) => {
          if (!data?.fatal) return;
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR && !retriedNetwork) {
            retriedNetwork = true;
            hls.startLoad();
            return;
          }
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !retriedMedia) {
            retriedMedia = true;
            hls.recoverMediaError();
            return;
          }
          teardownPlayer();
          renderExternalFallback(cam, TEXT.hlsError, w);
        });
      } catch {
        renderExternalFallback(cam, TEXT.hlsError);
      }
      return;
    }

    renderExternalFallback(cam, TEXT.externalNote);
  }

  function isValidAffiliateUrl(url) {
    const s = String(url || '').trim();
    return /^https:\/\/.+/.test(s) && !s.includes('REPLACE_');
  }

  function pickDrawerKkdayItem(cam) {
    if (!affiliatesData || !cam) return null;
    const spotItem = affiliatesData.spots?.[cam.slug];
    if (isValidAffiliateUrl(spotItem?.url)) return spotItem;
    if (cam.region === 'busan' && isZh) {
      const common = (affiliatesData.common?.busan_common || []).find((x) => isValidAffiliateUrl(x?.url));
      if (common) return common;
    }
    if (cam.region === 'gangwon' && (isEn || isZh)) {
      const common = (affiliatesData.common?.gangwon_common || []).find((x) => isValidAffiliateUrl(x?.url));
      if (common) return common;
    }
    return null;
  }

  function renderAffiliateBlock(cam) {
    if (!drawerAffiliate) return;
    const kkItem = pickDrawerKkdayItem(cam);
    if (kkItem) {
      drawerAffiliate.style.display = '';
      drawerAffiliate.className = 'kkday-rec-card kkday-rec-card--drawer';
      const badge = isZh ? kkItem.badgeZh : kkItem.badgeEn || kkItem.badgeZh;
      const title = isZh ? kkItem.titleZh : kkItem.titleEn || kkItem.titleZh;
      const desc = isZh ? kkItem.descZh : kkItem.descEn || kkItem.descZh;
      const cta = isZh ? kkItem.ctaZh : kkItem.ctaEn || kkItem.ctaZh;
      const note = isZh
        ? '※ 透過此連結預訂，本站將獲得微薄分潤以維持伺服器營運，不影響您的購買價格。'
        : '※ Booking via this link helps support our server costs at no extra cost to you.';
      drawerAffiliate.innerHTML = `
        <div class="kkday-rec-body">
          <span class="kkday-rec-badge">${escapeHtml(badge)}</span>
          <h4 class="kkday-rec-title">${escapeHtml(title)}</h4>
          <p class="kkday-rec-desc">${escapeHtml(desc)}</p>
        </div>
        <div class="kkday-rec-actions">
          <a class="kkday-rec-btn" href="${escapeHtml(kkItem.url)}" target="_blank" rel="sponsored noopener noreferrer">
            ${escapeHtml(cta)} &nearr;
          </a>
        </div>
        <p class="kkday-rec-note">${escapeHtml(note)}</p>
      `;
      return;
    }
    if (!config.enableAffiliate) {
      drawerAffiliate.style.display = 'none';
      drawerAffiliate.innerHTML = '';
      return;
    }
    drawerAffiliate.style.display = '';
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

  function gradeLabel(score) {
    if (isZh) {
      if (score >= 82) return '極佳';
      if (score >= 66) return '良好';
      if (score >= 48) return '普通';
      return '偏陰';
    }
    if (score >= 82) return isEn ? 'Prime' : '최적';
    if (score >= 66) return isEn ? 'Good' : '좋음';
    if (score >= 48) return isEn ? 'Fair' : '보통';
    return isEn ? 'Poor' : '흐림';
  }

  function zhWeatherText(koVal, enVal) {
    const s = String(koVal || '').trim();
    const map = {
      맑음: '晴朗',
      '구름 조금': '晴時多雲',
      구름많음: '多雲',
      흐림: '陰天',
      비: '降雨',
      '비/눈': '雨夾雪',
      눈: '降雪',
      빗방울: '小雨',
      소나기: '陣雨',
      안개: '起霧',
      없음: '無降水',
      강수없음: '無降水',
      '기상청(KMA)': '韓國氣象廳 (KMA)',
      'Open-Meteo': 'Open-Meteo',
    };
    return map[s] || enVal || s;
  }

  function getAstroObsTip(cloudPct, moonPct) {
    const c = Number(cloudPct ?? 0);
    const m = Number(moonPct ?? 0);
    if (isZh) {
      if (c >= 30) return '雲量偏多較不利觀星，建議滑動時間軸查看雲層較少的時段。';
      if (m >= 70) return '月光較亮較難拍攝銀河，但明亮星座與行星仍清晰可見。';
      if (m >= 30) return '觀星條件尚可，建議選擇月落後的時段夜空更清晰。';
      return '月光干擾極低，非常適合觀測銀河與星空攝影。';
    }
    if (c >= 30) {
      return isEn
        ? 'Heavy clouds limit stargazing tonight. Check the slider for a clearer hour.'
        : '구름이 많아 별을 보기 어렵습니다. 구름이 걷히는 시간대를 확인해 보세요.';
    }
    if (m >= 70) {
      return isEn
        ? 'The bright moon washes out the Milky Way, but bright constellations and planets look crisp.'
        : '달이 매우 밝아 은하수는 어렵지만, 밝은 별자리와 행성 관측에는 좋습니다.';
    }
    if (m >= 30) {
      return isEn
        ? 'Decent conditions. Aim for hours after moonset for sharper, darker skies.'
        : '적당한 조건입니다. 월몰(달이 진 뒤) 시간대를 노리면 더 선명합니다.';
    }
    return isEn
      ? 'Dark skies with minimal moonlight—ideal for Milky Way viewing and astrophotography.'
      : '달빛 영향이 적은 최적의 밤하늘입니다. 은하수·별사진 출사에 추천합니다.';
  }

  function renderSeasonHtml(cam) {
    const seasonText = isZh
      ? cam.bestSeasonEn || cam.bestSeason
      : isEn
        ? cam.bestSeasonEn || cam.bestSeason
        : cam.bestSeason;
    if (!seasonText) return '';
    const months = Array.isArray(cam.bestMonths) ? new Set(cam.bestMonths) : new Set();
    const monthsBar =
      months.size > 0
        ? `<div class="season-months" aria-label="${
            isZh ? '推薦月份' : isEn ? 'Best Months' : '월별 추천 시기'
          }">${Array.from({ length: 12 }, (_, idx) => {
            const m = idx + 1;
            return `<span class="season-month-dot ${months.has(m) ? 'is-peak' : ''}">${m}</span>`;
          }).join('')}</div>`
        : '';

    return `
      <div class="season-badge">
        <div class="season-badge-top">
          <span class="season-pill-tag">🗓️ ${isZh ? '推薦季節' : isEn ? 'Best Season' : '추천 시즌'}</span>
          <span>${escapeHtml(seasonText)}</span>
        </div>
        ${monthsBar}
      </div>
    `;
  }

  // 드로어 별보기 슬라이더용 상태 (단일 위임 리스너로 중복 등록 방지)
  let drawerAstroNights = [];
  let drawerAstroSelectedDay = 0;

  function updateDrawerSlotView(dayIdx, slotIdx) {
    const night = drawerAstroNights[dayIdx];
    const slots = Array.isArray(night?.slots) && night.slots.length ? night.slots : [];
    if (!night || !slots.length) return;
    const safeIdx = Math.max(0, Math.min(slots.length - 1, slotIdx));
    const slot = slots[safeIdx];

    const labelEl = document.getElementById('drawer-slot-label');
    const scoreEl = document.getElementById('drawer-slot-score');
    const cloudEl = document.getElementById('drawer-slot-cloud');
    const tempEl = document.getElementById('drawer-slot-temp');
    const moonEl = document.getElementById('drawer-slot-moon');

    if (labelEl) {
      labelEl.textContent = `${isEn || isZh ? night.dateLabelEn : night.dateLabelKo} ${slot.h}`;
    }
    if (scoreEl) {
      scoreEl.textContent = isZh
        ? `此時段 ${slot.s}分（${gradeLabel(slot.s)}）`
        : isEn
          ? `At this hour ${slot.s} (${gradeLabel(slot.s)})`
          : `이 시각 ${slot.s}점 (${gradeLabel(slot.s)})`;
    }
    if (cloudEl) cloudEl.textContent = `☁️ ${slot.c}%`;
    if (tempEl) tempEl.textContent = `${slot.t}°C`;
    if (moonEl) {
      const moonStatus = slot.mu
        ? isZh
          ? `月出 ${night.moonPct}%`
          : isEn
            ? `Up ${night.moonPct}%`
            : `${night.moonPct}% 월출`
        : isZh
          ? '月落'
          : isEn
            ? 'Moonset'
            : '달 없음';
      moonEl.textContent = `${night.moonEmoji || '🌙'} ${moonStatus}`;
    }
  }

  function selectDrawerAstroDay(dayIdx) {
    drawerAstroSelectedDay = dayIdx;
    const night = drawerAstroNights[dayIdx];
    const slots = Array.isArray(night?.slots) ? night.slots : [];
    drawerAstro?.querySelectorAll('[data-drawer-astro-day]').forEach((btn) => {
      btn.classList.toggle(
        'is-active',
        Number(btn.getAttribute('data-drawer-astro-day')) === dayIdx
      );
    });
    const rangeEl = document.getElementById('drawer-astro-range');
    const ticksEl = document.getElementById('drawer-slider-ticks');
    if (rangeEl && slots.length) {
      const defaultIdx = Math.min(slots.length - 1, night.bestSlotIdx || 0);
      rangeEl.max = String(slots.length - 1);
      rangeEl.value = String(defaultIdx);
      if (ticksEl) {
        const first = slots[0].h;
        const mid = slots[Math.floor(slots.length / 2)].h;
        const last = slots[slots.length - 1].h;
        ticksEl.innerHTML = `<span>${first}</span><span>${mid}</span><span>${last}</span>`;
      }
      updateDrawerSlotView(dayIdx, defaultIdx);
    }
  }

  drawerAstro?.addEventListener('click', (evt) => {
    const btn = evt.target.closest?.('[data-drawer-astro-day]');
    if (!btn) return;
    selectDrawerAstroDay(Number(btn.getAttribute('data-drawer-astro-day')));
  });

  drawerAstro?.addEventListener('input', (evt) => {
    if (evt.target?.id === 'drawer-astro-range') {
      updateDrawerSlotView(drawerAstroSelectedDay, Number(evt.target.value));
    }
  });

  function renderAstroSkeleton(w) {
    if (!drawerAstro) return;
    const astro = w?.astro;
    if (!astro) {
      drawerAstro.innerHTML = '';
      return;
    }
    drawerAstro.innerHTML = `
      <div class="astro-card">
        <div class="astro-card-header">
          <strong style="font-size:0.86rem;">✨ ${
            isZh
              ? `觀星・光害 Bortle ${astro.bortle}`
              : isEn
                ? `Stargazing · Bortle ${astro.bortle}`
                : `별보기 · 빛공해 Bortle ${astro.bortle}`
          }</strong>
          <span class="astro-score-pill">${
            isZh
              ? `今晚平均 ${astro.tonightScore}分（${gradeLabel(astro.tonightScore)}）`
              : isEn
                ? `Tonight Avg ${astro.tonightScore} (${astro.tonightGradeEn})`
                : `오늘 밤 평균 ${astro.tonightScore}점 (${astro.tonightGradeKo})`
          }</span>
        </div>
        <div class="astro-meta-row">
          <span>${escapeHtml(isEn || isZh ? astro.bortleLabelEn : astro.bortleLabelKo)}</span>
          <span>${astro.moonEmoji || '🌙'} ${
            isZh ? `月相 ${astro.moonPct}%` : isEn ? `Moon ${astro.moonPct}%` : `달 밝기 ${astro.moonPct}%`
          }</span>
          <span>☁️ ${
            isZh
              ? `雲量 ${astro.tonightCloudPct}%`
              : isEn
                ? `Clouds ${astro.tonightCloudPct}%`
                : `구름 ${astro.tonightCloudPct}%`
          }</span>
        </div>
        <p class="astro-obs-tip">💡 ${escapeHtml(getAstroObsTip(astro.tonightCloudPct, astro.moonPct))}</p>
      </div>
    `;
  }

  function renderAstroBlock(cam, w) {
    if (!drawerAstro) return;
    const astro = w?.astro;
    if (!astro) {
      drawerAstroNights = [];
      drawerAstro.innerHTML = '';
      return;
    }
    const nights = Array.isArray(astro.nightlyForecast) ? astro.nightlyForecast : [];
    drawerAstroNights = nights;
    const best = astro.bestWindow;

    const daysHtml = nights
      .map((d, idx) => {
        const isBest = best && d.date === best.date;
        return `<button type="button" class="astro-day-chip ${isBest ? 'is-best' : ''} ${
          idx === 0 ? 'is-active' : ''
        }" data-drawer-astro-day="${idx}">
          <span>${escapeHtml(isEn || isZh ? d.dateLabelEn : d.dateLabelKo)}</span>
          <strong>${d.score}${isZh ? '分' : isEn ? '' : '점'}</strong>
        </button>`;
      })
      .join('');

    drawerAstro.innerHTML = `
      <div class="astro-card">
        <div class="astro-card-header">
          <strong style="font-size:0.86rem;">✨ ${
            isZh
              ? `觀星・光害 Bortle ${astro.bortle}`
              : isEn
                ? `Stargazing · Bortle ${astro.bortle}`
                : `별보기 · 빛공해 Bortle ${astro.bortle}`
          }</strong>
          <span class="astro-score-pill">${
            isZh
              ? `今晚平均 ${astro.tonightScore}分（${gradeLabel(astro.tonightScore)}）`
              : isEn
                ? `Tonight Avg ${astro.tonightScore} (${astro.tonightGradeEn})`
                : `오늘 밤 평균 ${astro.tonightScore}점 (${astro.tonightGradeKo})`
          }</span>
        </div>
        <div class="astro-meta-row">
          <span>${escapeHtml(isEn || isZh ? astro.bortleLabelEn : astro.bortleLabelKo)}</span>
          <span>${astro.moonEmoji || '🌙'} ${
            isZh ? `月相 ${astro.moonPct}%` : isEn ? `Moon ${astro.moonPct}%` : `달 밝기 ${astro.moonPct}%`
          }</span>
          <span>☁️ ${
            isZh
              ? `雲量 ${astro.tonightCloudPct}%`
              : isEn
                ? `Clouds ${astro.tonightCloudPct}%`
                : `구름 ${astro.tonightCloudPct}%`
          }</span>
        </div>
        <p class="astro-obs-tip">💡 ${escapeHtml(getAstroObsTip(astro.tonightCloudPct, astro.moonPct))}</p>
        ${
          best
            ? `<div class="astro-best-window">${
                isZh
                  ? `未來 5 日最佳觀星時段：<strong>${escapeHtml(best.dateLabelEn)} ${escapeHtml(
                      best.timeRange
                    )}</strong>（${best.score}分）`
                  : isEn
                    ? `Best 5-Day Window: <strong>${escapeHtml(best.dateLabelEn)} ${escapeHtml(
                        best.timeRange
                      )}</strong> (${best.score}/100)`
                    : `향후 5일 최적 별보기: <strong>${escapeHtml(best.dateLabelKo)} ${escapeHtml(
                        best.timeRange
                      )}</strong> (${best.score}점)`
              }</div>`
            : ''
        }
        <div class="astro-5day-grid">${daysHtml}</div>
        ${
          nights.length > 0
            ? `<div class="astro-slider-box">
                <div class="astro-slider-head">
                  <span id="drawer-slot-label"></span>
                  <span id="drawer-slot-score" class="astro-slider-score"></span>
                </div>
                <input id="drawer-astro-range" class="astro-range-input" type="range" min="0" max="0" step="1" value="0" aria-label="${
                  isZh ? '選擇觀星時段' : isEn ? 'Select night time' : '별보기 시간대 선택'
                }" />
                <div id="drawer-slider-ticks" class="astro-slider-ticks"></div>
                <div class="astro-slot-metrics">
                  <div class="astro-slot-stat"><span>${isZh ? '雲量' : isEn ? 'Clouds' : '구름량'}</span><strong id="drawer-slot-cloud">-</strong></div>
                  <div class="astro-slot-stat"><span>${isZh ? '預估氣溫' : isEn ? 'Temp' : '예상 기온'}</span><strong id="drawer-slot-temp">-</strong></div>
                  <div class="astro-slot-stat"><span>${isZh ? '月相・月出/落' : isEn ? 'Moon' : '달·월출/월몰'}</span><strong id="drawer-slot-moon">-</strong></div>
                </div>
              </div>`
            : ''
        }
        ${renderSeasonHtml(cam)}
      </div>
    `;

    if (nights.length > 0) {
      selectDrawerAstroDay(0);
    }
  }

  function getDrawerRecommendedGuide(cam) {
    const prefix = isEn ? '/en/guide' : '/guide';
    if (cam.region === 'jeju') {
      return {
        href: `${prefix}/jeju-live-weather-guide/`,
        badge: isEn ? '🍊 Jeju Guide' : '🍊 제주·한라산 가이드',
        title: isEn
          ? 'Jeju Island Live Weather, Hallasan Snow & Beach Guide'
          : '제주 실시간 날씨·한라산 설경·해변 체크 완벽 가이드',
      };
    }
    if (cam.region === 'busan') {
      if (isZh) {
        return {
          href: '/zh-tw/guide/busan-live-weather-guide/',
          badge: '🌊 釜山即時天氣攻略',
          title: '釜山即時天氣・海雲台膠囊列車・廣安里無人機秀・釜山Pass 攻略',
        };
      }
      return {
        href: `${prefix}/busan-live-weather-guide/`,
        badge: isEn ? '🌊 Busan Guide' : '🌊 부산 바다·야경 가이드',
        title: isEn
          ? 'Busan Live Weather: Sky Capsule, Songdo & Drone Show'
          : '부산 실시간 날씨·스카이캡슐·광안리 드론쇼 가이드',
      };
    }
    if (cam.region === 'seoul') {
      return {
        href: `${prefix}/seoul-seasonal-weather-guide/`,
        badge: isEn ? '🏙️ Seoul Guide' : '🏙️ 서울 사계절·야경 가이드',
        title: isEn
          ? 'Seoul Weather: Blossoms, Foliage, Snow & Night Views'
          : '서울 실시간 날씨·벚꽃·단풍·설경·야경 가이드',
      };
    }
    const isStarSpot =
      cam.stargazingSpot ||
      cam.streamType === 'stargazing_only' ||
      (Number(cam.bortle || 9) <= 3 && cam.category === 'mountain');

    if (isStarSpot) {
      return {
        href: `${prefix}/korea-stargazing-top9/`,
        badge: isEn ? '✨ Stargazing Guide' : '✨ 별보기 가이드',
        title: isEn
          ? 'Korea Stargazing TOP 9 (Bortle 1–2 & Milky Way Tips)'
          : '한국 별보기 성지 TOP 9 완벽 가이드 (은하수·주차 팁)',
      };
    }
    if (cam.category === 'road') {
      return {
        href: `${prefix}/gangwon-winter-driving/`,
        badge: isEn ? '❄️ Driving Guide' : '❄️ 겨울 운전 가이드',
        title: isEn
          ? 'Gangwon Winter Driving & Black Ice Checklist'
          : '강원도 겨울 운전·폭설 결빙 주의 구간 체크리스트',
      };
    }
    if (cam.category === 'ski') {
      return {
        href: `${prefix}/gangwon-ski-season/`,
        badge: isEn ? '🎿 Ski Guide' : '🎿 스키 시즌 가이드',
        title: isEn
          ? 'Gangwon Ski Resorts & Access Road Guide'
          : '강원도 주요 스키장 설경 & 접근 도로 가이드',
      };
    }
    if (cam.category === 'coast') {
      return {
        href: `${prefix}/east-coast-sunrise-surfing/`,
        badge: isEn ? '🌊 East Coast Guide' : '🌊 동해안 가이드',
        title: isEn
          ? 'East Coast Sunrise, Beach & Surfing Live Guide'
          : '동해안 일출·해변·서핑 실시간 뷰 가이드',
      };
    }
    return {
      href: `${prefix}/bortle-scale-guide/`,
      badge: isEn ? '🔭 Astro Guide' : '🔭 관측 가이드',
      title: isEn
        ? 'How to Read Bortle Scale & Stargazing Score 100'
        : 'Bortle 빛공해 등급 & 별보기 점수 100점 읽는 법',
    };
  }

  let drawerOpenSeq = 0;

  function openDrawer(cam) {
    drawerOpenSeq += 1;
    const seq = drawerOpenSeq;
    const title = getLocalizedCamTitle(cam);
    const region = getLocalizedCamRegion(cam);
    const w = weatherMap[cam.id];

    // 1단계(즉시 페인트): 제목·배지·현재 기온·오늘 밤 별보기 점수 뼈대만 먼저 렌더링 후 드로어 오픈
    if (drawerTitle) drawerTitle.textContent = title;
    if (drawerSub) {
      const kind = getDisplayKind(cam);
      let statusBadge = `<span class="badge badge--spot">${
        isZh ? '即時天氣' : isEn ? 'WEATHER' : '기상·별보기'
      }</span>`;
      if (kind === 'its') {
        statusBadge =
          cam.status === 'online'
            ? `<span class="badge badge--online">${isZh ? 'LIVE 影像' : isEn ? 'LIVE CAM' : 'LIVE 영상'}</span>`
            : `<span class="badge badge--offline">${escapeHtml(TEXT.offline)}</span>`;
      } else if (kind === 'live_embed') {
        statusBadge = `<span class="badge badge--live">${isZh ? 'LIVE 影像' : isEn ? 'LIVE CAM' : 'LIVE 영상'}</span>`;
      } else if (kind === 'official_link') {
        statusBadge = `<span class="badge badge--link">${isZh ? 'LIVE 影像' : isEn ? 'LIVE CAM' : 'LIVE 영상'}</span>`;
      }
      const elevText =
        cam.elevationM !== null && cam.elevationM !== undefined
          ? `<span>${escapeHtml(TEXT.elevation)} ${cam.elevationM}m</span>`
          : '';
      const detailHref = getLocalizedDetailHref(cam);
      drawerSub.innerHTML = `${statusBadge} <span class="badge badge--cat">${getCategoryEmoji(
        cam.category
      )} ${escapeHtml(TEXT[cam.category] || cam.category)}</span> <span>${escapeHtml(
        region
      )}</span> ${elevText} <button type="button" class="fav-toggle-btn" data-fav-slug="${escapeHtml(
        cam.slug
      )}" data-fav-lang="${isEn ? 'en' : 'ko'}" aria-pressed="false">${
        isEn ? '☆ Save Spot' : '☆ 즐겨찾기'
      }</button> <a class="drawer-top-cta" href="${escapeHtml(detailHref)}">${
        isZh
          ? '查看完整預報與旅遊重點 →'
          : isEn
            ? 'View Full Forecast & Local Tips →'
            : '상세 예보 · 현장 방문 팁 보기 →'
      }</a>`;
      window.KviewmapFavorites?.sync?.();
    }

    if (drawerWeather) {
      if (w) {
        const cond = isZh
          ? zhWeatherText(w.conditionKo, w.conditionEn)
          : isEn
            ? w.conditionEn
            : w.conditionKo;
        const pType = isZh
          ? zhWeatherText(w.precipTypeKo || '없음', w.precipTypeEn || 'None')
          : isEn
            ? w.precipTypeEn || 'None'
            : w.precipTypeKo || '없음';
        const providerTxt = isZh
          ? zhWeatherText(w.provider, w.providerEn)
          : isEn
            ? w.providerEn
            : w.provider;
        const amountText =
          w.snowfallCm > 0
            ? `${w.snowfallCm} cm`
            : w.precipMm > 0
              ? `${w.precipMm} mm`
              : '0 mm';
        const snowText = `${pType} (${amountText})`;
        drawerWeather.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.86rem;font-weight:700;">
            <span>${getWeatherEmoji(w)} ${escapeHtml(cond)}</span>
            <span style="font-size:0.74rem;color:#64748b;">${escapeHtml(providerTxt)}</span>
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

    const detailHref = getLocalizedDetailHref(cam);
    const recGuide = getDrawerRecommendedGuide(cam);
    if (drawerActions) {
      drawerActions.innerHTML = `
        <a class="btn btn-primary drawer-bottom-cta" style="width:100%;" href="${escapeHtml(detailHref)}">
          ${
            isZh
              ? '查看完整預報與旅遊重點'
              : isEn
                ? 'View Full Forecast & Local Tips'
                : '상세 예보 · 현장 방문 팁 보기'
          } &rarr;
        </a>
        <a class="drawer-guide-card" href="${escapeHtml(recGuide.href)}">
          <span class="drawer-guide-badge">${escapeHtml(recGuide.badge)}</span>
          <span class="drawer-guide-title">${escapeHtml(recGuide.title)}</span>
          <span class="drawer-guide-arrow" aria-hidden="true">&rarr;</span>
        </a>
      `;
    }

    renderAstroSkeleton(w);
    teardownPlayer();
    if (drawerPlayer) {
      drawerPlayer.innerHTML = `<div class="player-fallback"><p>${escapeHtml(
        isZh
          ? '正在準備即時畫面...'
          : isEn
            ? 'Preparing live view...'
            : '실시간 화면을 준비하고 있습니다...'
      )}</p></div>`;
    }

    drawerEl?.classList.add('is-open');
    drawerEl?.setAttribute('aria-hidden', 'false');

    // 2단계(다음 프레임): 5일 별보기 예보·슬라이더·시즌 바·스트림 마운트를 비동기 실행해 클릭 지연을 최소화
    requestAnimationFrame(() => {
      if (seq !== drawerOpenSeq) return;
      renderAstroBlock(cam, w);
      renderAffiliateBlock(cam);
      if (drawerAttribution) {
        drawerAttribution.textContent = `${TEXT.attributionPrefix}: ${
          cam.sourceAttribution
        } · ${TEXT.weatherPrefix}: ${w ? (isEn ? w.providerEn : w.provider) : '-'}`;
      }
      mountLazyStream(cam, w);
    });
  }

  drawerCloseBtn?.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      closeAllPopovers();
    }
  });

  // 뷰포트 리사이즈 디바운스 + passive 옵션으로 스크롤/리사이즈 jank 방지
  let resizeTimer = null;
  window.addEventListener(
    'resize',
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        map.invalidateSize({ animate: false });
      }, 160);
    },
    { passive: true }
  );

  // 전국 확장 콤팩트 지역 필터 + 상단 지역 퀵 점프 칩 양방향 동기화
  const REGION_JUMP_VIEWS = {
    all: { center: [36.25, 127.85], zoom: 7 },
    gangwon: { center: [37.75, 128.42], zoom: 9 },
    busan: { center: [35.15, 129.10], zoom: 11 },
    jeju: { center: [33.38, 126.55], zoom: 10 },
    seoul: { center: [37.56, 126.99], zoom: 11 },
  };

  function syncJumpChipHighlight(code) {
    document.querySelectorAll('[data-region-jump]').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-region-jump') === code);
    });
  }

  function syncRegionChipStates(code) {
    document.querySelectorAll('[data-region-chip]').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-region-chip') === code);
    });
    syncJumpChipHighlight(code);
    if (regionSelect && regionSelect.value !== code) {
      regionSelect.value = code;
    }
  }

  function jumpToRegionView(code, { immediate = false } = {}) {
    const targetCode = code || 'all';
    const hadRegionFilter = activeRegion !== 'all';
    activeRegion = 'all';
    if (regionSelect && regionSelect.value !== 'all') {
      regionSelect.value = 'all';
    }
    document.querySelectorAll('[data-region-chip]').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-region-chip') === 'all');
    });
    syncJumpChipHighlight(targetCode);

    const run = () => {
      const jumpTarget = REGION_JUMP_VIEWS[targetCode];
      const meta = (config.regions || []).find((r) => r.code === targetCode);
      const targetCenter = jumpTarget?.center || meta?.center;
      const targetZoom = jumpTarget?.zoom || meta?.zoom || 9;
      if (Array.isArray(targetCenter)) {
        if (immediate) {
          map.setView(targetCenter, targetZoom, { animate: false });
        } else {
          map.flyTo(targetCenter, targetZoom, { duration: 0.45 });
        }
      }
      if (hadRegionFilter) {
        renderBortleOverlays();
        renderMarkers();
      }
      syncBusanDetailOverlay();
    };
    if (immediate) {
      run();
    } else {
      yieldToNextPaint(run);
    }
  }

  function applyRegionFilter(code, { immediate = false } = {}) {
    activeRegion = code || 'all';
    syncRegionChipStates(activeRegion);
    const run = () => {
      const jumpTarget = REGION_JUMP_VIEWS[activeRegion];
      const meta = (config.regions || []).find((r) => r.code === activeRegion);
      const targetCenter = jumpTarget?.center || meta?.center;
      const targetZoom = jumpTarget?.zoom || meta?.zoom || 9;
      if (Array.isArray(targetCenter)) {
        if (immediate) {
          map.setView(targetCenter, targetZoom, { animate: false });
        } else {
          map.flyTo(targetCenter, targetZoom, { duration: 0.65 });
        }
      }
      renderBortleOverlays();
      renderMarkers();
      syncBusanDetailOverlay();
    };
    if (immediate) {
      run();
    } else {
      yieldToNextPaint(run);
    }
  }

  // ?lang=zh-TW 또는 ?lang=en 진입 시 지도 전체 플로팅 UI·언어 선택기·팝오버 언어 동기화
  function applyQueryLangUiLabels() {
    if (!queryLangRaw || queryLangRaw === config.lang) return;
    if (isZh) {
      document.documentElement.lang = 'zh-Hant-TW';
      const catLabels = { all: '全部', road: '道路', ski: '滑雪', mountain: '山岳', coast: '海灘' };
      const kindLabels = {
        all: '全部',
        its: '🎥 道路 CCTV',
        live_embed: '📺 官方直播',
        official_link: '🔗 官方攝影機',
        weather_spot: '✨ 天氣・觀星',
      };
      const modeLabels = { cartoon: '🎨 插畫地圖', stargazing: '✨ 觀星模式', real: '🗺️ 實景地圖' };
      const regionLabels = {
        all: '全韓國',
        gangwon: '江原道',
        busan: '釜山',
        jeju: '濟州島',
        seoul: '首爾',
        gyeongbuk: '慶北',
        gyeongnam: '慶南',
        chungbuk: '忠北',
        jeonbuk: '全北',
      };
      const quickJumpLabels = {
        busan: '🌊 釜山 · 海雲台／廣安里',
        jeju: '🍊 濟州 · 漢拏山',
        seoul: '🏙️ 首爾 · 南山／漢江',
        daegwallyeong: '🏔️ 大關嶺',
        misiryeong: '🛣️ 彌矢嶺 · 束草',
        pyeongchang: '🎿 平昌 · 滑雪場',
        gangneung: '🏖️ 江陵 · 東海',
      };
      const tileLabels = {
        cartoon: '🎨 插畫地圖（預設）',
        stargazing: '✨ 觀星夜空模式',
        vworldBase: '🗺️ VWorld 實際道路',
        vworldWhite: '⬜ VWorld 淺色地圖',
        vworldSat: '🛰️ VWorld 衛星地圖',
        osm: '🌍 OpenStreetMap',
        topo: '⛰️ 地形 · 等高線',
      };
      // 우상단 및 시작화면 언어 선택기 활성 상태 동기화
      document.querySelectorAll('.lang-switcher-group .lang-switcher-item').forEach((el) => {
        const href = el.getAttribute('href') || '';
        el.classList.toggle('is-active', href.includes('lang=zh-TW'));
      });
      const homeText = document.querySelector('#back-to-hero-btn span:last-child');
      if (homeText) homeText.textContent = '首頁';
      const jumpBtnText = document.querySelector('[data-popover-trigger="jump-popover"] span:last-child');
      if (jumpBtnText) jumpBtnText.textContent = '區域跳轉';
      const styleBtnText = document.querySelector('[data-popover-trigger="style-popover"] span:last-child');
      if (styleBtnText) styleBtnText.textContent = '地圖樣式';
      const guideLink = document.querySelector('.map-float-bl a[href="/guide/"], .map-float-bl a[href="/en/guide/"]');
      if (guideLink) {
        guideLink.setAttribute('href', '/zh-tw/guide/busan-live-weather-guide/');
        const guideText = guideLink.querySelector('span:last-child');
        if (guideText) guideText.textContent = '釜山攻略';
      }
      const astroLegendText = document.querySelector('#stargazing-legend span:last-child');
      if (astroLegendText) astroLegendText.textContent = '暗空觀星區（Bortle 1–3）・今晚觀星評分';
      document.querySelectorAll('[data-kind-chip]').forEach((el) => {
        const key = el.getAttribute('data-kind-chip');
        const labelSpan = el.querySelector('span:first-child');
        if (key && labelSpan && kindLabels[key]) labelSpan.textContent = kindLabels[key];
      });
      document.querySelectorAll('[data-quick-jump]').forEach((el) => {
        const key = el.getAttribute('data-quick-jump');
        if (key && quickJumpLabels[key]) el.textContent = quickJumpLabels[key];
      });
      document.querySelectorAll('[data-tile-option]').forEach((el) => {
        const key = el.getAttribute('data-tile-option');
        if (key && tileLabels[key]) el.textContent = tileLabels[key];
      });
      document.querySelectorAll('[data-category-chip]').forEach((el) => {
        const key = el.getAttribute('data-category-chip');
        if (key && catLabels[key]) el.textContent = catLabels[key];
      });
      document.querySelectorAll('[data-map-mode]').forEach((el) => {
        const key = el.getAttribute('data-map-mode');
        if (key && modeLabels[key]) el.textContent = modeLabels[key];
      });
      document.querySelectorAll('[data-region-chip]').forEach((el) => {
        const key = el.getAttribute('data-region-chip');
        if (key && regionLabels[key]) el.textContent = regionLabels[key];
      });
      document.querySelectorAll('[data-region-jump]').forEach((el) => {
        const key = el.getAttribute('data-region-jump');
        if (key && regionLabels[key]) el.textContent = regionLabels[key];
      });
      if (regionSelect) {
        Array.from(regionSelect.options).forEach((opt) => {
          if (regionLabels[opt.value]) opt.textContent = regionLabels[opt.value];
        });
      }
      return;
    }
    if (isEn) {
      document.documentElement.lang = 'en';
      const catLabels = { all: 'All', road: 'Roads', ski: 'Ski', mountain: 'Mountains', coast: 'Coast' };
      const kindLabels = {
        all: 'All',
        its: '🎥 Road CCTV',
        live_embed: '📺 Official Live',
        official_link: '🔗 Official Webcam',
        weather_spot: '✨ Weather & Stars',
      };
      const modeLabels = { cartoon: '🎨 Illustrated', stargazing: '✨ Stargazing', real: '🗺️ Real Map' };
      const regionLabels = {
        all: 'All Korea',
        gangwon: 'Gangwon',
        busan: 'Busan',
        jeju: 'Jeju',
        seoul: 'Seoul',
        gyeongbuk: 'Gyeongbuk',
        gyeongnam: 'Gyeongnam',
        chungbuk: 'Chungbuk',
        jeonbuk: 'Jeonbuk',
      };
      document.querySelectorAll('.lang-switcher-group .lang-switcher-item').forEach((el) => {
        const href = el.getAttribute('href') || '';
        el.classList.toggle('is-active', href === '/en/' || href === '/en/#map');
      });
      const homeText = document.querySelector('#back-to-hero-btn span:last-child');
      if (homeText) homeText.textContent = 'Home';
      const jumpBtnText = document.querySelector('[data-popover-trigger="jump-popover"] span:last-child');
      if (jumpBtnText) jumpBtnText.textContent = 'Regions';
      const styleBtnText = document.querySelector('[data-popover-trigger="style-popover"] span:last-child');
      if (styleBtnText) styleBtnText.textContent = 'Map Style';
      const guideLink = document.querySelector('.map-float-bl a[href="/guide/"]');
      if (guideLink) {
        guideLink.setAttribute('href', '/en/guide/');
        const guideText = guideLink.querySelector('span:last-child');
        if (guideText) guideText.textContent = 'Guides';
      }
      document.querySelectorAll('[data-kind-chip]').forEach((el) => {
        const key = el.getAttribute('data-kind-chip');
        const labelSpan = el.querySelector('span:first-child');
        if (key && labelSpan && kindLabels[key]) labelSpan.textContent = kindLabels[key];
      });
      document.querySelectorAll('[data-category-chip]').forEach((el) => {
        const key = el.getAttribute('data-category-chip');
        if (key && catLabels[key]) el.textContent = catLabels[key];
      });
      document.querySelectorAll('[data-map-mode]').forEach((el) => {
        const key = el.getAttribute('data-map-mode');
        if (key && modeLabels[key]) el.textContent = modeLabels[key];
      });
      document.querySelectorAll('[data-region-chip]').forEach((el) => {
        const key = el.getAttribute('data-region-chip');
        if (key && regionLabels[key]) el.textContent = regionLabels[key];
      });
      document.querySelectorAll('[data-region-jump]').forEach((el) => {
        const key = el.getAttribute('data-region-jump');
        if (key && regionLabels[key]) el.textContent = regionLabels[key];
      });
      if (regionSelect) {
        Array.from(regionSelect.options).forEach((opt) => {
          if (regionLabels[opt.value]) opt.textContent = regionLabels[opt.value];
        });
      }
    }
  }

  document.querySelectorAll('[data-region-chip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyRegionFilter(btn.getAttribute('data-region-chip'));
    });
  });

  document.querySelectorAll('[data-region-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      jumpToRegionView(btn.getAttribute('data-region-jump'));
    });
  });

  const regionSelect = document.getElementById('region-filter-select');
  regionSelect?.addEventListener('change', () => {
    applyRegionFilter(regionSelect.value);
  });

  // 카테고리 필터 칩: 활성 UI 즉시 반영 -> 마커 갱신 다음 프레임 양보
  document.querySelectorAll('[data-category-chip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-category-chip') || 'all';
      document
        .querySelectorAll('[data-category-chip]')
        .forEach((el) => el.classList.toggle('is-active', el === btn));
      yieldToNextPaint(renderMarkers);
    });
  });

  // 거점 유형 퀵 필터 칩: 활성 UI 즉시 반영 -> 마커 갱신 다음 프레임 양보
  document.querySelectorAll('[data-kind-chip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeKind = btn.getAttribute('data-kind-chip') || 'all';
      document
        .querySelectorAll('[data-kind-chip]')
        .forEach((el) => el.classList.toggle('is-active', el === btn));
      yieldToNextPaint(renderMarkers);
    });
  });

  // 접이식 지역 이동 팝오버 항목
  document.querySelectorAll('[data-quick-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-quick-jump');
      const target = QUICK_JUMPS[key];
      if (!target) return;
      if (target.region) {
        jumpToRegionView(target.region);
      } else {
        map.flyTo([target.lat, target.lng], target.zoom, { duration: 0.45 });
      }
      closeAllPopovers();
    });
  });

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#map') {
      enterMapView();
    }
  });

  // 우하단 카툰 / 별보기 / 실제 지도(VWorld) 전환 스위치
  document.querySelectorAll('[data-map-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-map-mode');
      vworldConsecutiveErrors = 0;
      vworldFallbackTriggered = false;
      if (mode === 'cartoon') {
        switchToTile('cartoon');
      } else if (mode === 'stargazing') {
        switchToTile('stargazing');
      } else {
        switchToTile(lastRealTileKey);
      }
      closeAllPopovers();
    });
  });

  // 접이식 지도 스타일 팝오버 항목
  document.querySelectorAll('[data-tile-option]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-tile-option');
      vworldConsecutiveErrors = 0;
      vworldFallbackTriggered = false;
      switchToTile(key);
      closeAllPopovers();
    });
  });

  function extractItsName(cam) {
    if (!cam || cam.sourceType !== 'hls') return null;
    const attr = String(cam.sourceAttribution || '');
    const m = attr.match(/국토교통부 ITS \((.+)\)/);
    if (m && m[1]) return m[1].trim();
    return cam.titleKo || null;
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
    if (typeof AbortController === 'undefined') return fetch(url, options);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  async function applyFreshItsTokens() {
    try {
      const res = await fetchWithTimeout('/api/live-streams', {}, 8000);
      if (!res.ok) return;
      const payload = await res.json();
      const byName = payload?.byName;
      if (!byName || typeof byName !== 'object') return;
      let recoveredCount = 0;
      for (const cam of allCameras) {
        const key = extractItsName(cam);
        if (key && byName[key]) {
          cam.streamUrl = byName[key];
          if (cam.status !== 'online') {
            cam.status = 'online';
            recoveredCount += 1;
          }
        }
      }
      if (recoveredCount > 0) {
        renderMarkers();
      }
    } catch {
      // 정적 cameras.json의 기본 streamUrl 그대로 사용
    }
  }

  // 홈 상단 네비게이션 '지도' 링크, 검색창, 4개 카테고리 퀵 버튼 연동
  document.querySelectorAll('[data-hero-open-map]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      enterMapView();
    });
  });

  const heroSearchForm = document.getElementById('hero-search-form');
  const heroSearchInput = document.getElementById('hero-search-input');
  heroSearchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = String(heroSearchInput?.value || '').trim().toLowerCase();
    enterMapView();
    if (!q || !allCameras.length) return;
    const match = allCameras.find((c) => {
      const hay = `${c.titleKo || ''} ${c.titleEn || ''} ${c.subRegion || ''} ${c.subRegionEn || ''} ${c.region || ''} ${c.slug || ''}`.toLowerCase();
      return hay.includes(q);
    });
    if (match) {
      map.flyTo([match.lat, match.lng], 12, { duration: 0.5 });
      setTimeout(() => openDrawer(match), 280);
    } else {
      showToast(
        isEn
          ? `No exact match for "${q}". Explore the map or All Spots page.`
          : `"${q}"와 일치하는 거점을 찾지 못했습니다. 지도나 전체 목록에서 찾아보세요.`
      );
    }
  });

  document.querySelectorAll('[data-hero-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-hero-cat') || 'all';
      enterMapView();
      if (cat === 'stargazing') {
        activeCategory = 'all';
        activeKind = 'all';
        switchToTile('stargazing');
        renderMarkers();
        return;
      }
      activeCategory = cat;
      document
        .querySelectorAll('[data-category-chip]')
        .forEach((el) => el.classList.toggle('is-active', el.getAttribute('data-category-chip') === cat));
      yieldToNextPaint(renderMarkers);
    });
  });

  // localStorage 마지막 정상 스냅샷 캐시 (네트워크 장애·타임아웃 시 빈 화면 방지)
  const LAST_GOOD_CACHE_KEY = 'kviewmap_last_good_cache_v1';

  function formatCacheTime(isoStr) {
    const d = new Date(isoStr || Date.now());
    if (Number.isNaN(d.getTime())) return '';
    const kst = new Date(d.getTime() + 9 * 60 * 60 * 1000);
    const yyyy = kst.getUTCFullYear();
    const mm = String(kst.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(kst.getUTCDate()).padStart(2, '0');
    const hh = String(kst.getUTCHours()).padStart(2, '0');
    const min = String(kst.getUTCMinutes()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
  }

  function saveLastGoodCache(cameras, weatherObj) {
    try {
      const payload = {
        savedAt: new Date().toISOString(),
        cameras,
        weatherMap: weatherObj || {},
      };
      localStorage.setItem(LAST_GOOD_CACHE_KEY, JSON.stringify(payload));
    } catch {
      // 사생활 보호 모드 또는 용량 제한 시 조용히 무시
    }
  }

  function loadLastGoodCache() {
    try {
      const raw = localStorage.getItem(LAST_GOOD_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.cameras) || !parsed.cameras.length) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  // 초기 데이터 로드 (기상·헬스체크 실패 시에도 마커 유지 + 전체 장애 시 localStorage 마지막 캐시로 폴백)
  async function init() {
    try {
      const [camRes, weatherRes, healthRes, affRes] = await Promise.all([
        fetchWithTimeout('/data/cameras.json', { cache: 'no-cache' }, 10000),
        fetchWithTimeout('/data/weather.json', { cache: 'no-cache' }, 10000).catch(() => null),
        fetchWithTimeout('/data/health-status.json', { cache: 'no-cache' }, 8000).catch(() => null),
        fetchWithTimeout('/data/affiliates.json', { cache: 'no-cache' }, 8000).catch(() => null),
      ]);
      if (!camRes || !camRes.ok) {
        throw new Error(`cameras.json HTTP ${camRes?.status || 'network'}`);
      }
      allCameras = await camRes.json();
      if (weatherRes && weatherRes.ok) {
        try {
          const weatherPayload = await weatherRes.json();
          weatherMap = weatherPayload?.byCameraId || {};
        } catch {
          weatherMap = {};
        }
      } else {
        weatherMap = {};
      }
      if (healthRes && healthRes.ok) {
        const hsPayload = await healthRes.json();
        healthStatusMap = hsPayload?.byId || {};
      }
      if (affRes && affRes.ok) {
        affiliatesData = await affRes.json();
      }
      saveLastGoodCache(allCameras, weatherMap);
      renderMarkers();
      // 2시간 엣지 캐시된 최신 ITS HLS 토큰을 백그라운드로 즉시 병합
      applyFreshItsTokens();

      // URL 해시(#map), ?lang=, ?region=busan|gangwon, ?theme=sunrise, ?cam=slug 직행 진입 지원
      applyQueryLangUiLabels();
      const params = new URLSearchParams(window.location.search);
      const camSlug = params.get('cam');
      const regionParam = String(params.get('region') || '').trim().toLowerCase();
      const themeParam = String(params.get('theme') || '').trim().toLowerCase();
      if (camSlug) {
        const found = allCameras.find((c) => c.slug === camSlug);
        if (found) {
          enterMapView();
          map.flyTo([found.lat, found.lng], 12, { duration: 0.5 });
          setTimeout(() => openDrawer(found), 250);
        }
      } else if (themeParam === 'sunrise') {
        enterMapView();
        activeRegion = 'all';
        activeCategory = 'all';
        if (regionSelect) regionSelect.value = 'all';
        renderMarkers();
        map.flyTo([36.45, 128.90], 8, { duration: 0.7 });
        showToast(
          isZh
            ? '🌅 2027 迎曙光即時地圖 — 東海岸・大關嶺・釜山即時天氣'
            : isEn
              ? '🌅 2027 Sunrise View — East Coast, Daegwallyeong & Busan live'
              : '🌅 2027 해맞이 뷰 — 동해안·대관령·부산 실시간 날씨 & CCTV'
        );
      } else if (regionParam) {
        enterMapView();
        jumpToRegionView(regionParam, { immediate: true });
      } else if (window.location.hash === '#map') {
        enterMapView();
      }
      syncBusanDetailOverlay();
    } catch (err) {
      console.error('Failed to load CCTV data:', err);
      const cached = loadLastGoodCache();
      if (cached) {
        allCameras = cached.cameras;
        weatherMap = cached.weatherMap || {};
        renderMarkers();
        const ts = formatCacheTime(cached.savedAt);
        showToast(
          isEn
            ? `Live update failed — showing last cached data (${ts})`
            : `실시간 연결 지연 — 마지막 캐시 기준 (${ts})으로 표시 중입니다.`
        );
      } else {
        showToast(isEn ? 'Failed to load camera data.' : '카메라 데이터를 불러오지 못했습니다.');
      }
    }
  }

  // 하단 전체 거점 목록(6개 그룹 아코디언) 검색·LIVE 필터·모두 펼치기/접기 컨트롤
  function initHubDirectoryControls() {
    const searchInput = document.getElementById('hub-search-input');
    const liveOnlyBtn = document.getElementById('hub-live-only-btn');
    const toggleAllBtn = document.getElementById('hub-toggle-all-btn');
    const emptyEl = document.getElementById('hub-search-empty');
    const accordions = Array.from(document.querySelectorAll('.hub-group-accordion'));
    if (!accordions.length) return;

    let liveOnlyActive = false;
    let manualExpanded = false;

    function applyDirectoryFilter() {
      const q = String(searchInput?.value || '').trim().toLowerCase();
      const isFiltering = Boolean(q || liveOnlyActive);
      let totalVisible = 0;

      for (const acc of accordions) {
        const rows = Array.from(acc.querySelectorAll('[data-hub-row]'));
        let groupVisible = 0;
        for (const row of rows) {
          const isLive = row.getAttribute('data-is-live') === '1';
          const searchStr = row.getAttribute('data-search') || '';
          const matchLive = !liveOnlyActive || isLive;
          const matchQuery = !q || searchStr.includes(q);
          const show = matchLive && matchQuery;
          row.hidden = !show;
          if (show) groupVisible += 1;
        }
        acc.hidden = isFiltering && groupVisible === 0;
        if (isFiltering) {
          acc.open = groupVisible > 0;
        } else {
          acc.open = manualExpanded;
        }
        totalVisible += groupVisible;
      }

      if (emptyEl) emptyEl.hidden = totalVisible > 0;
    }

    searchInput?.addEventListener('input', applyDirectoryFilter);

    liveOnlyBtn?.addEventListener('click', () => {
      liveOnlyActive = !liveOnlyActive;
      liveOnlyBtn.setAttribute('aria-pressed', liveOnlyActive ? 'true' : 'false');
      applyDirectoryFilter();
    });

    toggleAllBtn?.addEventListener('click', () => {
      manualExpanded = !manualExpanded;
      toggleAllBtn.setAttribute('data-expanded', manualExpanded ? '1' : '0');
      toggleAllBtn.textContent = manualExpanded
        ? isEn
          ? 'Collapse All'
          : '모두 접기'
        : isEn
          ? 'Expand All'
          : '모두 펼치기';
      for (const acc of accordions) {
        if (!acc.hidden) acc.open = manualExpanded;
      }
    });
  }

  // ?lang=zh-TW / ?lang=en 진입 시 네트워크 응답 전에도 UI 텍스트·언어 선택기 즉시 동기화
  applyQueryLangUiLabels();
  initHubDirectoryControls();
  init();
})();
