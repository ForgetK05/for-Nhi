/**
 * 2D Pixel Art Christmas Night Finale (Clear Starry Sky + Aurora Borealis +
 * Joyful Animated Characters + Home Alone Mansion) + Snow Curtain Transition
 * + Multi-Burst 2D Pixel Fireworks & 8-bit Web Audio Chime.
 *
 * Rendered strictly on a low-res integer pixel grid (180×320) using fillRect
 * so every upscaled pixel stays razor sharp with `image-rendering: pixelated`.
 */

export const SCENE_WIDTH = 180;
export const SCENE_HEIGHT = 320;

const FIREWORK_COLORS = [
  '#FCE078', '#FFFFFF', '#D93829', '#34D399', '#60A5FA', '#FB923C', '#F472B6',
];

const BULB_COLORS = ['#D93829', '#FCE078', '#4ADE80', '#60A5FA'];

let activeOverlayCancel = null;

function claimOverlayCanvas() {
  if (typeof activeOverlayCancel === 'function') {
    activeOverlayCancel();
    activeOverlayCancel = null;
  }
}

export function createFlakes(count, width = SCENE_WIDTH, height = SCENE_HEIGHT, seed = 1990) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
  const flakes = [];
  for (let i = 0; i < count; i += 1) {
    const depth = rand();
    const size = depth < 0.52 ? 1 : depth < 0.85 ? 2 : 3;
    flakes.push({
      x: rand() * width,
      y: rand() * height,
      size,
      vy: 14 + depth * 32,
      vx: (rand() - 0.5) * 10,
      phase: rand() * Math.PI * 2,
      alpha: 0.45 + depth * 0.5,
    });
  }
  return flakes;
}

export function createFireworkParticles(originX, originY, count = 64, seed = 1225) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
  const particles = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.28;
    const speed = 28 + rand() * 88;
    particles.push({
      x: originX,
      y: originY,
      prevX: originX,
      prevY: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 12,
      color: FIREWORK_COLORS[Math.floor(rand() * FIREWORK_COLORS.length)],
      size: rand() < 0.35 ? 3 : rand() < 0.78 ? 2 : 1,
      life: 0,
      maxLife: 0.65 + rand() * 0.75,
    });
  }
  return particles;
}

export function createCelebrationProps(originX = 90, originY = 148, count = 10, seed = 777) {
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
  const props = [];
  for (let i = 0; i < count; i += 1) {
    const spread = (i / Math.max(1, count - 1) - 0.5) * 1.45;
    props.push({
      kind: i % 2 === 0 ? 'candy' : 'star',
      x: originX + (rand() - 0.5) * 18,
      y: originY,
      vx: Math.sin(spread) * (42 + rand() * 34),
      vy: -(68 + rand() * 44),
      rot: rand() * Math.PI * 2,
      vrot: (rand() - 0.5) * 7,
      life: 0,
      maxLife: 1.45 + rand() * 0.4,
    });
  }
  return props;
}

function drawCandyCaneProp(ctx, x, y, flip) {
  const dir = flip ? -1 : 1;
  px(ctx, x, y, 2, 7, '#FFFFFF');
  px(ctx, x, y + 1, 2, 1, '#D93829');
  px(ctx, x, y + 3, 2, 1, '#D93829');
  px(ctx, x, y + 5, 2, 1, '#D93829');
  px(ctx, x + dir * 2, y - 1, 2, 2, '#D93829');
  px(ctx, x + dir * 3, y + 1, 1, 2, '#FFFFFF');
}

function drawPixelStarProp(ctx, x, y) {
  px(ctx, x, y - 2, 1, 5, '#FCE078');
  px(ctx, x - 2, y, 5, 1, '#FCE078');
  px(ctx, x - 1, y - 1, 3, 3, '#FFF7C2');
  px(ctx, x, y, 1, 1, '#FFFFFF');
}

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawPixelCircle(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let dy = -r; dy <= r; dy += 1) {
    const span = Math.floor(Math.sqrt(r * r - dy * dy));
    ctx.fillRect(cx - span, cy + dy, span * 2 + 1, 1);
  }
}

function drawPineTree(ctx, cx, baseY, height, colorDark, colorMid, snowColor) {
  px(ctx, cx - 2, baseY - 5, 4, 6, '#3B2218');
  const tiers = Math.max(3, Math.floor(height / 11));
  for (let t = 0; t < tiers; t += 1) {
    const progress = t / tiers;
    const tierY = baseY - 5 - Math.floor(t * (height / (tiers + 0.35)));
    const halfW = Math.max(3, Math.round((height * 0.34) * (1 - progress * 0.68)));
    const tierH = Math.max(7, Math.round(height / tiers) + 3);
    for (let row = 0; row < tierH; row += 1) {
      const rw = Math.max(1, Math.round(halfW * (row / tierH)));
      const col = row % 2 === 0 ? colorDark : colorMid;
      px(ctx, cx - rw, tierY - tierH + row, rw * 2 + 1, 1, col);
      if (row <= 2 && row < tierH - 2) {
        px(ctx, cx - rw, tierY - tierH + row, Math.max(1, Math.floor(rw * 0.9)), 1, snowColor);
        if (row === 1 && rw > 2) {
          px(ctx, cx + 1, tierY - tierH + row, Math.max(1, rw - 1), 1, '#CFE2F5');
        }
      }
    }
  }
  px(ctx, cx, baseY - height - 2, 1, 3, snowColor);
}

const STARS = [
  [14, 34, 1], [32, 46, 3], [52, 28, 1], [74, 42, 1], [96, 30, 3],
  [118, 48, 1], [164, 36, 1], [22, 74, 1], [44, 88, 1], [66, 68, 3],
  [88, 80, 1], [110, 66, 1], [168, 88, 3], [12, 108, 1], [36, 122, 3],
  [58, 114, 1], [124, 108, 1], [156, 118, 1], [26, 148, 1], [48, 162, 1],
  [136, 146, 1], [166, 152, 1], [18, 174, 1], [152, 172, 1], [82, 156, 1],
  [104, 144, 1], [68, 134, 1], [128, 128, 1],
];

function drawTopGarland(ctx, t) {
  for (let x = 0; x < SCENE_WIDTH; x += 1) {
    const wave = Math.sin((x / SCENE_WIDTH) * Math.PI * 3);
    const gy = 14 + Math.round(Math.abs(wave) * 9);
    px(ctx, x, gy - 2, 1, 5, x % 3 === 0 ? '#133629' : '#235C42');
    if (x % 5 === 0) px(ctx, x, gy + 3, 2, 2, '#1A4B37');
    if (x % 7 === 0) px(ctx, x, gy - 3, 2, 1, '#CFE2F5');
  }

  const step = 12;
  const phaseIdx = Math.floor(t * 2.2);
  for (let x = 6, idx = 0; x < SCENE_WIDTH - 4; x += step, idx += 1) {
    const wave = Math.sin((x / SCENE_WIDTH) * Math.PI * 3);
    const gy = 18 + Math.round(Math.abs(wave) * 9);
    const col = BULB_COLORS[(idx + phaseIdx) % BULB_COLORS.length];
    px(ctx, x, gy - 1, 1, 2, '#1C1917');
    px(ctx, x - 1, gy + 1, 4, 4, `${col}55`);
    px(ctx, x, gy + 1, 2, 2, col);
    px(ctx, x, gy + 1, 1, 1, '#FFFFFF');
  }
}

/**
 * Animated 16-Bit Pixel Christmas Eve Opening Stage:
 * Clear dark starry sky (top third kept clean for greeting copy), subtle mid-sky
 * aurora shimmer, glowing centerpiece Christmas tree with tinsel, ornaments,
 * gifts & flaring star topper, falling snow, and top fairy-light garland.
 */
export class PixelOpeningScene {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.canvas.width = SCENE_WIDTH;
    this.canvas.height = SCENE_HEIGHT;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;

    this.flakes = createFlakes(42, SCENE_WIDTH, SCENE_HEIGHT, 1224);
    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;
    this.flashStrength = 0;
    this.active = false;
    this.reducedMotion = Boolean(options.reduceMotion);

    this._onVisibility = () => {
      if (document.hidden && this.rafId !== null) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      } else if (!document.hidden && this.active && !this.reducedMotion && this.rafId === null) {
        this.lastTime = performance.now();
        this.rafId = window.requestAnimationFrame((t) => this._tick(t));
      }
    };
  }

  start() {
    this.active = true;
    this._render(this.elapsed);
    if (this.reducedMotion || this.rafId !== null) return;
    document.addEventListener('visibilitychange', this._onVisibility);
    this.lastTime = performance.now();
    this.rafId = window.requestAnimationFrame((t) => this._tick(t));
  }

  stop() {
    this.active = false;
    document.removeEventListener('visibilitychange', this._onVisibility);
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  triggerStarFlash() {
    this.flashStrength = 1;
    this._render(this.elapsed);
  }

  _tick(now) {
    if (!this.active) return;
    this.rafId = window.requestAnimationFrame((t) => this._tick(t));
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += dt;

    if (this.flashStrength > 0) {
      this.flashStrength = Math.max(0, this.flashStrength - dt * 2.1);
    }

    for (let i = 0; i < this.flakes.length; i += 1) {
      const f = this.flakes[i];
      f.y += f.vy * dt * 0.72;
      f.x += (f.vx + Math.sin(this.elapsed * 1.2 + f.phase) * 4) * dt;
      if (f.y > SCENE_HEIGHT + 3) {
        f.y = -3;
        f.x = (f.x + 29) % SCENE_WIDTH;
      }
      if (f.x < -3) f.x = SCENE_WIDTH + 2;
      if (f.x > SCENE_WIDTH + 3) f.x = -2;
    }

    this._render(this.elapsed);
  }

  _render(t) {
    const ctx = this.ctx;

    // 1. 5-band deep starry midnight sky with dither seams
    const bands = [
      [0, 56, '#050A16'],
      [56, 56, '#09142B'],
      [112, 54, '#0F2042'],
      [166, 58, '#172C54'],
      [224, 96, '#1E355E'],
    ];
    for (let i = 0; i < bands.length; i += 1) {
      const [y, h, col] = bands[i];
      px(ctx, 0, y, SCENE_WIDTH, h, col);
      if (i < bands.length - 1) {
        const nextCol = bands[i + 1][2];
        for (let x = 0; x < SCENE_WIDTH; x += 2) {
          px(ctx, x, y + h - 2, 1, 1, nextCol);
          px(ctx, x + 1, y + h - 1, 1, 1, nextCol);
        }
      }
    }

    // Subtle mid-sky emerald/cyan shimmer (keeps top third dark for high-contrast greeting)
    for (let x = 0; x < SCENE_WIDTH; x += 2) {
      const base = 138 + Math.round(Math.sin(x * 0.05 + t * 0.75) * 6);
      const bandH = 16 + Math.round(Math.cos(x * 0.08 - t * 0.9) * 5);
      for (let dy = 0; dy < bandH; dy += 2) {
        if (((x + dy + Math.floor(t * 5)) & 3) === 0) continue;
        const k = dy / bandH;
        const col =
          k < 0.35
            ? 'rgba(52, 211, 153, 0.22)'
            : k < 0.7
              ? 'rgba(34, 211, 238, 0.16)'
              : 'rgba(167, 139, 250, 0.10)';
        px(ctx, x, base - dy, 2, 2, col);
      }
    }

    // 2. Crisp twinkling stars
    for (let i = 0; i < STARS.length; i += 1) {
      const [sx, sy, kind] = STARS[i];
      const pulse = Math.sin(t * (1.6 + (i % 5) * 0.35) + i * 1.7);
      if (kind === 3 && pulse > -0.1) {
        const bright = pulse > 0.45 ? '#FFFBEB' : '#C2D6E8';
        px(ctx, sx, sy, 1, 1, '#FFFFFF');
        px(ctx, sx - 1, sy, 1, 1, bright);
        px(ctx, sx + 1, sy, 1, 1, bright);
        px(ctx, sx, sy - 1, 1, 1, bright);
        px(ctx, sx, sy + 1, 1, 1, bright);
      } else {
        const dim = pulse > 0.2 ? '#E6F0FA' : pulse > -0.4 ? '#8EAAD0' : '#4E6790';
        px(ctx, sx, sy, 1, 1, dim);
      }
    }

    // Warm dithered aura behind centerpiece tree (90, 178)
    for (let dy = -56; dy <= 56; dy += 2) {
      for (let dx = -44; dx <= 44; dx += 2) {
        const norm = (dx * dx) / (44 * 44) + (dy * dy) / (56 * 56);
        if (norm < 1 && ((dx + dy) & 2) === 0) {
          const alpha = (1 - norm) * 0.16 + this.flashStrength * (1 - norm) * 0.12;
          px(ctx, 90 + dx, 178 + dy, 2, 2, `rgba(252,224,120,${alpha.toFixed(3)})`);
        }
      }
    }

    // 3. Far rolling snowy hill + framing dark distant pines
    for (let x = 0; x < SCENE_WIDTH; x += 1) {
      const hillY = 228 - Math.round(Math.sin(x * 0.036 + 0.3) * 6 + Math.cos(x * 0.07) * 2);
      px(ctx, x, hillY, 1, 30, '#1B2F52');
      if (x % 3 !== 0) px(ctx, x, hillY, 1, 2, '#5F7FA8');
    }
    drawPineTree(ctx, 22, 240, 48, '#0D2622', '#173B33', '#B8CFE6');
    drawPineTree(ctx, 158, 242, 46, '#0D2622', '#173B33', '#B8CFE6');

    // 4. Foreground snow bank fading to deep navy-slate shadow for crisp bottom CTA contrast
    for (let x = 0; x < SCENE_WIDTH; x += 1) {
      const snowTop = 236 + Math.round(Math.sin(x * 0.035 + 1.1) * 4);
      px(ctx, x, snowTop, 1, SCENE_HEIGHT - snowTop, '#182848');
      px(ctx, x, snowTop, 1, 3, '#E8F3FF');
      px(ctx, x, snowTop + 3, 1, 5, '#B8CFE8');
      px(ctx, x, snowTop + 8, 1, 7, '#587299');
      px(ctx, x, snowTop + 15, 1, 8, '#283E66');
      px(ctx, x, snowTop + 23, 1, SCENE_HEIGHT - (snowTop + 23), '#0D172E');
    }
    // Dither seam between mid-shadow snow & deep CTA backdrop
    for (let x = 0; x < SCENE_WIDTH; x += 2) {
      px(ctx, x, 258, 1, 1, '#0D172E');
      px(ctx, x + 1, 257, 1, 1, '#283E66');
    }

    // 5. Centerpiece glowing 16-bit Christmas tree
    this._drawCenterTree(ctx, 90, 236, t);

    // Subtle ground snow glints flanking the tree
    const glints = [[46, 242], [132, 240], [34, 249], [146, 248]];
    for (let i = 0; i < glints.length; i += 1) {
      if (Math.sin(t * 3.8 + i * 1.9) > 0.42) {
        const [gx, gy] = glints[i];
        px(ctx, gx, gy, 1, 1, '#FFFBEB');
        px(ctx, gx - 1, gy, 1, 1, '#FCE078');
        px(ctx, gx + 1, gy, 1, 1, '#FCE078');
        px(ctx, gx, gy - 1, 1, 1, '#FCE078');
        px(ctx, gx, gy + 1, 1, 1, '#FCE078');
      }
    }

    // 6. Top pine garland & twinkling fairy lights (matches finale)
    drawTopGarland(ctx, t);

    // 7. Gentle multi-layer falling snow
    for (let i = 0; i < this.flakes.length; i += 1) {
      const f = this.flakes[i];
      ctx.fillStyle = `rgba(244, 250, 255, ${f.alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
    }
  }

  _drawCenterTree(ctx, cx, baseY, t) {
    // Soft tree shadow on snow
    px(ctx, cx - 28, baseY - 1, 56, 3, 'rgba(13, 23, 46, 0.55)');

    // Sturdy wood trunk
    px(ctx, cx - 5, baseY - 12, 10, 12, '#3B2218');
    px(ctx, cx - 3, baseY - 12, 4, 12, '#5C3317');

    // Multi-tier snow-dusted 16-bit pine (~98px tall from baseY)
    const tiers = [
      { y: baseY - 11, halfW: 31, h: 18 },
      { y: baseY - 24, halfW: 27, h: 18 },
      { y: baseY - 38, halfW: 23, h: 17 },
      { y: baseY - 52, halfW: 19, h: 17 },
      { y: baseY - 66, halfW: 15, h: 16 },
      { y: baseY - 79, halfW: 11, h: 15 },
      { y: baseY - 90, halfW: 7, h: 12 },
    ];
    for (let ti = 0; ti < tiers.length; ti += 1) {
      const tier = tiers[ti];
      for (let row = 0; row < tier.h; row += 1) {
        const progress = row / tier.h;
        const rw = Math.max(1, Math.round(tier.halfW * progress));
        const y = tier.y - tier.h + row;
        const col = row % 3 === 0 ? '#0D3324' : row % 2 === 0 ? '#1A5A3E' : '#27724F';
        px(ctx, cx - rw, y, rw * 2 + 1, 1, col);
        // Darker right shade for crisp 16-bit volume
        if (rw > 3) {
          px(ctx, cx + Math.floor(rw * 0.45), y, Math.ceil(rw * 0.55), 1, '#0D3324');
        }
        // Snow-dusted tips on bottom scalloped edge
        if (row === tier.h - 2 && rw > 2) {
          for (let sx = -rw; sx <= rw; sx += 4) {
            px(ctx, cx + sx, y, 2, 1, '#E8F3FF');
            px(ctx, cx + sx, y + 1, 1, 1, '#C2D6E8');
          }
        }
      }
    }

    // Golden pixel tinsel swags draped across tiers
    const swags = [
      { y: baseY - 74, w: 9 },
      { y: baseY - 58, w: 14 },
      { y: baseY - 41, w: 19 },
      { y: baseY - 24, w: 24 },
    ];
    for (let s = 0; s < swags.length; s += 1) {
      const sw = swags[s];
      for (let dx = -sw.w; dx <= sw.w; dx += 1) {
        const k = dx / sw.w;
        const curve = Math.round((1 - k * k) * 3 + k * 2);
        const col = Math.abs(dx) % 2 === 0 ? '#FCE078' : '#E8A838';
        px(ctx, cx + dx, sw.y + curve, 1, 1, col);
      }
    }

    // 18 twinkling colorful pixel ornaments
    const ornaments = [
      [cx - 2, baseY - 82], [cx + 4, baseY - 76],
      [cx - 6, baseY - 68], [cx + 2, baseY - 66], [cx + 8, baseY - 61],
      [cx - 10, baseY - 53], [cx - 1, baseY - 51], [cx + 9, baseY - 48],
      [cx - 15, baseY - 40], [cx - 5, baseY - 39], [cx + 5, baseY - 38], [cx + 15, baseY - 35],
      [cx - 18, baseY - 26], [cx - 8, baseY - 24], [cx + 2, baseY - 23], [cx + 12, baseY - 22], [cx + 20, baseY - 19],
      [cx - 22, baseY - 14],
    ];
    for (let i = 0; i < ornaments.length; i += 1) {
      const [ox, oy] = ornaments[i];
      const glow = Math.sin(t * 2.9 + i * 1.15);
      const on = glow > -0.35;
      const col = on ? BULB_COLORS[i % BULB_COLORS.length] : '#5B667A';
      if (on) {
        px(ctx, ox - 1, oy, 4, 2, `${col}44`);
        px(ctx, ox, oy - 1, 2, 4, `${col}44`);
      }
      px(ctx, ox, oy, 2, 2, col);
      if (on && glow > 0.35) {
        px(ctx, ox, oy, 1, 1, '#FFFFFF');
      }
    }

    // 3 wrapped pixel gift boxes tucked under the tree
    // Left crimson box
    px(ctx, cx - 22, baseY - 9, 11, 9, '#D93829');
    px(ctx, cx - 18, baseY - 9, 3, 9, '#FCE078');
    px(ctx, cx - 22, baseY - 5, 11, 2, '#FCE078');
    px(ctx, cx - 19, baseY - 11, 5, 2, '#FCE078');
    // Center gold box
    px(ctx, cx - 4, baseY - 7, 9, 7, '#E8A838');
    px(ctx, cx - 1, baseY - 7, 2, 7, '#D93829');
    px(ctx, cx - 4, baseY - 4, 9, 1, '#D93829');
    px(ctx, cx - 2, baseY - 9, 4, 2, '#D93829');
    // Right emerald box
    px(ctx, cx + 11, baseY - 11, 12, 11, '#235C42');
    px(ctx, cx + 16, baseY - 11, 2, 11, '#F472B6');
    px(ctx, cx + 11, baseY - 6, 12, 2, '#F472B6');
    px(ctx, cx + 14, baseY - 13, 6, 2, '#F472B6');

    // Animated golden star topper at (90, 131) with exit flare
    const starY = baseY - 105;
    const pulse = Math.sin(t * 3.4);
    const flare = this.flashStrength;
    const rayLen = 4 + (pulse > 0.2 ? 1 : 0) + Math.round(flare * 10);
    const haloR = 7 + Math.round(flare * 14);

    for (let dy = -haloR; dy <= haloR; dy += 2) {
      for (let dx = -haloR; dx <= haloR; dx += 2) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= haloR * haloR) {
          const alpha = (1 - Math.sqrt(d2) / haloR) * (0.26 + flare * 0.48);
          px(ctx, cx + dx, starY + dy, 2, 2, `rgba(252,224,120,${alpha.toFixed(3)})`);
        }
      }
    }

    const rayColor = flare > 0.1 || pulse > 0 ? '#FFF7C2' : '#FCE078';
    px(ctx, cx, starY - rayLen, 1, rayLen * 2 + 1, rayColor);
    px(ctx, cx - rayLen, starY, rayLen * 2 + 1, 1, rayColor);
    if (flare > 0.15) {
      const diag = Math.round(flare * 8);
      for (let i = -diag; i <= diag; i += 1) {
        px(ctx, cx + i, starY + i, 1, 1, '#FFFBEB');
        px(ctx, cx + i, starY - i, 1, 1, '#FFFBEB');
      }
    }
    px(ctx, cx - 2, starY - 1, 5, 3, '#FCE078');
    px(ctx, cx - 1, starY - 2, 3, 5, '#FCE078');
    px(ctx, cx - 1, starY - 1, 3, 3, '#FFFFFF');
  }
}

/**
 * Animated Christmas Night 2D Pixel Art Scene:
 * Clear starry sky, waving Aurora Borealis, flying Santa sleigh, Home Alone mansion,
 * decorated tree, waving snowman, hopping reindeer & gingerbread buddy, falling snow.
 */
export class PixelFinaleScene {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.canvas.width = SCENE_WIDTH;
    this.canvas.height = SCENE_HEIGHT;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;

    this.flakes = createFlakes(56, SCENE_WIDTH, SCENE_HEIGHT, 1990);
    this.smoke = [
      { age: 0 },
      { age: 0.33 },
      { age: 0.66 },
    ];
    this.rafId = null;
    this.lastTime = 0;
    // Start at t = 4.8 so Santa & Rudolph are already gliding visibly across the aurora sky on frame 1
    this.elapsed = 4.8;
    this.active = false;
    // Controlled explicitly by SETTINGS.reduceMotion (never auto-freeze on Windows OS flag)
    this.reducedMotion = Boolean(options.reduceMotion);

    this._onVisibility = () => {
      if (document.hidden && this.rafId !== null) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      } else if (!document.hidden && this.active && !this.reducedMotion && this.rafId === null) {
        this.lastTime = performance.now();
        this.rafId = window.requestAnimationFrame((t) => this._tick(t));
      }
    };
  }

  start() {
    this.active = true;
    this._render(this.elapsed);
    if (this.reducedMotion || this.rafId !== null) return;
    document.addEventListener('visibilitychange', this._onVisibility);
    this.lastTime = performance.now();
    this.rafId = window.requestAnimationFrame((t) => this._tick(t));
  }

  stop() {
    this.active = false;
    document.removeEventListener('visibilitychange', this._onVisibility);
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _tick(now) {
    if (!this.active) return;
    this.rafId = window.requestAnimationFrame((t) => this._tick(t));
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += dt;

    for (let i = 0; i < this.flakes.length; i += 1) {
      const f = this.flakes[i];
      f.y += f.vy * dt;
      f.x += (f.vx + Math.sin(this.elapsed * 1.4 + f.phase) * 5) * dt;
      if (f.y > SCENE_HEIGHT + 3) {
        f.y = -3;
        f.x = (f.x + 37) % SCENE_WIDTH;
      }
      if (f.x < -3) f.x = SCENE_WIDTH + 2;
      if (f.x > SCENE_WIDTH + 3) f.x = -2;
    }

    for (let i = 0; i < this.smoke.length; i += 1) {
      this.smoke[i].age = (this.smoke[i].age + dt * 0.28) % 1;
    }

    this._render(this.elapsed);
  }

  _render(t) {
    const ctx = this.ctx;

    // 1. Clear deep starry midnight sky with dither seams
    const bands = [
      [0, 56, '#050A16'],
      [56, 56, '#09142B'],
      [112, 54, '#0F2042'],
      [166, 58, '#172C54'],
      [224, 96, '#1E355E'],
    ];
    for (let i = 0; i < bands.length; i += 1) {
      const [y, h, col] = bands[i];
      px(ctx, 0, y, SCENE_WIDTH, h, col);
      if (i < bands.length - 1) {
        const nextCol = bands[i + 1][2];
        for (let x = 0; x < SCENE_WIDTH; x += 2) {
          px(ctx, x, y + h - 2, 1, 1, nextCol);
          px(ctx, x + 1, y + h - 1, 1, 1, nextCol);
        }
      }
    }

    // 2. Undulating 2D Pixel Art Aurora Borealis (Northern Lights)
    this._drawAurora(ctx, t);

    // 3. Crisp twinkling stars visible through the clear aurora sky
    for (let i = 0; i < STARS.length; i += 1) {
      const [sx, sy, kind] = STARS[i];
      const pulse = Math.sin(t * (1.8 + (i % 5) * 0.4) + i * 1.7);
      if (kind === 3 && pulse > -0.1) {
        const bright = pulse > 0.45 ? '#FFFBEB' : '#C2D6E8';
        px(ctx, sx, sy, 1, 1, '#FFFFFF');
        px(ctx, sx - 1, sy, 1, 1, bright);
        px(ctx, sx + 1, sy, 1, 1, bright);
        px(ctx, sx, sy - 1, 1, 1, bright);
        px(ctx, sx, sy + 1, 1, 1, bright);
      } else {
        const dim = pulse > 0.2 ? '#E6F0FA' : pulse > -0.4 ? '#8EAAD0' : '#4E6790';
        px(ctx, sx, sy, 1, 1, dim);
      }
    }

    // 4. Luminous pixel full moon (upper right, clear of envelope holly)
    const mx = 152;
    const my = 50;
    for (let dy = -20; dy <= 20; dy += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 169 && d2 <= 360 && (dx + dy) % 2 === 0 && (dx & 1) === 0) {
          px(ctx, mx + dx, my + dy, 1, 1, d2 < 250 ? 'rgba(252,224,120,0.24)' : 'rgba(194,214,232,0.12)');
        }
      }
    }
    drawPixelCircle(ctx, mx, my, 12, '#F5D680');
    drawPixelCircle(ctx, mx - 1, my - 1, 10, '#FFF4C8');
    px(ctx, mx - 5, my - 3, 3, 3, '#EED082');
    px(ctx, mx + 3, my + 2, 4, 3, '#E8C570');
    px(ctx, mx + 2, my - 5, 2, 2, '#EED082');

    // 5. Santa sleigh & Rudolph gliding across the aurora sky!
    this._drawSantaSleigh(ctx, t);

    // 5b. Occasional delicate ambient pixel fireworks high in the aurora sky
    if (!this.reducedMotion) {
      this._drawAmbientFireworks(ctx, t);
    }

    // 6. Far rolling snowy hills behind the mansion
    for (let x = 0; x < SCENE_WIDTH; x += 1) {
      const hillY = 216 - Math.round(Math.sin(x * 0.032 + 0.5) * 10 + Math.cos(x * 0.06) * 4);
      px(ctx, x, hillY, 1, 46, '#233B63');
      if (x % 3 !== 0) px(ctx, x, hillY, 1, 2, '#6A86AD');
    }

    // 7. Distant snow-dusted pines
    drawPineTree(ctx, 18, 250, 56, '#0F2A26', '#193E36', '#C2D6E8');
    drawPineTree(ctx, 42, 244, 42, '#102C28', '#1C443B', '#D5E6F6');
    drawPineTree(ctx, 156, 248, 52, '#0F2A26', '#193E36', '#C2D6E8');
    drawPineTree(ctx, 134, 242, 38, '#102C28', '#1C443B', '#D5E6F6');

    // 8. Home Alone Red-Brick Georgian Mansion
    this._drawMansion(ctx, t);

    // 9. Front snowy yard & curved brick walkway
    for (let x = 0; x < SCENE_WIDTH; x += 1) {
      const gy = 256 + Math.round(Math.sin(x * 0.04) * 3);
      px(ctx, x, gy, 1, SCENE_HEIGHT - gy, '#C4D7EC');
      px(ctx, x, gy, 1, 3, '#EEF6FF');
      px(ctx, x, gy + 3, 1, 6, '#DCEAF8');
    }
    for (let x = 0; x < SCENE_WIDTH; x += 1) {
      const gy2 = 282 - Math.round(Math.cos(x * 0.035) * 5);
      px(ctx, x, gy2, 1, SCENE_HEIGHT - gy2, '#DCEAF7');
      px(ctx, x, gy2, 1, 3, '#F8FCFF');
    }
    for (let y = 253; y < 314; y += 1) {
      const k = (y - 253) / 61;
      const halfW = Math.round(7 + k * 11);
      const centerX = 90 + Math.round(Math.sin(k * 2.2) * 3);
      px(ctx, centerX - halfW, y, halfW * 2, 1, y % 4 === 0 ? '#6E2623' : '#8C3832');
      px(ctx, centerX - halfW - 1, y, 2, 1, '#F2F8FF');
      px(ctx, centerX + halfW - 1, y, 2, 1, '#F2F8FF');
    }

    // Two brick lamp posts (right post with signature red ribbon bow!)
    const lampXs = [74, 108];
    for (let i = 0; i < lampXs.length; i += 1) {
      const lx = lampXs[i];
      px(ctx, lx - 2, 250, 5, 16, '#6E2421');
      px(ctx, lx - 1, 250, 2, 16, '#96322D');
      px(ctx, lx - 3, 249, 7, 2, '#E8F2FC');
      const glowPulse = Math.sin(t * 2.5 + i) > 0 ? '#FFF2A6' : '#FCE078';
      px(ctx, lx - 2, 243, 5, 6, '#3B2218');
      px(ctx, lx - 1, 244, 3, 4, glowPulse);
      px(ctx, lx - 3, 243, 7, 1, '#E6F0FA');
      px(ctx, lx - 3, 245, 1, 2, 'rgba(252,224,120,0.45)');
      px(ctx, lx + 3, 245, 1, 2, 'rgba(252,224,120,0.45)');
      px(ctx, lx, 241, 1, 1, 'rgba(252,224,120,0.45)');
      if (i === 1) {
        px(ctx, lx - 2, 255, 5, 2, '#D93829');
        px(ctx, lx - 1, 257, 1, 3, '#D93829');
        px(ctx, lx + 1, 257, 1, 3, '#B91C1C');
      }
    }

    // 10. Foreground decorated Pixel Christmas Tree + joyful characters!
    this._drawDecoratedTree(ctx, 26, 294, t);
    this._drawSnowman(ctx, 56, 294, t);
    this._drawJoyfulReindeer(ctx, 126, 292, t);
    this._drawGingerbread(ctx, 146, 298, t);
    drawPineTree(ctx, 164, 298, 60, '#0D2922', '#174234', '#E8F2FC');

    // Subtle festive ground sparkles
    const glints = [[44, 286], [70, 304], [116, 306], [138, 284]];
    for (let i = 0; i < glints.length; i += 1) {
      if (Math.sin(t * 4.2 + i * 2.1) > 0.45) {
        const [gx, gy] = glints[i];
        px(ctx, gx, gy, 1, 1, '#FFFBEB');
        px(ctx, gx - 1, gy, 1, 1, '#FCE078');
        px(ctx, gx + 1, gy, 1, 1, '#FCE078');
        px(ctx, gx, gy - 1, 1, 1, '#FCE078');
        px(ctx, gx, gy + 1, 1, 1, '#FCE078');
      }
    }

    // 11. Top pine garland & twinkling fairy lights
    drawTopGarland(ctx, t);

    // 12. Multi-layer pixel snowfall
    for (let i = 0; i < this.flakes.length; i += 1) {
      const f = this.flakes[i];
      ctx.fillStyle = `rgba(244, 250, 255, ${f.alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
    }
  }

  _drawAurora(ctx, t) {
    // Two undulating pixel Northern Lights ribbons with vertical dither streaks
    for (let x = 0; x < SCENE_WIDTH; x += 2) {
      // Back ribbon: violet-cyan shimmer (higher sky)
      const y1 =
        68 +
        Math.round(Math.sin(x * 0.042 + t * 0.85) * 11) +
        Math.round(Math.cos(x * 0.088 - t * 0.55) * 5);
      const h1 = 22 + Math.round(Math.sin(x * 0.065 + t * 1.1) * 7);
      for (let dy = 0; dy < h1; dy += 2) {
        const k = dy / h1;
        const flicker = ((x + dy + Math.floor(t * 6)) & 3) !== 0;
        if (!flicker) continue;
        let col;
        if (k < 0.28) col = 'rgba(167, 139, 250, 0.22)'; // soft violet top
        else if (k < 0.65) col = 'rgba(34, 211, 238, 0.26)'; // icy cyan mid
        else col = 'rgba(52, 211, 153, 0.30)'; // glowing emerald edge
        px(ctx, x, y1 - dy, 2, 2, col);
      }

      // Front ribbon: vivid emerald-mint curtain sweeping gracefully above the mansion
      const y2 =
        162 +
        Math.round(Math.sin(x * 0.052 - t * 0.72 + 1.2) * 12) +
        Math.round(Math.cos(x * 0.095 + t * 0.45) * 4);
      const h2 = 26 + Math.round(Math.cos(x * 0.075 - t * 0.95) * 8);
      for (let dy = 0; dy < h2; dy += 2) {
        const k = dy / h2;
        if (k > 0.72 && ((x + dy) % 4 === 0)) continue;
        let col;
        if (k < 0.2) col = 'rgba(110, 231, 183, 0.36)'; // bright mint bottom edge
        else if (k < 0.55) col = 'rgba(52, 211, 153, 0.26)'; // emerald body
        else col = 'rgba(34, 211, 238, 0.16)'; // soft cyan fade
        px(ctx, x, y2 - dy, 2, 2, col);
      }
    }
  }

  _drawSantaSleigh(ctx, t) {
    const span = SCENE_WIDTH + 90;
    const x = Math.round(((t * 17) % span) - 46);
    const y = 38 + Math.round(Math.sin(t * 1.9) * 3);
    const stride = Math.floor(t * 6) % 2 === 0;

    // Trailing golden pixel dust behind sleigh
    for (let i = 1; i <= 7; i += 1) {
      const tx = x - i * 4;
      const ty = y + 6 + Math.round(Math.sin(t * 5 + i * 1.2) * 2);
      if (tx >= 0 && tx < SCENE_WIDTH) {
        const alpha = (1 - i / 8) * 0.7;
        px(ctx, tx, ty, i < 3 ? 2 : 1, i < 3 ? 2 : 1, `rgba(252,224,120,${alpha.toFixed(2)})`);
      }
    }

    // Sleigh runners & body
    px(ctx, x, y + 7, 14, 1, '#FCE078');
    px(ctx, x + 13, y + 5, 2, 2, '#FCE078');
    px(ctx, x + 2, y + 3, 10, 4, '#D93829');
    px(ctx, x + 1, y + 2, 3, 3, '#A82C2C');
    // Gift sack
    px(ctx, x + 2, y, 4, 3, '#92400E');
    // Santa silhouette (red suit, white beard & hat trim)
    px(ctx, x + 7, y + 1, 3, 3, '#D93829');
    px(ctx, x + 8, y - 1, 2, 2, '#FDE2C4');
    px(ctx, x + 8, y - 2, 3, 1, '#FFFFFF');
    px(ctx, x + 7, y - 3, 2, 2, '#D93829');
    px(ctx, x + 6, y - 3, 1, 1, '#FFFFFF');
    px(ctx, x + 9, y, 2, 1, '#FFFFFF'); // beard

    // Golden reins
    px(ctx, x + 12, y + 3, 16, 1, 'rgba(252,224,120,0.85)');

    // Two leaping pixel reindeer
    const deerOffsets = [18, 29];
    for (let i = 0; i < deerOffsets.length; i += 1) {
      const dx = x + deerOffsets[i];
      const dy = y + 2 + (i === 1 ? -1 : 0);
      // Body & neck
      px(ctx, dx, dy + 1, 6, 3, '#8C542B');
      px(ctx, dx + 5, dy - 1, 2, 3, '#9A5D32');
      px(ctx, dx + 6, dy - 1, 2, 1, '#9A5D32');
      // Antlers
      px(ctx, dx + 5, dy - 3, 1, 2, '#D6B08C');
      px(ctx, dx + 6, dy - 4, 1, 1, '#D6B08C');
      // Legs (2-frame stride)
      if (stride) {
        px(ctx, dx, dy + 4, 1, 2, '#5C3317');
        px(ctx, dx + 5, dy + 4, 1, 2, '#5C3317');
      } else {
        px(ctx, dx + 1, dy + 4, 1, 2, '#5C3317');
        px(ctx, dx + 4, dy + 4, 1, 2, '#5C3317');
      }
      // Lead reindeer Rudolph glowing red nose!
      if (i === 1) {
        px(ctx, dx + 8, dy - 1, 1, 1, '#FF4D4D');
        px(ctx, dx + 9, dy - 1, 1, 1, 'rgba(255,77,77,0.45)');
      }
    }
  }

  _drawAmbientFireworks(ctx, t) {
    const spots = [
      [38, 72, '#FCE078'],
      [142, 86, '#34D399'],
      [90, 62, '#F472B6'],
    ];
    const cycle = 4.5;
    const idx = Math.floor(t / cycle) % spots.length;
    const localT = t % cycle;
    if (localT > 1.35) return;

    const [fx, fy, col] = spots[idx];
    const progress = localT / 1.35;
    const alpha = Math.max(0, (1 - progress) * 0.72);
    const radius = Math.round(progress * 20);
    const rays = 12;

    ctx.globalAlpha = alpha;
    for (let i = 0; i < rays; i += 1) {
      const ang = (i / rays) * Math.PI * 2;
      const sx = fx + Math.round(Math.cos(ang) * radius);
      const sy = fy + Math.round(Math.sin(ang) * radius + progress * progress * 8);
      px(ctx, sx, sy, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1, i % 2 === 0 ? col : '#FFFFFF');
    }
    ctx.globalAlpha = 1;
  }

  _drawSnowman(ctx, cx, baseY, t) {
    const hop = Math.round(Math.max(0, Math.sin(t * 4.2)) * 2);
    const wave = Math.sin(t * 5.2) > 0;
    const by = baseY - hop;

    // Ground shadow
    px(ctx, cx - 7, baseY - 1, 14, 2, 'rgba(130,158,194,0.45)');

    // Lower body
    drawPixelCircle(ctx, cx, by - 6, 6, '#F4F9FF');
    px(ctx, cx - 5, by - 5, 2, 4, '#CFE2F5');
    // Torso
    drawPixelCircle(ctx, cx, by - 14, 4, '#F4F9FF');
    // Coal buttons
    px(ctx, cx, by - 15, 1, 1, '#1C1917');
    px(ctx, cx, by - 12, 1, 1, '#1C1917');
    // Red fluttering scarf
    px(ctx, cx - 4, by - 18, 9, 2, '#D93829');
    px(ctx, cx + 3, by - 16, 2, 4, '#D93829');
    if (wave) px(ctx, cx + 5, by - 15, 2, 2, '#B91C1C');

    // Head
    drawPixelCircle(ctx, cx, by - 21, 4, '#FFFFFF');
    // Eyes & carrot nose
    px(ctx, cx - 2, by - 22, 1, 1, '#1C1917');
    px(ctx, cx + 1, by - 22, 1, 1, '#1C1917');
    px(ctx, cx, by - 20, 3, 1, '#FB923C');
    // Black top hat with red ribbon
    px(ctx, cx - 5, by - 25, 10, 1, '#1C1917');
    px(ctx, cx - 3, by - 30, 6, 5, '#1C1917');
    px(ctx, cx - 3, by - 26, 6, 1, '#D93829');

    // Waving stick arms
    if (wave) {
      px(ctx, cx - 8, by - 17, 4, 1, '#5C3317');
      px(ctx, cx - 9, by - 19, 2, 2, '#5C3317');
      px(ctx, cx + 4, by - 16, 4, 1, '#5C3317');
      px(ctx, cx + 8, by - 18, 2, 2, '#5C3317');
    } else {
      px(ctx, cx - 8, by - 14, 4, 1, '#5C3317');
      px(ctx, cx - 9, by - 13, 2, 1, '#5C3317');
      px(ctx, cx + 4, by - 14, 4, 1, '#5C3317');
      px(ctx, cx + 8, by - 15, 2, 1, '#5C3317');
    }
  }

  _drawJoyfulReindeer(ctx, cx, baseY, t) {
    const hop = Math.round(Math.abs(Math.sin(t * 3.8 + 0.8)) * 3);
    const by = baseY - hop;

    // Ground shadow
    px(ctx, cx - 6, baseY - 1, 12, 2, 'rgba(130,158,194,0.45)');

    // Legs
    px(ctx, cx - 4, by - 4, 2, 4, '#5C3317');
    px(ctx, cx + 2, by - 4, 2, 4, '#5C3317');
    // Body
    px(ctx, cx - 5, by - 10, 10, 6, '#8C542B');
    px(ctx, cx - 4, by - 9, 6, 4, '#A6673A');
    // Fluffy white tail
    px(ctx, cx + 5, by - 10, 2, 2, '#F4F9FF');
    // Red festive scarf
    px(ctx, cx - 5, by - 11, 5, 2, '#D93829');
    px(ctx, cx - 6, by - 9, 2, 3, '#D93829');
    // Head (facing left toward mansion & snowman!)
    px(ctx, cx - 8, by - 17, 6, 6, '#9A5D32');
    px(ctx, cx - 9, by - 15, 2, 3, '#9A5D32');
    // Cute eye & glowing red nose
    px(ctx, cx - 6, by - 15, 1, 1, '#1C1917');
    px(ctx, cx - 10, by - 14, 2, 2, '#EF4444');
    // Little pixel antlers
    px(ctx, cx - 6, by - 21, 1, 4, '#5C3317');
    px(ctx, cx - 7, by - 20, 1, 1, '#5C3317');
    px(ctx, cx - 3, by - 21, 1, 4, '#5C3317');
    px(ctx, cx - 2, by - 20, 1, 1, '#5C3317');
  }

  _drawGingerbread(ctx, cx, baseY, t) {
    const hop = Math.round(Math.abs(Math.sin(t * 4.8 + 1.9)) * 3);
    const by = baseY - hop;

    // Legs
    px(ctx, cx - 3, by - 4, 2, 4, '#9E5B24');
    px(ctx, cx + 1, by - 4, 2, 4, '#9E5B24');
    // Body
    px(ctx, cx - 4, by - 11, 8, 7, '#B86C25');
    // Happy arms waving up
    px(ctx, cx - 6, by - 12, 2, 4, '#B86C25');
    px(ctx, cx + 4, by - 12, 2, 4, '#B86C25');
    // Icing buttons & smile
    px(ctx, cx, by - 9, 1, 1, '#D93829');
    px(ctx, cx, by - 6, 1, 1, '#4ADE80');
    // Head
    drawPixelCircle(ctx, cx, by - 14, 3, '#B86C25');
    px(ctx, cx - 1, by - 15, 1, 1, '#FFFFFF');
    px(ctx, cx + 1, by - 15, 1, 1, '#FFFFFF');
    px(ctx, cx - 1, by - 13, 3, 1, '#FFFFFF');
    // Tiny green bow tie
    px(ctx, cx - 2, by - 11, 5, 1, '#22C55E');
  }

  _drawMansion(ctx, t) {
    const mx = 46;
    const my = 206;
    const mw = 88;
    const mh = 50;

    // Chimneys & rising pixel smoke
    const chimneys = [mx + 14, mx + mw - 22];
    for (let i = 0; i < chimneys.length; i += 1) {
      const cx = chimneys[i];
      px(ctx, cx, my - 26, 8, 16, '#6E1E20');
      px(ctx, cx + 1, my - 26, 3, 16, '#8F2928');
      px(ctx, cx - 1, my - 27, 10, 2, '#EAF4FF');
      for (let s = 0; s < this.smoke.length; s += 1) {
        const age = (this.smoke[s].age + i * 0.45) % 1;
        const sy = my - 30 - Math.round(age * 24);
        const sx = cx + 2 + Math.round(Math.sin(age * 5 + i) * 3) + Math.round(age * 5);
        const alpha = (1 - age) * 0.45;
        const size = age > 0.5 ? 4 : 3;
        px(ctx, sx, sy, size, Math.max(2, size - 1), `rgba(210,224,242,${alpha.toFixed(2)})`);
      }
    }

    // Pitched slate roof covered in thick snow
    for (let row = 0; row < 18; row += 1) {
      const indent = Math.max(0, 14 - Math.round(row * 0.9));
      const ry = my - 17 + row;
      px(ctx, mx - 3 + indent, ry, mw + 6 - indent * 2, 1, row % 3 === 0 ? '#2C3B5C' : '#1E2942');
      if (row <= 4 || (row % 5 === 1 && row < 15)) {
        px(ctx, mx - 2 + indent, ry, mw + 4 - indent * 2, 1, row <= 2 ? '#F4F9FF' : '#CFE0F4');
      }
    }
    px(ctx, mx - 4, my, mw + 8, 2, '#F4F9FF');
    px(ctx, mx - 4, my + 2, mw + 8, 1, '#B9CFE8');

    // Georgian red-brick facade
    px(ctx, mx, my + 3, mw, mh - 3, '#7E211E');
    for (let by = my + 5; by < my + mh; by += 4) {
      const off = (by / 4) % 2 === 0 ? 0 : 3;
      for (let bx = mx + off; bx < mx + mw - 2; bx += 6) {
        px(ctx, bx, by, 4, 2, (bx + by) % 5 === 0 ? '#A42E2A' : '#8F2623');
      }
    }
    px(ctx, mx, my + 3, 2, mh - 3, '#DCE9F6');
    px(ctx, mx + mw - 2, my + 3, 2, mh - 3, '#DCE9F6');

    // Dormer window
    px(ctx, mx + 36, my - 13, 16, 12, '#A42E2A');
    px(ctx, mx + 35, my - 14, 18, 2, '#F4F9FF');
    px(ctx, mx + 40, my - 10, 8, 7, '#FCE078');
    px(ctx, mx + 43, my - 10, 2, 7, '#704328');

    // Symmetrical warm windows
    const winXs = [mx + 10, mx + 24, mx + 56, mx + 70];
    const winYs = [my + 9, my + 29];
    for (let r = 0; r < winYs.length; r += 1) {
      for (let c = 0; c < winXs.length; c += 1) {
        const wx = winXs[c];
        const wy = winYs[r];
        const warm = Math.sin(t * 2.1 + r * 2 + c * 1.3) > -0.3;
        px(ctx, wx - 1, wy - 1, 10, 13, '#F2F6FA');
        px(ctx, wx, wy, 8, 11, warm ? '#FCE078' : '#E8A838');
        px(ctx, wx, wy, 8, 2, '#FFF6C8');
        px(ctx, wx + 3, wy, 2, 11, '#8C542B');
        px(ctx, wx, wy + 5, 8, 1, '#8C542B');
        px(ctx, wx - 1, wy + 11, 10, 2, '#E8F2FC');
      }
    }

    // White columned porch & wreath door
    const px0 = mx + 35;
    px(ctx, px0 - 2, my + 22, 22, 3, '#F4F9FF');
    px(ctx, px0 - 1, my + 25, 20, 25, '#E2ECF6');
    px(ctx, px0 + 2, my + 28, 14, 22, '#5D231C');
    px(ctx, px0 + 4, my + 31, 10, 18, '#7A2F24');
    px(ctx, px0, my + 32, 2, 14, '#FCE078');
    px(ctx, px0 + 16, my + 32, 2, 14, '#FCE078');
    px(ctx, px0 + 7, my + 34, 4, 4, '#235C42');
    px(ctx, px0 + 8, my + 35, 2, 2, '#7A2F24');
    px(ctx, px0 + 8, my + 33, 2, 1, '#D93829');
    px(ctx, px0 - 2, my + 25, 2, 25, '#FFFFFF');
    px(ctx, px0 + 18, my + 25, 2, 25, '#FFFFFF');
    px(ctx, px0 - 3, my + 50, 24, 3, '#DCE9F6');
    px(ctx, px0 - 4, my + 53, 26, 2, '#F4F9FF');
  }

  _drawDecoratedTree(ctx, cx, baseY, t) {
    // Wrapped gifts underneath
    px(ctx, cx - 14, baseY - 6, 8, 6, '#D93829');
    px(ctx, cx - 11, baseY - 6, 2, 6, '#FCE078');
    px(ctx, cx - 14, baseY - 4, 8, 1, '#FCE078');

    px(ctx, cx + 6, baseY - 8, 10, 8, '#235C42');
    px(ctx, cx + 10, baseY - 8, 2, 8, '#D93829');
    px(ctx, cx + 6, baseY - 5, 10, 1, '#D93829');

    drawPineTree(ctx, cx, baseY, 66, '#0E3325', '#1C573E', '#E8F3FF');

    // Golden star topper
    const starY = baseY - 71;
    const starBright = Math.sin(t * 3.2) > 0 ? '#FFF7C2' : '#FCE078';
    px(ctx, cx, starY - 2, 1, 7, starBright);
    px(ctx, cx - 3, starY + 1, 7, 1, starBright);
    px(ctx, cx - 1, starY, 3, 3, '#FFFFFF');

    const ornaments = [
      [cx - 3, baseY - 52], [cx + 4, baseY - 46], [cx - 7, baseY - 38],
      [cx + 1, baseY - 36], [cx + 9, baseY - 32], [cx - 10, baseY - 24],
      [cx - 2, baseY - 22], [cx + 7, baseY - 20], [cx + 11, baseY - 12],
      [cx - 12, baseY - 12], [cx - 5, baseY - 11], [cx + 3, baseY - 9],
    ];
    for (let i = 0; i < ornaments.length; i += 1) {
      const [ox, oy] = ornaments[i];
      const on = Math.sin(t * 3 + i * 1.1) > -0.25;
      const col = on ? BULB_COLORS[i % BULB_COLORS.length] : '#5B667A';
      px(ctx, ox, oy, 2, 2, col);
      if (on && i % 3 === 0) {
        px(ctx, ox - 1, oy, 1, 1, 'rgba(255,255,255,0.45)');
      }
    }
  }
}

/**
 * Dense pixel snow curtain sweep that covers the ending video
 * and parts to reveal the Aurora + Home Alone 2D pixel finale scene.
 */
export class PixelSnowCurtain {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.canvas.width = SCENE_WIDTH;
    this.canvas.height = SCENE_HEIGHT;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.rafId = null;
    this.reducedMotion = Boolean(options.reduceMotion);
  }

  cancel() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    this.canvas.hidden = true;
  }

  play({ onMidpoint, onComplete } = {}) {
    claimOverlayCanvas();
    activeOverlayCancel = () => this.cancel();

    if (this.reducedMotion) {
      activeOverlayCancel = null;
      if (typeof onMidpoint === 'function') onMidpoint();
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    this.canvas.hidden = false;
    const flakes = createFlakes(260, SCENE_WIDTH, SCENE_HEIGHT, 2026);
    const totalMs = 1550;
    const midpointMs = 680;
    let midFired = false;
    const startTime = performance.now();

    const frame = (now) => {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / totalMs);
      const ctx = this.ctx;
      ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);

      const density = p < 0.45 ? p / 0.45 : Math.max(0, (1 - p) / 0.55);
      if (density > 0.02) {
        ctx.fillStyle = `rgba(220, 236, 252, ${(Math.pow(density, 1.35) * 0.88).toFixed(3)})`;
        ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
        for (let i = 0; i < flakes.length; i += 1) {
          const f = flakes[i];
          const fy = ((f.y + elapsed * (f.vy * 0.0085)) % (SCENE_HEIGHT + 10)) - 5;
          const fx = (f.x + Math.sin(elapsed * 0.005 + f.phase) * 8 + SCENE_WIDTH) % SCENE_WIDTH;
          const s = f.size + (i % 5 === 0 ? 1 : 0);
          ctx.fillStyle = i % 7 === 0 ? '#FFFFFF' : `rgba(240, 248, 255, ${(0.55 + density * 0.45).toFixed(2)})`;
          ctx.fillRect(Math.round(fx), Math.round(fy), s, s);
        }
      }

      if (!midFired && elapsed >= midpointMs) {
        midFired = true;
        if (typeof onMidpoint === 'function') onMidpoint();
      }

      if (p < 1) {
        this.rafId = window.requestAnimationFrame(frame);
      } else {
        this.rafId = null;
        activeOverlayCancel = null;
        ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
        this.canvas.hidden = true;
        if (typeof onComplete === 'function') onComplete();
      }
    };

    this.rafId = window.requestAnimationFrame(frame);
  }
}

/**
 * Multi-burst 2D Pixel Art Fireworks Explosion triggered when tapping the envelope.
 */
export class PixelFireworksBurst {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.canvas.width = SCENE_WIDTH;
    this.canvas.height = SCENE_HEIGHT;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.rafId = null;
    this.reducedMotion = Boolean(options.reduceMotion);
  }

  cancel() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    this.canvas.hidden = true;
  }

  burst({ onReveal, onComplete } = {}) {
    claimOverlayCanvas();
    activeOverlayCancel = () => this.cancel();

    const reducedMotion = this.reducedMotion;
    this.canvas.hidden = false;
    const waves = reducedMotion
      ? [{ delay: 0, fired: false, x: 90, y: 120, count: 44, seed: 1225 }]
      : [
          { delay: 0, fired: false, x: 90, y: 126, count: 72, seed: 1225 },
          { delay: 160, fired: false, x: 46, y: 92, count: 44, seed: 1990 },
          { delay: 300, fired: false, x: 134, y: 98, count: 44, seed: 2026 },
        ];
    const particles = [];
    const props = reducedMotion ? [] : createCelebrationProps(90, 148, 10, 777);
    let revealFired = false;
    const revealMs = reducedMotion ? 260 : 380;
    const totalMs = reducedMotion ? 1050 : 1850;
    const startTime = performance.now();
    let lastTime = startTime;

    const frame = (now) => {
      const elapsed = now - startTime;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      for (let i = 0; i < waves.length; i += 1) {
        if (!waves[i].fired && elapsed >= waves[i].delay) {
          waves[i].fired = true;
          particles.push(
            ...createFireworkParticles(waves[i].x, waves[i].y, waves[i].count, waves[i].seed),
          );
        }
      }

      if (!revealFired && elapsed >= revealMs) {
        revealFired = true;
        if (typeof onReveal === 'function') onReveal();
      }

      const ctx = this.ctx;
      ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);

      if (!reducedMotion && elapsed < 160) {
        const flashAlpha = (1 - elapsed / 160) * 0.45;
        ctx.fillStyle = `rgba(255, 244, 198, ${flashAlpha.toFixed(2)})`;
        ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const pt = particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        pt.prevX = pt.x;
        pt.prevY = pt.y;
        pt.vx *= 0.965;
        pt.vy = pt.vy * 0.965 + 78 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;

        const lifeLeft = 1 - pt.life / pt.maxLife;
        const blink = lifeLeft < 0.35 && Math.floor(pt.life * 22) % 2 === 0;
        if (blink) continue;

        ctx.globalAlpha = Math.max(0.15, lifeLeft);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.prevX), Math.round(pt.prevY), 1, 1);
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }

      // Tumbling 2D Pixel Candy Canes & Golden Stars erupting from the gift box!
      for (let i = props.length - 1; i >= 0; i -= 1) {
        const pr = props[i];
        pr.life += dt;
        if (pr.life >= pr.maxLife) {
          props.splice(i, 1);
          continue;
        }
        pr.vx *= 0.985;
        pr.vy += 118 * dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.rot += pr.vrot * dt;

        const left = 1 - pr.life / pr.maxLife;
        ctx.globalAlpha = Math.min(1, left * 1.4);
        if (pr.kind === 'candy') {
          drawCandyCaneProp(ctx, Math.round(pr.x), Math.round(pr.y), Math.sin(pr.rot) > 0);
        } else {
          drawPixelStarProp(ctx, Math.round(pr.x), Math.round(pr.y));
        }
      }
      ctx.globalAlpha = 1;

      if (elapsed < totalMs || particles.length > 0 || props.length > 0) {
        this.rafId = window.requestAnimationFrame(frame);
      } else {
        this.rafId = null;
        activeOverlayCancel = null;
        ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
        this.canvas.hidden = true;
        if (typeof onComplete === 'function') onComplete();
      }
    };

    this.rafId = window.requestAnimationFrame(frame);
  }
}

let sharedAudioCtx = null;

function getSharedAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

/**
 * Unlocks Web Audio synchronously inside the user's opening tap gesture
 * so iOS Safari allows the firework chime 41 seconds later at the finale.
 */
export function unlockFireworkAudio(reduceMotion = false) {
  if (reduceMotion || typeof window === 'undefined') return;
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const silentBuf = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
    const src = ctx.createBufferSource();
    src.buffer = silentBuf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Audio unlock failure must never block opening transition
  }
}

/**
 * Subtle synthesized 8-bit firework pop + festive chime via Web Audio API.
 * Reuses the unlocked shared AudioContext so iOS Safari & replays both play cleanly.
 */
export function playFireworkChime(muted = false, reduceMotion = false) {
  if (muted || reduceMotion || typeof window === 'undefined') return;

  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    // Gentle filtered pop burst
    const len = Math.floor(ctx.sampleRate * 0.16);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    const popGain = ctx.createGain();
    popGain.gain.setValueAtTime(0.18, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    noise.connect(filter);
    filter.connect(popGain);
    popGain.connect(ctx.destination);
    noise.start(now);

    // Cheerful 8-bit chime arpeggio: C5 -> E5 -> G5 -> C6
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t0 = now + 0.08 + idx * 0.08;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.16, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.45);
    });
  } catch {
    // Audio playback failure must never block visual fireworks / card reveal
  }
}
