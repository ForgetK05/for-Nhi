/**
 * Bộ máy âm thanh cho "Chuyến giao quà đêm Giáng sinh":
 *  - Tự động phát file `.mp3` mặc định do chủ trang cài ở mức 60% âm lượng.
 *  - Tự động chuyển sang giai điệu piano Jingle Bells nhẹ nhàng tích hợp sẵn
 *    nếu chưa upload file `./music/christmas.mp3`.
 *  - Xử lý chính sách autoplay của trình duyệt di động (Android & iOS):
 *    tự kích hoạt ở cú chạm/nhấn đầu tiên nếu bị tạm chặn.
 *  - Hiệu ứng tiếng chuông leng keng khi mở hộp quà & tiếng chuông nhỏ khi trang trí.
 */

const SAFE_RELATIVE_PATH_RE = /^(?:\.\/)?[A-Za-z0-9._/-]+$/;

export function clampVolume(value, fallback = 0.6) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(1, num));
}

export function validateAssetPath(rawPath, allowedExts = ['.mp3']) {
  const path = typeof rawPath === 'string' ? rawPath.trim() : '';
  if (!path) return { ok: true, path: '' };
  if (
    path.includes('..') ||
    path.includes('\\') ||
    /^[a-z]+:/i.test(path) ||
    path.startsWith('//')
  ) {
    return { ok: false, path: '' };
  }
  if (!SAFE_RELATIVE_PATH_RE.test(path)) {
    return { ok: false, path: '' };
  }
  const lower = path.toLowerCase();
  const validExt = allowedExts.some((ext) => lower.endsWith(ext.toLowerCase()));
  return validExt ? { ok: true, path } : { ok: false, path: '' };
}

/**
 * Bộ tổng hợp piano / chuông Jingle Bells êm ái qua Web Audio API (không cần file ngoài).
 */
function createPianoJingle(getCtx, getVolume) {
  // [tần số Hz, độ dài phách] — 0 là nghỉ
  const notes = [
    [659.25, 0.5], [659.25, 0.5], [659.25, 1],
    [659.25, 0.5], [659.25, 0.5], [659.25, 1],
    [659.25, 0.5], [783.99, 0.5], [523.25, 0.75], [587.33, 0.25], [659.25, 1.5], [0, 0.5],
    [698.46, 0.5], [698.46, 0.5], [698.46, 0.75], [698.46, 0.25],
    [698.46, 0.5], [659.25, 0.5], [659.25, 0.5], [659.25, 0.25], [659.25, 0.25],
    [659.25, 0.5], [587.33, 0.5], [587.33, 0.5], [659.25, 0.5], [587.33, 1], [783.99, 1],
    [659.25, 0.5], [659.25, 0.5], [659.25, 1],
    [659.25, 0.5], [659.25, 0.5], [659.25, 1],
    [659.25, 0.5], [783.99, 0.5], [523.25, 0.75], [587.33, 0.25], [659.25, 1.5], [0, 0.5],
    [698.46, 0.5], [698.46, 0.5], [698.46, 0.75], [698.46, 0.25],
    [698.46, 0.5], [659.25, 0.5], [659.25, 0.5], [659.25, 0.25], [659.25, 0.25],
    [783.99, 0.5], [783.99, 0.5], [698.46, 0.5], [587.33, 0.5], [523.25, 1.75], [0, 0.75],
  ];

  let playing = false;
  let step = 0;
  let timer = null;

  function playNote(freq, durSec) {
    const ctx = getCtx();
    if (!ctx || freq <= 0 || ctx.state !== 'running') return;
    const vol = getVolume() * 0.22;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    overGain.gain.setValueAtTime(0.14, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.32, durSec * 1.55));

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    const stopAt = now + Math.max(0.36, durSec * 1.6);
    osc.stop(stopAt);
    overtone.stop(stopAt);
  }

  function tick() {
    if (!playing) return;
    const [freq, beats] = notes[step % notes.length];
    const dur = beats * 0.44;
    playNote(freq, dur);
    step = (step + 1) % notes.length;
    timer = window.setTimeout(tick, dur * 1000);
  }

  return {
    start() {
      const ctx = getCtx();
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (playing) return ctx.state === 'running';
      playing = true;
      tick();
      return ctx.state === 'running';
    },
    pause() {
      playing = false;
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
    },
    isPlaying: () => playing,
  };
}

export function createAudioController({ config, toggleBtn, iconOn, iconOff }) {
  const targetVolume = clampVolume(config?.volume, 0.6);
  const srcCheck = validateAssetPath(config?.src, ['.mp3']);
  const mp3Src = srcCheck.ok ? srcCheck.path : '';

  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = targetVolume;

  let webCtx = null;
  let userMuted = false;
  let isPlaying = false;
  let sourceMode = 'checking'; // 'checking' | 'mp3' | 'synth'
  let unlockAttached = false;

  function ensureWebCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!webCtx) webCtx = new AudioCtx();
    return webCtx;
  }

  const synth = createPianoJingle(ensureWebCtx, () => targetVolume);

  function updateButtonUi(needsUnlock = false) {
    if (!toggleBtn) return;
    const active = isPlaying && !userMuted;
    toggleBtn.setAttribute('aria-pressed', String(active));
    toggleBtn.setAttribute(
      'aria-label',
      active ? 'Tắt nhạc Giáng sinh' : 'Bật nhạc Giáng sinh (60%)',
    );
    toggleBtn.classList.toggle('is-muted', !active);
    toggleBtn.classList.toggle('needs-unlock', needsUnlock && !userMuted);
    if (iconOn) iconOn.style.display = active ? '' : 'none';
    if (iconOff) iconOff.style.display = active ? 'none' : '';
  }

  function detachUnlock() {
    if (!unlockAttached) return;
    unlockAttached = false;
    window.removeEventListener('pointerdown', onFirstGesture);
    window.removeEventListener('keydown', onFirstGesture);
  }

  function attachUnlock() {
    if (unlockAttached || userMuted) return;
    unlockAttached = true;
    window.addEventListener('pointerdown', onFirstGesture, { passive: true });
    window.addEventListener('keydown', onFirstGesture, { passive: true });
  }

  async function attemptPlay() {
    if (userMuted) return false;
    if (sourceMode === 'mp3') {
      try {
        audio.volume = targetVolume;
        await audio.play();
        isPlaying = true;
        detachUnlock();
        updateButtonUi(false);
        return true;
      } catch {
        isPlaying = false;
        attachUnlock();
        updateButtonUi(true);
        return false;
      }
    }

    if (sourceMode === 'synth') {
      const ctx = ensureWebCtx();
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          // Chờ cú chạm đầu tiên
        }
      }
      if (ctx.state === 'running') {
        synth.start();
        isPlaying = true;
        detachUnlock();
        updateButtonUi(false);
        return true;
      }
      isPlaying = false;
      attachUnlock();
      updateButtonUi(true);
      return false;
    }

    return false;
  }

  function pauseAll() {
    audio.pause();
    synth.pause();
    isPlaying = false;
    updateButtonUi(false);
  }

  function onFirstGesture(event) {
    if (event?.target?.closest?.('#audioToggleBtn')) return;
    if (userMuted) {
      detachUnlock();
      return;
    }
    attemptPlay();
  }

  async function init() {
    updateButtonUi(false);
    if (mp3Src) {
      try {
        const res = await fetch(mp3Src, { method: 'HEAD' });
        if (res.ok) {
          sourceMode = 'mp3';
          audio.src = mp3Src;
          audio.addEventListener('error', () => {
            sourceMode = 'synth';
            if (!userMuted) attemptPlay();
          });
        } else {
          sourceMode = 'synth';
        }
      } catch {
        sourceMode = 'synth';
      }
    } else {
      sourceMode = 'synth';
    }

    if (config?.autoplay !== false && !userMuted) {
      attemptPlay();
    }
  }

  async function toggle() {
    if (isPlaying && !userMuted) {
      userMuted = true;
      detachUnlock();
      pauseAll();
      return;
    }
    userMuted = false;
    if (sourceMode === 'checking') {
      sourceMode = mp3Src ? 'mp3' : 'synth';
      if (mp3Src && !audio.src) audio.src = mp3Src;
    }
    await attemptPlay();
  }

  // Tiếng chuông leng keng khi mở hộp quà
  function playGiftChime() {
    if (userMuted) return;
    const ctx = ensureWebCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const tones = [1046.5, 1318.5, 1568.0, 2093.0, 1568.0, 2637.0];
    const now = ctx.currentTime;
    tones.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      const t = now + i * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.18 * targetVolume, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }

  // Tiếng chuông dịu nhẹ khi gắn đồ trang trí hoặc ngôi sao lên cây thông
  function playPlaceChime(isStar = false) {
    if (userMuted) return;
    const ctx = ensureWebCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const freqs = isStar ? [783.99, 1046.5, 1318.5, 1568.0] : [987.77, 1318.5];
    const now = ctx.currentTime;
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime((isStar ? 0.16 : 0.11) * targetVolume, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (isStar ? 0.55 : 0.25));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + (isStar ? 0.6 : 0.3));
    });
  }

  toggleBtn?.addEventListener('click', toggle);
  init();

  return {
    toggle,
    playGiftChime,
    playPlaceChime,
    getVolume: () => targetVolume,
    getSourceMode: () => sourceMode,
    destroy() {
      detachUnlock();
      pauseAll();
      toggleBtn?.removeEventListener('click', toggle);
      if (webCtx) {
        webCtx.close().catch(() => {});
        webCtx = null;
      }
    },
  };
}
