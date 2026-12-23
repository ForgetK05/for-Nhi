import { CONFIG } from './config.js';
import { createAudioController, validateAssetPath } from './audio.js';
import { createEffectsCanvas } from './snow.js';
import {
  createTreeDecorator,
  decodeWishPayload,
  encodeWishPayload,
} from './decorate.js';

const els = {
  fxCanvas: document.getElementById('fxCanvas'),
  siteTitle: document.getElementById('siteTitle'),
  siteSubtitle: document.getElementById('siteSubtitle'),
  audioToggleBtn: document.getElementById('audioToggleBtn'),
  audioIconOn: document.getElementById('audioIconOn'),
  audioIconOff: document.getElementById('audioIconOff'),
  sleighActor: document.getElementById('sleighActor'),
  dropGiftActor: document.getElementById('dropGiftActor'),
  replayFlightBtn: document.getElementById('replayFlightBtn'),
  sceneOpening: document.getElementById('sceneOpening'),
  sceneLanding: document.getElementById('sceneLanding'),
  sceneCourtyard: document.getElementById('sceneCourtyard'),
  giftBoxBtn: document.getElementById('giftBoxBtn'),
  cardDialog: document.getElementById('cardDialog'),
  closeCardBtn: document.getElementById('closeCardBtn'),
  cardTitle: document.getElementById('cardTitle'),
  cardWishBody: document.getElementById('cardWishBody'),
  skipTypeBtn: document.getElementById('skipTypeBtn'),
  cardSignature: document.getElementById('cardSignature'),
  polaroidPhoto: document.getElementById('polaroidPhoto'),
  polaroidSvg: document.getElementById('polaroidSvg'),
  polaroidCaption: document.getElementById('polaroidCaption'),
  goDecorateBtn: document.getElementById('goDecorateBtn'),
  reopenCardBtn: document.getElementById('reopenCardBtn'),
  decorateTreeSvg: document.getElementById('decorateTreeSvg'),
  ornamentLayer: document.getElementById('ornamentLayer'),
  wishTagLayer: document.getElementById('wishTagLayer'),
  treeLightsLayer: document.getElementById('treeLightsLayer'),
  treeStarTopper: document.getElementById('treeStarTopper'),
  trayButtons: Array.from(document.querySelectorAll('.tray-btn')),
  undoDecorateBtn: document.getElementById('undoDecorateBtn'),
  resetDecorateBtn: document.getElementById('resetDecorateBtn'),
  ornamentCount: document.getElementById('ornamentCount'),
  decorateHint: document.getElementById('decorateHint'),
  openWishFormBtn: document.getElementById('openWishFormBtn'),
  wishDialog: document.getElementById('wishDialog'),
  closeWishDialogBtn: document.getElementById('closeWishDialogBtn'),
  wishForm: document.getElementById('wishForm'),
  wishNameInput: document.getElementById('wishNameInput'),
  wishMessageInput: document.getElementById('wishMessageInput'),
  wishFormError: document.getElementById('wishFormError'),
  wishShareBox: document.getElementById('wishShareBox'),
  wishShareInput: document.getElementById('wishShareInput'),
  copyWishLinkBtn: document.getElementById('copyWishLinkBtn'),
  copyFeedback: document.getElementById('copyFeedback'),
  readWishDialog: document.getElementById('readWishDialog'),
  closeReadWishBtn: document.getElementById('closeReadWishBtn'),
  okReadWishBtn: document.getElementById('okReadWishBtn'),
  readWishFrom: document.getElementById('readWishFrom'),
  readWishBody: document.getElementById('readWishBody'),
  incomingWishBanner: document.getElementById('incomingWishBanner'),
  incomingWishFrom: document.getElementById('incomingWishFrom'),
  openIncomingWishBtn: document.getElementById('openIncomingWishBtn'),
  parallaxNodes: Array.from(document.querySelectorAll('[data-parallax]')),
};

const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

// --- Populate owner config safely via textContent ---
document.title = CONFIG.site.title;
els.siteTitle.textContent = CONFIG.site.title;
els.siteSubtitle.textContent = CONFIG.site.subtitle;
els.cardTitle.textContent = CONFIG.card.title;
els.cardSignature.textContent = `— ${CONFIG.card.signature}`;
els.polaroidCaption.textContent = CONFIG.card.photoCaption;

// Polaroid optional photo (fallback to built-in SVG Christmas tree)
const photoCheck = validateAssetPath(CONFIG.card.photo, ['.jpg', '.jpeg', '.png', '.webp', '.gif']);
if (photoCheck.ok && photoCheck.path) {
  els.polaroidPhoto.src = photoCheck.path;
  els.polaroidPhoto.hidden = false;
  els.polaroidSvg.style.display = 'none';
  els.polaroidPhoto.addEventListener('error', () => {
    els.polaroidPhoto.hidden = true;
    els.polaroidSvg.style.display = '';
  }, { once: true });
}

// --- Core Systems ---
const fx = createEffectsCanvas(els.fxCanvas);
const audio = createAudioController({
  config: CONFIG.music,
  toggleBtn: els.audioToggleBtn,
  iconOn: els.audioIconOn,
  iconOff: els.audioIconOff,
});

// ============================================================================
//  CẢNH 1: SANTA SLEIGH FLIGHT & DROPPING PARACHUTE GIFT (AUTO-PLAY)
// ============================================================================
let flightRaf = 0;
let flightStartTs = 0;
let giftReleased = false;
let lastDustTs = 0;

const FLIGHT_DURATION = 9.0; // seconds across screen
const DROP_START_PROGRESS = 0.44;
const DROP_DURATION = 4.6;

function startFlight() {
  cancelAnimationFrame(flightRaf);
  giftReleased = false;
  flightStartTs = 0;
  els.dropGiftActor.style.opacity = '0';

  if (reducedMotion) {
    // Tĩnh & rõ đẹp khi người dùng bật giảm chuyển động (đặt lệch phải tránh che tiêu đề)
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    els.sleighActor.style.transform = `translate3d(${Math.round(vw * 0.5)}px, 0px, 0)`;
    els.dropGiftActor.style.opacity = '1';
    const giftX = vw >= 768 ? vw * 0.74 : vw * 0.5 - 32;
    const giftY = Math.round(vh * 0.34);
    els.dropGiftActor.style.transform = `translate3d(${Math.round(giftX)}px, ${giftY}px, 0)`;
    return;
  }

  function stepFlight(ts) {
    if (!flightStartTs) flightStartTs = ts;
    const elapsed = (ts - flightStartTs) / 1000;
    const p = Math.min(1, elapsed / FLIGHT_DURATION);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const sleighW = els.sleighActor.offsetWidth || 260;

    const startX = -sleighW - 24;
    const endX = vw + 48;
    const sx = startX + (endX - startX) * p;
    const sy = Math.sin(p * Math.PI * 2) * 14;
    const tilt = Math.cos(p * Math.PI * 2) * -3;

    els.sleighActor.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;

    // Emit pale-gold magic dust directly behind the sleigh
    if (ts - lastDustTs > 48 && sx > -sleighW * 0.6 && sx < vw + 20) {
      lastDustTs = ts;
      const rect = els.sleighActor.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < vh) {
        fx.emitMagicDust(rect.left + rect.width * 0.14, rect.top + rect.height * 0.68, 2);
      }
    }

    // Release red gift box with white parachute at mid-screen
    if (p >= DROP_START_PROGRESS) {
      if (!giftReleased) giftReleased = true;
      const dropElapsed = elapsed - FLIGHT_DURATION * DROP_START_PROGRESS;
      const dp = Math.min(1, dropElapsed / DROP_DURATION);
      // Ease out slowly like a gentle parachute float
      const eased = 1 - Math.pow(1 - dp, 2.15);
      const giftW = els.dropGiftActor.offsetWidth || 68;
      const startY = (els.sleighActor.offsetTop || 140) + 48;
      // Giữ hộp quà rơi ở phía trên khung chữ mở đầu hoặc hơi lệch phải để không che tiêu đề
      const contentTop = els.sceneOpening.querySelector('.opening-content')?.getBoundingClientRect().top || vh * 0.56;
      const endY = Math.max(startY + 60, Math.min(vh * 0.62, contentTop - giftW * 1.15));
      const baseDropX = vw >= 768 ? vw * 0.72 : vw * 0.5 - giftW / 2;
      const gx = baseDropX + Math.sin(dp * Math.PI * 3) * (16 * (1 - dp * 0.45));
      const gy = startY + (endY - startY) * eased;
      const gRot = Math.sin(dp * Math.PI * 3) * 8;

      els.dropGiftActor.style.opacity = dp > 0.9 ? String((1 - dp) / 0.1) : '1';
      els.dropGiftActor.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0) rotate(${gRot.toFixed(1)}deg)`;
    }

    if (p < 1 || elapsed < FLIGHT_DURATION * DROP_START_PROGRESS + DROP_DURATION) {
      flightRaf = requestAnimationFrame(stepFlight);
    }
  }

  flightRaf = requestAnimationFrame(stepFlight);
}

els.replayFlightBtn?.addEventListener('click', startFlight);
startFlight();

// --- Smooth Scroll Parallax (Passive scroll + rAF, GPU translate3d only) ---
let parallaxTicking = false;
function applyParallax() {
  parallaxTicking = false;
  if (reducedMotion) return;
  const scrollY = window.scrollY || 0;
  const maxScroll = window.innerHeight * 1.15;
  if (scrollY > maxScroll) return;

  for (const node of els.parallaxNodes) {
    const factor = Number(node.dataset.parallax) || 0;
    const offset = scrollY * factor;
    node.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
  }
}

window.addEventListener(
  'scroll',
  () => {
    if (!parallaxTicking) {
      parallaxTicking = true;
      requestAnimationFrame(applyParallax);
    }
  },
  { passive: true },
);

// ============================================================================
//  CẢNH 2 & 3: LANDING SNOW PUFF, OPEN GIFT & TYPEWRITER GREETING CARD
// ============================================================================
let snowPuffFired = false;
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && !snowPuffFired) {
          snowPuffFired = true;
          const rect = els.giftBoxBtn.getBoundingClientRect();
          fx.emitSnowPuff(rect.left + rect.width / 2, rect.bottom - 38);
          observer.disconnect();
        }
      }
    },
    { threshold: 0.45 },
  );
  observer.observe(els.sceneLanding);
}

const fullWishText = CONFIG.card.paragraphs.join('\n\n');
let typeTimer = null;
let cardOpener = null;

function stopTypewriter() {
  if (typeTimer !== null) {
    window.clearInterval(typeTimer);
    typeTimer = null;
  }
}

function revealFullWish() {
  stopTypewriter();
  els.cardWishBody.textContent = fullWishText;
  els.skipTypeBtn.hidden = true;
}

function startTypewriter() {
  stopTypewriter();
  if (reducedMotion) {
    revealFullWish();
    return;
  }
  els.cardWishBody.textContent = '';
  els.skipTypeBtn.hidden = false;
  let idx = 0;
  typeTimer = window.setInterval(() => {
    idx += 2;
    els.cardWishBody.textContent = fullWishText.slice(0, idx);
    if (idx >= fullWishText.length) {
      revealFullWish();
    }
  }, 24);
}

function openGreetingCard(opener) {
  cardOpener = opener || document.activeElement;
  if (!els.cardDialog.open) {
    els.cardDialog.showModal();
  }
  startTypewriter();
  els.closeCardBtn.focus();
}

let openingGift = false;
els.giftBoxBtn.addEventListener('click', () => {
  if (openingGift) return;
  openingGift = true;

  const rect = els.giftBoxBtn.getBoundingClientRect();
  els.giftBoxBtn.classList.add('is-open');
  audio.playGiftChime();
  fx.emitGiftBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.45);

  window.setTimeout(() => {
    openGreetingCard(els.giftBoxBtn);
    openingGift = false;
  }, 460);
});

els.skipTypeBtn.addEventListener('click', revealFullWish);
els.closeCardBtn.addEventListener('click', () => els.cardDialog.close());
els.cardDialog.addEventListener('click', (e) => {
  if (e.target === els.cardDialog) els.cardDialog.close();
});
els.cardDialog.addEventListener('close', () => {
  stopTypewriter();
  els.giftBoxBtn.classList.remove('is-open');
  cardOpener?.focus?.();
});

els.goDecorateBtn.addEventListener('click', () => {
  els.cardDialog.close();
  els.sceneCourtyard.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
});

els.reopenCardBtn.addEventListener('click', () => openGreetingCard(els.reopenCardBtn));

// ============================================================================
//  CẢNH 4: INTERACTIVE TREE DECORATION & SHAREABLE FRIEND WISHES
// ============================================================================
let lastWishOpener = null;

function openReadWish({ name, message }, opener) {
  lastWishOpener = opener || document.activeElement;
  els.readWishFrom.textContent = name;
  els.readWishBody.textContent = message;
  if (!els.readWishDialog.open) {
    els.readWishDialog.showModal();
  }
  els.closeReadWishBtn.focus();
}

els.closeReadWishBtn.addEventListener('click', () => els.readWishDialog.close());
els.okReadWishBtn.addEventListener('click', () => els.readWishDialog.close());
els.readWishDialog.addEventListener('click', (e) => {
  if (e.target === els.readWishDialog) els.readWishDialog.close();
});
els.readWishDialog.addEventListener('close', () => lastWishOpener?.focus?.());

const decorator = createTreeDecorator({
  treeSvg: els.decorateTreeSvg,
  ornamentLayer: els.ornamentLayer,
  wishTagLayer: els.wishTagLayer,
  lightsLayer: els.treeLightsLayer,
  starTopper: els.treeStarTopper,
  trayButtons: els.trayButtons,
  undoBtn: els.undoDecorateBtn,
  resetBtn: els.resetDecorateBtn,
  countBadge: els.ornamentCount,
  hintText: els.decorateHint,
  onPlaceSound: (isStar) => audio.playPlaceChime(isStar),
  onSparkle: (x, y, color, count) => fx.emitSparkles(x, y, color, count),
  onReadWish: (wish) => openReadWish(wish, els.decorateTreeSvg),
});

for (const w of CONFIG.initialWishes || []) {
  if (w?.name && w?.message) decorator.addWishTag(w);
}

// Friend Wish Form Dialog
els.openWishFormBtn.addEventListener('click', () => {
  els.wishFormError.hidden = true;
  els.copyFeedback.hidden = true;
  if (!els.wishDialog.open) els.wishDialog.showModal();
  els.wishNameInput.focus();
});

els.closeWishDialogBtn.addEventListener('click', () => els.wishDialog.close());
els.wishDialog.addEventListener('click', (e) => {
  if (e.target === els.wishDialog) els.wishDialog.close();
});
els.wishDialog.addEventListener('close', () => els.openWishFormBtn.focus());

els.wishForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const encoded = encodeWishPayload({
    name: els.wishNameInput.value,
    message: els.wishMessageInput.value,
  });
  if (!encoded.ok) {
    els.wishFormError.textContent = encoded.error;
    els.wishFormError.hidden = false;
    return;
  }

  els.wishFormError.hidden = true;
  decorator.addWishTag({ name: encoded.name, message: encoded.message });
  audio.playPlaceChime(true);

  const shareUrl = `${window.location.origin}${window.location.pathname}#wish=${encoded.token}`;
  els.wishShareInput.value = shareUrl;
  els.wishShareBox.hidden = false;
  els.copyFeedback.hidden = true;
  els.wishNameInput.value = '';
  els.wishMessageInput.value = '';
});

els.copyWishLinkBtn.addEventListener('click', async () => {
  const url = els.wishShareInput.value;
  if (!url) return;
  try {
    await navigator.clipboard.writeText(url);
    els.copyFeedback.textContent = 'Đã sao chép link! Dán gửi qua tin nhắn cho mình nhé.';
  } catch {
    els.wishShareInput.select();
    els.copyFeedback.textContent = 'Hãy bấm giữ ô link ở trên để sao chép nhé.';
  }
  els.copyFeedback.hidden = false;
});

// Check incoming `#wish=...` sent back by a friend
const hashMatch = /^#wish=([A-Za-z0-9_-]+)$/.exec(window.location.hash || '');
if (hashMatch) {
  const incoming = decodeWishPayload(hashMatch[1]);
  if (incoming.ok) {
    decorator.addWishTag(incoming);
    els.incomingWishFrom.textContent = incoming.name;
    els.incomingWishBanner.hidden = false;
    els.openIncomingWishBtn.addEventListener('click', () => {
      openReadWish(incoming, els.openIncomingWishBtn);
    });
  }
}
