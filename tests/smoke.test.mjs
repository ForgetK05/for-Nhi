import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SETTINGS,
  PIXEL_SIZE_OPTIONS,
  VIDEO_LYRICS,
  getActiveLyric,
} from '../settings.js';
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
import {
  SCENE_WIDTH,
  SCENE_HEIGHT,
  createFlakes,
  createFireworkParticles,
} from '../pixel-scene.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// --- Manual settings.js defaults & recommendations ---
assert.equal(SETTINGS.videoSrc, './assets/video.mp4');
assert.equal(SETTINGS.pixelSize, 3);
assert.equal(SETTINGS.palette, 'christmas');
assert.equal(SETTINGS.fps, 24);
assert.equal(SETTINGS.dithering, true);
assert.equal(SETTINGS.crt, false);
assert.equal(SETTINGS.showLyrics, true);
assert.deepEqual([...PIXEL_SIZE_OPTIONS], [2, 3, 4, 5, 6]);

// --- Synced bilingual lyrics checks ---
assert.equal(VIDEO_LYRICS.length, 10);
let prevEnd = -1;
for (const cue of VIDEO_LYRICS) {
  assert.ok(cue.start >= prevEnd, `Lyrics overlap at ${cue.start}`);
  assert.ok(cue.end > cue.start && cue.end <= 41.5, `Invalid lyric span ${cue.start}-${cue.end}`);
  assert.ok(cue.en.trim().length > 0 && cue.vi.trim().length > 0);
  prevEnd = cue.end;
}
assert.equal(getActiveLyric(0.0), null);
assert.equal(getActiveLyric(1.0)?.en, "It's beginning to look a lot like Christmas");
assert.equal(getActiveLyric(38.0)?.en, 'On your own front door');
assert.equal(getActiveLyric(45.0), null);

// --- Grid dimension math across all 5 recommended pixel sizes ---
assert.deepEqual(computeGridDimensions(720, 1280, 2), { width: 216, height: 384 });
assert.deepEqual(computeGridDimensions(720, 1280, 3), { width: 144, height: 256 });
assert.deepEqual(computeGridDimensions(720, 1280, 4), { width: 108, height: 192 });
assert.deepEqual(computeGridDimensions(720, 1280, 5), { width: 86, height: 154 });
assert.deepEqual(computeGridDimensions(720, 1280, 6), { width: 72, height: 128 });
assert.deepEqual(computeGridDimensions(1920, 1080, 3), { width: 256, height: 144 });

// --- Clamping & normalization (default FPS is 24) ---
assert.equal(clampPixelSize(0), 1);
assert.equal(clampPixelSize(99), 8);
assert.equal(clampPixelSize(NaN), 3);
assert.deepEqual([...VALID_FPS], [12, 15, 24]);
assert.equal(normalizeFps(12), 12);
assert.equal(normalizeFps(15), 15);
assert.equal(normalizeFps(24), 24);
assert.equal(normalizeFps(60), 24);
assert.equal(normalizeFps('bad'), 24);

// --- Helpers & palettes ---
assert.equal(formatTime(41.9), '00:41');
assert.equal(isSupportedVideoFile({ type: 'video/mp4', name: 'x.mp4' }), true);
assert.equal(PALETTE_PRESETS.christmas, 0);
assert.equal(CHRISTMAS_PALETTE_20.length, 20);
assert.equal(GAMEBOY_PALETTE_4.length, 4);

// --- Finale 2D pixel scene & fireworks particle helpers ---
assert.equal(SCENE_WIDTH, 180);
assert.equal(SCENE_HEIGHT, 320);
assert.equal(createFlakes(20, SCENE_WIDTH, SCENE_HEIGHT, 42).length, 20);

const sparks = createFireworkParticles(90, 124, 30, 1);
assert.equal(sparks.length, 30);
for (const pt of sparks) {
  assert.ok(Number.isFinite(pt.vx) && Number.isFinite(pt.vy));
  assert.ok(pt.color.startsWith('#'));
  assert.ok(pt.maxLife > 0);
}

// --- Asset & gitignore hygiene ---
assert.ok(fs.existsSync(path.join(root, 'assets', 'video.mp4')));
assert.ok(fs.readFileSync(path.join(root, '.gitignore'), 'utf8').includes('context.docx'));

// --- index.html required markers ---
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const required of [
  'viewport-fit=cover',
  'id="pixelCanvas"',
  'id="lyricsOverlay"',
  'id="lyricEn"',
  'id="lyricVi"',
  'id="finaleCanvas"',
  'id="snowCurtainCanvas"',
  'id="envelopeTrigger"',
  'envelope-flap-group',
  'envelope-seal-group',
  'envelope-peek-sheet',
  'letter-lights',
  'l-bulb',
  'id="cardLetter"',
  'SỬA NỘI DUNG THIỆP CHÚC MỪNG NGAY TẠI ĐÂY',
]) {
  assert.ok(html.includes(required), `index.html missing: ${required}`);
}
for (const removed of ['id="pixelSizeSlider"', 'class="control-deck"', 'id="fileInput"']) {
  assert.equal(html.includes(removed), false, `index.html should remove UI control: ${removed}`);
}

// --- pixel-scene.js feature checks ---
const sceneJs = fs.readFileSync(path.join(root, 'pixel-scene.js'), 'utf8');
for (const sym of [
  '_drawAurora',
  '_drawSantaSleigh',
  '_drawSnowman',
  '_drawJoyfulReindeer',
  '_drawGingerbread',
  '_drawAmbientFireworks',
  'PixelFireworksBurst',
  'playFireworkChime',
]) {
  assert.ok(sceneJs.includes(sym), `pixel-scene.js missing: ${sym}`);
}

// --- styles.css & app.js safety ---
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
for (const required of [
  '100dvh',
  'safe-area-inset',
  'object-fit: cover;',
  'envelopeRiseFromBottom',
  'sealPop',
  'letterFloat',
  'bulbTwinkle',
  'titleShimmer',
  'envelopeWobble',
  'lineReveal',
]) {
  assert.ok(css.includes(required), `styles.css missing: ${required}`);
}
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
for (const required of ["toggleAttribute('hidden'", 'scheduleAuto', 'clearAutoTimers', 'is-rising', 'is-opening']) {
  assert.ok(appJs.includes(required), `app.js missing: ${required}`);
}

console.log('PASS: Synced lyrics, aurora, animated characters, wobbling envelope & pixel fireworks tests passed');
