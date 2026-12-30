/**
 * src/client/cam-player.js
 *
 * 정적 상세 페이지(/cam/{slug}, /en/cam/{slug})용 클릭 기반 지연 로드 플레이어.
 * 초기 페이지 진입 시 비디오/iframe을 자동 로드하지 않아 Core Web Vitals와 대역폭을 보호한다.
 */

(function () {
  const root = document.getElementById('static-cam-player');
  if (!root) return;

  const sourceType = root.dataset.sourceType || 'external';
  const sourceKind = root.dataset.sourceKind || '';
  const playbackSupport = root.dataset.playbackSupport || 'external';
  let streamUrl = root.dataset.streamUrl || '';
  const itsName = root.dataset.itsName || '';
  const embedId = root.dataset.embedId || '';
  const embedChannelId = root.dataset.embedChannelId || '';
  const bortle = root.dataset.bortle || '4';
  const title = root.dataset.title || 'CCTV Live';
  const lang = root.dataset.lang || 'ko';
  const isEn = lang === 'en';

  const loadBtn = document.getElementById('load-stream-btn');
  if (!loadBtn) return;

  function loadHlsScript() {
    if (window.Hls) return Promise.resolve(window.Hls);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.18/dist/hls.min.js';
      s.async = true;
      s.onload = () => resolve(window.Hls);
      s.onerror = () => reject(new Error('hls.js load failed'));
      document.head.appendChild(s);
    });
  }

  function showWeatherFallback() {
    root.innerHTML = `
      <div class="stargazing-only-hero">
        <div style="font-size:2rem;">✨</div>
        <h3>${
          isEn
            ? `Weather & Stargazing Spot · Bortle ${bortle}`
            : `실시간 날씨·별보기 관측 거점 · Bortle ${bortle}`
        }</h3>
        <div class="live-fallback-banner">${
          isEn
            ? 'Live stream is currently inactive (off-season or provider schedule). Showing live KMA weather & stargazing info below.'
            : '현재 라이브가 비활성 상태입니다(시즌/기관 사정). 아래 기상청 실황 날씨·별보기 정보를 확인해 주세요.'
        }</div>
        ${
          streamUrl
            ? `<a class="btn btn-outline" style="margin-top:8px;" href="${streamUrl}" target="_blank" rel="noopener noreferrer nofollow">${
                isEn ? 'Check Official Channel' : '공식 채널에서 확인'
              } &nearr;</a>`
            : ''
        }
      </div>
    `;
  }

  function showFallback(msg) {
    if (sourceKind === 'live_embed') {
      showWeatherFallback();
      return;
    }
    const isHls = sourceType === 'hls' && playbackSupport === 'inline';
    root.innerHTML = `
      <div class="player-fallback">
        <p>${msg}</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">
          ${
            isHls
              ? `<button type="button" id="page-retry-hls-btn" class="btn btn-primary">🔄 ${
                  isEn ? 'Retry Stream' : '다시 연결'
                }</button>`
              : ''
          }
          <a class="btn ${isHls ? 'btn-outline' : 'btn-primary'}" href="${streamUrl}" target="_blank" rel="noopener noreferrer nofollow">
            ${isEn ? 'Open Official Live Stream' : '공식 실시간 영상 열기 (새 창)'} &nearr;
          </a>
        </div>
      </div>
    `;
    const retryBtn = document.getElementById('page-retry-hls-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        started = false;
        startPlayback();
      });
    }
  }

  let started = false;

  async function startPlayback() {
    if (started) return;
    started = true;

    if (sourceType === 'youtube' && (embedChannelId || embedId)) {
      const iframe = document.createElement('iframe');
      iframe.src = embedChannelId
        ? `https://www.youtube.com/embed/live_stream?channel=${encodeURIComponent(
            embedChannelId
          )}&autoplay=1&mute=1&rel=0&enablejsapi=1`
        : `https://www.youtube.com/embed/${encodeURIComponent(
            embedId
          )}?autoplay=1&mute=1&rel=0&enablejsapi=1`;
      iframe.title = title;
      iframe.allow =
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.onerror = () => showWeatherFallback();
      window.addEventListener('message', (evt) => {
        if (!evt.origin || !evt.origin.includes('youtube')) return;
        try {
          const payload = typeof evt.data === 'string' ? JSON.parse(evt.data) : evt.data;
          if (payload?.event === 'onError') showWeatherFallback();
        } catch {
          // ignore
        }
      });
      root.innerHTML = '';
      root.appendChild(iframe);
      const help = document.createElement('a');
      help.className = 'player-yt-fallback-bar';
      help.href = streamUrl;
      help.target = '_blank';
      help.rel = 'noopener noreferrer nofollow';
      help.textContent = isEn
        ? 'Playback issue? Open on YouTube ↗'
        : '영상이 재생되지 않나요? YouTube에서 직접 열기 ↗';
      root.appendChild(help);
      return;
    }

    if (sourceType === 'mp4' && playbackSupport === 'inline') {
      const video = document.createElement('video');
      video.controls = true;
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.autoplay = true;
      video.src = streamUrl;
      video.onerror = () =>
        showFallback(
          isEn
            ? 'Unable to play MP4 stream inline.'
            : 'MP4 스트림을 재생할 수 없습니다. 공식 출처를 확인해 주세요.'
        );
      root.innerHTML = '';
      root.appendChild(video);
      video.play().catch(() => {});
      return;
    }

    if (sourceType === 'hls' && playbackSupport === 'inline') {
      if (loadBtn) {
        loadBtn.disabled = true;
        loadBtn.textContent = isEn ? 'Connecting stream...' : '실시간 스트림 연결 중...';
      }

      // 2시간 엣지 캐시된 최신 ITS HLS 토큰 조회 (4초 타임아웃 — 지연 시 기존 streamUrl로 즉시 재생)
      if (itsName) {
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;
        try {
          const liveRes = await fetch('/api/live-streams', ctrl ? { signal: ctrl.signal } : {});
          if (liveRes.ok) {
            const liveJson = await liveRes.json();
            if (liveJson?.byName?.[itsName]) {
              streamUrl = liveJson.byName[itsName];
            }
          }
        } catch {
          // 타임아웃·네트워크 오류 시 정적 cameras.json의 streamUrl로 즉시 폴백
        } finally {
          if (timer) clearTimeout(timer);
        }
      }

      const video = document.createElement('video');
      video.controls = true;
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.autoplay = true;

      try {
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          root.innerHTML = '';
          root.appendChild(video);
          video.onerror = () =>
            showFallback(
              isEn
                ? 'Stream temporarily offline or token expired.'
                : '스트림이 일시 중단되었거나 토큰이 만료되었습니다.'
            );
          video.src = streamUrl;
          video.play().catch(() => {});
          return;
        }
        const Hls = await loadHlsScript();
        if (!Hls || !Hls.isSupported()) {
          showFallback(
            isEn
              ? 'HLS playback is not supported in this browser.'
              : '현재 브라우저에서 HLS 재생을 지원하지 않습니다.'
          );
          return;
        }
        root.innerHTML = '';
        root.appendChild(video);
        const hls = new Hls({ lowLatencyMode: true, maxBufferLength: 15 });
        let retriedNetwork = false;
        let retriedMedia = false;
        hls.loadSource(streamUrl);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          video.play().catch(() => {});
        });
        hls.on(Hls.Events.ERROR, (_e, data) => {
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
          hls.destroy();
          showFallback(
            isEn
              ? 'Stream temporarily offline or token expired.'
              : '스트림이 일시 중단되었거나 토큰이 만료되었습니다.'
          );
        });
      } catch {
        showFallback(
          isEn
            ? 'Failed to initialize HLS player.'
            : 'HLS 플레이어를 초기화하지 못했습니다.'
        );
      }
      return;
    }

    started = false;
    window.open(streamUrl, '_blank', 'noopener,noreferrer');
  }

  loadBtn?.addEventListener('click', startPlayback);

  // 상세 페이지(단일 영상)는 진입 즉시 음소거 자동 재생 (외부 링크 전용 카메라는 제외)
  if (playbackSupport === 'inline') {
    startPlayback();
  }
})();

/**
 * 정적 상세 페이지(/cam/{slug}/, /en/cam/{slug}/) 5일 날짜·시간 별보기 슬라이더 컨트롤러
 */
(function () {
  const widget = document.getElementById('page-astro-widget');
  const dataEl = document.getElementById('page-astro-data');
  if (!widget || !dataEl) return;

  let nights = [];
  try {
    nights = JSON.parse(dataEl.textContent || '[]');
  } catch {
    return;
  }
  if (!Array.isArray(nights) || nights.length === 0) return;

  const isEn = (widget.dataset.lang || 'ko') === 'en';
  const rangeEl = document.getElementById('page-astro-range');
  const ticksEl = document.getElementById('page-slider-ticks');
  const labelEl = document.getElementById('page-slot-label');
  const scoreEl = document.getElementById('page-slot-score');
  const cloudEl = document.getElementById('page-slot-cloud');
  const tempEl = document.getElementById('page-slot-temp');
  const moonEl = document.getElementById('page-slot-moon');

  let selectedDayIdx = 0;

  function gradeText(score) {
    if (score >= 82) return isEn ? 'Prime' : '최적';
    if (score >= 66) return isEn ? 'Good' : '좋음';
    if (score >= 48) return isEn ? 'Fair' : '보통';
    return isEn ? 'Poor' : '흐림';
  }

  function renderSlot(dayIdx, slotIdx) {
    const night = nights[dayIdx];
    const slots = Array.isArray(night?.slots) ? night.slots : [];
    if (!night || !slots.length) return;
    const safeIdx = Math.max(0, Math.min(slots.length - 1, slotIdx));
    const slot = slots[safeIdx];

    if (labelEl) {
      labelEl.textContent = `${isEn ? night.dateLabelEn : night.dateLabelKo} ${slot.h}`;
    }
    if (scoreEl) {
      scoreEl.textContent = isEn
        ? `At this hour ${slot.s} (${gradeText(slot.s)})`
        : `이 시각 ${slot.s}점 (${gradeText(slot.s)})`;
    }
    if (cloudEl) cloudEl.textContent = `☁️ ${slot.c}%`;
    if (tempEl) tempEl.textContent = `${slot.t}°C`;
    if (moonEl) {
      const moonStatus = slot.mu
        ? isEn
          ? `Up ${night.moonPct}%`
          : `${night.moonPct}% 월출`
        : isEn
          ? 'Moonset'
          : '달 없음';
      moonEl.textContent = `${night.moonEmoji || '🌙'} ${moonStatus}`;
    }
  }

  function selectDay(dayIdx) {
    selectedDayIdx = dayIdx;
    const night = nights[dayIdx];
    const slots = Array.isArray(night?.slots) ? night.slots : [];
    widget.querySelectorAll('[data-page-astro-day]').forEach((btn) => {
      btn.classList.toggle(
        'is-active',
        Number(btn.getAttribute('data-page-astro-day')) === dayIdx
      );
    });
    if (rangeEl && slots.length) {
      const defaultIdx = Math.min(slots.length - 1, night.bestSlotIdx || 0);
      rangeEl.max = String(slots.length - 1);
      rangeEl.value = String(defaultIdx);
      if (ticksEl) {
        ticksEl.innerHTML = `<span>${slots[0].h}</span><span>${
          slots[Math.floor(slots.length / 2)].h
        }</span><span>${slots[slots.length - 1].h}</span>`;
      }
      renderSlot(dayIdx, defaultIdx);
    }
  }

  widget.querySelectorAll('[data-page-astro-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectDay(Number(btn.getAttribute('data-page-astro-day')));
    });
  });

  rangeEl?.addEventListener('input', () => {
    renderSlot(selectedDayIdx, Number(rangeEl.value));
  });
})();
