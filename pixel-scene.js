/**
 * 2D Pixel Art Christmas Night Finale (Home Alone 1990 mood)
 * + Pixel Snowfall Curtain transition.
 *
 * Rendered strictly on a low-res integer pixel grid (180×320) using fillRect
 * so every upscaled pixel stays razor sharp with `image-rendering: pixelated`.
 */

export const SCENE_WIDTH = 180;
export const SCENE_HEIGHT = 320;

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
  // Trunk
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
      // Snow caps on upper rows of each tier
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

const BULB_COLORS = ['#D93829', '#FCE078', '#4ADE80', '#60A5FA'];

/**
 * Animated Home Alone 1990 2D Pixel Art Christmas Night backdrop.
 */
export class PixelFinaleScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.canvas.width = SCENE_WIDTH;
    this.canvas.height = SCENE_HEIGHT;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;

    this.flakes = createFlakes(58, SCENE_WIDTH, SCENE_HEIGHT, 1990);
    this.smoke = [
      { ox: 0, age: 0 },
      { ox: 1, age: 0.33 },
      { ox: -1, age: 0.66 },
    ];
    this.rafId = null;
    this.lastTime = 0;
    this.elapsed = 0;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this._onVisibility = () => {
      if (document.hidden && this.rafId !== null) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      } else if (!document.hidden && this.active && !this.reducedMotion && this.rafId === null) {
        this.lastTime = performance.now();
        this.rafId = window.requestAnimationFrame((t) => this._tick(t));
      }
    };
    this.active = false;
  }

  start() {
    this.active = true;
    this._render(0);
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

    // 1. Stepped midnight winter sky with checkerboard dither seams
    const bands = [
      [0, 56, '#060B18'],
      [56, 56, '#0A1328'],
      [112, 54, '#101E3D'],
      [166, 58, '#17294E'],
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

    // 2. Twinkling stars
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

    // 3. Luminous pixel full moon (upper right, clear of envelope holly)
    const mx = 152;
    const my = 50;
    // Soft dithered moon halo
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
    // Subtle pixel craters
    px(ctx, mx - 5, my - 3, 3, 3, '#EED082');
    px(ctx, mx + 3, my + 2, 4, 3, '#E8C570');
    px(ctx, mx + 2, my - 5, 2, 2, '#EED082');

    // 4. Far rolling snowy hills behind the mansion
    for (let x = 0; x < SCENE_WIDTH; x += 1) {
      const hillY = 216 - Math.round(Math.sin(x * 0.032 + 0.5) * 10 + Math.cos(x * 0.06) * 4);
      px(ctx, x, hillY, 1, 46, '#233B63');
      if (x % 3 !== 0) px(ctx, x, hillY, 1, 2, '#6A86AD');
    }

    // 5. Distant snow-dusted pines flanking the mansion
    drawPineTree(ctx, 18, 250, 56, '#0F2A26', '#193E36', '#C2D6E8');
    drawPineTree(ctx, 42, 244, 42, '#102C28', '#1C443B', '#D5E6F6');
    drawPineTree(ctx, 156, 248, 52, '#0F2A26', '#193E36', '#C2D6E8');
    drawPineTree(ctx, 134, 242, 38, '#102C28', '#1C443B', '#D5E6F6');

    // 6. Home Alone 1990 Red-Brick Georgian Mansion (center midground)
    this._drawMansion(ctx, t);

    // 7. Front snowy ground & curved brick walkway
    for (let x = 0; x < SCENE_WIDTH; x += 1) {
      const gy = 256 + Math.round(Math.sin(x * 0.04) * 3);
      px(ctx, x, gy, 1, SCENE_HEIGHT - gy, '#C4D7EC');
      px(ctx, x, gy, 1, 3, '#EEF6FF');
      px(ctx, x, gy + 3, 1, 6, '#DCEAF8');
    }
    // Lower foreground snow bank
    for (let x = 0; x < SCENE_WIDTH; x += 1) {
      const gy2 = 282 - Math.round(Math.cos(x * 0.035) * 5);
      px(ctx, x, gy2, 1, SCENE_HEIGHT - gy2, '#DCEAF7');
      px(ctx, x, gy2, 1, 3, '#F8FCFF');
    }
    // Winding brick walkway leading up to the porch
    for (let y = 253; y < 312; y += 1) {
      const k = (y - 253) / 59;
      const halfW = Math.round(7 + k * 11);
      const centerX = 90 + Math.round(Math.sin(k * 2.2) * 3);
      px(ctx, centerX - halfW, y, halfW * 2, 1, y % 4 === 0 ? '#6E2623' : '#8C3832');
      // Snow edges hugging walkway
      px(ctx, centerX - halfW - 1, y, 2, 1, '#F2F8FF');
      px(ctx, centerX + halfW - 1, y, 2, 1, '#F2F8FF');
    }

    // Two brick lamp posts with glowing golden lanterns (right post has red bow!)
    const lampXs = [74, 108];
    for (let i = 0; i < lampXs.length; i += 1) {
      const lx = lampXs[i];
      px(ctx, lx - 2, 250, 5, 16, '#6E2421');
      px(ctx, lx - 1, 250, 2, 16, '#96322D');
      px(ctx, lx - 3, 249, 7, 2, '#E8F2FC'); // snow cap
      // Warm lantern glow
      const glowPulse = Math.sin(t * 2.5 + i) > 0 ? '#FFF2A6' : '#FCE078';
      px(ctx, lx - 2, 243, 5, 6, '#3B2218');
      px(ctx, lx - 1, 244, 3, 4, glowPulse);
      px(ctx, lx - 3, 243, 7, 1, '#E6F0FA');
      // Halo pixels
      px(ctx, lx - 3, 245, 1, 2, 'rgba(252,224,120,0.45)');
      px(ctx, lx + 3, 245, 1, 2, 'rgba(252,224,120,0.45)');
      px(ctx, lx, 241, 1, 1, 'rgba(252,224,120,0.45)');
      // Red ribbon bow on right lamp post (Home Alone signature!)
      if (i === 1) {
        px(ctx, lx - 2, 255, 5, 2, '#D93829');
        px(ctx, lx - 1, 257, 1, 3, '#D93829');
        px(ctx, lx + 1, 257, 1, 3, '#B91C1C');
      }
    }

    // 8. Foreground decorated Pixel Christmas Tree (left side) + wrapped gifts
    this._drawDecoratedTree(ctx, 34, 294, t);
    // Right foreground snowy evergreen frame
    drawPineTree(ctx, 160, 298, 66, '#0D2922', '#174234', '#E8F2FC');

    // 9. Top pine garland & twinkling fairy lights (kept safe below notch area)
    this._drawTopGarland(ctx, t);

    // 10. Multi-layer pixel snowfall
    for (let i = 0; i < this.flakes.length; i += 1) {
      const f = this.flakes[i];
      ctx.fillStyle = `rgba(244, 250, 255, ${f.alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
    }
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
      // Soft rising smoke puffs
      for (let s = 0; s < this.smoke.length; s += 1) {
        const age = (this.smoke[s].age + i * 0.45) % 1;
        const sy = my - 30 - Math.round(age * 24);
        const sx = cx + 2 + Math.round(Math.sin(age * 5 + i) * 3) + Math.round(age * 5);
        const alpha = (1 - age) * 0.5;
        const size = age > 0.5 ? 4 : 3;
        px(ctx, sx, sy, size, Math.max(2, size - 1), `rgba(210,224,242,${alpha.toFixed(2)})`);
      }
    }

    // Pitched slate roof covered in thick snow
    for (let row = 0; row < 18; row += 1) {
      const indent = Math.max(0, 14 - Math.round(row * 0.9));
      const ry = my - 17 + row;
      px(ctx, mx - 3 + indent, ry, mw + 6 - indent * 2, 1, row % 3 === 0 ? '#2C3B5C' : '#1E2942');
      // Snow cap stripes on roof
      if (row <= 4 || (row % 5 === 1 && row < 15)) {
        px(ctx, mx - 2 + indent, ry, mw + 4 - indent * 2, 1, row <= 2 ? '#F4F9FF' : '#CFE0F4');
      }
    }
    // Roof eave snow trim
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

    // Side gables / trim corners
    px(ctx, mx, my + 3, 2, mh - 3, '#DCE9F6');
    px(ctx, mx + mw - 2, my + 3, 2, mh - 3, '#DCE9F6');

    // Dormer window in center of roof
    px(ctx, mx + 36, my - 13, 16, 12, '#A42E2A');
    px(ctx, mx + 35, my - 14, 18, 2, '#F4F9FF');
    px(ctx, mx + 40, my - 10, 8, 7, '#FCE078');
    px(ctx, mx + 43, my - 10, 2, 7, '#704328');

    // Glowing symmetrical windows (2 floors)
    const winXs = [mx + 10, mx + 24, mx + 56, mx + 70];
    const winYs = [my + 9, my + 29];
    for (let r = 0; r < winYs.length; r += 1) {
      for (let c = 0; c < winXs.length; c += 1) {
        const wx = winXs[c];
        const wy = winYs[r];
        const warm = Math.sin(t * 2.1 + r * 2 + c * 1.3) > -0.3;
        px(ctx, wx - 1, wy - 1, 10, 13, '#F2F6FA'); // white Georgian frame
        px(ctx, wx, wy, 8, 11, warm ? '#FCE078' : '#E8A838');
        px(ctx, wx, wy, 8, 2, '#FFF6C8');
        // Mullions
        px(ctx, wx + 3, wy, 2, 11, '#8C542B');
        px(ctx, wx, wy + 5, 8, 1, '#8C542B');
        // Snow sill
        px(ctx, wx - 1, wy + 11, 10, 2, '#E8F2FC');
      }
    }

    // Central white columned porch & doorway
    const px0 = mx + 35;
    px(ctx, px0 - 2, my + 22, 22, 3, '#F4F9FF'); // porch roof snow
    px(ctx, px0 - 1, my + 25, 20, 25, '#E2ECF6');
    px(ctx, px0 + 2, my + 28, 14, 22, '#5D231C'); // dark wood door
    px(ctx, px0 + 4, my + 31, 10, 18, '#7A2F24');
    // Glowing sidelights
    px(ctx, px0, my + 32, 2, 14, '#FCE078');
    px(ctx, px0 + 16, my + 32, 2, 14, '#FCE078');
    // Christmas wreath on front door
    px(ctx, px0 + 7, my + 34, 4, 4, '#235C42');
    px(ctx, px0 + 8, my + 35, 2, 2, '#7A2F24');
    px(ctx, px0 + 8, my + 33, 2, 1, '#D93829');
    // White porch columns
    px(ctx, px0 - 2, my + 25, 2, 25, '#FFFFFF');
    px(ctx, px0 + 18, my + 25, 2, 25, '#FFFFFF');
    // Foundation snow steps
    px(ctx, px0 - 3, my + 50, 24, 3, '#DCE9F6');
    px(ctx, px0 - 4, my + 53, 26, 2, '#F4F9FF');
  }

  _drawDecoratedTree(ctx, cx, baseY, t) {
    // Wrapped gifts underneath
    px(ctx, cx - 16, baseY - 6, 8, 6, '#D93829');
    px(ctx, cx - 13, baseY - 6, 2, 6, '#FCE078');
    px(ctx, cx - 16, baseY - 4, 8, 1, '#FCE078');

    px(ctx, cx + 6, baseY - 8, 10, 8, '#235C42');
    px(ctx, cx + 10, baseY - 8, 2, 8, '#D93829');
    px(ctx, cx + 6, baseY - 5, 10, 1, '#D93829');

    px(ctx, cx - 5, baseY - 5, 9, 5, '#334E78');
    px(ctx, cx - 1, baseY - 5, 2, 5, '#F2F6FA');

    // Tall lush pixel Christmas tree
    drawPineTree(ctx, cx, baseY, 68, '#0E3325', '#1C573E', '#E8F3FF');

    // Glowing golden pixel star topper
    const starY = baseY - 73;
    const starBright = Math.sin(t * 3.2) > 0 ? '#FFF7C2' : '#FCE078';
    px(ctx, cx, starY - 2, 1, 7, starBright);
    px(ctx, cx - 3, starY + 1, 7, 1, starBright);
    px(ctx, cx - 1, starY, 3, 3, '#FFFFFF');

    // Twinkling ornaments & fairy lights on tree
    const ornaments = [
      [cx - 3, baseY - 54], [cx + 4, baseY - 48], [cx - 7, baseY - 40],
      [cx + 1, baseY - 38], [cx + 9, baseY - 34], [cx - 10, baseY - 26],
      [cx - 2, baseY - 24], [cx + 7, baseY - 22], [cx + 12, baseY - 14],
      [cx - 13, baseY - 13], [cx - 5, baseY - 12], [cx + 3, baseY - 10],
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

  _drawTopGarland(ctx, t) {
    // Scalloped dark pine garland draped across the top edge (safe below notch)
    for (let x = 0; x < SCENE_WIDTH; x += 1) {
      const wave = Math.sin((x / SCENE_WIDTH) * Math.PI * 3);
      const gy = 14 + Math.round(Math.abs(wave) * 9);
      px(ctx, x, gy - 2, 1, 5, x % 3 === 0 ? '#133629' : '#235C42');
      if (x % 5 === 0) px(ctx, x, gy + 3, 2, 2, '#1A4B37');
      if (x % 7 === 0) px(ctx, x, gy - 3, 2, 1, '#CFE2F5');
    }

    // Alternating glowing fairy light bulbs
    const step = 12;
    const phaseIdx = Math.floor(t * 2.2);
    for (let x = 6, idx = 0; x < SCENE_WIDTH - 4; x += step, idx += 1) {
      const wave = Math.sin((x / SCENE_WIDTH) * Math.PI * 3);
      const gy = 18 + Math.round(Math.abs(wave) * 9);
      const col = BULB_COLORS[(idx + phaseIdx) % BULB_COLORS.length];
      px(ctx, x, gy - 1, 1, 2, '#1C1917');
      // Soft halo
      px(ctx, x - 1, gy + 1, 4, 4, `${col}55`);
      px(ctx, x, gy + 1, 2, 2, col);
      px(ctx, x, gy + 1, 1, 1, '#FFFFFF');
    }
  }
}

/**
 * Dense pixel snow curtain sweep that smoothly covers the ending video
 * and parts to reveal the Home Alone 2D pixel finale scene.
 */
export class PixelSnowCurtain {
  constructor(canvas) {
    this.canvas = canvas;
    this.canvas.width = SCENE_WIDTH;
    this.canvas.height = SCENE_HEIGHT;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.rafId = null;
  }

  play({ onMidpoint, onComplete } = {}) {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      if (typeof onMidpoint === 'function') onMidpoint();
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    if (this.rafId !== null) window.cancelAnimationFrame(this.rafId);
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

      // Peak snow density around midpoint (bell curve)
      const density = p < 0.45 ? p / 0.45 : Math.max(0, (1 - p) / 0.55);

      if (density > 0.02) {
        // Frosty veil peaking smoothly over the cut point
        ctx.fillStyle = `rgba(220, 236, 252, ${(Math.pow(density, 1.35) * 0.88).toFixed(3)})`;
        ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);

        // Cascading square pixel snow particles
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
        ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
        this.canvas.hidden = true;
        if (typeof onComplete === 'function') onComplete();
      }
    };

    this.rafId = window.requestAnimationFrame(frame);
  }
}
