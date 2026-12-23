import { SETTINGS } from './settings.js';
import { PixelVideoRenderer } from './pixel-shader.js';
import { PixelFinaleScene, PixelSnowCurtain } from './pixel-scene.js';

const videoLayer = document.getElementById('videoLayer');
const video = document.getElementById('sourceVideo');
const pixelCanvas = document.getElementById('pixelCanvas');
const introOverlay = document.getElementById('introOverlay');
const startGiftBtn = document.getElementById('startGiftBtn');

const playerHud = document.getElementById('playerHud');
const muteBtn = document.getElementById('muteBtn');
const iconVolOn = document.getElementById('iconVolOn');
const iconVolOff = document.getElementById('iconVolOff');
const tapControls = document.getElementById('tapControls');
const playPauseBtn = document.getElementById('playPauseBtn');
const iconPlay = document.getElementById('iconPlay');
const iconPause = document.getElementById('iconPause');
const skipToCardBtn = document.getElementById('skipToCardBtn');

const finaleLayer = document.getElementById('finaleLayer');
const finaleCanvas = document.getElementById('finaleCanvas');
const snowCurtainCanvas = document.getElementById('snowCurtainCanvas');
const pixelEnvelopeStage = document.getElementById('pixelEnvelopeStage');
const openEnvelopeBtn = document.getElementById('openEnvelopeBtn');
const replayFromEnvelopeBtn = document.getElementById('replayFromEnvelopeBtn');

const cardLetter = document.getElementById('cardLetter');
const closeLetterBtn = document.getElementById('closeLetterBtn');
const replayFilmBtn = document.getElementById('replayFilmBtn');
const statusNotice = document.getElementById('statusNotice');

let isInFinale = false;
let tapHideTimer = null;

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

function clearTapTimer() {
  if (tapHideTimer !== null) {
    window.clearTimeout(tapHideTimer);
    tapHideTimer = null;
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
}

function enterFinale() {
  if (isInFinale) return;
  isInFinale = true;
  clearTapTimer();
  video.pause();
  playerHud.hidden = true;
  tapControls.hidden = true;
  introOverlay.hidden = true;
  cardLetter.hidden = true;
  pixelEnvelopeStage.hidden = true;
  pixelEnvelopeStage.classList.remove('is-descending');

  snowCurtain.play({
    onMidpoint() {
      renderer.stop();
      videoLayer.hidden = true;
      finaleLayer.hidden = false;
      finaleScene.start();
    },
    onComplete() {
      pixelEnvelopeStage.hidden = false;
      // Trigger CSS descent animation cleanly
      void pixelEnvelopeStage.offsetWidth;
      pixelEnvelopeStage.classList.add('is-descending');
    },
  });
}

function replayFilm() {
  isInFinale = false;
  clearTapTimer();
  finaleScene.stop();
  finaleLayer.hidden = true;
  cardLetter.hidden = true;
  pixelEnvelopeStage.hidden = true;
  pixelEnvelopeStage.classList.remove('is-descending');
  videoLayer.hidden = false;
  playerHud.hidden = false;
  tapControls.hidden = true;
  video.currentTime = 0;
  renderer.start();
  renderer.renderNow();
  video.play().catch(() => {});
  syncPlayUI();
}

/* ---------- Events ---------- */
startGiftBtn.addEventListener('click', startGift);

video.addEventListener('loadeddata', () => {
  renderer.syncGrid();
  renderer.renderNow();
});

video.addEventListener('play', syncPlayUI);
video.addEventListener('pause', syncPlayUI);
video.addEventListener('volumechange', syncMuteUI);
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

openEnvelopeBtn.addEventListener('click', () => {
  pixelEnvelopeStage.hidden = true;
  cardLetter.hidden = false;
  cardLetter.focus();
});

closeLetterBtn.addEventListener('click', () => {
  cardLetter.hidden = true;
  pixelEnvelopeStage.hidden = false;
  openEnvelopeBtn.focus();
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
