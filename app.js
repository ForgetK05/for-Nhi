import { SETTINGS, VIDEO_LYRICS, getActiveLyric } from './settings.js';
import { PixelVideoRenderer } from './pixel-shader.js';
import {
  PixelOpeningScene,
  PixelFinaleScene,
  PixelSnowCurtain,
  PixelFireworksBurst,
  unlockFireworkAudio,
  playFireworkChime,
} from './pixel-scene.js';

const reduceMotion = Boolean(SETTINGS.reduceMotion);
if (reduceMotion) {
  document.documentElement.classList.add('is-reduced-motion');
}

const videoLayer = document.getElementById('videoLayer');
const video = document.getElementById('sourceVideo');
const pixelCanvas = document.getElementById('pixelCanvas');

const openingStage = document.getElementById('openingStage');
const openingCanvas = document.getElementById('openingCanvas');
const openGiftBtn = document.getElementById('openGiftBtn');
const openGiftLabel = document.getElementById('openGiftLabel');

const playerHud = document.getElementById('playerHud');
const muteBtn = document.getElementById('muteBtn');
const iconVolOn = document.getElementById('iconVolOn');
const iconVolOff = document.getElementById('iconVolOff');
const pauseIndicator = document.getElementById('pauseIndicator');
const videoLoadingIndicator = document.getElementById('videoLoadingIndicator');
const lyricsOverlay = document.getElementById('lyricsOverlay');
const lyricEn = document.getElementById('lyricEn');
const lyricVi = document.getElementById('lyricVi');

const finaleLayer = document.getElementById('finaleLayer');
const finaleCanvas = document.getElementById('finaleCanvas');
const snowCurtainCanvas = document.getElementById('snowCurtainCanvas');
const giftPopStage = document.getElementById('giftPopStage');
const festiveCardWrap = document.getElementById('festiveCardWrap');
const festiveCard = document.getElementById('festiveCard');
const replayBtn = document.getElementById('replayBtn');
const statusNotice = document.getElementById('statusNotice');

let isInFinale = false;
let isStartingVideo = false;
let autoTimers = [];
let openLoadingTimer = null;
let bufferTimer = null;
let lastLyricKey = '';

function scheduleAuto(fn, delayMs) {
  const id = window.setTimeout(() => {
    autoTimers = autoTimers.filter((item) => item !== id);
    fn();
  }, delayMs);
  autoTimers.push(id);
  return id;
}

function clearAutoTimers() {
  for (let i = 0; i < autoTimers.length; i += 1) {
    window.clearTimeout(autoTimers[i]);
  }
  autoTimers = [];
}

function setOpenBtnLoading(loading) {
  openGiftBtn.setAttribute('aria-busy', String(loading));
  openGiftBtn.disabled = loading;
  openGiftLabel.textContent = loading ? 'Đang mở quà...' : 'Mở quà';
}

function clearOpenLoadingTimer() {
  if (openLoadingTimer !== null) {
    window.clearTimeout(openLoadingTimer);
    openLoadingTimer = null;
  }
}

function clearBufferIndicator() {
  if (bufferTimer !== null) {
    window.clearTimeout(bufferTimer);
    bufferTimer = null;
  }
  videoLoadingIndicator.hidden = true;
}

function scheduleBufferIndicator() {
  if (isInFinale || !openingStage.hidden || video.paused || video.ended) {
    clearBufferIndicator();
    return;
  }
  if (bufferTimer !== null) return;
  bufferTimer = window.setTimeout(() => {
    bufferTimer = null;
    if (!isInFinale && openingStage.hidden && !video.paused && !video.ended) {
      videoLoadingIndicator.hidden = false;
    }
  }, 300);
}

function waitForFirstFrame(timeoutMs = 1500) {
  if (video.readyState >= 2) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      video.removeEventListener('loadeddata', finish);
      video.removeEventListener('playing', finish);
      resolve();
    };
    const timer = window.setTimeout(finish, timeoutMs);
    video.addEventListener('loadeddata', finish, { once: true });
    video.addEventListener('playing', finish, { once: true });
  });
}

function showNotice(msg) {
  statusNotice.textContent = msg;
  statusNotice.hidden = false;
}

function hideNotice() {
  statusNotice.hidden = true;
  statusNotice.textContent = '';
}

// Apply manual configuration from settings.js
video.src = SETTINGS.videoSrc;
videoLayer.classList.toggle('is-crt', Boolean(SETTINGS.crt));

const renderer = new PixelVideoRenderer(pixelCanvas, video, {
  pixelSize: SETTINGS.pixelSize,
  palette: SETTINGS.palette,
  fps: SETTINGS.fps,
  dither: SETTINGS.dithering,
  onError() {
    if (window.location.protocol === 'file:') {
      showNotice(
        'Trình duyệt chặn WebGL đọc video qua file://. Hãy mở qua link GitHub Pages hoặc http://localhost.',
      );
    } else {
      showNotice('Không thể xử lý khung hình WebGL. Hãy thử tải lại trang.');
    }
  },
});
// Keep WebGL idle until the user opens the gift so the opening canvas stays light
renderer.stop();

const openingScene = new PixelOpeningScene(openingCanvas, { reduceMotion });
const finaleScene = new PixelFinaleScene(finaleCanvas, { reduceMotion });
const snowCurtain = new PixelSnowCurtain(snowCurtainCanvas, { reduceMotion });
const fireworks = new PixelFireworksBurst(snowCurtainCanvas, { reduceMotion });

openingScene.start();

// SVGElement has no IDL .hidden property — always use toggleAttribute('hidden', ...)
function syncMuteUI() {
  const muted = video.muted || video.volume === 0;
  iconVolOn.toggleAttribute('hidden', muted);
  iconVolOff.toggleAttribute('hidden', !muted);
  muteBtn.setAttribute('aria-pressed', String(muted));
  muteBtn.setAttribute('aria-label', muted ? 'Bật tiếng' : 'Tắt tiếng');
}

function syncPauseUI() {
  pauseIndicator.hidden = !video.paused || !openingStage.hidden || isInFinale || isStartingVideo;
}

function syncLyricsUI() {
  if (!SETTINGS.showLyrics || isInFinale || !openingStage.hidden) {
    lyricsOverlay.hidden = true;
    lastLyricKey = '';
    return;
  }
  const cue = getActiveLyric(video.currentTime, VIDEO_LYRICS);
  if (!cue) {
    lyricsOverlay.hidden = true;
    lastLyricKey = '';
    return;
  }
  const key = `${cue.start}`;
  if (key !== lastLyricKey) {
    lastLyricKey = key;
    lyricEn.textContent = cue.en;
    lyricVi.textContent = cue.vi;
    lyricsOverlay.hidden = false;
    lyricsOverlay.classList.remove('is-swapping');
    void lyricsOverlay.offsetWidth;
    lyricsOverlay.classList.add('is-swapping');
  }
}

async function startVideo() {
  if (isStartingVideo || openingStage.hidden) return;
  isStartingVideo = true;
  isInFinale = false;
  clearAutoTimers();
  clearBufferIndicator();
  hideNotice();

  // Unlock iOS Safari Web Audio synchronously inside the opening tap gesture
  unlockFireworkAudio(reduceMotion);

  video.muted = false;
  syncMuteUI();

  clearOpenLoadingTimer();
  openLoadingTimer = window.setTimeout(() => {
    openLoadingTimer = null;
    if (isStartingVideo) setOpenBtnLoading(true);
  }, 220);

  try {
    await video.play();
    await waitForFirstFrame(1500);
    clearOpenLoadingTimer();

    renderer.syncGrid();
    renderer.start();
    renderer.renderNow();

    openingScene.triggerStarFlash();
    playerHud.hidden = false;
    pauseIndicator.hidden = true;

    if (reduceMotion) {
      openingStage.hidden = true;
      openingStage.classList.remove('is-exiting');
      openingScene.stop();
      isStartingVideo = false;
      setOpenBtnLoading(false);
      syncPauseUI();
      syncLyricsUI();
      return;
    }

    openingStage.classList.add('is-exiting');
    syncLyricsUI();
    scheduleAuto(() => {
      openingStage.hidden = true;
      openingStage.classList.remove('is-exiting');
      openingScene.stop();
      isStartingVideo = false;
      setOpenBtnLoading(false);
      syncPauseUI();
      syncLyricsUI();
    }, 420);
  } catch (err) {
    clearOpenLoadingTimer();
    isStartingVideo = false;
    setOpenBtnLoading(false);
    renderer.stop();
    playerHud.hidden = true;
    if (err && err.name === 'NotAllowedError') {
      showNotice('Chạm lại nút Mở quà để bắt đầu phát video kèm nhạc nhé.');
    } else {
      showNotice('Không phát được video. Hãy chạm lại hoặc tải lại trang.');
    }
    syncPauseUI();
  }
}

function enterFinale() {
  if (isInFinale) return;
  isInFinale = true;
  isStartingVideo = false;
  clearAutoTimers();
  clearOpenLoadingTimer();
  clearBufferIndicator();
  setOpenBtnLoading(false);
  openingStage.hidden = true;
  openingStage.classList.remove('is-exiting');
  openingScene.stop();
  video.pause();
  playerHud.hidden = true;
  pauseIndicator.hidden = true;
  lyricsOverlay.hidden = true;
  festiveCardWrap.hidden = true;
  festiveCardWrap.classList.remove('is-revealing');
  giftPopStage.hidden = true;
  giftPopStage.classList.remove('is-rising', 'is-shaking', 'is-bursting');

  snowCurtain.play({
    onMidpoint() {
      renderer.stop();
      videoLayer.hidden = true;
      finaleLayer.hidden = false;
      finaleScene.start();
    },
    onComplete() {
      if (reduceMotion) {
        festiveCardWrap.hidden = false;
        festiveCardWrap.classList.add('is-revealing');
        festiveCard.focus();
        return;
      }

      // Automatic pop-up gift box -> shake -> lid blasts into fireworks & candy canes -> new festive card!
      giftPopStage.hidden = false;
      void giftPopStage.offsetWidth;
      giftPopStage.classList.add('is-rising');

      scheduleAuto(() => {
        if (!isInFinale) return;
        giftPopStage.classList.add('is-shaking');
      }, 760);

      scheduleAuto(() => {
        if (!isInFinale) return;
        giftPopStage.classList.remove('is-shaking');
        giftPopStage.classList.add('is-bursting');
        playFireworkChime(video.muted, reduceMotion);

        fireworks.burst({
          onReveal() {
            giftPopStage.hidden = true;
            giftPopStage.classList.remove('is-rising', 'is-bursting');
            festiveCardWrap.hidden = false;
            festiveCardWrap.classList.remove('is-revealing');
            void festiveCardWrap.offsetWidth;
            festiveCardWrap.classList.add('is-revealing');
            festiveCard.focus();
          },
        });
      }, 1320);
    },
  });
}

function replayVideo() {
  isInFinale = false;
  isStartingVideo = false;
  clearAutoTimers();
  clearOpenLoadingTimer();
  clearBufferIndicator();
  setOpenBtnLoading(false);
  snowCurtain.cancel();
  fireworks.cancel();
  finaleScene.stop();
  openingScene.stop();
  openingStage.hidden = true;
  openingStage.classList.remove('is-exiting');
  finaleLayer.hidden = true;
  festiveCardWrap.hidden = true;
  festiveCardWrap.classList.remove('is-revealing');
  giftPopStage.hidden = true;
  giftPopStage.classList.remove('is-rising', 'is-shaking', 'is-bursting');
  videoLayer.hidden = false;
  playerHud.hidden = false;
  pauseIndicator.hidden = true;
  video.currentTime = 0;
  lastLyricKey = '';
  renderer.start();
  renderer.renderNow();
  video.play().catch(() => {});
  syncPauseUI();
  syncLyricsUI();
}

/* ---------- Events ---------- */
openGiftBtn.addEventListener('click', startVideo);

video.addEventListener('loadeddata', () => {
  renderer.syncGrid();
  renderer.renderNow();
});

video.addEventListener('play', () => {
  if (!isInFinale) renderer.start();
  clearBufferIndicator();
  syncPauseUI();
  syncLyricsUI();
});
video.addEventListener('pause', () => {
  clearBufferIndicator();
  syncPauseUI();
});
video.addEventListener('waiting', scheduleBufferIndicator);
video.addEventListener('stalled', scheduleBufferIndicator);
video.addEventListener('playing', clearBufferIndicator);
video.addEventListener('canplay', clearBufferIndicator);
video.addEventListener('volumechange', syncMuteUI);
video.addEventListener('timeupdate', syncLyricsUI);
video.addEventListener('seeked', syncLyricsUI);
video.addEventListener('ended', () => {
  clearBufferIndicator();
  enterFinale();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && !isInFinale && openingStage.hidden) {
    if (!video.paused) video.pause();
    renderer.stop();
    clearBufferIndicator();
    syncPauseUI();
  }
});

videoLayer.addEventListener('click', () => {
  if (isInFinale || !openingStage.hidden || isStartingVideo) return;
  if (video.paused || video.ended) {
    video.play().catch(() => {});
  } else {
    video.pause();
  }
  syncPauseUI();
});

muteBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  video.muted = !video.muted;
  syncMuteUI();
});

replayBtn.addEventListener('click', replayVideo);

document.addEventListener('keydown', (e) => {
  const tag = e.target && e.target.tagName;
  if (tag === 'BUTTON' || tag === 'INPUT') return;
  if (e.code === 'Space' && !isInFinale && openingStage.hidden) {
    e.preventDefault();
    if (video.paused) video.play().catch(() => {});
    else video.pause();
    syncPauseUI();
  } else if ((e.key === 'm' || e.key === 'M') && !isInFinale) {
    video.muted = !video.muted;
    syncMuteUI();
  }
});

syncMuteUI();
