import { CONFIG } from './config.js';
import { createMusicController } from './music.js';
import { createPixelNoelScene } from './scene.js';

const BOX_SWATCH = {
  ruby: '#dc2626',
  emerald: '#16a34a',
  sapphire: '#2563eb',
  ginger: '#b45309',
  starlight: '#f59e0b',
};

const els = {
  canvas: document.getElementById('noelCanvas'),
  siteTitle: document.getElementById('siteTitle'),
  siteSubtitle: document.getElementById('siteSubtitle'),
  giftListBtn: document.getElementById('giftListBtn'),
  giftCountBadge: document.getElementById('giftCountBadge'),
  giftMenu: document.getElementById('giftMenu'),
  giftMenuList: document.getElementById('giftMenuList'),
  closeGiftMenuBtn: document.getElementById('closeGiftMenuBtn'),
  zoneBtns: Array.from(document.querySelectorAll('.zone-btn')),
  letterDialog: document.getElementById('letterDialog'),
  letterRibbonDot: document.getElementById('letterRibbonDot'),
  letterGiftLabel: document.getElementById('letterGiftLabel'),
  letterCounter: document.getElementById('letterCounter'),
  letterTitle: document.getElementById('letterTitle'),
  letterBody: document.getElementById('letterBody'),
  letterFrom: document.getElementById('letterFrom'),
  prevGiftBtn: document.getElementById('prevGiftBtn'),
  nextGiftBtn: document.getElementById('nextGiftBtn'),
  closeLetterBtn: document.getElementById('closeLetterBtn'),
  musicToggleBtn: document.getElementById('musicToggleBtn'),
  musicDrawer: document.getElementById('musicDrawer'),
  musicCloseBtn: document.getElementById('musicCloseBtn'),
  musicBadge: document.getElementById('musicBadge'),
  musicTrackName: document.getElementById('musicTrackName'),
  musicPlayPauseBtn: document.getElementById('musicPlayPauseBtn'),
  musicPlayIcon: document.getElementById('musicPlayIcon'),
  musicPauseIcon: document.getElementById('musicPauseIcon'),
  musicSeekSlider: document.getElementById('musicSeekSlider'),
  musicTimeLabel: document.getElementById('musicTimeLabel'),
  musicVolumeSlider: document.getElementById('musicVolumeSlider'),
  musicPickBtn: document.getElementById('musicPickBtn'),
  mp3FileInput: document.getElementById('mp3FileInput'),
  musicError: document.getElementById('musicError'),
  musicResetBtn: document.getElementById('musicResetBtn'),
  musicNote: document.getElementById('musicNote'),
};

const gifts = Array.isArray(CONFIG.gifts) ? CONFIG.gifts : [];
let currentGiftIdx = 0;
let lastOpener = null;

// Tiêu đề từ config.js (dùng textContent an toàn tuyệt đối)
document.title = CONFIG.site.title;
els.siteTitle.textContent = CONFIG.site.title;
els.siteSubtitle.textContent = CONFIG.site.subtitle;
els.giftCountBadge.textContent = String(gifts.length);

// --- Music Controller (.mp3 + built-in music box) ---
const music = createMusicController({
  defaultFile: CONFIG.music.defaultFile,
  defaultLabel: CONFIG.music.defaultLabel,
  elements: {
    toggleBtn: els.musicToggleBtn,
    drawer: els.musicDrawer,
    closeBtn: els.musicCloseBtn,
    badge: els.musicBadge,
    trackName: els.musicTrackName,
    playPauseBtn: els.musicPlayPauseBtn,
    playIcon: els.musicPlayIcon,
    pauseIcon: els.musicPauseIcon,
    seekSlider: els.musicSeekSlider,
    timeLabel: els.musicTimeLabel,
    volumeSlider: els.musicVolumeSlider,
    pickBtn: els.musicPickBtn,
    fileInput: els.mp3FileInput,
    errorText: els.musicError,
    resetBtn: els.musicResetBtn,
    noteText: els.musicNote,
  },
});

// --- 2D Pixel Art Scene ---
const scene = createPixelNoelScene(els.canvas, CONFIG, {
  onOpenGift(gift) {
    const idx = gifts.findIndex((g) => g.id === gift.id);
    openLetter(idx >= 0 ? idx : 0, els.canvas);
  },
  onZoneChange(zone) {
    for (const btn of els.zoneBtns) {
      const active = btn.dataset.zone === zone;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
  },
});

// --- Gift Menu (keyboard & quick selection) ---
function setGiftMenuOpen(open) {
  els.giftMenu.hidden = !open;
  els.giftListBtn.setAttribute('aria-expanded', String(open));
  els.giftListBtn.classList.toggle('is-active', open);
  if (open && !els.musicDrawer.hidden) {
    music.close();
  }
}

for (let i = 0; i < gifts.length; i++) {
  const gift = gifts[i];
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'gift-menu-item';

  const swatch = document.createElement('span');
  swatch.className = 'gift-swatch';
  swatch.style.backgroundColor = BOX_SWATCH[gift.boxStyle] || BOX_SWATCH.ruby;

  const textWrap = document.createElement('span');
  const title = document.createElement('span');
  title.textContent = gift.label;
  const sub = document.createElement('small');
  sub.textContent = gift.title;
  textWrap.append(title, sub);

  btn.append(swatch, textWrap);
  btn.addEventListener('click', () => {
    setGiftMenuOpen(false);
    scene.openGiftVisual(gift.id);
    openLetter(i, els.giftListBtn);
  });
  els.giftMenuList.appendChild(btn);
}

els.giftListBtn.addEventListener('click', () => setGiftMenuOpen(els.giftMenu.hidden));
els.closeGiftMenuBtn.addEventListener('click', () => {
  setGiftMenuOpen(false);
  els.giftListBtn.focus();
});

// Đóng gift menu khi mở nhạc để không chồng chéo trên màn hình nhỏ
els.musicToggleBtn.addEventListener('click', () => {
  if (!els.giftMenu.hidden) setGiftMenuOpen(false);
});

// --- Zone Nav Buttons (Mobile Portrait) ---
for (const btn of els.zoneBtns) {
  btn.addEventListener('click', () => {
    scene.focusZone(btn.dataset.zone);
  });
}

// --- Read-Only Letter Dialog ---
function renderLetter(idx) {
  const gift = gifts[idx];
  if (!gift) return;
  currentGiftIdx = idx;
  els.letterRibbonDot.style.backgroundColor = BOX_SWATCH[gift.boxStyle] || BOX_SWATCH.ruby;
  els.letterGiftLabel.textContent = gift.label;
  els.letterCounter.textContent = `${idx + 1} / ${gifts.length}`;
  els.letterTitle.textContent = gift.title;
  els.letterBody.textContent = gift.message;
  els.letterFrom.textContent = `— ${gift.from}`;
}

function openLetter(idx, opener) {
  if (!gifts.length) return;
  lastOpener = opener || document.activeElement;
  renderLetter(idx);
  if (!els.letterDialog.open) {
    els.letterDialog.showModal();
  }
  els.closeLetterBtn.focus();
}

els.prevGiftBtn.addEventListener('click', () => {
  const next = (currentGiftIdx - 1 + gifts.length) % gifts.length;
  scene.openGiftVisual(gifts[next].id);
  renderLetter(next);
});

els.nextGiftBtn.addEventListener('click', () => {
  const next = (currentGiftIdx + 1) % gifts.length;
  scene.openGiftVisual(gifts[next].id);
  renderLetter(next);
});

els.closeLetterBtn.addEventListener('click', () => els.letterDialog.close());

// Chạm nền tối bên ngoài thiệp để đóng
els.letterDialog.addEventListener('click', (event) => {
  if (event.target === els.letterDialog) {
    els.letterDialog.close();
  }
});

// Trả focus về nút mở thiệp khi đóng (chuẩn accessibility)
els.letterDialog.addEventListener('close', () => {
  if (lastOpener && typeof lastOpener.focus === 'function') {
    lastOpener.focus();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !els.giftMenu.hidden) {
    setGiftMenuOpen(false);
    els.giftListBtn.focus();
  }
});
