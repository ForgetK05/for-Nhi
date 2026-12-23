import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SETTINGS, PIXEL_SIZE_OPTIONS } from '../settings.js';
import {
  PALETTE_PRESETS,
  VALID_FPS,
  CHRISTMAS_PALETTE_20,
  GAMEBOY_PALETTE_4,
  clampPixelSize,
  normalizeFps,
  computeGridDimensions,
  formatTime,
  isSupportedVideoFile,
} from '../pixel-shader.js';
import { SCENE_WIDTH, SCENE_HEIGHT, createFlakes } from '../pixel-scene.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// --- Manual settings.js defaults & recommendations ---
assert.equal(SETTINGS.videoSrc, './assets/video.mp4');
assert.equal(SETTINGS.pixelSize, 3);
assert.equal(SETTINGS.palette, 'christmas');
assert.equal(SETTINGS.fps, 24);
assert.equal(SETTINGS.dithering, true);
assert.equal(SETTINGS.crt, false);
assert.deepEqual([...PIXEL_SIZE_OPTIONS], [2, 3, 4, 5, 6]);

// --- Grid dimension math across all 5 recommended pixel sizes ---
assert.deepEqual(computeGridDimensions(720, 1280, 2), { width: 216, height: 384 });
assert.deepEqual(computeGridDimensions(720, 1280, 3), { width: 144, height: 256 });
assert.deepEqual(computeGridDimensions(720, 1280, 4), { width: 108, height: 192 });
assert.deepEqual(computeGridDimensions(720, 1280, 5), { width: 86, height: 154 });
assert.deepEqual(computeGridDimensions(720, 1280, 6), { width: 72, height: 128 });
assert.deepEqual(computeGridDimensions(1920, 1080, 3), { width: 256, height: 144 });

// --- Clamping & normalization (default FPS is now 24) ---
assert.equal(clampPixelSize(0), 1);
assert.equal(clampPixelSize(99), 8);
assert.equal(clampPixelSize(NaN), 3);

assert.deepEqual([...VALID_FPS], [12, 15, 24]);
assert.equal(normalizeFps(12), 12);
assert.equal(normalizeFps(15), 15);
assert.equal(normalizeFps(24), 24);
assert.equal(normalizeFps(60), 24);
assert.equal(normalizeFps('bad'), 24);

// --- Time & file helpers ---
assert.equal(formatTime(41.9), '00:41');
assert.equal(formatTime(NaN), '00:00');
assert.equal(isSupportedVideoFile({ type: 'video/mp4', name: 'x.mp4' }), true);
assert.equal(isSupportedVideoFile({ type: 'image/png', name: 'x.png' }), false);

// --- Palette integrity ---
assert.equal(PALETTE_PRESETS.christmas, 0);
assert.equal(PALETTE_PRESETS.gameboy, 1);
assert.equal(PALETTE_PRESETS.retro, 2);
assert.equal(CHRISTMAS_PALETTE_20.length, 20);
assert.equal(GAMEBOY_PALETTE_4.length, 4);

// --- Finale 2D pixel scene helpers ---
assert.equal(SCENE_WIDTH, 180);
assert.equal(SCENE_HEIGHT, 320);
const flakes = createFlakes(20, SCENE_WIDTH, SCENE_HEIGHT, 42);
assert.equal(flakes.length, 20);
for (const f of flakes) {
  assert.ok(f.x >= 0 && f.x <= SCENE_WIDTH);
  assert.ok(f.y >= 0 && f.y <= SCENE_HEIGHT);
  assert.ok(f.size >= 1 && f.size <= 3);
}

// --- Asset & gitignore hygiene ---
const videoPath = path.join(root, 'assets', 'video.mp4');
assert.ok(fs.existsSync(videoPath), 'assets/video.mp4 must exist');
assert.ok(fs.statSync(videoPath).size > 100_000);

const gitignore = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
assert.ok(gitignore.includes('context.docx'), '.gitignore must exclude context.docx');

// --- index.html fullscreen structure & absence of shader UI controls ---
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const required of [
  'viewport-fit=cover',
  'id="pixelCanvas"',
  'id="finaleCanvas"',
  'id="snowCurtainCanvas"',
  'id="startGiftBtn"',
  'id="muteBtn"',
  'id="skipToCardBtn"',
  'id="pixelEnvelopeStage"',
  'id="cardLetter"',
  'SỬA NỘI DUNG THIỆP CHÚC MỪNG NGAY TẠI ĐÂY',
]) {
  assert.ok(html.includes(required), `index.html missing: ${required}`);
}
for (const removed of ['id="pixelSizeSlider"', 'class="control-deck"', 'id="fileInput"']) {
  assert.equal(html.includes(removed), false, `index.html should remove UI control: ${removed}`);
}

// --- styles.css mobile fullscreen & pixel rules ---
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
for (const required of [
  '100dvh',
  'safe-area-inset',
  'object-fit: cover;',
  'image-rendering: pixelated;',
  '[hidden]',
]) {
  assert.ok(css.includes(required), `styles.css missing: ${required}`);
}

// --- app.js SVGElement hidden safety ---
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
assert.ok(appJs.includes("toggleAttribute('hidden'"));

console.log('PASS: Fullscreen mobile 16-bit Pixel Christmas & Home Alone Finale smoke tests passed');
