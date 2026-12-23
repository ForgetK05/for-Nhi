/**
 * Phân tích & xác thực an toàn link YouTube / Spotify,
 * đồng thời điều khiển widget nghe nhạc thu gọn (lazy-load iframe).
 */

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

const YOUTUBE_VIDEO_RE = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_LIST_RE = /^[A-Za-z0-9_-]{10,64}$/;
const SPOTIFY_PATH_RE = /^(?:\/intl-[a-z]{2}(?:-[a-z]{2})?)?\/(track|playlist|album|episode)\/([A-Za-z0-9]{22})(?:\/|$)/i;

/**
 * Chuyển URL YouTube hoặc Spotify sang URL nhúng an toàn.
 * @param {string} rawUrl
 * @param {{ autoplay?: boolean }} [options]
 */
export function parseMusicUrl(rawUrl, options = {}) {
  const input = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!input) {
    return { ok: false, error: 'Hãy dán link YouTube hoặc Spotify.' };
  }

  let parsed;
  try {
    parsed = new URL(input);
  } catch {
    return { ok: false, error: 'Link chưa đúng định dạng (cần bắt đầu bằng https://).' };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, error: 'Chỉ hỗ trợ link https:// từ YouTube hoặc Spotify.' };
  }

  const host = parsed.hostname.toLowerCase();

  // --- YouTube ---
  if (YOUTUBE_HOSTS.has(host)) {
    let videoId = '';
    let listId = parsed.searchParams.get('list') || '';
    const segments = parsed.pathname.split('/').filter(Boolean);

    if (host === 'youtu.be') {
      videoId = segments[0] || '';
    } else if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v') || '';
    } else if (segments[0] === 'shorts' || segments[0] === 'embed' || segments[0] === 'live') {
      videoId = segments[1] || '';
    } else if (segments[0] === 'playlist') {
      videoId = '';
    }

    const params = new URLSearchParams({
      playsinline: '1',
      rel: '0',
    });
    if (options.autoplay) params.set('autoplay', '1');

    if (videoId && YOUTUBE_VIDEO_RE.test(videoId)) {
      if (listId && YOUTUBE_LIST_RE.test(listId)) {
        params.set('list', listId);
      }
      return {
        ok: true,
        provider: 'youtube',
        kind: 'video',
        id: videoId,
        label: 'YouTube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`,
      };
    }

    if (listId && YOUTUBE_LIST_RE.test(listId)) {
      params.set('list', listId);
      return {
        ok: true,
        provider: 'youtube',
        kind: 'playlist',
        id: listId,
        label: 'YouTube Playlist',
        embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?${params.toString()}`,
      };
    }

    return {
      ok: false,
      error: 'Không tìm thấy mã video hoặc playlist YouTube hợp lệ trong link này.',
    };
  }

  // --- Spotify ---
  if (host === 'open.spotify.com') {
    const match = SPOTIFY_PATH_RE.exec(parsed.pathname);
    if (!match) {
      return {
        ok: false,
        error: 'Link Spotify cần là bài hát, playlist, album hoặc tập podcast.',
      };
    }
    const kind = match[1].toLowerCase();
    const id = match[2];
    const kindMap = {
      track: 'Spotify Track',
      playlist: 'Spotify Playlist',
      album: 'Spotify Album',
      episode: 'Spotify Podcast',
    };
    return {
      ok: true,
      provider: 'spotify',
      kind,
      id,
      label: kindMap[kind] || 'Spotify',
      embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`,
    };
  }

  return {
    ok: false,
    error: 'Chỉ hỗ trợ link từ YouTube hoặc Spotify (open.spotify.com).',
  };
}

/**
 * Gắn logic điều khiển ngăn nghe nhạc (thu gọn, lazy-load iframe, dán link tạm).
 */
export function createMusicController({ elements, defaultUrl, defaultLabel }) {
  const {
    toggleBtn,
    drawer,
    closeBtn,
    frameSlot,
    badge,
    trackName,
    form,
    input,
    errorText,
    resetBtn,
    noteText,
  } = elements;

  let isOpen = false;
  let currentUrl = defaultUrl;
  let currentIsCustom = false;
  let activeEmbedUrl = '';

  function setError(message) {
    if (!errorText) return;
    errorText.textContent = message || '';
    errorText.hidden = !message;
  }

  function renderFrame(parsed) {
    if (!frameSlot) return;
    if (activeEmbedUrl === parsed.embedUrl && frameSlot.firstChild) return;

    frameSlot.textContent = '';
    const iframe = document.createElement('iframe');
    iframe.src = parsed.embedUrl;
    iframe.title = `Trình phát ${parsed.label}`;
    iframe.loading = 'lazy';
    iframe.allow =
      'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.setAttribute('allowfullscreen', '');
    iframe.className =
      parsed.provider === 'spotify'
        ? 'music-iframe music-iframe--spotify'
        : 'music-iframe music-iframe--youtube';

    frameSlot.classList.toggle('is-spotify', parsed.provider === 'spotify');
    frameSlot.classList.toggle('is-youtube', parsed.provider === 'youtube');
    frameSlot.appendChild(iframe);
    activeEmbedUrl = parsed.embedUrl;
  }

  function applyUrl(url, { isCustom = false, autoplay = false } = {}) {
    const parsed = parseMusicUrl(url, { autoplay });
    if (!parsed.ok) {
      setError(parsed.error);
      return false;
    }

    setError('');
    currentUrl = url.trim();
    currentIsCustom = isCustom;

    if (badge) {
      badge.textContent = parsed.provider === 'spotify' ? 'SPOTIFY' : 'YOUTUBE';
      badge.dataset.provider = parsed.provider;
    }
    if (trackName) {
      trackName.textContent = isCustom
        ? `Link tạm · ${parsed.label}`
        : defaultLabel || parsed.label;
    }
    if (resetBtn) {
      resetBtn.hidden = !isCustom;
    }
    if (noteText) {
      noteText.textContent =
        parsed.provider === 'spotify'
          ? 'Spotify phát đầy đủ khi bạn đã đăng nhập trên trình duyệt (chưa đăng nhập sẽ nghe thử 30s).'
          : 'Chạm nút phát trong khung video nếu trình duyệt tạm dừng âm thanh.';
    }

    if (isOpen) {
      renderFrame(parsed);
    }
    return true;
  }

  function open() {
    isOpen = true;
    drawer.hidden = false;
    toggleBtn.setAttribute('aria-expanded', 'true');
    toggleBtn.classList.add('is-active');
    const parsed = parseMusicUrl(currentUrl, { autoplay: false });
    if (parsed.ok) {
      renderFrame(parsed);
    } else {
      setError(parsed.error);
    }
  }

  function close() {
    isOpen = false;
    drawer.hidden = true;
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.classList.remove('is-active');
  }

  function toggle() {
    if (isOpen) close();
    else open();
  }

  // Khởi tạo nhãn ban đầu nhưng chưa gắn iframe (lazy-load).
  const initialParsed = parseMusicUrl(defaultUrl);
  if (initialParsed.ok) {
    if (badge) {
      badge.textContent = initialParsed.provider === 'spotify' ? 'SPOTIFY' : 'YOUTUBE';
      badge.dataset.provider = initialParsed.provider;
    }
    if (trackName) {
      trackName.textContent = defaultLabel || initialParsed.label;
    }
  }

  const onToggleClick = () => toggle();
  const onCloseClick = () => {
    close();
    toggleBtn.focus();
  };
  const onSubmit = (event) => {
    event.preventDefault();
    const ok = applyUrl(input.value, { isCustom: true, autoplay: false });
    if (ok) {
      input.value = '';
    }
  };
  const onReset = () => {
    setError('');
    if (input) input.value = '';
    applyUrl(defaultUrl, { isCustom: false, autoplay: false });
  };
  const onKeyDown = (event) => {
    if (event.key === 'Escape' && isOpen) {
      close();
      toggleBtn.focus();
    }
  };

  toggleBtn?.addEventListener('click', onToggleClick);
  closeBtn?.addEventListener('click', onCloseClick);
  form?.addEventListener('submit', onSubmit);
  resetBtn?.addEventListener('click', onReset);
  document.addEventListener('keydown', onKeyDown);

  return {
    open,
    close,
    toggle,
    applyUrl,
    isCustom: () => currentIsCustom,
    destroy() {
      toggleBtn?.removeEventListener('click', onToggleClick);
      closeBtn?.removeEventListener('click', onCloseClick);
      form?.removeEventListener('submit', onSubmit);
      resetBtn?.removeEventListener('click', onReset);
      document.removeEventListener('keydown', onKeyDown);
    },
  };
}
