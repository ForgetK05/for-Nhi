/**
 * Canvas 2D siêu nhẹ cho tuyết rơi, bụi phép thuật vàng sau cỗ xe tuần lộc,
 * bụi tuyết khi hộp quà chạm đất và pháo giấy/ngôi sao khi mở quà.
 * Giới hạn DPR ≤ 1.5 và tự tạm dừng khi ẩn tab để mượt 60fps trên mọi điện thoại.
 */

export function createEffectsCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  let width = 1;
  let height = 1;
  let dpr = 1;
  let rafId = 0;
  let lastTs = 0;
  let paused = false;
  let destroyed = false;

  const flakes = [];
  const particles = [];
  const MAX_PARTICLES = 180;

  function initFlakes() {
    flakes.length = 0;
    const isSmall = width < 768;
    const count = reducedMotion ? 22 : isSmall ? 45 : 78;
    for (let i = 0; i < count; i++) {
      const layer = Math.random();
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.2 + layer * 2.4,
        vy: 18 + layer * 34,
        vx: -8 + Math.random() * 16,
        swayAmp: 10 + layer * 16,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.35 + layer * 0.55,
      });
    }
  }

  function resize() {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initFlakes();
  }

  function pushParticle(p) {
    if (particles.length >= MAX_PARTICLES) {
      particles.shift();
    }
    particles.push(p);
  }

  function emitMagicDust(x, y, count = 2) {
    if (reducedMotion) return;
    for (let i = 0; i < count; i++) {
      pushParticle({
        kind: 'dot',
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 10,
        vx: -18 - Math.random() * 24,
        vy: -10 + Math.random() * 24,
        size: 1.6 + Math.random() * 2.4,
        color: Math.random() > 0.35 ? '#fde68a' : '#fff8dc',
        life: 0.75 + Math.random() * 0.55,
        maxLife: 1.3,
        gravity: 8,
      });
    }
  }

  function emitSnowPuff(x, y) {
    const count = reducedMotion ? 10 : 24;
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const spd = 25 + Math.random() * 95;
      pushParticle({
        kind: 'dot',
        x: x + (Math.random() - 0.5) * 34,
        y: y + (Math.random() - 0.5) * 8,
        vx: side * spd,
        vy: -22 - Math.random() * 64,
        size: 2 + Math.random() * 3.5,
        color: i % 3 === 0 ? '#dbeafe' : '#ffffff',
        life: 0.55 + Math.random() * 0.5,
        maxLife: 1.05,
        gravity: 135,
      });
    }
  }

  function emitGiftBurst(x, y) {
    const colors = ['#dc2626', '#f5c156', '#fef08a', '#38bdf8', '#22c55e', '#f472b6', '#ffffff'];
    const count = reducedMotion ? 20 : 58;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * (0.08 + Math.random() * 0.84);
      const spd = 95 + Math.random() * 240;
      const r = Math.random();
      pushParticle({
        kind: r > 0.72 ? 'star' : r > 0.42 ? 'confetti' : 'dot',
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 12,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: r > 0.72 ? 5 + Math.random() * 4 : 3.5 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        color: colors[i % colors.length],
        life: 1.15 + Math.random() * 0.85,
        maxLife: 2.0,
        gravity: 260,
      });
    }
  }

  function emitSparkles(x, y, color = '#fde68a', count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 30 + Math.random() * 75;
      pushParticle({
        kind: i % 2 === 0 ? 'star' : 'dot',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        size: i % 2 === 0 ? 4.5 : 2.5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 6,
        color: i % 3 === 0 ? '#ffffff' : color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        gravity: 70,
      });
    }
  }

  function drawStarShape(x, y, size, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * size, Math.sin(a) * size);
      ctx.lineTo(Math.cos(a + Math.PI / 4) * (size * 0.36), Math.sin(a + Math.PI / 4) * (size * 0.36));
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function frame(ts) {
    if (destroyed || paused) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    const nowSec = ts * 0.001;
    const motion = reducedMotion ? 0.3 : 1;

    ctx.clearRect(0, 0, width, height);

    // Snowflakes
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.y += f.vy * dt * motion;
      f.x += (f.vx + Math.sin(nowSec * 0.9 + f.swayPhase) * f.swayAmp) * dt * motion;
      if (f.y > height + 6) {
        f.y = -6;
        f.x = Math.random() * width;
      }
      if (f.x > width + 8) f.x = -8;
      if (f.x < -8) f.x = width + 8;

      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Active effects (magic dust, snow puffs, confetti, stars)
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.rot !== undefined) p.rot += p.vrot * dt;

      const alpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.55)));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;

      if (p.kind === 'star') {
        drawStarShape(p.x, p.y, p.size, p.rot || 0);
      } else if (p.kind === 'confetti') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot || 0);
        ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(frame);
  }

  function onVisibility() {
    if (document.hidden) {
      paused = true;
      cancelAnimationFrame(rafId);
    } else {
      paused = false;
      lastTs = 0;
      rafId = requestAnimationFrame(frame);
    }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  rafId = requestAnimationFrame(frame);

  return {
    emitMagicDust,
    emitSnowPuff,
    emitGiftBurst,
    emitSparkles,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
