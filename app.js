import { SETTINGS, VIDEO_LYRICS, getActiveLyric } from './settings.js';
import { PixelVideoRenderer } from './pixel-shader.js';
import {
  PixelFinaleScene,
  PixelSnowCurtain,
  PixelFireworksBurst,
  playFireworkChime,
} from './pixel-scene.js';

const videoLayer = document.getElementById('videoLayer');
const video = document.getElementById('sourceVideo');
const pixelCanvas = document.getElementById('pixelCanvas');
const introOverlay = document.getElementById('introOverlay');
const startGiftBtn = document.getElementById('startGiftBtn');

const playerHud = document.getElementById('playerHud');
const muteBtn = document.getElementById('muteBtn');
const iconVolOn = document.getElementById('iconVolOn');
const iconVolOff = document.getElementById('iconVolOff');
const lyricsOverlay = document.getElementById('lyricsOverlay');
const lyricEn = document.getElementById('lyricEn');
const lyricVi = document.getElementById('lyricVi');
const tapControls = document.getElementById('tapControls');
const playPauseBtn = document.getElementById('playPauseBtn');
const iconPlay = document.getElementById('iconPlay');
const iconPause = document.getElementById('iconPause');
const skipToCardBtn = document.getElementById('skipToCardBtn');

const finaleLayer = document.getElementById('finaleLayer');
const finaleCanvas = document.getElementById('finaleCanvas');
const snowCurtainCanvas = document.getElementById('snowCurtainCanvas');
const pixelEnvelopeStage = document.getElementById('pixelEnvelopeStage');
const envelopeTrigger = document.getElementById('envelopeTrigger');
const openEnvelopeBtn = document.getElementById('openEnvelopeBtn');
const replayFromEnvelopeBtn = document.getElementById('replayFromEnvelopeBtn');

const cardLetter = document.getElementById('cardLetter');
const closeLetterBtn = document.getElementById('closeLetterBtn');
const replayFilmBtn = document.getElementById('replayFilmBtn');
const statusNotice = document.getElementById('statusNotice');

let isInFinale = false;
let isExploding = false;
let tapHideTimer = null;
let wobbleTimer = null;
let lastLyricKey = '';

function showNotice(msg) {
  statusNotice.textContent = msg;
  statusNotice.hidden = false;
}

function hideNotice() {
  statusNotice.hidden = true;
  statusNotice.textContent = '';
}

// Apply manual file configuration from settings.js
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

const finaleScene = new PixelFinaleScene(finaleCanvas);
const snowCurtain = new PixelSnowCurtain(snowCurtainCanvas);
const fireworks = new PixelFireworksBurst(snowCurtainCanvas);

// SVGElement has no IDL .hidden property — always use toggleAttribute('hidden', ...)
function syncPlayUI() {
  const playing = !video.paused && !video.ended;
  iconPlay.toggleAttribute('hidden', playing);
  iconPause.toggleAttribute('hidden', !playing);
  playPauseBtn.setAttribute('aria-label', playing ? 'Tạm dừng video' : 'Phát video');
}

function syncMuteUI() {
  const muted = video.muted || video.volume === 0;
  iconVolOn.toggleAttribute('hidden', muted);
  iconVolOff.toggleAttribute('hidden', !muted);
  muteBtn.setAttribute('aria-pressed', String(muted));
  muteBtn.setAttribute('aria-label', muted ? 'Bật tiếng' : 'Tắt tiếng');
}

function syncLyricsUI() {
  if (!SETTINGS.showLyrics || isInFinale || !introOverlay.hidden) {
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

function clearTapTimer() {
  if (tapHideTimer !== null) {
    window.clearTimeout(tapHideTimer);
    tapHideTimer = null;
  }
}

function clearWobbleTimer() {
  if (wobbleTimer !== null) {
    window.clearTimeout(wobbleTimer);
    wobbleTimer = null;
  }
}

function showTapControlsTemporarily() {
  tapControls.hidden = false;
  clearTapTimer();
  if (!video.paused && !video.ended) {
    tapHideTimer = window.setTimeout(() => {
      tapControls.hidden = true;
      tapHideTimer = null;
    }, 3000);
  }
}

async function startGift() {
  isInFinale = false;
  isExploding = false;
  introOverlay.hidden = true;
  playerHud.hidden = false;
  tapControls.hidden = true;
  hideNotice();
  video.muted = false;
  syncMuteUI();

  try {
    await video.play();
  } catch (err) {
    if (err && err.name === 'NotAllowedError') {
      introOverlay.hidden = false;
      playerHud.hidden = true;
    } else {
      showNotice('Không phát được video. Hãy chạm lại nút mở quà hoặc tải lại trang.');
    }
  }
  syncPlayUI();
  syncLyricsUI();
}

function enterFinale() {
  if (isInFinale) return;
  isInFinale = true;
  isExploding = false;
  clearTapTimer();
  clearWobbleTimer();
  video.pause();
  playerHud.hidden = true;
  tapControls.hidden = true;
  lyricsOverlay.hidden = true;
  introOverlay.hidden = true;
  cardLetter.hidden = true;
  cardLetter.classList.remove('is-revealing');
  pixelEnvelopeStage.hidden = true;
  pixelEnvelopeStage.classList.remove('is-descending', 'is-wobbling', 'is-exploding');

  snowCurtain.play({
    onMidpoint() {
      renderer.stop();
      videoLayer.hidden = true;
      finaleLayer.hidden = false;
      finaleScene.start();
    },
    onComplete() {
      pixelEnvelopeStage.hidden = false;
      void pixelEnvelopeStage.offsetWidth;
      pixelEnvelopeStage.classList.add('is-descending');
      // Begin playful wobble once the descent settles
      wobbleTimer = window.setTimeout(() => {
        if (isInFinale && !pixelEnvelopeStage.hidden && !isExploding) {
          pixelEnvelopeStage.classList.add('is-wobbling');
        }
      }, 1320);
    },
  });
}

function openEnvelopeWithFireworks() {
  if (isExploding || !cardLetter.hidden) return;
  isExploding = true;
  clearWobbleTimer();
  pixelEnvelopeStage.classList.remove('is-wobbling');
  pixelEnvelopeStage.classList.add('is-exploding');
  playFireworkChime(video.muted);

  window.setTimeout(() => {
    pixelEnvelopeStage.hidden = true;
    pixelEnvelopeStage.classList.remove('is-exploding');
  }, 160);

  fireworks.burst({
    onReveal() {
      cardLetter.hidden = false;
      cardLetter.classList.remove('is-revealing');
      void cardLetter.offsetWidth;
      cardLetter.classList.add('is-revealing');
      cardLetter.focus();
    },
    onComplete() {
      isExploding = false;
    },
  });
}

function replayFilm() {
  isInFinale = false;
  isExploding = false;
  clearTapTimer();
  clearWobbleTimer();
  snowCurtain.cancel();
  fireworks.cancel();
  finaleScene.stop();
  finaleLayer.hidden = true;
  cardLetter.hidden = true;
  cardLetter.classList.remove('is-revealing');
  pixelEnvelopeStage.hidden = true;
  pixelEnvelopeStage.classList.remove('is-descending', 'is-wobbling', 'is-exploding');
  videoLayer.hidden = false;
  playerHud.hidden = false;
  tapControls.hidden = true;
  video.currentTime = 0;
  lastLyricKey = '';
  renderer.start();
  renderer.renderNow();
  video.play().catch(() => {});
  syncPlayUI();
  syncLyricsUI();
}

/* ---------- Events ---------- */
startGiftBtn.addEventListener('click', startGift);

video.addEventListener('loadeddata', () => {
  renderer.syncGrid();
  renderer.renderNow();
});

video.addEventListener('play', () => {
  syncPlayUI();
  syncLyricsUI();
});
video.addEventListener('pause', syncPlayUI);
video.addEventListener('volumechange', syncMuteUI);
video.addEventListener('timeupdate', syncLyricsUI);
video.addEventListener('seeked', syncLyricsUI);
video.addEventListener('ended', enterFinale);

videoLayer.addEventListener('click', () => {
  if (isInFinale || !introOverlay.hidden) return;
  if (tapControls.hidden) {
    showTapControlsTemporarily();
  } else {
    clearTapTimer();
    tapControls.hidden = true;
  }
});

muteBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  video.muted = !video.muted;
  syncMuteUI();
});

playPauseBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (video.paused || video.ended) {
    video.play().catch(() => {});
    showTapControlsTemporarily();
  } else {
    video.pause();
    clearTapTimer();
  }
  syncPlayUI();
});

skipToCardBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  enterFinale();
});

// Both the wobbling pixel envelope SVG itself and the button trigger fireworks + open!
envelopeTrigger.addEventListener('click', openEnvelopeWithFireworks);
openEnvelopeBtn.addEventListener('click', openEnvelopeWithFireworks);

closeLetterBtn.addEventListener('click', () => {
  isExploding = false;
  cardLetter.hidden = true;
  cardLetter.classList.remove('is-revealing');
  pixelEnvelopeStage.hidden = false;
  pixelEnvelopeStage.classList.remove('is-descending', 'is-exploding');
  pixelEnvelopeStage.classList.add('is-wobbling');
  envelopeTrigger.focus();
});

replayFilmBtn.addEventListener('click', replayFilm);
replayFromEnvelopeBtn.addEventListener('click', replayFilm);

// Keyboard accessibility
document.addEventListener('keydown', (e) => {
  const tag = e.target && e.target.tagName;
  if (tag === 'BUTTON' || tag === 'INPUT') return;
  if (e.code === 'Space' && !isInFinale && introOverlay.hidden) {
    e.preventDefault();
    if (video.paused) video.play().catch(() => {});
    else video.pause();
    showTapControlsTemporarily();
  } else if ((e.key === 'm' || e.key === 'M') && !isInFinale) {
    video.muted = !video.muted;
    syncMuteUI();
  }
});

syncPlayUI();
syncMuteUI();
