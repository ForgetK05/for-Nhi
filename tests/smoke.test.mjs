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
  PixelOpeningScene,
  unlockFireworkAudio,
  createFlakes,
  createFireworkParticles,
  createCelebrationProps,
} from '../pixel-scene.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// --- Manual settings.js defaults ---
assert.equal(SETTINGS.videoSrc, './assets/video.mp4');
assert.equal(SETTINGS.pixelSize, 3);
assert.equal(SETTINGS.palette, 'christmas');
assert.equal(SETTINGS.fps, 24);
assert.equal(SETTINGS.dithering, true);
assert.equal(SETTINGS.crt, false);
assert.equal(SETTINGS.showLyrics, true);
assert.equal(SETTINGS.reduceMotion, false);
assert.deepEqual([...PIXEL_SIZE_OPTIONS], [2, 3, 4, 5, 6]);

// --- Synced bilingual lyrics ---
assert.equal(VIDEO_LYRICS.length, 10);
let prevEnd = -1;
for (const cue of VIDEO_LYRICS) {
  assert.ok(cue.start >= prevEnd);
  assert.ok(cue.end > cue.start && cue.end <= 41.5);
  assert.ok(cue.en.trim() && cue.vi.trim());
  prevEnd = cue.end;
}
assert.equal(getActiveLyric(0.0), null);
assert.equal(getActiveLyric(1.0)?.en, "It's beginning to look a lot like Christmas");
assert.equal(getActiveLyric(38.0)?.en, 'On your own front door');

// --- Pixel shader helpers ---
assert.deepEqual(computeGridDimensions(720, 1280, 2), { width: 216, height: 384 });
assert.deepEqual(computeGridDimensions(720, 1280, 3), { width: 144, height: 256 });
assert.deepEqual(computeGridDimensions(720, 1280, 4), { width: 108, height: 192 });
assert.deepEqual(computeGridDimensions(720, 1280, 5), { width: 86, height: 154 });
assert.deepEqual(computeGridDimensions(720, 1280, 6), { width: 72, height: 128 });
assert.equal(clampPixelSize(99), 8);
assert.deepEqual([...VALID_FPS], [12, 15, 24]);
assert.equal(normalizeFps('bad'), 24);
assert.equal(formatTime(41.9), '00:41');
assert.equal(isSupportedVideoFile({ type: 'video/mp4', name: 'x.mp4' }), true);
assert.equal(PALETTE_PRESETS.christmas, 0);
assert.equal(CHRISTMAS_PALETTE_20.length, 20);
assert.equal(GAMEBOY_PALETTE_4.length, 4);

// --- Opening scene & audio unlock safe no-op in Node ---
assert.equal(typeof PixelOpeningScene, 'function');
assert.doesNotThrow(() => unlockFireworkAudio(false));

// --- Finale scene & celebration props ---
assert.equal(SCENE_WIDTH, 180);
assert.equal(SCENE_HEIGHT, 320);
assert.equal(createFlakes(20, SCENE_WIDTH, SCENE_HEIGHT, 42).length, 20);
assert.equal(createFireworkParticles(90, 126, 30, 1).length, 30);

const props = createCelebrationProps(90, 148, 10, 777);
assert.equal(props.length, 10);
assert.ok(props.some((p) => p.kind === 'candy'));
assert.ok(props.some((p) => p.kind === 'star'));

// --- Asset & gitignore hygiene ---
assert.ok(fs.existsSync(path.join(root, 'assets', 'video.mp4')));
assert.ok(fs.readFileSync(path.join(root, '.gitignore'), 'utf8').includes('context.docx'));

// --- index.html: 16-bit opening stage, cache busting, buffering indicator, pop-up gift card ---
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const required of [
  'styles.css?v=20261224c',
  'app.js?v=20261224c',
  'Tiny5',
  'Handjet',
  'id="openingStage"',
  'id="openingCanvas"',
  'id="openGiftBtn"',
  'id="videoLoadingIndicator"',
  'Gửi Nhi,',
  'Bật loa để nghe nhạc nhé',
  'id="pixelCanvas"',
  'id="lyricsOverlay"',
  'id="finaleCanvas"',
  'id="giftPopStage"',
  'gift-lid-group',
  'id="festiveCard"',
  'santa-peeker',
  'id="replayBtn"',
  'SỬA NỘI DUNG THIỆP CHÚC MỪNG NGAY TẠI ĐÂY',
]) {
  assert.ok(html.includes(required), `index.html missing: ${required}`);
}
for (const removed of [
  'id="videoPlayOverlay"',
  'Be+Vietnam+Pro',
  'id="introOverlay"',
  'id="pixelEnvelopeStage"',
  'id="cardLetter"',
  'id="skipToCardBtn"',
  'id="closeLetterBtn"',
]) {
  assert.equal(html.includes(removed), false, `Old element should be removed: ${removed}`);
}

// --- styles.css: opening stage, buffering indicator, candy-cane border, unlocked animations ---
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
for (const required of [
  '.opening-stage',
  '.opening-cta-btn',
  '.video-loading-indicator',
  '--font-pixel-display',
  '--font-pixel-body',
  'snowBreezeLine',
  'frostGlowPulse',
  'lyricSnowBreeze',
  'cardSnowBreeze',
  'is-exiting',
  'pixelDotBounce',
  'repeating-linear-gradient',
  'giftRiseFromBottom',
  'cardBurstOpen',
  'santaWave',
  'bulbTwinkle',
  'titleShimmer',
  'html.is-reduced-motion',
]) {
  assert.ok(css.includes(required), `styles.css missing: ${required}`);
}
assert.equal(css.includes('.video-play-overlay'), false, 'Old .video-play-overlay style should be removed');
assert.equal(
  css.includes('@media (prefers-reduced-motion: reduce)'),
  false,
  'Do not auto-freeze animations on OS reduced-motion; use SETTINGS.reduceMotion instead',
);

// --- app.js safety ---
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
for (const required of [
  "toggleAttribute('hidden'",
  'SETTINGS.reduceMotion',
  'scheduleAuto',
  'clearAutoTimers',
  'PixelOpeningScene',
  'unlockFireworkAudio',
  'visibilitychange',
  'waiting',
  'aria-busy',
]) {
  assert.ok(appJs.includes(required), `app.js missing: ${required}`);
}

console.log('PASS: 16-bit opening stage, mobile/iOS fixes, pop-up gift box & candy-cane Santa card tests passed');
