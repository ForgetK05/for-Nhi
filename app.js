import { SETTINGS, VIDEO_LYRICS, getActiveLyric } from './settings.js';
import { PixelVideoRenderer } from './pixel-shader.js';
import {
  PixelFinaleScene,
  PixelSnowCurtain,
  PixelFireworksBurst,
  playFireworkChime,
} from './pixel-scene.js';

const reduceMotion = Boolean(SETTINGS.reduceMotion);
if (reduceMotion) {
  document.documentElement.classList.add('is-reduced-motion');
}

const videoLayer = document.getElementById('videoLayer');
const video = document.getElementById('sourceVideo');
const pixelCanvas = document.getElementById('pixelCanvas');
const videoPlayOverlay = document.getElementById('videoPlayOverlay');

const playerHud = document.getElementById('playerHud');
const muteBtn = document.getElementById('muteBtn');
const iconVolOn = document.getElementById('iconVolOn');
const iconVolOff = document.getElementById('iconVolOff');
const pauseIndicator = document.getElementById('pauseIndicator');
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
let autoTimers = [];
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

const finaleScene = new PixelFinaleScene(finaleCanvas, { reduceMotion });
const snowCurtain = new PixelSnowCurtain(snowCurtainCanvas, { reduceMotion });
const fireworks = new PixelFireworksBurst(snowCurtainCanvas, { reduceMotion });

// SVGElement has no IDL .hidden property — always use toggleAttribute('hidden', ...)
function syncMuteUI() {
  const muted = video.muted || video.volume === 0;
  iconVolOn.toggleAttribute('hidden', muted);
  iconVolOff.toggleAttribute('hidden', !muted);
  muteBtn.setAttribute('aria-pressed', String(muted));
  muteBtn.setAttribute('aria-label', muted ? 'Bật tiếng' : 'Tắt tiếng');
}

function syncPauseUI() {
  pauseIndicator.hidden = !video.paused || !videoPlayOverlay.hidden || isInFinale;
}

function syncLyricsUI() {
  if (!SETTINGS.showLyrics || isInFinale || !videoPlayOverlay.hidden) {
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
  isInFinale = false;
  clearAutoTimers();
  videoPlayOverlay.hidden = true;
  playerHud.hidden = false;
  pauseIndicator.hidden = true;
  hideNotice();
  video.muted = false;
  syncMuteUI();

  try {
    await video.play();
  } catch (err) {
    if (err && err.name === 'NotAllowedError') {
      videoPlayOverlay.hidden = false;
      playerHud.hidden = true;
    } else {
      showNotice('Không phát được video. Hãy chạm lại hoặc tải lại trang.');
    }
  }
  syncPauseUI();
  syncLyricsUI();
}

function enterFinale() {
  if (isInFinale) return;
  isInFinale = true;
  clearAutoTimers();
  video.pause();
  playerHud.hidden = true;
  pauseIndicator.hidden = true;
  lyricsOverlay.hidden = true;
  videoPlayOverlay.hidden = true;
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
  clearAutoTimers();
  snowCurtain.cancel();
  fireworks.cancel();
  finaleScene.stop();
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
videoPlayOverlay.addEventListener('click', startVideo);

video.addEventListener('loadeddata', () => {
  renderer.syncGrid();
  renderer.renderNow();
});

video.addEventListener('play', () => {
  syncPauseUI();
  syncLyricsUI();
});
video.addEventListener('pause', syncPauseUI);
video.addEventListener('volumechange', syncMuteUI);
video.addEventListener('timeupdate', syncLyricsUI);
video.addEventListener('seeked', syncLyricsUI);
video.addEventListener('ended', enterFinale);

videoLayer.addEventListener('click', () => {
  if (isInFinale || !videoPlayOverlay.hidden) return;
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
  if (e.code === 'Space' && !isInFinale && videoPlayOverlay.hidden) {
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
