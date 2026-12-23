/**
 * Trình phát nhạc file .MP3 (chọn / kéo thả từ máy hoặc file mặc định trong config.js)
 * kèm Hộp nhạc Giáng sinh pixel tích hợp sẵn qua Web Audio API.
 */

const SAFE_RELATIVE_MP3_RE = /^(?:\.\/)?[A-Za-z0-9._/-]+\.mp3$/i;
const MP3_MIME_TYPES = new Set(['audio/mpeg', 'audio/mp3', 'audio/x-mp3']);

/**
 * Kiểm tra file người dùng chọn/thả có phải định dạng .mp3 hay không.
 * Chấp nhận cả trường hợp iOS Safari trả về file.type rỗng khi chọn từ Files/iCloud.
 */
export function validateMp3File(file) {
  if (!file || typeof file.name !== 'string') {
    return { ok: false, error: 'Vui lòng chọn file nhạc định dạng .mp3.' };
  }
  const name = file.name.trim();
  const hasExt = /\.mp3$/i.test(name);
  const mime = typeof file.type === 'string' ? file.type.trim().toLowerCase() : '';
  const hasMp3Mime = MP3_MIME_TYPES.has(mime);

  if (hasExt || hasMp3Mime) {
    return { ok: true, name: name || 'Nhạc Giáng sinh.mp3' };
  }
  return { ok: false, error: 'Vui lòng chọn file nhạc định dạng .mp3.' };
}

/**
 * Kiểm tra đường dẫn file .mp3 mặc định an toàn trong config.js ('' = hộp nhạc tích hợp).
 */
export function validateDefaultMp3Path(rawPath) {
  const path = typeof rawPath === 'string' ? rawPath.trim() : '';
  if (!path) {
    return { ok: true, path: '' };
  }
  if (path.includes('..') || path.includes('\\') || /^[a-z]+:/i.test(path) || path.startsWith('//')) {
    return { ok: false, error: 'Đường dẫn nhạc mặc định phải là file .mp3 tương đối trong dự án.' };
  }
  if (!SAFE_RELATIVE_MP3_RE.test(path)) {
    return { ok: false, error: 'File nhạc mặc định phải có đuôi .mp3.' };
  }
  return { ok: true, path };
}

/**
 * Định dạng thời gian phát dạng m:ss.
 */
export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Hộp nhạc Giáng sinh pixel (Web Audio API) dùng khi chưa cấu hình file .mp3 mặc định.
 * Chỉ khởi tạo AudioContext sau thao tác chạm/click của người dùng (tương thích iOS Safari).
 */
function createMusicBox(getVolume) {
  // Giai điệu Noel dịu dàng (tần số Hz, độ dài theo phách)
  const melody = [
    // Jingle Bells chorus (music-box arrangement)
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

  let audioCtx = null;
  let masterGain = null;
  let timerId = null;
  let playing = false;
  let stepIdx = 0;

  function ensureCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = getVolume() * 0.28;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playNote(freq, durSec) {
    if (!audioCtx || !masterGain || freq <= 0) return;
    const now = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const harm = audioCtx.createOscillator();
    const env = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * 2, now);

    const harmGain = audioCtx.createGain();
    harmGain.gain.value = 0.18;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(1.0, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.28, durSec * 1.6));

    osc.connect(env);
    harm.connect(harmGain);
    harmGain.connect(env);
    env.connect(masterGain);

    osc.start(now);
    harm.start(now);
    const stopAt = now + Math.max(0.32, durSec * 1.65);
    osc.stop(stopAt);
    harm.stop(stopAt);
  }

  function scheduleNext() {
    if (!playing) return;
    const [freq, beats] = melody[stepIdx % melody.length];
    const durSec = beats * 0.42;
    playNote(freq, durSec);
    stepIdx = (stepIdx + 1) % melody.length;
    timerId = window.setTimeout(scheduleNext, durSec * 1000);
  }

  return {
    start() {
      const c = ensureCtx();
      if (!c) return false;
      if (playing) return true;
      playing = true;
      scheduleNext();
      return true;
    },
    pause() {
      playing = false;
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    },
    reset() {
      stepIdx = 0;
    },
    setVolume(v) {
      if (masterGain && audioCtx) {
        masterGain.gain.setTargetAtTime(v * 0.28, audioCtx.currentTime, 0.04);
      }
    },
    isPlaying: () => playing,
    destroy() {
      this.pause();
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
        masterGain = null;
      }
    },
  };
}

/**
 * Điều khiển ngăn nghe nhạc MP3 (hỗ trợ chọn file, kéo thả, thanh tua, âm lượng & hộp nhạc mặc định).
 */
export function createMusicController({ elements, defaultFile, defaultLabel }) {
  const {
    toggleBtn,
    drawer,
    closeBtn,
    badge,
    trackName,
    playPauseBtn,
    playIcon,
    pauseIcon,
    seekSlider,
    timeLabel,
    volumeSlider,
    pickBtn,
    fileInput,
    resetBtn,
    errorText,
    noteText,
  } = elements;

  const validatedDefault = validateDefaultMp3Path(defaultFile);
  const safeDefaultPath = validatedDefault.ok ? validatedDefault.path : '';

  const audio = new Audio();
  audio.preload = 'metadata';
  audio.loop = true;

  let isOpen = false;
  let mode = safeDefaultPath ? 'default-mp3' : 'music-box';
  let isCustom = false;
  let activeObjectUrl = null;
  let isSeeking = false;
  let volume = Number(volumeSlider?.value ?? 0.7);
  audio.volume = volume;

  const musicBox = createMusicBox(() => volume);

  if (safeDefaultPath) {
    audio.src = safeDefaultPath;
  }

  function setError(message) {
    if (!errorText) return;
    errorText.textContent = message || '';
    errorText.hidden = !message;
  }

  function setPlayingUi(playing) {
    if (playIcon) {
      playIcon.toggleAttribute('hidden', playing);
      playIcon.style.display = playing ? 'none' : '';
    }
    if (pauseIcon) {
      pauseIcon.toggleAttribute('hidden', !playing);
      pauseIcon.style.display = playing ? '' : 'none';
    }
    if (playPauseBtn) {
      playPauseBtn.setAttribute('aria-label', playing ? 'Tạm dừng nhạc' : 'Phát nhạc');
      playPauseBtn.classList.toggle('is-playing', playing);
    }
    toggleBtn?.classList.toggle('is-playing', playing);
  }

  function syncTrackMeta() {
    const isMp3 = mode !== 'music-box';
    if (badge) {
      badge.textContent = isMp3 ? 'MP3' : 'HỘP NHẠC';
      badge.dataset.provider = isMp3 ? 'mp3' : 'box';
    }
    if (seekSlider) {
      seekSlider.disabled = !isMp3;
      if (!isMp3) seekSlider.value = '0';
    }
    if (timeLabel) {
      timeLabel.textContent = isMp3
        ? `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`
        : 'Hộp nhạc · Lặp';
    }
    if (resetBtn) {
      resetBtn.hidden = !isCustom;
    }
    if (noteText) {
      noteText.textContent = isCustom
        ? 'Đang nghe file .mp3 tạm từ máy. Tải lại trang sẽ quay về nhạc mặc định.'
        : 'Chọn hoặc kéo thả file .mp3 từ máy để nghe tạm (tải lại trang sẽ về nhạc mặc định).';
    }
  }

  function revokeObjectUrl() {
    if (activeObjectUrl) {
      URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = null;
    }
  }

  function stopAll() {
    audio.pause();
    musicBox.pause();
    setPlayingUi(false);
  }

  async function play() {
    setError('');
    if (mode === 'music-box') {
      const ok = musicBox.start();
      if (!ok) {
        setError('Trình duyệt này chưa hỗ trợ phát hộp nhạc tự động. Hãy chọn một file .mp3 nhé.');
        return;
      }
      setPlayingUi(true);
      syncTrackMeta();
      return;
    }

    try {
      await audio.play();
      setPlayingUi(true);
    } catch {
      setError('Chạm lại nút Phát nếu trình duyệt tạm chặn âm thanh hoặc kiểm tra file .mp3.');
      setPlayingUi(false);
    }
  }

  function pause() {
    stopAll();
  }

  function togglePlay() {
    const currentlyPlaying = mode === 'music-box' ? musicBox.isPlaying() : !audio.paused;
    if (currentlyPlaying) pause();
    else play();
  }

  function loadLocalFile(file) {
    const check = validateMp3File(file);
    if (!check.ok) {
      setError(check.error);
      return false;
    }

    setError('');
    stopAll();
    revokeObjectUrl();

    activeObjectUrl = URL.createObjectURL(file);
    audio.src = activeObjectUrl;
    audio.currentTime = 0;
    mode = 'custom-mp3';
    isCustom = true;

    const cleanName = check.name.replace(/\.mp3$/i, '');
    if (trackName) trackName.textContent = cleanName;
    syncTrackMeta();
    play();
    return true;
  }

  function resetToDefault() {
    setError('');
    stopAll();
    revokeObjectUrl();
    if (fileInput) fileInput.value = '';
    isCustom = false;

    if (safeDefaultPath) {
      mode = 'default-mp3';
      audio.src = safeDefaultPath;
      audio.currentTime = 0;
    } else {
      audio.removeAttribute('src');
      mode = 'music-box';
      musicBox.reset();
    }
    if (trackName) trackName.textContent = defaultLabel || 'Hộp nhạc Đêm Giáng Sinh';
    syncTrackMeta();
  }

  function open() {
    isOpen = true;
    drawer.hidden = false;
    toggleBtn.setAttribute('aria-expanded', 'true');
    toggleBtn.classList.add('is-active');
    syncTrackMeta();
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

  // Fallback nhẹ nhàng nếu file defaultFile trong config.js bị thiếu/lỗi
  const onAudioError = () => {
    if (mode === 'default-mp3') {
      mode = 'music-box';
      audio.removeAttribute('src');
      if (trackName) trackName.textContent = defaultLabel || 'Hộp nhạc Đêm Giáng Sinh';
      setError('Không tải được file .mp3 mặc định, đang chuyển sang hộp nhạc tích hợp.');
      syncTrackMeta();
    } else if (mode === 'custom-mp3') {
      setError('Không đọc được file .mp3 này. Hãy thử chọn một file .mp3 khác.');
      setPlayingUi(false);
    }
  };

  const onTimeUpdate = () => {
    if (mode === 'music-box' || isSeeking) return;
    const dur = audio.duration;
    if (seekSlider && Number.isFinite(dur) && dur > 0) {
      seekSlider.value = String((audio.currentTime / dur) * 100);
    }
    if (timeLabel) {
      timeLabel.textContent = `${formatTime(audio.currentTime)} / ${formatTime(dur)}`;
    }
  };

  const onToggleClick = () => toggle();
  const onCloseClick = () => {
    close();
    toggleBtn.focus();
  };
  const onPickClick = () => fileInput?.click();
  const onFileChange = () => {
    const file = fileInput?.files?.[0];
    if (file) loadLocalFile(file);
  };
  const onVolumeInput = () => {
    volume = Number(volumeSlider.value);
    audio.volume = volume;
    musicBox.setVolume(volume);
  };
  const onSeekStart = () => {
    isSeeking = true;
  };
  const onSeekInput = () => {
    const dur = audio.duration;
    if (mode !== 'music-box' && Number.isFinite(dur) && dur > 0 && timeLabel) {
      const target = (Number(seekSlider.value) / 100) * dur;
      timeLabel.textContent = `${formatTime(target)} / ${formatTime(dur)}`;
    }
  };
  const onSeekEnd = () => {
    isSeeking = false;
    const dur = audio.duration;
    if (mode !== 'music-box' && Number.isFinite(dur) && dur > 0) {
      audio.currentTime = (Number(seekSlider.value) / 100) * dur;
    }
  };
  const onDragOver = (event) => {
    event.preventDefault();
    drawer.classList.add('is-dragover');
  };
  const onDragLeave = (event) => {
    if (!drawer.contains(event.relatedTarget)) {
      drawer.classList.remove('is-dragover');
    }
  };
  const onDrop = (event) => {
    event.preventDefault();
    drawer.classList.remove('is-dragover');
    const file = event.dataTransfer?.files?.[0];
    if (file) loadLocalFile(file);
  };
  const onKeyDown = (event) => {
    if (event.key === 'Escape' && isOpen) {
      close();
      toggleBtn.focus();
    }
  };

  // Init UI
  if (trackName) trackName.textContent = defaultLabel || 'Hộp nhạc Đêm Giáng Sinh';
  if (!validatedDefault.ok) setError(validatedDefault.error);
  syncTrackMeta();

  audio.addEventListener('error', onAudioError);
  audio.addEventListener('timeupdate', onTimeUpdate);
  audio.addEventListener('loadedmetadata', onTimeUpdate);
  toggleBtn?.addEventListener('click', onToggleClick);
  closeBtn?.addEventListener('click', onCloseClick);
  playPauseBtn?.addEventListener('click', togglePlay);
  pickBtn?.addEventListener('click', onPickClick);
  fileInput?.addEventListener('change', onFileChange);
  resetBtn?.addEventListener('click', resetToDefault);
  volumeSlider?.addEventListener('input', onVolumeInput);
  seekSlider?.addEventListener('pointerdown', onSeekStart);
  seekSlider?.addEventListener('input', onSeekInput);
  seekSlider?.addEventListener('change', onSeekEnd);
  drawer?.addEventListener('dragover', onDragOver);
  drawer?.addEventListener('dragleave', onDragLeave);
  drawer?.addEventListener('drop', onDrop);
  document.addEventListener('keydown', onKeyDown);

  return {
    open,
    close,
    toggle,
    play,
    pause,
    loadLocalFile,
    resetToDefault,
    isCustom: () => isCustom,
    getMode: () => mode,
    destroy() {
      stopAll();
      revokeObjectUrl();
      musicBox.destroy();
      audio.removeEventListener('error', onAudioError);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onTimeUpdate);
      toggleBtn?.removeEventListener('click', onToggleClick);
      closeBtn?.removeEventListener('click', onCloseClick);
      playPauseBtn?.removeEventListener('click', togglePlay);
      pickBtn?.removeEventListener('click', onPickClick);
      fileInput?.removeEventListener('change', onFileChange);
      resetBtn?.removeEventListener('click', resetToDefault);
      volumeSlider?.removeEventListener('input', onVolumeInput);
      seekSlider?.removeEventListener('pointerdown', onSeekStart);
      seekSlider?.removeEventListener('input', onSeekInput);
      seekSlider?.removeEventListener('change', onSeekEnd);
      drawer?.removeEventListener('dragover', onDragOver);
      drawer?.removeEventListener('dragleave', onDragLeave);
      drawer?.removeEventListener('drop', onDrop);
      document.removeEventListener('keydown', onKeyDown);
    },
  };
}
