/**
 * Bộ vẽ & hoạt cảnh 2D Pixel Art Diorama — Đêm Giáng Sinh Pixel
 * Không gian logic: 576 × 288 pixel (imageSmoothingEnabled = false).
 * Desktop: hiển thị toàn cảnh 3 vùng (Nhà mái ngói • Cây thông • Yêu tinh & Tuần lộc).
 * Mobile dọc (iPhone 11+): tự căn giữa cây thông + 5 hộp quà, hỗ trợ vuốt ngang có quán tính.
 */

export const WORLD_W = 576;
export const WORLD_H = 288;

const ZONE_CENTERS = {
  left: 112,
  center: 288,
  right: 434,
};

const GIFT_PALETTES = {
  ruby: {
    base: '#b91c1c',
    hi: '#ef4444',
    sh: '#7f1d1d',
    ribbon: '#fcd34d',
    ribbonHi: '#fef3c7',
    ribbonSh: '#b45309',
  },
  emerald: {
    base: '#15803d',
    hi: '#22c55e',
    sh: '#14532d',
    ribbon: '#fde68a',
    ribbonHi: '#fffbeb',
    ribbonSh: '#ca8a04',
  },
  sapphire: {
    base: '#1d4ed8',
    hi: '#3b82f6',
    sh: '#1e3a8a',
    ribbon: '#e2e8f0',
    ribbonHi: '#ffffff',
    ribbonSh: '#64748b',
  },
  ginger: {
    base: '#9a5b32',
    hi: '#c27b48',
    sh: '#63371a',
    ribbon: '#dc2626',
    ribbonHi: '#f87171',
    ribbonSh: '#7f1d1d',
  },
  starlight: {
    base: '#d97706',
    hi: '#fbbf24',
    sh: '#92400e',
    ribbon: '#dc2626',
    ribbonHi: '#fca5a5',
    ribbonSh: '#991b1b',
  },
};

const TREE_MODES = [
  { name: 'Ấm Áp', colors: ['#fff3c4', '#ffd166', '#ffb703', '#ffe599', '#fb8500'] },
  { name: 'Rực Rỡ', colors: ['#ff4d6d', '#ffd166', '#4cc9f0', '#52b788', '#f72585', '#ffffff'] },
  { name: 'Cực Quang', colors: ['#64dfdf', '#80ffdb', '#a0c4ff', '#bdb2ff', '#ffffff'] },
];

const BAYER_4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

export function createPixelNoelScene(canvas, config, callbacks = {}) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const rng = mulberry32(20261224);

  // Offscreen world buffer cho pixel art sắc nét 100%
  const buffer = document.createElement('canvas');
  buffer.width = WORLD_W;
  buffer.height = WORLD_H;
  const b = buffer.getContext('2d', { alpha: false });
  b.imageSmoothingEnabled = false;

  // --- Pre-baked static data ---
  // Stars inside world + extra ambient stars for tall portrait sky extension
  const stars = Array.from({ length: 88 }, () => ({
    x: Math.floor(rng() * WORLD_W),
    y: Math.floor(rng() * 145) + 4,
    size: rng() > 0.9 ? 2 : 1,
    cross: rng() > 0.93,
    phase: rng() * Math.PI * 2,
    speed: 0.9 + rng() * 2.1,
    tint: rng() > 0.72 ? '#fff4cf' : rng() > 0.4 ? '#dbeafe' : '#ffffff',
  }));
  const extStars = Array.from({ length: 34 }, () => ({
    fx: rng(),
    fy: rng(),
    size: rng() > 0.85 ? 2 : 1,
    phase: rng() * Math.PI * 2,
    speed: 0.8 + rng() * 1.8,
  }));

  const farPines = [];
  for (let x = -8; x < WORLD_W + 12; x += 11 + Math.floor(rng() * 10)) {
    farPines.push({
      x,
      baseY: 186 + Math.floor(rng() * 10),
      h: 26 + Math.floor(rng() * 24),
      w: 14 + Math.floor(rng() * 10),
    });
  }

  const midPines = [
    { x: 10, baseY: 205, h: 70, w: 36, shade: 0, swayMul: 1.05 },
    { x: 34, baseY: 199, h: 54, w: 28, shade: 1, swayMul: 0.9 },
    { x: 64, baseY: 195, h: 44, w: 24, shade: 1, swayMul: 0.85 },
    { x: 184, baseY: 198, h: 54, w: 28, shade: 1, swayMul: 0.95 },
    { x: 204, baseY: 202, h: 68, w: 34, shade: 0, swayMul: 1.1 },
    { x: 226, baseY: 196, h: 49, w: 26, shade: 1, swayMul: 0.9 },
    { x: 342, baseY: 196, h: 51, w: 26, shade: 1, swayMul: 0.92 },
    { x: 366, baseY: 202, h: 68, w: 34, shade: 0, swayMul: 1.12 },
    { x: 394, baseY: 197, h: 48, w: 25, shade: 1, swayMul: 0.88 },
    { x: 420, baseY: 200, h: 58, w: 30, shade: 1, swayMul: 1.0 },
    { x: 454, baseY: 195, h: 45, w: 24, shade: 1, swayMul: 0.85 },
    { x: 482, baseY: 198, h: 54, w: 28, shade: 1, swayMul: 0.95 },
    { x: 516, baseY: 203, h: 68, w: 34, shade: 0, swayMul: 1.08 },
    { x: 552, baseY: 207, h: 74, w: 38, shade: 0, swayMul: 1.15 },
  ];
  const owlTreeIdx = 4; // Cây thông trung cảnh bên trái cây thông Noel có chú cú tuyết đậu

  // Đèn LED & quả châu trên cây thông trung tâm (cx = 288)
  const treeCx = 288;
  const treeLights = [];
  const treeBaubles = [];
  const treeTiers = [
    { top: 44, bottom: 72, halfW: 15 },
    { top: 64, bottom: 98, halfW: 26 },
    { top: 88, bottom: 126, halfW: 36 },
    { top: 114, bottom: 154, halfW: 45 },
    { top: 140, bottom: 180, halfW: 54 },
    { top: 164, bottom: 202, halfW: 62 },
    { top: 184, bottom: 218, halfW: 69 },
  ];

  const baubleColors = [
    { c: '#dc2626', hi: '#fca5a5', sh: '#7f1d1d' },
    { c: '#f59e0b', hi: '#fef08a', sh: '#92400e' },
    { c: '#38bdf8', hi: '#e0f2fe', sh: '#0c4a6e' },
    { c: '#f472b6', hi: '#fce7f3', sh: '#831843' },
    { c: '#cbd5e1', hi: '#ffffff', sh: '#475569' },
  ];

  treeTiers.forEach((tier, tIdx) => {
    const count = 4 + tIdx * 2;
    for (let i = 0; i < count; i++) {
      const f = count === 1 ? 0.5 : i / (count - 1);
      const lx = Math.round(
        treeCx - (tier.halfW - 6) + f * (tier.halfW - 6) * 2 + (rng() - 0.5) * 4,
      );
      const arc = Math.sin(f * Math.PI) * 5;
      const ly = Math.round(tier.bottom - 9 - arc + (rng() - 0.5) * 5);
      treeLights.push({
        x: lx,
        y: ly,
        tier: tIdx,
        phase: rng() * Math.PI * 2,
        colorIdx: Math.floor(rng() * 6),
      });
    }
    const bCount = Math.max(2, Math.floor(count / 2));
    for (let i = 0; i < bCount; i++) {
      const f = (i + 0.5) / bCount;
      const bx = Math.round(treeCx - (tier.halfW - 9) + f * (tier.halfW - 9) * 2);
      const by = Math.round(tier.top + (tier.bottom - tier.top) * (0.45 + rng() * 0.35));
      treeBaubles.push({
        x: bx,
        y: by,
        palette: baubleColors[(tIdx + i) % baubleColors.length],
      });
    }
  });

  // Tuyết rơi 3 tầng
  const snow = Array.from({ length: 120 }, (_, i) => {
    const layer = i < 55 ? 0 : i < 95 ? 1 : 2;
    return {
      x: rng() * WORLD_W,
      y: rng() * WORLD_H,
      layer,
      speed: layer === 0 ? 7 + rng() * 5 : layer === 1 ? 14 + rng() * 8 : 24 + rng() * 10,
      sway: 0.4 + rng() * 1.1,
      phase: rng() * Math.PI * 2,
      size: layer === 2 ? 2 : 1,
      alpha: layer === 0 ? 0.55 : layer === 1 ? 0.8 : 0.95,
    };
  });

  // Bố trí hộp quà dưới gốc cây theo config.gifts (1–8 hộp)
  const giftLayout = computeGiftLayout(config.gifts || []);

  // --- Runtime mutable state ---
  let time = 0;
  let lastTs = 0;
  let rafId = 0;
  let destroyed = false;

  let treeModeIdx = 0;
  let treeFlash = 0;
  let hoveredGiftId = null;
  let hoveredZone = null;
  const openedGifts = new Set();
  const giftPop = {}; // id -> timer (0..1.4)
  const reactions = { santa: 0, reindeer: 0, elves: 0 };
  const quoteIdx = { santa: 0, reindeer: 0, elves: 0 };

  let smoke = [];
  let smokeTimer = 0;
  let breath = [];
  let breathTimer = 0;
  let branchSnow = [];
  let branchSnowTimer = 0;
  let spindrift = [];
  let spindriftTimer = 0;
  let shootingStar = null;
  let shootingStarTimer = 6.5;
  let manualGust = { active: false, x: -90, strength: 0 };
  let confetti = [];
  let sparkles = [];
  let speechBubble = null; // { x, y, text, timer, maxTimer }
  const gustCooldown = new Float32Array(midPines.length);

  // Hệ sóng gió đông thống nhất: gió nền êm + từng cơn gió lùa quét trái → phải + gió gọi khi chạm
  function getWindAt(x, t) {
    if (reducedMotion) return 0.08;
    const base = 0.22 + Math.sin(t * 0.65) * 0.14 + Math.cos(t * 0.27 + x * 0.008) * 0.08;
    // Cơn gió định kỳ mỗi ~8.5s quét từ trái (-110) sang phải (WORLD_W+130)
    const cycle = t % 8.5;
    let gust = 0;
    if (cycle < 4.6) {
      const gustCenter = -110 + (cycle / 4.6) * (WORLD_W + 240);
      const dist = (x - gustCenter) / 115;
      gust = Math.exp(-dist * dist) * 0.85;
    }
    if (manualGust.active) {
      const mDist = (x - manualGust.x) / 120;
      gust = Math.max(gust, Math.exp(-mDist * mDist) * manualGust.strength);
    }
    return clamp(base + gust, -0.25, 1.35);
  }

  function triggerGust(startX = -90) {
    if (reducedMotion) return;
    manualGust = { active: true, x: Math.min(startX - 40, WORLD_W - 80), strength: 1.18 };
    // Gọi tức thì một ít bụi tuyết bay trên nền trời cho cảm giác phản hồi rõ nét
    for (let i = 0; i < 8; i++) {
      if (branchSnow.length >= 45) break;
      branchSnow.push({
        x: Math.max(0, startX + (Math.random() - 0.5) * 90),
        y: 90 + Math.random() * 100,
        vx: 26 + Math.random() * 24,
        vy: 14 + Math.random() * 18,
        size: Math.random() > 0.65 ? 2 : 1,
        life: 0.9 + Math.random() * 0.7,
      });
    }
  }

  // Camera & viewport transform (dùng chung cho vẽ và hit-test)
  const view = {
    cssW: 1,
    cssH: 1,
    dpr: 1,
    scale: 1,
    camX: 0,
    targetCamX: null,
    velX: 0,
    visibleWorldW: WORLD_W,
    worldOffsetY: 0,
    isPortrait: false,
  };

  // Drag state
  let pointerDown = false;
  let pointerId = null;
  let downX = 0;
  let downY = 0;
  let lastDragX = 0;
  let lastDragTs = 0;
  let dragDist = 0;

  // --- Low-level crisp pixel helpers ---
  function px(x, y, color, alpha = 1) {
    if (alpha <= 0) return;
    b.globalAlpha = alpha;
    b.fillStyle = color;
    b.fillRect(Math.round(x), Math.round(y), 1, 1);
    b.globalAlpha = 1;
  }

  function rect(x, y, w, h, color, alpha = 1) {
    if (alpha <= 0 || w <= 0 || h <= 0) return;
    b.globalAlpha = alpha;
    b.fillStyle = color;
    b.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    b.globalAlpha = 1;
  }

  function ellipse(cx, cy, rx, ry, color, alpha = 1) {
    b.globalAlpha = alpha;
    b.fillStyle = color;
    const x0 = Math.round(cx - rx);
    const x1 = Math.round(cx + rx);
    const y0 = Math.round(cy - ry);
    const y1 = Math.round(cy + ry);
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      if (Math.abs(dy) > 1) continue;
      const span = Math.round(rx * Math.sqrt(1 - dy * dy));
      if (span > 0) b.fillRect(Math.round(cx - span), y, span * 2, 1);
    }
    b.globalAlpha = 1;
  }

  function drawDitherSky() {
    const bands = [
      '#070c1c',
      '#0c152e',
      '#111f40',
      '#172a52',
      '#1e3564',
      '#284576',
    ];
    const bandH = 34;
    for (let y = 0; y < 204; y++) {
      const t = y / bandH;
      const idx = Math.min(bands.length - 1, Math.floor(t));
      const next = Math.min(bands.length - 1, idx + 1);
      const frac = t - idx;
      b.fillStyle = bands[idx];
      b.fillRect(0, y, WORLD_W, 1);
      if (frac > 0.12 && next !== idx) {
        const threshold = frac * 16;
        const row = BAYER_4[y & 3];
        b.fillStyle = bands[next];
        for (let x = 0; x < WORLD_W; x += 2) {
          if (row[x & 3] < threshold) b.fillRect(x, y, 1, 1);
          if (row[(x + 1) & 3] < threshold) b.fillRect(x + 1, y, 1, 1);
        }
      }
    }
  }

  function drawAurora(t) {
    const ribbons = [
      { baseY: 42, amp: 10, freq: 0.011, color: '#2dd4bf', alpha: 0.13 },
      { baseY: 56, amp: 13, freq: 0.0085, color: '#38bdf8', alpha: 0.1 },
      { baseY: 66, amp: 8, freq: 0.014, color: '#a78bfa', alpha: 0.08 },
    ];
    for (const r of ribbons) {
      b.fillStyle = r.color;
      for (let x = 0; x < WORLD_W; x += 2) {
        const wave = Math.sin(x * r.freq + t * 0.45) * r.amp + Math.cos(x * 0.02 - t * 0.3) * 4;
        const h = 14 + Math.sin(x * 0.03 + t * 0.7) * 6;
        const y0 = Math.round(r.baseY + wave);
        b.globalAlpha = r.alpha;
        b.fillRect(x, y0, 2, Math.round(h * 0.5));
        b.globalAlpha = r.alpha * 0.45;
        b.fillRect(x, y0 - 5, 2, 5);
        b.fillRect(x, y0 + Math.round(h * 0.5), 2, Math.round(h * 0.55));
      }
    }
    b.globalAlpha = 1;
  }

  function drawStarsAndMoon(t) {
    // Stars
    for (const s of stars) {
      const pulse = reducedMotion
        ? 0.85
        : 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      b.globalAlpha = pulse;
      b.fillStyle = s.tint;
      b.fillRect(s.x, s.y, s.size, s.size);
      if (s.cross && pulse > 0.75) {
        b.globalAlpha = (pulse - 0.5) * 0.9;
        b.fillRect(s.x - 1, s.y, 1, 1);
        b.fillRect(s.x + s.size, s.y, 1, 1);
        b.fillRect(s.x, s.y - 1, 1, 1);
        b.fillRect(s.x, s.y + s.size, 1, 1);
      }
    }
    b.globalAlpha = 1;

    // Crescent Moon (trăng khuyết góc trên phải — vẽ trực tiếp hình lưỡi liềm theo nền trời)
    const mx = 468;
    const my = 44;
    ellipse(mx, my, 24, 24, '#fef3c7', 0.05);
    ellipse(mx, my, 17, 17, '#fef3c7', 0.11);
    for (let dy = -12; dy <= 12; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        if (dx * dx + dy * dy <= 144) {
          const cx2 = dx - 4;
          const cy2 = dy + 3;
          if (cx2 * cx2 + cy2 * cy2 > 104) {
            const shade = dx < -4 ? '#fef9c3' : dy > 5 ? '#fde68a' : '#fef3c7';
            px(mx + dx, my + dy, shade);
          }
        }
      }
    }
    // tiny crater glint
    px(mx - 6, my + 2, '#f59e0b', 0.35);
    px(mx - 5, my + 3, '#f59e0b', 0.25);
  }

  function drawMountains() {
    for (let x = 0; x < WORLD_W; x++) {
      const h1 =
        166 -
        Math.round(
          Math.abs(Math.sin(x * 0.0085 + 0.4)) * 34 +
            Math.abs(Math.sin(x * 0.022 + 1.2)) * 12,
        );
      rect(x, h1, 1, 200 - h1, '#1a2d4e');
      // subtle moonlit snow ridge
      if (Math.cos(x * 0.0085 + 0.4) < 0.25) {
        rect(x, h1, 1, 3, '#8fb0d6', 0.42);
      }
    }
    // Lower ridge
    for (let x = 0; x < WORLD_W; x++) {
      const h2 = 178 - Math.round(Math.abs(Math.cos(x * 0.011 + 0.9)) * 22);
      rect(x, h2, 1, 204 - h2, '#132440');
      rect(x, h2, 1, 2, '#a5c4e8', 0.3);
    }
  }

  function drawShootingStar() {
    if (!shootingStar) return;
    const { x, y, life, maxLife } = shootingStar;
    const fade = Math.min(1, life * 2.5, (maxLife - life) * 5 + 0.15);
    const tailLen = 22;
    for (let i = 0; i < tailLen; i++) {
      const a = fade * (1 - i / tailLen);
      const tx = Math.round(x - i * 1.15);
      const ty = Math.round(y - i * 0.45);
      px(tx, ty, i < 3 ? '#ffffff' : i < 10 ? '#fef08a' : '#bae6fd', a);
    }
    rect(Math.round(x), Math.round(y), 2, 2, '#ffffff', fade);
    ellipse(x, y, 4, 4, '#fef9c3', fade * 0.25);
  }

  function drawForestMist(yBase, alpha, speed, t, tint = '#8eb5dc') {
    for (let x = 0; x < WORLD_W; x += 4) {
      const wave = Math.sin(x * 0.014 + t * speed) * 4 + Math.cos(x * 0.029 - t * speed * 0.7) * 2;
      const h = 11 + Math.round(Math.sin(x * 0.02 + t * 0.3) * 4);
      const y0 = Math.round(yBase + wave);
      rect(x, y0, 4, h, tint, alpha);
      rect(x, y0 - 3, 4, 3, tint, alpha * 0.45);
    }
  }

  function drawPineSilhouette(cx, baseY, h, w, darkCol, snowCol, swayPx = 0) {
    const layers = 4;
    for (let l = 0; l < layers; l++) {
      const t0 = l / layers;
      const t1 = (l + 1.25) / layers;
      const topY = Math.round(baseY - h * (1 - t0 * 0.72));
      const botY = Math.round(baseY - h * Math.max(0.1, 1 - t1 * 0.76));
      const maxHW = Math.round((w / 2) * (0.42 + t0 * 0.62));
      const bend = Math.pow(1 - t0, 1.35);
      const layerSway = swayPx * bend;
      for (let y = topY; y <= botY; y++) {
        const p = (y - topY) / Math.max(1, botY - topY);
        const hw = Math.max(1, Math.round(p * maxHW));
        const ox = Math.round(cx + layerSway * (1 - p * 0.25));
        rect(ox - hw, y, hw * 2 + 1, 1, darkCol);
        if (y === botY && hw > 3) {
          rect(ox - hw + 1, y - 1, Math.max(2, Math.floor(hw * 0.4)), 1, snowCol, 0.7);
          rect(ox + hw - Math.max(2, Math.floor(hw * 0.4)), y - 1, Math.max(2, Math.floor(hw * 0.4)), 1, snowCol, 0.65);
        }
      }
    }
    rect(cx - 2, baseY - 6, 4, 7, '#1b1416');
  }

  function drawForest(t) {
    // Lớp sương mù xanh lam mỏng giữa núi xa và hàng thông sau
    drawForestMist(172, 0.14, 0.18, t, '#93b7de');

    // Hàng thông xa đung đưa nhẹ theo sóng gió
    for (let i = 0; i < farPines.length; i++) {
      const p = farPines[i];
      const wind = getWindAt(p.x, t);
      const sway = reducedMotion ? 0 : wind * 1.9 + Math.sin(t * 1.1 + i * 0.9) * 0.5;
      drawPineSilhouette(p.x, p.baseY, p.h, p.w, '#11293f', '#9ec5e6', sway);
    }

    // Lớp sương mù thứ hai tách rõ rừng xa và rừng trung cảnh
    drawForestMist(186, 0.11, 0.28, t, '#b8d4ee');

    // Hàng thông trung cảnh uốn mềm từng tầng tán theo gió tuyết
    for (let i = 0; i < midPines.length; i++) {
      const p = midPines[i];
      const wind = getWindAt(p.x, t);
      const flutter = reducedMotion ? 0 : Math.sin(t * 1.9 + i * 1.37) * 0.7;
      const sway = reducedMotion ? 0 : (wind * 4.4 + flutter) * p.swayMul;
      const darkCol = p.shade ? '#0e2d31' : '#103634';
      const hiCol = p.shade ? '#174945' : '#1a5248';
      drawDetailedPine(p.x, p.baseY, p.h, p.w, darkCol, hiCol, '#d7e9f9', sway, wind);

      // Chú cú tuyết trắng đậu trên cành cây thông trung cảnh bên trái
      if (i === owlTreeIdx) {
        const perchShift = Math.round(sway * 0.58);
        drawSnowyOwl(p.x + 7 + perchShift, p.baseY - 38, t);
      }
    }
  }

  function drawSnowyOwl(x, y, t) {
    const blink = !reducedMotion && Math.sin(t * 1.1 + 1.4) > 0.94;
    const headTilt = !reducedMotion && Math.sin(t * 0.7) > 0.65 ? 1 : 0;
    // Thân cú tuyết tròn ấm
    rect(x - 3, y - 5, 6, 6, '#e2eef9');
    rect(x - 2, y - 6, 4, 1, '#ffffff');
    rect(x - 3, y - 2, 1, 2, '#cbd5e1');
    rect(x + 2, y - 2, 1, 2, '#cbd5e1');
    // Chấm vằn nâu nhạt trên cánh
    px(x - 2, y - 3, '#94a3b8');
    px(x + 1, y - 2, '#94a3b8');
    // Đầu & đôi tai lông nhỏ
    rect(x - 3 + headTilt, y - 9, 6, 4, '#f8fafc');
    px(x - 3 + headTilt, y - 10, '#e2eef9');
    px(x + 2 + headTilt, y - 10, '#e2eef9');
    // Mắt vàng / chớp mắt & mỏ
    if (blink) {
      px(x - 2 + headTilt, y - 7, '#1e293b');
      px(x + 1 + headTilt, y - 7, '#1e293b');
    } else {
      px(x - 2 + headTilt, y - 7, '#fbbf24');
      px(x + 1 + headTilt, y - 7, '#fbbf24');
      px(x - 1 + headTilt, y - 7, '#0f172a');
    }
    px(x + headTilt, y - 6, '#f59e0b');
    // Chân bám cành
    px(x - 1, y + 1, '#92400e');
    px(x + 1, y + 1, '#92400e');
  }

  function drawDetailedPine(cx, baseY, h, w, colDark, colMid, colSnow, sway, wind = 0) {
    rect(cx - 2, baseY - 7, 4, 8, '#3b241c');
    rect(cx - 1, baseY - 7, 1, 8, '#543528');
    const tiers = 5;
    for (let i = 0; i < tiers; i++) {
      const frac = i / tiers;
      const topY = Math.round(baseY - h + frac * h * 0.68);
      const botY = Math.round(topY + h * 0.34);
      const maxHW = Math.round((w * 0.5) * (0.34 + frac * 0.7));
      // Độ cong tăng dần từ gốc (0) đến ngọn (1), tạo cảm giác tán cây đàn hồi mềm
      const flex = Math.pow(1 - frac, 1.3);
      const phaseLag = Math.sin(time * 2.4 + frac * 2.2) * (0.28 + Math.abs(wind) * 0.25);
      const tierShift = sway * flex + (reducedMotion ? 0 : phaseLag * flex);

      for (let y = topY; y <= botY; y++) {
        const p = (y - topY) / Math.max(1, botY - topY);
        const jagged = (y % 3 === 0 ? 1 : 0) * Math.round(p * 2);
        const hw = Math.max(1, Math.round(p * maxHW) + jagged);
        const ox = Math.round(cx + tierShift * (1 - p * 0.18));
        rect(ox - hw, y, hw * 2 + 1, 1, colDark);
        // evergreen right highlight
        rect(ox - Math.floor(hw * 0.2), y, Math.max(1, Math.floor(hw * 0.85)), 1, colMid);
        // Natural snow tufts only at tier peak and outer branch ledges
        if (i === 0 && p < 0.24) {
          rect(ox - hw + 1, y, Math.max(1, hw * 2 - 1), 1, colSnow, 0.88);
        } else if (p > 0.72 && y < botY) {
          const sw = Math.max(2, Math.floor(hw * 0.34));
          rect(ox - hw + 1, y, sw, 1, colSnow, 0.85);
          rect(ox + hw - sw, y, sw, 1, colSnow, 0.8);
        }
      }
      // Scalloped snow dusting along bottom lip of each bough
      const botShift = Math.round(cx + tierShift * 0.84);
      const snowSpan = Math.max(2, maxHW - 1);
      for (let sx = -snowSpan; sx <= snowSpan; sx += 5) {
        const tw = Math.min(3, snowSpan - sx + 1);
        if (tw > 0) {
          rect(botShift + sx, botY - 1, tw, 1, colSnow, 0.78);
        }
      }
      rect(botShift - maxHW + 2, botY, Math.max(2, maxHW * 2 - 3), 1, '#081b24', 0.55);
    }
  }

  function drawSnowGround(t) {
    // Base snow banks
    for (let x = 0; x < WORLD_W; x++) {
      const bankY =
        196 +
        Math.round(Math.sin(x * 0.015 + 0.6) * 4 + Math.cos(x * 0.036) * 2);
      rect(x, bankY, 1, WORLD_H - bankY, '#8baad1');
      rect(x, bankY, 1, 4, '#c7def2');
      rect(x, bankY, 1, 2, '#eef6fd');
    }

    // Main sunlit/moonlit foreground snow plateau
    for (let x = 0; x < WORLD_W; x++) {
      const midY = 210 + Math.round(Math.sin(x * 0.011 - 1.2) * 3);
      rect(x, midY, 1, WORLD_H - midY, '#b4cce6');
      rect(x, midY, 1, 5, '#dcebf9');
      rect(x, midY, 1, 2, '#f5faff');
    }

    // Foreground soft snow mound
    for (let x = 0; x < WORLD_W; x++) {
      const fgY = 248 + Math.round(Math.sin(x * 0.014 + 2.2) * 5);
      rect(x, fgY, 1, WORLD_H - fgY, '#9bb6d9');
      rect(x, fgY, 1, 4, '#cde0f5');
      rect(x, fgY, 1, 2, '#eef6ff');
    }

    // Sparkling snow crystals on ground
    for (let i = 0; i < 36; i++) {
      const sx = (i * 53 + 17) % WORLD_W;
      const sy = 214 + ((i * 29) % 66);
      const twinkle = Math.sin(t * 2.2 + i * 1.7);
      if (twinkle > 0.65) px(sx, sy, '#ffffff', 0.9);
    }

    // Warm light pools on snow: cabin window, porch lantern, center tree, reindeer nose
    ellipse(116, 224, 58, 13, '#ffb74d', 0.16);
    ellipse(116, 224, 34, 8, '#ffd97d', 0.18);
    ellipse(treeCx, 232, 86, 18, '#ffd166', 0.15 + treeFlash * 0.12);
    ellipse(treeCx, 232, 54, 11, '#fff3b0', 0.16 + treeFlash * 0.1);
    ellipse(384, 232, 28, 7, '#fbbf24', 0.14);

    // Stepping-stone snow path from cabin door to center tree
    const stones = [
      [164, 226, 8, 3],
      [178, 229, 9, 3],
      [194, 231, 8, 3],
      [212, 233, 9, 3],
      [230, 235, 8, 3],
    ];
    for (const [sx, sy, sw, sh] of stones) {
      rect(sx, sy + 1, sw, sh, '#6a7f9e', 0.45);
      rect(sx, sy, sw, sh - 1, '#94a3b8', 0.72);
      rect(sx + 1, sy, sw - 3, 1, '#e2e8f0', 0.8);
    }

    // Cozy wooden fence posts & draped fairy string light between cabin and tree
    const posts = [184, 206, 228];
    for (const fx of posts) {
      rect(fx, 208, 3, 13, '#5c3a21');
      rect(fx + 1, 208, 1, 13, '#7c5030');
      rect(fx - 1, 207, 5, 2, '#f1f5f9');
    }
    rect(185, 213, 45, 2, '#4a2f1b');
    // String lights drooping from cabin right eave to left side of tree (sway gently with wind)
    const wireWind = getWindAt(210, t);
    const strandPts = 14;
    for (let i = 0; i <= strandPts; i++) {
      const f = i / strandPts;
      const swayWire = reducedMotion ? 0 : Math.sin(f * Math.PI) * (wireWind * 2.6 + Math.sin(t * 2.6) * 0.8);
      const sx = Math.round(176 + f * 66 + swayWire * 0.45);
      const sy = Math.round(166 + f * 12 + Math.sin(f * Math.PI) * 18 + swayWire * 0.3);
      px(sx, sy, '#292524');
      if (i > 0 && i < strandPts && i % 2 === 0) {
        const glowOn = Math.sin(t * 3 + i) > -0.2;
        const c = i % 4 === 0 ? '#fde047' : '#fb7185';
        px(sx, sy + 1, c, glowOn ? 1 : 0.45);
        if (glowOn) ellipse(sx, sy + 1, 3, 3, c, 0.22);
      }
    }

    // Cảnh vật môi trường phía sau (đèn lồng ấm hai bên lối mòn)
    drawTrailLantern(194, 226, t);
    drawTrailLantern(348, 224, t);
  }

  function drawTrailLantern(lx, ly, t) {
    const pulse = reducedMotion ? 0.92 : 0.86 + 0.14 * Math.sin(t * 3.8 + lx * 0.1);
    ellipse(lx, ly + 1, 14, 4, '#fbbf24', 0.14 * pulse);
    rect(lx - 1, ly - 22, 3, 22, '#5c341d');
    rect(lx, ly - 22, 1, 22, '#7c5030');
    rect(lx - 1, ly - 23, 5, 2, '#4a2916');
    rect(lx - 2, ly - 24, 6, 1, '#eef6ff');
    // Hộp đèn ấm treo tay gỗ
    const lampX = lx + 3;
    const lampY = ly - 21;
    const swing = reducedMotion ? 0 : Math.round(getWindAt(lx, t) * 1.1);
    rect(lampX + swing, lampY, 4, 5, '#44403c');
    rect(lampX + 1 + swing, lampY + 1, 2, 3, '#ffd166', pulse);
    px(lampX + 1 + swing, lampY + 2, '#fffbeb');
    ellipse(lampX + 2 + swing, lampY + 2, 10, 10, '#fbbf24', 0.15 * pulse);
    ellipse(lampX + 2 + swing, lampY + 2, 5, 5, '#fef08a', 0.22 * pulse);
  }

  function drawSnowBush(cx, cy, w, sway) {
    const ox = Math.round(sway);
    ellipse(cx, cy + 2, Math.round(w * 0.6), 3, '#5c7ca3', 0.35);
    rect(cx - w / 2 + ox, cy - 5, w, 6, '#0f3d35');
    rect(cx - w / 2 + 2 + ox, cy - 7, w - 4, 3, '#175948');
    rect(cx - w / 2 + 1 + ox, cy - 7, Math.max(2, w - 3), 2, '#dcebf9');
    rect(cx - w / 2 + 3 + ox, cy - 8, Math.max(2, w - 6), 1, '#ffffff');
  }

  function drawSnowBunny(cx, cy, t) {
    const wind = getWindAt(cx, t);
    const hop = !reducedMotion && Math.sin(t * 2.1 + 0.8) > 0.92 ? -2 : 0;
    const perk = wind > 0.6 ? -1 : 0;
    const x = Math.round(cx);
    const y = Math.round(cy + hop);
    ellipse(cx, cy + 2, 5, 2, '#5c7ca3', 0.35);
    // Thân trắng muốt + đuôi bông
    rect(x - 3, y - 4, 6, 4, '#f1f5f9');
    rect(x - 2, y - 5, 4, 1, '#ffffff');
    px(x - 4, y - 2, '#ffffff');
    // Đầu + mắt + mũi hồng
    rect(x + 2, y - 7, 4, 4, '#f8fafc');
    px(x + 4, y - 6, '#1e293b');
    px(x + 5, y - 5, '#fca5a5');
    // Đôi tai vểnh lên khi có gió lùa
    rect(x + 1, y - 10 + perk, 1, 3 - perk, '#e2e8f0');
    rect(x + 3, y - 11 + perk, 1, 4 - perk, '#f8fafc');
    px(x + 3, y - 10 + perk, '#fbcfe8', 0.7);
  }

  function drawEnvironmentProps(t) {
    // Bụi thông thấp phủ tuyết đung đưa nhẹ ở khoảng trống tiền cảnh
    drawSnowBush(28, 232, 18, reducedMotion ? 0 : getWindAt(28, t) * 1.2);
    drawSnowBush(336, 244, 16, reducedMotion ? 0 : getWindAt(336, t) * 1.1);
    drawSnowBush(532, 236, 18, reducedMotion ? 0 : getWindAt(532, t) * 1.3);

    // Đá phủ tuyết ở rìa phải
    rect(504, 235, 13, 6, '#64748b');
    rect(506, 233, 9, 2, '#94a3b8');
    rect(505, 232, 11, 2, '#e2eef9');
    rect(507, 231, 7, 1, '#ffffff');

    // Gốc cây cụt phủ tuyết + chú thỏ tuyết nhỏ đứng rõ ở khoảng tuyết trống bên trái hộp quà
    rect(200, 242, 12, 7, '#5c3a21');
    rect(201, 243, 3, 5, '#7c4d2e');
    rect(199, 240, 14, 3, '#dcebf9');
    rect(201, 239, 10, 1, '#ffffff');
    drawSnowBunny(219, 247, t);
  }

  // --- Cozy Terracotta Tiled-Roof Cabin & Santa Reading Letters ---
  function drawCabin(t) {
    const x = 44;
    const w = 132;
    const roofPeakY = 104;
    const eavesY = 158;
    const baseY = 224;
    const bob = reactions.santa > 0 ? Math.round(Math.sin(t * 18) * 1) : 0;

    // Ground contact shadow
    ellipse(x + w / 2, baseY + 2, w / 2 + 6, 6, '#3a557a', 0.45);

    // Stone chimney (left side)
    const chX = x + 16;
    rect(chX, 94, 18, 42, '#57534e');
    for (let ry = 96; ry < 134; ry += 5) {
      const offset = (ry / 5) % 2 === 0 ? 0 : 4;
      rect(chX, ry, 18, 1, '#3f3a36');
      for (let rx = chX + offset; rx < chX + 18; rx += 8) {
        rect(rx, ry, 1, 5, '#3f3a36');
      }
      rect(chX + 1, ry + 1, 4, 3, '#78716c', 0.6);
    }
    // Chimney rim + snow cap
    rect(chX - 2, 91, 22, 4, '#78716c');
    rect(chX - 2, 91, 22, 1, '#a8a29e');
    rect(chX - 2, 88, 22, 3, '#e2eef9');
    rect(chX, 87, 16, 1, '#ffffff');

    // Cabin log walls
    rect(x + 4, eavesY, w - 8, baseY - eavesY, '#5b3420');
    for (let ly = eavesY; ly < baseY; ly += 6) {
      rect(x + 4, ly, w - 8, 5, '#714228');
      rect(x + 4, ly, w - 8, 1, '#8c5536');
      rect(x + 4, ly + 5, w - 8, 1, '#3e2214');
      // rounded log ends
      rect(x + 2, ly + 1, 3, 4, '#8c5536');
      rect(x + w - 5, ly + 1, 3, 4, '#4e2c1a');
    }

    // Stone foundation
    rect(x + 2, baseY - 8, w - 4, 8, '#64748b');
    for (let sx = x + 4; sx < x + w - 6; sx += 11) {
      rect(sx, baseY - 7, 9, 3, '#94a3b8');
      rect(sx + 4, baseY - 3, 8, 3, '#475569');
    }
    rect(x, baseY - 2, w, 4, '#dcebf9'); // snow bank hugging wall base

    // Porch awning & hanging glowing lantern (right side)
    const doorX = x + 94;
    const doorY = 180;
    // Wooden arched door
    rect(doorX - 1, doorY - 1, 24, 37, '#3b2113');
    rect(doorX + 1, doorY + 1, 20, 35, '#7c2d12');
    rect(doorX + 2, doorY + 2, 18, 1, '#9a3412');
    // Vertical planks on door
    rect(doorX + 7, doorY + 2, 1, 34, '#5c1f0c');
    rect(doorX + 14, doorY + 2, 1, 34, '#5c1f0c');
    // Small door window
    rect(doorX + 8, doorY + 7, 6, 7, '#ffd166');
    rect(doorX + 9, doorY + 8, 4, 5, '#fef3c7');
    rect(doorX + 10, doorY + 7, 1, 7, '#5c1f0c');
    // Gold handle
    rect(doorX + 17, doorY + 20, 2, 2, '#fbbf24');
    // Holly wreath on door
    ellipse(doorX + 11, doorY + 17, 5, 5, '#15803d');
    ellipse(doorX + 11, doorY + 17, 2, 2, '#7c2d12');
    px(doorX + 9, doorY + 13, '#ef4444');
    px(doorX + 13, doorY + 13, '#ef4444');
    px(doorX + 11, doorY + 21, '#dc2626');
    px(doorX + 11, doorY + 12, '#f87171');
    // Lantern next to door
    const lanX = doorX + 26;
    const lanY = doorY + 6;
    const lanPulse = 0.85 + 0.15 * Math.sin(t * 4.5);
    rect(lanX, lanY - 4, 2, 5, '#292524');
    rect(lanX - 2, lanY + 1, 6, 7, '#44403c');
    rect(lanX - 1, lanY + 2, 4, 5, '#ffd166', lanPulse);
    rect(lanX, lanY + 3, 2, 3, '#fffbeb');
    ellipse(lanX + 1, lanY + 4, 10, 10, '#fbbf24', 0.18 * lanPulse);
    ellipse(lanX + 1, lanY + 4, 5, 5, '#fef08a', 0.25 * lanPulse);

    // --- LARGE CUTAWAY WINDOW: SANTA READING LETTERS INSIDE ---
    const wx = x + 14;
    const wy = 166;
    const ww = 68;
    const wh = 42;
    drawCabinInterior(wx, wy, ww, wh, t, bob);

    // Window outer timber frame & snowy sill
    rect(wx - 3, wy - 3, ww + 6, 3, '#4a2916');
    rect(wx - 3, wy + wh, ww + 6, 4, '#5c341d');
    rect(wx - 3, wy, 3, wh, '#4a2916');
    rect(wx + ww, wy, 3, wh, '#4a2916');
    // Window cross muntins (subtle thin mullions so Santa stays super clear)
    rect(wx + ww - 22, wy, 2, wh, '#4a2916', 0.65);
    rect(wx, wy + 12, ww, 1, '#4a2916', 0.4);
    // Warm glass top highlight
    rect(wx + 2, wy + 2, 10, 1, '#fffbeb', 0.35);
    // Snow on sill
    rect(wx - 4, wy + wh - 1, ww + 8, 3, '#e2eef9');
    rect(wx - 2, wy + wh - 2, ww + 4, 1, '#ffffff');
    // Red curtains inside corners
    rect(wx, wy, 5, wh - 2, '#991b1b');
    rect(wx + 1, wy, 2, wh - 2, '#dc2626');
    rect(wx + ww - 5, wy, 5, wh - 2, '#991b1b');
    rect(wx + ww - 3, wy, 2, wh - 2, '#dc2626');

    // --- DISTINCT TERRACOTTA TILED ROOF (Mái ngói đất nung phủ tuyết) ---
    const roofLeft = x - 8;
    const roofRight = x + w + 8;
    const roofCx = Math.round((roofLeft + roofRight) / 2);
    const tileRows = 11;
    const tileH = 5;

    // Dark gable under-shadow
    for (let y = roofPeakY; y <= eavesY + 2; y++) {
      const f = (y - roofPeakY) / Math.max(1, eavesY - roofPeakY);
      const hw = Math.round(14 + f * ((roofRight - roofLeft) / 2 - 12));
      rect(roofCx - hw, y, hw * 2, 1, '#3b150e');
    }

    // Row-by-row scalloped clay roof tiles
    for (let row = 0; row < tileRows; row++) {
      const ry = roofPeakY + row * tileH;
      const f = (ry - roofPeakY) / Math.max(1, eavesY - roofPeakY);
      const hw = Math.round(15 + f * ((roofRight - roofLeft) / 2 - 13));
      const rowLeft = roofCx - hw;
      const rowRight = roofCx + hw;
      const stagger = row % 2 === 0 ? 0 : 4;

      for (let tx = rowLeft - stagger; tx < rowRight; tx += 8) {
        const clampedX = Math.max(rowLeft, tx);
        const tw = Math.min(rowRight, tx + 7) - clampedX;
        if (tw <= 1) continue;
        const hash = Math.abs(Math.sin(row * 13.7 + tx * 0.43));
        const base = hash > 0.65 ? '#c44d34' : hash > 0.3 ? '#b04029' : '#9c3622';
        const hi = '#dc6b4a';
        const sh = '#6e2214';

        // Individual terracotta tile body with rounded lower lip
        rect(clampedX, ry, tw, tileH - 1, base);
        rect(clampedX, ry, tw, 1, hi);
        if (tw >= 4) {
          rect(clampedX + 1, ry + tileH - 1, tw - 2, 1, sh);
        }
        rect(clampedX, ry, 1, tileH - 1, sh, 0.7);

        // Snow patches clinging warmly to roof tiles
        if (row <= 1 || hash > 0.56) {
          const sw = Math.max(2, tw - 1);
          rect(clampedX, ry, sw, row === 0 ? 3 : 2, '#dcebf9', 0.92);
          rect(clampedX + 1, ry, Math.max(1, sw - 2), 1, '#ffffff', 0.95);
        }
      }
    }

    // Thick snowy eaves & shimmering icicles
    const eavesYDraw = roofPeakY + tileRows * tileH;
    rect(roofLeft, eavesYDraw - 2, roofRight - roofLeft, 4, '#5a2016');
    for (let ex = roofLeft + 2; ex < roofRight - 2; ex += 6) {
      const snowH = 3 + ((ex * 7) % 3);
      rect(ex, eavesYDraw - 3, 6, snowH, '#e2eef9');
      rect(ex + 1, eavesYDraw - 4, 4, 1, '#ffffff');
      // tiny hanging icicles
      if ((ex / 6) % 3 === 0) {
        const icH = 3 + ((ex * 3) % 4);
        rect(ex + 2, eavesYDraw + snowH - 3, 1, icH, '#bae6fd', 0.85);
        px(ex + 2, eavesYDraw + snowH - 3 + icH, '#f0f9ff', 0.9);
      }
    }
    // Roof ridge cap
    rect(roofCx - 16, roofPeakY - 3, 32, 4, '#7c2d12');
    rect(roofCx - 15, roofPeakY - 4, 30, 2, '#eef6ff');
    // Festive eaves fairy lights along roofline
    for (let lx = roofLeft + 6; lx < roofRight - 6; lx += 9) {
      const on = Math.sin(t * 2.6 + lx * 0.25) > -0.15;
      const col = (lx / 9) % 2 === 0 ? '#fde047' : '#fb7185';
      px(lx, eavesYDraw + 1, col, on ? 1 : 0.4);
      if (on) ellipse(lx, eavesYDraw + 1, 2, 2, col, 0.22);
    }

    // Glowing roof edge reaction highlight if hovered
    if (hoveredZone === 'santa') {
      rect(wx - 4, wy - 4, ww + 8, 1, '#fde68a', 0.85);
      rect(wx - 4, wy + wh + 3, ww + 8, 1, '#fde68a', 0.85);
      rect(wx - 4, wy - 4, 1, wh + 8, '#fde68a', 0.85);
      rect(wx + ww + 3, wy - 4, 1, wh + 8, '#fde68a', 0.85);
    }
  }

  function drawCabinInterior(wx, wy, ww, wh, t, bob) {
    // Cozy warm interior backdrop
    rect(wx, wy, ww, wh, '#3c1e12');
    rect(wx, wy + 2, ww, wh - 2, '#5a2d18');
    // Warm amber fireplace radial glow
    const flicker = reducedMotion ? 1 : 0.9 + 0.1 * Math.sin(t * 11.3) + 0.05 * Math.cos(t * 17.7);
    ellipse(wx + 24, wy + wh - 14, 34, 24, '#d97706', 0.35 * flicker);
    ellipse(wx + 24, wy + wh - 12, 22, 16, '#fbbf24', 0.28 * flicker);

    // Mini garland across top wall
    for (let gx = wx + 6; gx < wx + ww - 6; gx += 4) {
      const gy = wy + 5 + Math.round(Math.sin(((gx - wx) / ww) * Math.PI * 2) * 2);
      rect(gx, gy, 3, 2, '#166534');
      if (gx % 8 === 0) px(gx + 1, gy + 1, '#fde047');
    }

    // Fireplace on left inside wall
    const fx = wx + 7;
    const fy = wy + 18;
    rect(fx, fy, 18, 24, '#78716c');
    rect(fx - 1, fy - 1, 20, 3, '#a8a29e'); // mantle
    rect(fx + 3, fy + 9, 12, 15, '#1c1917'); // hearth opening
    // Crackling fire
    const fH = reducedMotion ? 7 : 6 + Math.round(Math.sin(t * 14) * 2);
    rect(fx + 5, fy + 22 - fH, 8, fH, '#ea580c');
    rect(fx + 6, fy + 23 - Math.max(4, fH - 2), 6, Math.max(4, fH - 2), '#f59e0b');
    rect(fx + 7, fy + 21, 4, 3, '#fef08a');
    // Tiny hanging stockings on mantle
    rect(fx + 2, fy + 2, 3, 5, '#dc2626');
    rect(fx + 2, fy + 2, 3, 1, '#ffffff');
    rect(fx + 13, fy + 2, 3, 5, '#16a34a');
    rect(fx + 13, fy + 2, 3, 1, '#ffffff');

    // Santa's wooden armchair (center-right)
    const sx = wx + 32;
    const sy = wy + 17 + bob;
    rect(sx - 4, sy + 6, 16, 19, '#7f1d1d');
    rect(sx - 5, sy + 8, 3, 14, '#991b1b');

    // Santa Claus reading letters!
    // Body (red coat + white fur trim)
    rect(sx + 1, sy + 10, 11, 10, '#dc2626');
    rect(sx + 5, sy + 10, 2, 10, '#ffffff');
    rect(sx + 1, sy + 17, 11, 2, '#1c1917'); // belt
    rect(sx + 5, sy + 17, 3, 2, '#fbbf24'); // buckle
    // Head + beard + glasses
    const headBob = reducedMotion ? 0 : Math.sin(t * 1.9) > 0.45 ? 1 : 0;
    rect(sx + 2, sy + 3 + headBob, 8, 7, '#f8cba6');
    rect(sx + 8, sy + 5 + headBob, 2, 2, '#f0b18a'); // nose
    rect(sx + 6, sy + 5 + headBob, 2, 1, '#bae6fd'); // glasses glint
    rect(sx + 1, sy + 7 + headBob, 10, 5, '#f8fafc'); // fluffy white beard
    rect(sx + 3, sy + 11 + headBob, 7, 2, '#e2e8f0');
    // Santa red hat + white brim + pom-pom
    rect(sx + 1, sy + 1 + headBob, 10, 2, '#ffffff');
    rect(sx + 1, sy - 2 + headBob, 8, 3, '#dc2626');
    rect(sx - 2, sy - 1 + headBob, 3, 3, '#b91c1c');
    rect(sx - 3, sy + 1 + headBob, 2, 2, '#ffffff');

    // Wooden writing desk + stacked letters with wax seals
    const dx = wx + 46;
    const dy = wy + 27;
    rect(dx, dy, 17, 3, '#92400e');
    rect(dx + 1, dy, 15, 1, '#b45309');
    rect(dx + 2, dy + 3, 2, 12, '#78350f');
    rect(dx + 13, dy + 3, 2, 12, '#78350f');
    // Stack of envelopes on desk
    rect(dx + 8, dy - 4, 6, 4, '#fef3c7');
    rect(dx + 9, dy - 3, 4, 1, '#d6d3d1');
    px(dx + 10, dy - 2, '#dc2626'); // wax seal
    rect(dx + 7, dy - 6, 6, 2, '#fffbeb');

    // Open letter held by Santa (tilts subtly as he reads)
    const readLift = reducedMotion ? 0 : Math.round(Math.sin(t * 2.2) * 0.6);
    rect(sx + 10, sy + 10 + readLift, 7, 6, '#fef3c7');
    rect(sx + 11, sy + 11 + readLift, 5, 1, '#9ca3af');
    rect(sx + 11, sy + 13 + readLift, 4, 1, '#9ca3af');
    px(sx + 13, sy + 14 + readLift, '#dc2626');
    // Santa hands holding the letter
    rect(sx + 8, sy + 12 + readLift, 3, 3, '#f8cba6');
    rect(sx + 14, sy + 13 + readLift, 2, 2, '#f8cba6');
    // Cozy warm floor
    rect(wx, wy + wh - 4, ww, 4, '#4a2511');
  }

  // --- Radiant Centerpiece Christmas Tree ---
  function drawCenterTree(t) {
    // Ground ambient glow beneath tree
    const glowScale = 1 + treeFlash * 0.35 + (reducedMotion ? 0 : Math.sin(t * 2.4) * 0.08);
    ellipse(treeCx, 224, Math.round(74 * glowScale), 12, '#fbbf24', 0.14 + treeFlash * 0.14);

    // Trunk
    rect(treeCx - 8, 212, 16, 18, '#4a2c1d');
    rect(treeCx - 4, 212, 5, 18, '#633c28');
    rect(treeCx - 7, 212, 3, 18, '#361f14');
    // Festive red tree skirt rug
    ellipse(treeCx, 229, 44, 6, '#991b1b');
    ellipse(treeCx, 228, 38, 4, '#dc2626');
    ellipse(treeCx, 228, 32, 2, '#f59e0b', 0.55);

    // 7 layered evergreen boughs with warm rim lighting, snow tips & gentle wind sway
    const treeWind = getWindAt(treeCx, t);
    const tierOffsetX = [];
    for (let idx = 0; idx < treeTiers.length; idx++) {
      const tier = treeTiers[idx];
      const flex = Math.pow(1 - idx / Math.max(1, treeTiers.length - 1), 1.45);
      const swayX = reducedMotion ? 0 : Math.round((treeWind * 2.1 + Math.sin(t * 1.8 + idx * 0.5) * 0.35) * flex);
      tierOffsetX.push(swayX);
      const tCx = treeCx + swayX;
      for (let y = tier.top; y <= tier.bottom; y++) {
        const p = (y - tier.top) / Math.max(1, tier.bottom - tier.top);
        const edgeJitter = ((y * 5 + idx * 3) % 3) - 1;
        const hw = Math.max(2, Math.round(p * tier.halfW) + (p > 0.25 ? edgeJitter : 0));
        // Deep pine base
        rect(tCx - hw, y, hw * 2 + 1, 1, '#0c3528');
        // Rich mid evergreen
        rect(tCx - Math.floor(hw * 0.85), y, Math.floor(hw * 1.5), 1, '#14583c');
        // Inner warm emerald highlight
        if (hw > 5) {
          rect(tCx - Math.floor(hw * 0.3), y, Math.floor(hw * 0.72), 1, '#1e7f52');
        }
        // Subtle sunlit bough tips
        if (p > 0.65) {
          px(tCx - hw, y, '#2b9c64');
          px(tCx + hw, y, '#2b9c64');
        }
        // Crisp snow tufts resting on outer branch tips
        if (p > 0.74 && y < tier.bottom - 1) {
          const sw = Math.max(3, Math.floor(hw * 0.28));
          rect(tCx - hw + 1, y, sw, 1, '#e6f3ff', 0.88);
          rect(tCx + hw - sw, y, sw, 1, '#dcebf9', 0.82);
        }
      }
      // Scalloped bottom snow shadow trim
      const bot = tier.bottom;
      for (let sx = tCx - tier.halfW + 3; sx <= tCx + tier.halfW - 3; sx += 7) {
        rect(sx, bot - 1, 4, 2, '#d8ecfc', 0.8);
        rect(sx + 1, bot + 1, 2, 1, '#072219', 0.65);
      }
    }

    // Golden pixel garlands draped organically across boughs
    for (let idx = 1; idx < treeTiers.length; idx++) {
      const tier = treeTiers[idx];
      const tCx = treeCx + (tierOffsetX[idx] || 0);
      const gyBase = tier.bottom - 7;
      const span = tier.halfW - 8;
      for (let dx = -span; dx <= span; dx += 2) {
        const f = dx / Math.max(1, span);
        const sag = Math.round((1 - f * f) * (4 + idx * 0.5));
        const gx = tCx + dx;
        const gy = gyBase - 4 + sag;
        px(gx, gy, dx % 4 === 0 ? '#fde68a' : '#f59e0b', 0.85);
        if (dx % 6 === 0) px(gx, gy + 1, '#fff7ed', 0.65);
      }
    }

    // Glossy pixel baubles with specular dot
    for (const o of treeBaubles) {
      const tIdx = Math.min(treeTiers.length - 1, Math.max(0, Math.floor((o.y - 44) / 25)));
      const ox = o.x + (tierOffsetX[tIdx] || 0);
      rect(ox - 2, o.y - 1, 4, 3, o.palette.c);
      rect(ox - 1, o.y - 2, 2, 5, o.palette.c);
      px(ox - 1, o.y - 1, o.palette.hi);
      px(ox + 1, o.y + 1, o.palette.sh);
    }

    // Animated radiant LED fairy lights + bloom glow!
    const mode = TREE_MODES[treeModeIdx];
    for (let i = 0; i < treeLights.length; i++) {
      const l = treeLights[i];
      const lx = l.x + (tierOffsetX[l.tier] || 0);
      const phase =
        treeModeIdx === 0
          ? t * 2.1 + l.phase
          : treeModeIdx === 1
            ? t * 4.2 + i * 0.6
            : t * 2.8 + l.y * 0.08 - lx * 0.04;
      const pulse = reducedMotion
        ? 0.9
        : Math.max(0.28, 0.5 + 0.5 * Math.sin(phase));
      const color = mode.colors[l.colorIdx % mode.colors.length];

      // Soft bloom halo behind bulb
      ellipse(lx, l.y, 4, 4, color, 0.17 * pulse + treeFlash * 0.14);
      ellipse(lx, l.y, 2, 2, color, 0.36 * pulse);
      // Bright bulb core
      rect(lx, l.y, 2, 2, color, 0.95);
      if (pulse > 0.72) {
        px(lx, l.y, '#ffffff', 0.95);
      }
    }

    // Pulsing 8-point radiant Star Topper (sways gently with top tier)
    const starCx = treeCx + (tierOffsetX[0] || 0);
    const starY = 39;
    const sp = reducedMotion ? 0.9 : 0.78 + 0.22 * Math.sin(t * 3.5) + treeFlash * 0.3;
    ellipse(starCx, starY, Math.round(18 * sp), Math.round(18 * sp), '#ffd166', 0.11);
    ellipse(starCx, starY, Math.round(11 * sp), Math.round(11 * sp), '#fef08a', 0.24);
    // Star pixel cross
    rect(starCx - 1, starY - 8, 3, 17, '#f59e0b');
    rect(starCx - 8, starY - 1, 17, 3, '#f59e0b');
    rect(starCx, starY - 7, 1, 15, '#fef08a');
    rect(starCx - 7, starY, 15, 1, '#fef08a');
    // Diagonal rays
    for (let d = 1; d <= 4; d++) {
      px(starCx - d, starY - d, '#fde047');
      px(starCx + d, starY - d, '#fde047');
      px(starCx - d, starY + d, '#fde047');
      px(starCx + d, starY + d, '#fde047');
    }
    rect(starCx - 2, starY - 2, 5, 5, '#fef3c7');
    rect(starCx - 1, starY - 1, 3, 3, '#ffffff');
    // Subtle pulsing outer star sparkles
    if (sp > 0.86) {
      px(starCx, starY - 11, '#fffbeb');
      px(starCx, starY + 11, '#fffbeb');
      px(starCx - 11, starY, '#fffbeb');
      px(starCx + 11, starY, '#fffbeb');
    }

    if (hoveredZone === 'tree') {
      ellipse(starCx, starY, 13, 13, '#fef9c3', 0.25);
    }
  }

  // --- Bustling Gift-Wrapping Elves ---
  function drawElf(x, y, tunicCol, hatCol, facing, frame, carryingBox = false, jumpY = 0) {
    const oy = Math.round(y + jumpY);
    const f = facing >= 0 ? 1 : -1;
    // shadow
    ellipse(x, oy + 1, 6, 2, '#47658d', 0.45);
    // Boots
    const step = carryingBox ? Math.round(Math.sin(frame * 2) * 1) : 0;
    rect(x - 3 + step, oy - 2, 3, 2, '#451a03');
    rect(x + 1 - step, oy - 2, 3, 2, '#451a03');
    // Tunic & belt
    rect(x - 4, oy - 9, 8, 7, tunicCol);
    rect(x - 4, oy - 5, 8, 2, '#1c1917');
    rect(x - 1, oy - 5, 2, 2, '#fbbf24');
    // Head & rosy cheek
    rect(x - 3, oy - 15, 6, 6, '#fcd5b5');
    px(x + f * 2, oy - 13, '#1c1917'); // eye
    px(x + f * 1, oy - 11, '#f87171', 0.75); // cheek
    // Pointed ear
    px(x - f * 4, oy - 13, '#fcd5b5');
    // Pointed hat + brim + jingle bell
    rect(x - 4, oy - 17, 8, 2, '#ffffff');
    rect(x - 3, oy - 19, 6, 2, hatCol);
    rect(x - 2, oy - 21, 4, 2, hatCol);
    rect(x - f * 3, oy - 22, 3, 2, hatCol);
    px(x - f * 4, oy - 21, '#fde047'); // bell

    // Arms
    if (carryingBox) {
      rect(x + f * 3, oy - 9, 3, 2, tunicCol);
      // Tiny gift box held in front
      const bx = f > 0 ? x + 4 : x - 11;
      rect(bx, oy - 12, 7, 6, '#dc2626');
      rect(bx + 3, oy - 12, 1, 6, '#fde047');
      rect(bx, oy - 9, 7, 1, '#fde047');
      px(bx + 3, oy - 13, '#fde047');
    } else {
      const work = Math.round(Math.sin(frame) * 1.4);
      rect(x + f * 3, oy - 9 + work, 3, 2, tunicCol);
      px(x + f * 5, oy - 8 + work, '#fcd5b5');
    }
  }

  function drawElvesWorkshop(t) {
    const jump = reactions.elves > 0 ? -Math.abs(Math.sin(t * 16)) * 4 : 0;

    // Workshop wooden table
    const tx = 360;
    const ty = 216;
    ellipse(tx + 24, ty + 14, 28, 4, '#47658d', 0.42);
    // Table legs
    rect(tx + 3, ty + 4, 3, 10, '#5c341d');
    rect(tx + 42, ty + 4, 3, 10, '#5c341d');
    // Table top
    rect(tx, ty, 48, 5, '#92400e');
    rect(tx, ty, 48, 1, '#b45309');
    rect(tx + 2, ty + 5, 44, 1, '#451a03');

    // Wrapping supplies on table
    rect(tx + 4, ty - 4, 7, 4, '#38bdf8'); // paper roll
    px(tx + 5, ty - 3, '#bae6fd');
    // Gift being wrapped in center of table
    rect(tx + 18, ty - 7, 12, 7, '#22c55e');
    rect(tx + 23, ty - 7, 2, 7, '#fde047');
    rect(tx + 18, ty - 4, 12, 1, '#fde047');
    const bowBounce = reducedMotion ? 0 : Math.sin(t * 6) > 0.5 ? -1 : 0;
    rect(tx + 21, ty - 9 + bowBounce, 6, 2, '#ef4444');
    // Ribbon spool & finished mini box
    rect(tx + 36, ty - 5, 7, 5, '#b91c1c');
    rect(tx + 39, ty - 5, 1, 5, '#fde047');
    rect(tx + 36, ty - 3, 7, 1, '#fde047');

    // Tiny table lamp post casting warm light
    rect(tx + 45, ty - 14, 2, 14, '#44403c');
    rect(tx + 43, ty - 17, 6, 4, '#fbbf24');
    rect(tx + 44, ty - 16, 4, 2, '#fef9c3');
    ellipse(tx + 46, ty - 15, 9, 9, '#fbbf24', 0.16);

    // Elf 1 (left of table, tying bow)
    drawElf(tx + 10, ty + 14, '#15803d', '#dc2626', 1, reducedMotion ? 0 : t * 7, false, jump);
    // Elf 2 (right of table, folding paper)
    drawElf(tx + 36, ty + 14, '#b91c1c', '#16a34a', -1, reducedMotion ? 0 : t * 6 + 2, false, jump * 0.8);

    // Elf 3 (courier elf walking gently between tree & workshop table carrying a parcel)
    const walkRange = reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(t * 0.72);
    const courierX = Math.round(218 - walkRange * 28);
    const courierFacing = Math.cos(t * 0.72) >= 0 ? -1 : 1;
    drawElf(
      courierX,
      231,
      '#1d4ed8',
      '#ef4444',
      courierFacing,
      reducedMotion ? 0 : t * 5,
      true,
      jump * 0.9,
    );

    if (hoveredZone === 'elves') {
      rect(tx - 2, ty - 18, 52, 1, '#fde68a', 0.7);
      rect(tx - 2, ty + 17, 52, 1, '#fde68a', 0.7);
    }
  }

  // --- Resting Reindeer on the Right Snowbank ---
  function drawRestingReindeer(cx, cy, { scale = 1, facing = -1, scarf = '#dc2626', redNose = false, phase = 0, t }) {
    const f = facing >= 0 ? 1 : -1;
    const breathLift = reducedMotion ? 0 : Math.sin(t * 1.8 + phase) > 0.25 ? -1 : 0;
    const blink = !reducedMotion && Math.sin(t * 1.3 + phase * 3) > 0.95;
    const earTwitch = !reducedMotion && (Math.sin(t * 3.1 + phase * 2) > 0.92 || reactions.reindeer > 0);
    const fur = scale < 0.9 ? '#a1623b' : '#854d27';
    const furHi = scale < 0.9 ? '#c28354' : '#a86738';
    const furSh = '#5c3317';
    const belly = '#d6b08a';

    const w = Math.round(22 * scale);
    const h = Math.round(10 * scale);
    const x = Math.round(cx);
    const y = Math.round(cy);

    // Snow nest shadow
    ellipse(x, y + 2, Math.round(14 * scale), Math.round(4 * scale), '#50729d', 0.42);

    // Curled body tucked in snow
    rect(x - w / 2, y - h + breathLift, w, h, fur);
    rect(x - w / 2 + 2, y - h - 1 + breathLift, w - 4, 2, furHi);
    // Warm cream chest / curled belly
    rect(x - w / 2 + 3, y - 3, w - 6, 3, belly);
    // Fawn spots
    if (scale < 0.9) {
      px(x - 3, y - h + 2 + breathLift, '#f5e6d3');
      px(x + 2, y - h + 3 + breathLift, '#f5e6d3');
      px(x + 5, y - h + 1 + breathLift, '#f5e6d3');
    }
    // Tucked hooves
    rect(x + f * (w / 2 - 4), y - 2, 4, 2, '#3b2113');
    // Fluffy tail
    rect(x - f * (w / 2 + 1), y - h + 2 + breathLift, 3, 3, '#f5e6d3');
    px(x - f * (w / 2 + 1), y - h + 4 + breathLift, furSh);

    // Neck + scarf
    const nx = x + f * Math.round(w / 2 - 4);
    const ny = y - h - Math.round(6 * scale) + breathLift;
    rect(nx - 2, ny + 3, 5, Math.round(7 * scale), fur);
    rect(nx - 3, ny + 5, 7, 3, scarf);
    rect(nx + f * 3, ny + 7, 3, 4, scarf); // scarf tail
    px(nx - 1, ny + 6, '#ffffff', 0.65);

    // Head
    const hx = nx + f * 2;
    const hy = ny;
    rect(hx - 4, hy - 2, 8, 6, fur);
    rect(hx - 3, hy - 3, 6, 2, furHi);
    // Snout
    rect(hx + f * 3, hy + 1, 4, 3, '#b88355');
    // Nose (softly glowing Rudolph red nose!)
    const noseX = hx + f * 6;
    const noseY = hy + 1;
    if (redNose) {
      const glow = 0.72 + 0.28 * Math.sin(t * 3.4);
      ellipse(noseX, noseY + 1, 5, 5, '#ef4444', 0.24 * glow);
      rect(noseX, noseY, 2, 2, '#ff3b30');
      px(noseX, noseY, '#ffc9c9');
    } else {
      rect(noseX, noseY, 2, 2, '#1c1917');
    }
    // Eye
    const eyeX = hx + f * 1;
    const eyeY = hy;
    if (blink) {
      rect(eyeX - 1, eyeY + 1, 2, 1, '#1c1917');
    } else {
      px(eyeX, eyeY, '#1c1917');
      px(eyeX, eyeY - 1, '#ffffff', 0.35);
    }
    // Ear (twitches!)
    const ey = earTwitch ? hy - 4 : hy - 2;
    rect(hx - f * 4, ey, 3, 2, furSh);
    px(hx - f * 3, ey, '#f5c2a3', 0.6);

    // Antlers (larger buck gets proud branching antlers)
    if (scale >= 0.95) {
      const ax = hx - f * 1;
      const ay = hy - 3;
      rect(ax, ay - 6, 2, 6, '#5c3317');
      rect(ax - f * 3, ay - 9, 2, 4, '#5c3317');
      rect(ax + f * 2, ay - 8, 2, 3, '#784421');
      rect(ax - f * 5, ay - 7, 2, 2, '#784421');
    } else if (scale >= 0.85) {
      rect(hx - f * 1, hy - 6, 1, 4, '#5c3317');
      rect(hx - f * 3, hy - 7, 2, 2, '#784421');
    }
  }

  function drawReindeerArea(t) {
    // Small festive wooden signpost behind reindeer
    const pxPost = 468;
    rect(pxPost, 198, 3, 22, '#5c341d');
    rect(pxPost - 8, 200, 18, 5, '#7c4728');
    rect(pxPost - 8, 199, 18, 2, '#eef6ff');
    // Tiny lantern hanging off signpost
    rect(pxPost + 9, 202, 2, 3, '#292524');
    rect(pxPost + 8, 205, 4, 4, '#fbbf24');
    ellipse(pxPost + 10, 207, 7, 7, '#fbbf24', 0.16);

    // Three cozy resting reindeer
    drawRestingReindeer(448, 228, {
      scale: 1.05,
      facing: -1,
      scarf: '#dc2626',
      redNose: true,
      phase: 0.4,
      t,
    });
    drawRestingReindeer(492, 224, {
      scale: 0.94,
      facing: -1,
      scarf: '#16a34a',
      redNose: false,
      phase: 2.1,
      t,
    });
    drawRestingReindeer(475, 236, {
      scale: 0.72,
      facing: 1,
      scarf: '#f59e0b',
      redNose: false,
      phase: 3.7,
      t,
    });

    if (hoveredZone === 'reindeer') {
      rect(430, 204, 78, 1, '#fde68a', 0.7);
      rect(430, 240, 78, 1, '#fde68a', 0.7);
    }
  }

  // --- Interactive Gift Boxes under the Tree ---
  function computeGiftLayout(gifts) {
    const presets = [
      { dx: -52, dy: 2, w: 18, h: 14 },
      { dx: -26, dy: 7, w: 20, h: 16 },
      { dx: 0, dy: 9, w: 22, h: 18 },
      { dx: 27, dy: 6, w: 19, h: 15 },
      { dx: 52, dy: 1, w: 18, h: 14 },
      { dx: -38, dy: 14, w: 17, h: 13 },
      { dx: 14, dy: 15, w: 17, h: 13 },
      { dx: 40, dy: 13, w: 17, h: 13 },
    ];
    return gifts.slice(0, 8).map((gift, idx) => {
      const p = presets[idx] || {
        dx: ((idx % 5) - 2) * 26,
        dy: 4 + Math.floor(idx / 5) * 10,
        w: 18,
        h: 14,
      };
      return {
        gift,
        cx: treeCx + p.dx,
        baseY: 230 + p.dy,
        w: p.w,
        h: p.h,
      };
    });
  }

  function drawGifts(t) {
    for (let i = 0; i < giftLayout.length; i++) {
      const item = giftLayout[i];
      const pal = GIFT_PALETTES[item.gift.boxStyle] || GIFT_PALETTES.ruby;
      const isHover = hoveredGiftId === item.gift.id;
      const pop = giftPop[item.gift.id] || 0;
      const lift = isHover ? -2 : 0;
      const x = Math.round(item.cx - item.w / 2);
      const y = Math.round(item.baseY - item.h + lift);
      const w = item.w;
      const h = item.h;

      // Ground shadow
      ellipse(item.cx, item.baseY + 2, w / 2 + 2, 3, '#3c5577', 0.45);

      // Soft invitation glow when hovered
      if (isHover) {
        ellipse(item.cx, y + h / 2, w / 2 + 6, h / 2 + 5, '#fef08a', 0.25);
      }

      // Box body
      rect(x, y + 3, w, h - 3, pal.base);
      rect(x, y + 3, 2, h - 3, pal.hi);
      rect(x + w - 2, y + 3, 2, h - 3, pal.sh);
      rect(x, y + h - 1, w, 1, pal.sh);

      // Vertical ribbon
      const rx = Math.round(item.cx - 2);
      rect(rx, y + 3, 4, h - 3, pal.ribbon);
      rect(rx, y + 3, 1, h - 3, pal.ribbonHi);
      rect(rx + 3, y + 3, 1, h - 3, pal.ribbonSh);
      // Horizontal ribbon
      rect(x, y + Math.round(h * 0.55), w, 2, pal.ribbon);

      // Lid (pops upward joyfully on click!)
      const lidOffset = pop > 0 ? -Math.round(Math.sin(Math.min(1, pop * 1.4) * Math.PI) * 10) : 0;
      const lidY = y + lidOffset;
      rect(x - 1, lidY, w + 2, 4, pal.hi);
      rect(x - 1, lidY + 3, w + 2, 1, pal.sh);
      rect(rx, lidY, 4, 4, pal.ribbon);
      rect(rx, lidY, 1, 4, pal.ribbonHi);

      // Cute bow on top
      rect(rx - 3, lidY - 3, 3, 3, pal.ribbon);
      rect(rx + 4, lidY - 3, 3, 3, pal.ribbon);
      px(rx - 2, lidY - 2, pal.ribbonHi);
      px(rx + 5, lidY - 2, pal.ribbonHi);
      rect(rx + 1, lidY - 2, 2, 2, pal.ribbonHi);

      // Hover crisp pixel outline
      if (isHover) {
        rect(x - 2, y - 1, w + 4, 1, '#fef08a');
        rect(x - 2, y + h, w + 4, 1, '#fef08a');
        rect(x - 2, y - 1, 1, h + 2, '#fef08a');
        rect(x + w + 1, y - 1, 1, h + 2, '#fef08a');
      }

      // Subtle invitation twinkle (or golden star marker if already opened)
      if (openedGifts.has(item.gift.id)) {
        px(item.cx + w / 2 - 1, y - 4, '#fde047');
      } else if (!reducedMotion && Math.sin(t * 2.8 + i * 1.5) > 0.72) {
        px(item.cx + (i % 2 === 0 ? -4 : 4), y - 4, '#fffbeb');
        px(item.cx + (i % 2 === 0 ? -4 : 4), y - 5, '#fef08a', 0.6);
      }
    }
  }

  function drawForegroundFraming(t) {
    // Hai cụm thông tiền cảnh đung đưa mạnh hơn tạo chiều sâu gần–xa
    const wLeft = reducedMotion ? 0 : getWindAt(12, t) * 5.8 + Math.sin(t * 2.1) * 0.9;
    const wRight = reducedMotion ? 0 : getWindAt(WORLD_W - 10, t) * 6.2 + Math.sin(t * 2.0 + 1.2) * 0.9;
    drawPineSilhouette(12, WORLD_H + 14, 62, 46, '#071b21', '#89aed1', wLeft);
    drawPineSilhouette(WORLD_W - 10, WORLD_H + 16, 66, 48, '#071b21', '#89aed1', wRight);
  }

  function drawParticles() {
    // Vệt tuyết cuốn là là mặt đất khi gió lùa qua
    for (const d of spindrift) {
      rect(Math.round(d.x), Math.round(d.y), d.len, 1, '#f0f9ff', d.life * 0.42);
    }
    // Bụi tuyết rụng ra từ cành thông khi gặp cơn gió mạnh
    for (const p of branchSnow) {
      rect(Math.round(p.x), Math.round(p.y), p.size, p.size, '#f8fafc', Math.min(1, p.life) * 0.9);
    }
    // Chimney smoke puffs
    for (const p of smoke) {
      const a = p.life * 0.45;
      ellipse(p.x, p.y, p.r, p.r * 0.85, '#cbd5e1', a);
      px(p.x - 1, p.y - 1, '#f8fafc', a * 0.7);
    }
    // Reindeer frost breath puffs
    for (const p of breath) {
      rect(Math.round(p.x), Math.round(p.y), p.r, p.r, '#e0f2fe', p.life * 0.65);
    }
    // Falling snow (3 layers)
    for (const s of snow) {
      rect(Math.round(s.x), Math.round(s.y), s.size, s.size, '#f0f8ff', s.alpha);
    }
    // Gift confetti burst
    for (const c of confetti) {
      rect(Math.round(c.x), Math.round(c.y), 2, 2, c.color, Math.min(1, c.life * 1.4));
    }
    // Tree twinkle sparkles
    for (const sp of sparkles) {
      rect(Math.round(sp.x), Math.round(sp.y), 1, 1, '#fffbeb', sp.life);
      if (sp.life > 0.5) {
        px(sp.x - 1, sp.y, '#fde047', sp.life * 0.6);
        px(sp.x + 1, sp.y, '#fde047', sp.life * 0.6);
      }
    }
  }

  function drawSpeechBubble() {
    if (!speechBubble) return;
    const alpha = Math.min(1, speechBubble.timer * 2.5, (speechBubble.maxTimer - speechBubble.timer) * 4 + 0.2);
    b.save();
    b.globalAlpha = clamp(alpha, 0, 1);
    b.font = '10px "Nunito", sans-serif';
    const textW = Math.ceil(b.measureText(speechBubble.text).width);
    const padX = 6;
    const bw = textW + padX * 2;
    const bh = 18;
    const bx = clamp(Math.round(speechBubble.x - bw / 2), 8, WORLD_W - bw - 8);
    const by = Math.max(8, Math.round(speechBubble.y - bh - 6));

    // Pixel bordered warm parchment bubble
    rect(bx - 1, by, bw + 2, bh, '#2b1c14');
    rect(bx, by - 1, bw, bh + 2, '#2b1c14');
    rect(bx, by, bw, bh, '#fdf6e7');
    rect(bx + 1, by + 1, bw - 2, 1, '#fffdf7');
    // Tail triangle
    const tailX = clamp(Math.round(speechBubble.x), bx + 6, bx + bw - 6);
    rect(tailX - 2, by + bh, 5, 2, '#2b1c14');
    rect(tailX - 1, by + bh, 3, 2, '#fdf6e7');
    rect(tailX - 1, by + bh + 2, 2, 2, '#2b1c14');
    px(tailX, by + bh + 2, '#fdf6e7');

    b.fillStyle = '#2b1c14';
    b.textBaseline = 'middle';
    b.fillText(speechBubble.text, bx + padX, by + bh / 2 + 0.5);
    b.restore();
  }

  function showQuote(zone, x, y) {
    const list = config.characterQuotes?.[zone];
    if (!list || !list.length) return;
    let text;
    if (zone === 'tree') {
      text = list[treeModeIdx % list.length];
    } else {
      text = list[quoteIdx[zone] % list.length];
      quoteIdx[zone] = (quoteIdx[zone] + 1) % list.length;
    }
    speechBubble = { x, y, text, timer: 3.1, maxTimer: 3.1 };
  }

  function spawnConfetti(cx, cy, count = 22) {
    const cols = ['#fde047', '#ef4444', '#22c55e', '#38bdf8', '#f472b6', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * (0.15 + Math.random() * 0.7);
      const spd = 28 + Math.random() * 52;
      confetti.push({
        x: cx + (Math.random() - 0.5) * 10,
        y: cy - 6,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.9 + Math.random() * 0.6,
        color: cols[i % cols.length],
      });
    }
  }

  function spawnTreeSparkles(count = 16) {
    for (let i = 0; i < count; i++) {
      sparkles.push({
        x: treeCx + (Math.random() - 0.5) * 86,
        y: 65 + Math.random() * 140,
        vy: -8 - Math.random() * 14,
        life: 0.6 + Math.random() * 0.7,
      });
    }
  }

  // --- Update Simulation ---
  function update(dt) {
    time += dt;
    if (treeFlash > 0) treeFlash = Math.max(0, treeFlash - dt * 1.9);
    for (const k of Object.keys(reactions)) {
      if (reactions[k] > 0) reactions[k] = Math.max(0, reactions[k] - dt * 1.8);
    }
    for (const id of Object.keys(giftPop)) {
      giftPop[id] = Math.max(0, giftPop[id] - dt * 1.5);
      if (giftPop[id] === 0) delete giftPop[id];
    }

    // Cập nhật cơn gió gọi bằng thao tác chạm
    if (manualGust.active) {
      manualGust.x += dt * 150;
      manualGust.strength = Math.max(0.2, manualGust.strength - dt * 0.08);
      if (manualGust.x > WORLD_W + 140) {
        manualGust.active = false;
      }
    }

    // Sao băng pixel thi thoảng xẹt qua trời
    if (!reducedMotion) {
      if (shootingStar) {
        shootingStar.x += shootingStar.vx * dt;
        shootingStar.y += shootingStar.vy * dt;
        shootingStar.life -= dt;
        if (shootingStar.life <= 0) shootingStar = null;
      } else {
        shootingStarTimer -= dt;
        if (shootingStarTimer <= 0) {
          shootingStarTimer = 12 + Math.random() * 6;
          shootingStar = {
            x: 80 + Math.random() * 260,
            y: 16 + Math.random() * 44,
            vx: 145 + Math.random() * 45,
            vy: 56 + Math.random() * 18,
            life: 1.05,
            maxLife: 1.05,
          };
        }
      }
    }

    // Smoke puffs from cabin chimney (bent dynamically by wind)
    smokeTimer -= dt;
    if (smokeTimer <= 0) {
      smokeTimer = 0.5;
      smoke.push({ x: 69, y: 85, vx: 6 + Math.random() * 4, vy: -12 - Math.random() * 4, r: 3, life: 1 });
    }
    for (let i = smoke.length - 1; i >= 0; i--) {
      const p = smoke[i];
      const w = getWindAt(p.x, time);
      p.x += (p.vx + w * 18) * dt + Math.sin(time * 1.6 + i) * 1.5 * dt;
      p.y += p.vy * dt;
      p.r += dt * 2.2;
      p.life -= dt * 0.28;
      if (p.life <= 0) smoke.splice(i, 1);
    }

    // Bụi tuyết rụng khỏi cành thông khi gặp cơn gió mạnh
    if (!reducedMotion) {
      branchSnowTimer -= dt;
      if (branchSnowTimer <= 0 && branchSnow.length < 45) {
        branchSnowTimer = 0.14;
        for (let i = 0; i < midPines.length; i++) {
          if (gustCooldown[i] > 0) {
            gustCooldown[i] = Math.max(0, gustCooldown[i] - 0.14);
            continue;
          }
          const p = midPines[i];
          const w = getWindAt(p.x, time);
          if (w > 0.62 && Math.random() < 0.35) {
            gustCooldown[i] = 1.6 + Math.random() * 1.4;
            branchSnow.push({
              x: p.x + (Math.random() - 0.5) * p.w * 0.55,
              y: p.baseY - p.h * (0.45 + Math.random() * 0.38),
              vx: 20 + w * 22 + Math.random() * 10,
              vy: 14 + Math.random() * 14,
              size: Math.random() > 0.72 ? 2 : 1,
              life: 0.9 + Math.random() * 0.55,
            });
          }
        }
      }
    }
    for (let i = branchSnow.length - 1; i >= 0; i--) {
      const p = branchSnow[i];
      p.x += (p.vx + getWindAt(p.x, time) * 8) * dt;
      p.y += p.vy * dt;
      p.life -= dt * 0.85;
      if (p.life <= 0 || p.y > WORLD_H) branchSnow.splice(i, 1);
    }

    // Vệt tuyết cuốn là là mặt đất khi có gió lùa
    if (!reducedMotion) {
      spindriftTimer -= dt;
      const sampleWind = getWindAt(WORLD_W * 0.4, time);
      if (spindriftTimer <= 0 && spindrift.length < 18 && sampleWind > 0.45) {
        spindriftTimer = 0.25;
        spindrift.push({
          x: Math.random() * (WORLD_W * 0.85),
          y: 208 + Math.random() * 48,
          vx: 44 + sampleWind * 42 + Math.random() * 20,
          len: 6 + Math.floor(Math.random() * 10),
          life: 0.8 + Math.random() * 0.5,
        });
      }
    }
    for (let i = spindrift.length - 1; i >= 0; i--) {
      const d = spindrift[i];
      d.x += d.vx * dt;
      d.life -= dt * 0.78;
      if (d.life <= 0 || d.x > WORLD_W + 16) spindrift.splice(i, 1);
    }

    // Frosty reindeer breath puffs
    breathTimer -= dt;
    if (breathTimer <= 0 && !reducedMotion) {
      breathTimer = 2.6;
      breath.push({ x: 432, y: 215, vx: -8, vy: -6, r: 2, life: 1 });
      breath.push({ x: 477, y: 211, vx: -7, vy: -5, r: 1, life: 0.85 });
    }
    for (let i = breath.length - 1; i >= 0; i--) {
      const p = breath[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt * 0.7;
      if (p.life <= 0) breath.splice(i, 1);
    }

    // Falling snow (3 layers, tilted & accelerated smoothly by wind field)
    const motionScale = reducedMotion ? 0.25 : 1;
    for (const s of snow) {
      const w = getWindAt(s.x, time);
      const layerMul = s.layer === 0 ? 0.5 : s.layer === 1 ? 0.85 : 1.25;
      s.y += s.speed * (1 + Math.max(0, w) * 0.2) * dt * motionScale;
      s.x += (Math.sin(time * s.sway + s.phase) * 5 + 5 + w * 28) * layerMul * dt * motionScale;
      if (s.y > WORLD_H + 2) {
        s.y = -2;
        s.x = Math.random() * WORLD_W;
      }
      if (s.x > WORLD_W + 2) s.x = -2;
      if (s.x < -2) s.x = WORLD_W + 2;
    }

    // Confetti & sparkles
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 88 * dt;
      c.life -= dt;
      if (c.life <= 0) confetti.splice(i, 1);
    }
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const sp = sparkles[i];
      sp.y += sp.vy * dt;
      sp.life -= dt * 0.9;
      if (sp.life <= 0) sparkles.splice(i, 1);
    }

    // Speech bubble countdown
    if (speechBubble) {
      speechBubble.timer -= dt;
      if (speechBubble.timer <= 0) speechBubble = null;
    }

    // Camera inertia / smooth zone focus
    const maxCamX = Math.max(0, WORLD_W - view.visibleWorldW);
    if (view.targetCamX !== null) {
      const target = clamp(view.targetCamX, 0, maxCamX);
      const diff = target - view.camX;
      view.camX += diff * Math.min(1, dt * 8.5);
      if (Math.abs(diff) < 0.3) {
        view.camX = target;
        view.targetCamX = null;
      }
    } else if (!pointerDown && Math.abs(view.velX) > 0.5) {
      view.camX = clamp(view.camX + view.velX * dt, 0, maxCamX);
      view.velX *= Math.pow(0.08, dt);
    } else {
      view.camX = clamp(view.camX, 0, maxCamX);
    }
  }

  // --- Layout & Transform ---
  function resize() {
    const cssW = Math.max(1, window.innerWidth);
    const cssH = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    view.cssW = cssW;
    view.cssH = cssH;
    view.dpr = dpr;
    view.isPortrait = cssW < cssH * 0.95;

    if (view.isPortrait) {
      // iPhone 11+ dọc: ưu tiên rõ nét cây thông + 5 hộp quà ở giữa, cho vuốt ngang mượt
      view.scale = Math.max(cssW / 218, cssH / 390);
      view.visibleWorldW = Math.min(WORLD_W, cssW / view.scale);
      const worldPxH = WORLD_H * view.scale;
      view.worldOffsetY = Math.round((cssH - worldPxH) * 0.52);
      if (view.camX === 0 && view.targetCamX === null) {
        view.camX = clamp(ZONE_CENTERS.center - view.visibleWorldW / 2, 0, Math.max(0, WORLD_W - view.visibleWorldW));
      }
    } else {
      // Desktop / tablet ngang: hiển thị toàn cảnh 3 vùng không viền đen
      view.scale = Math.max(cssW / WORLD_W, cssH / (WORLD_H * 1.18));
      view.visibleWorldW = Math.min(WORLD_W, cssW / view.scale);
      const worldPxH = WORLD_H * view.scale;
      view.worldOffsetY = Math.round((cssH - worldPxH) * 0.54);
      view.camX = clamp((WORLD_W - view.visibleWorldW) / 2, 0, Math.max(0, WORLD_W - view.visibleWorldW));
    }

    notifyZone();
  }

  function notifyZone() {
    if (!callbacks.onZoneChange) return;
    const center = view.camX + view.visibleWorldW / 2;
    const zone = center < 205 ? 'left' : center > 365 ? 'right' : 'center';
    callbacks.onZoneChange(zone);
  }

  function screenToWorld(clientX, clientY) {
    const rectCanvas = canvas.getBoundingClientRect();
    const sx = clientX - rectCanvas.left;
    const sy = clientY - rectCanvas.top;
    return {
      x: view.camX + sx / view.scale,
      y: (sy - view.worldOffsetY) / view.scale,
    };
  }

  function render() {
    // 1. Render toàn cảnh pixel art vào buffer 576×288
    drawDitherSky();
    drawAurora(time);
    drawStarsAndMoon(time);
    drawShootingStar();
    drawMountains();
    drawForest(time);
    drawSnowGround(time);
    drawCabin(time);
    drawCenterTree(time);
    drawElvesWorkshop(time);
    drawReindeerArea(time);
    drawGifts(time);
    drawEnvironmentProps(time);
    drawForegroundFraming(time);
    drawParticles();
    drawSpeechBubble();

    // 2. Đổ buffer lên canvas hiển thị với màu nối liền trên/dưới (không viền đen!)
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    // Extended seamless sky top & snow bottom for tall portrait iPhone screens
    if (view.worldOffsetY > 0) {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, view.worldOffsetY + 2);
      skyGrad.addColorStop(0, '#040813');
      skyGrad.addColorStop(1, '#070c1c');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, view.cssW, view.worldOffsetY + 2);

      // Keep upper sky alive with gentle twinkling stars on tall phones
      for (const s of extStars) {
        const pulse = reducedMotion
          ? 0.75
          : 0.3 + 0.65 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.globalAlpha = pulse;
        ctx.fillStyle = '#e2e8f0';
        const sx = Math.round(s.fx * view.cssW);
        const sy = Math.round(s.fy * (view.worldOffsetY - 4));
        const pxSize = Math.max(2, Math.round(s.size * view.scale * 0.75));
        ctx.fillRect(sx, sy, pxSize, pxSize);
      }
      ctx.globalAlpha = 1;
    }
    const bottomY = view.worldOffsetY + WORLD_H * view.scale;
    if (bottomY < view.cssH) {
      const snowGrad = ctx.createLinearGradient(0, bottomY - 2, 0, view.cssH);
      snowGrad.addColorStop(0, '#9bb6d9');
      snowGrad.addColorStop(1, '#7c9bc4');
      ctx.fillStyle = snowGrad;
      ctx.fillRect(0, bottomY - 2, view.cssW, view.cssH - bottomY + 4);
    }

    const srcX = Math.max(0, view.camX);
    const srcW = Math.min(WORLD_W - srcX, view.visibleWorldW);
    ctx.drawImage(
      buffer,
      srcX,
      0,
      srcW,
      WORLD_H,
      0,
      view.worldOffsetY,
      srcW * view.scale,
      WORLD_H * view.scale,
    );
  }

  function loop(ts) {
    if (destroyed) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  // --- Hit Testing (mở rộng vùng chạm trên điện thoại ≥ 44px) ---
  function hitTest(wx, wy) {
    const padWorld = view.isPortrait ? Math.max(6, 18 / view.scale) : 4;

    // Gifts first (highest priority)
    for (let i = giftLayout.length - 1; i >= 0; i--) {
      const item = giftLayout[i];
      if (
        wx >= item.cx - item.w / 2 - padWorld &&
        wx <= item.cx + item.w / 2 + padWorld &&
        wy >= item.baseY - item.h - 4 - padWorld &&
        wy <= item.baseY + 4 + padWorld
      ) {
        return { type: 'gift', gift: item.gift, item };
      }
    }
    // Santa's cozy cabin
    if (wx >= 44 && wx <= 178 && wy >= 102 && wy <= 226) {
      return { type: 'santa' };
    }
    // Elves wrapping workshop
    if (wx >= 352 && wx <= 416 && wy >= 196 && wy <= 238) {
      return { type: 'elves' };
    }
    // Resting reindeer
    if (wx >= 426 && wx <= 516 && wy >= 198 && wy <= 242) {
      return { type: 'reindeer' };
    }
    // Centerpiece Christmas tree
    if (wx >= treeCx - 66 && wx <= treeCx + 66 && wy >= 26 && wy <= 222) {
      return { type: 'tree' };
    }
    return null;
  }

  function triggerHit(hit) {
    if (!hit) return;
    if (hit.type === 'gift') {
      openedGifts.add(hit.gift.id);
      giftPop[hit.gift.id] = 1;
      spawnConfetti(hit.item.cx, hit.item.baseY - hit.item.h / 2, 24);
      callbacks.onOpenGift?.(hit.gift);
      return;
    }
    if (hit.type === 'tree') {
      treeModeIdx = (treeModeIdx + 1) % TREE_MODES.length;
      treeFlash = 1;
      spawnTreeSparkles(22);
      showQuote('tree', treeCx, 48);
      return;
    }
    if (hit.type === 'santa') {
      reactions.santa = 1;
      showQuote('santa', 108, 134);
      return;
    }
    if (hit.type === 'reindeer') {
      reactions.reindeer = 1;
      showQuote('reindeer', 468, 198);
      return;
    }
    if (hit.type === 'elves') {
      reactions.elves = 1;
      spawnConfetti(384, 210, 14);
      showQuote('elves', 384, 196);
    }
  }

  // --- Pointer Events (Tap + Horizontal Pan on mobile) ---
  function onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    pointerDown = true;
    pointerId = e.pointerId;
    downX = e.clientX;
    downY = e.clientY;
    lastDragX = e.clientX;
    lastDragTs = performance.now();
    dragDist = 0;
    view.velX = 0;
    view.targetCamX = null;
    canvas.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e) {
    if (pointerDown && e.pointerId === pointerId) {
      const dx = e.clientX - lastDragX;
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastDragTs) / 1000);
      dragDist += Math.abs(e.clientX - lastDragX) + Math.abs(e.clientY - downY) * 0.05;
      lastDragX = e.clientX;
      lastDragTs = now;

      const maxCamX = Math.max(0, WORLD_W - view.visibleWorldW);
      if (maxCamX > 0.5) {
        view.camX = clamp(view.camX - dx / view.scale, 0, maxCamX);
        view.velX = (-dx / view.scale) / dt;
        notifyZone();
      }
      return;
    }

    // Hover feedback for mouse users
    const pt = screenToWorld(e.clientX, e.clientY);
    const hit = hitTest(pt.x, pt.y);
    hoveredGiftId = hit?.type === 'gift' ? hit.gift.id : null;
    hoveredZone = hit && hit.type !== 'gift' ? hit.type : null;
    canvas.style.cursor = hit ? 'pointer' : view.visibleWorldW < WORLD_W - 1 ? 'grab' : 'default';
  }

  function onPointerUp(e) {
    if (!pointerDown || e.pointerId !== pointerId) return;
    pointerDown = false;
    pointerId = null;
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (moved < 9 && dragDist < 12) {
      const pt = screenToWorld(e.clientX, e.clientY);
      const hit = hitTest(pt.x, pt.y);
      if (hit) triggerHit(hit);
      else triggerGust(pt.x);
    }
    notifyZone();
  }

  function onPointerCancel() {
    pointerDown = false;
    pointerId = null;
  }

  // --- Public API ---
  function focusZone(zone) {
    const cx = ZONE_CENTERS[zone] ?? ZONE_CENTERS.center;
    view.velX = 0;
    view.targetCamX = cx - view.visibleWorldW / 2;
    callbacks.onZoneChange?.(zone);
  }

  function openGiftVisual(giftId) {
    const item = giftLayout.find((g) => g.gift.id === giftId);
    if (!item) return;
    openedGifts.add(giftId);
    giftPop[giftId] = 1;
    spawnConfetti(item.cx, item.baseY - item.h / 2, 22);
    if (view.isPortrait) focusZone('center');
  }

  function cycleTreeMode() {
    treeModeIdx = (treeModeIdx + 1) % TREE_MODES.length;
    treeFlash = 1;
    spawnTreeSparkles(22);
    showQuote('tree', treeCx, 48);
    return TREE_MODES[treeModeIdx].name;
  }

  // Init
  resize();
  window.addEventListener('resize', resize);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerCancel);
  rafId = requestAnimationFrame(loop);

  return {
    focusZone,
    openGiftVisual,
    cycleTreeMode,
    getState: () => ({
      treeMode: TREE_MODES[treeModeIdx].name,
      openedCount: openedGifts.size,
      totalGifts: giftLayout.length,
      isPortrait: view.isPortrait,
    }),
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
    },
  };
}
