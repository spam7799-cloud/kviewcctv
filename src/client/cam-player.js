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
  const playbackSupport = root.dataset.playbackSupport || 'external';
  const streamUrl = root.dataset.streamUrl || '';
  const embedId = root.dataset.embedId || '';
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

  function showFallback(msg) {
    root.innerHTML = `
      <div class="player-fallback">
        <p>${msg}</p>
        <a class="btn btn-primary" href="${streamUrl}" target="_blank" rel="noopener noreferrer nofollow">
          ${isEn ? 'Open Official Live Stream' : '공식 실시간 영상 열기 (새 창)'} &nearr;
        </a>
      </div>
    `;
  }

  loadBtn.addEventListener('click', async () => {
    if (sourceType === 'youtube' && embedId) {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(
        embedId
      )}?autoplay=1&mute=1&rel=0`;
      iframe.title = title;
      iframe.allow =
        'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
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
      return;
    }

    if (sourceType === 'hls' && playbackSupport === 'inline') {
      loadBtn.disabled = true;
      loadBtn.textContent = isEn ? 'Connecting stream...' : '실시간 스트림 연결 중...';

      const video = document.createElement('video');
      video.controls = true;
      video.muted = true;
      video.playsInline = true;
      video.autoplay = true;

      try {
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          root.innerHTML = '';
          root.appendChild(video);
          video.src = streamUrl;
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
        hls.loadSource(streamUrl);
        hls.attachMedia(video);
        hls.on(Hls.Events.ERROR, (_e, data) => {
          if (data?.fatal) {
            hls.destroy();
            showFallback(
              isEn
                ? 'Stream temporarily offline or token expired.'
                : '스트림이 일시 중단되었거나 토큰이 만료되었습니다.'
            );
          }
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

    window.open(streamUrl, '_blank', 'noopener,noreferrer');
  });
})();
