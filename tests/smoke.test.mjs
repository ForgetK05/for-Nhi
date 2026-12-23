import assert from 'node:assert/strict';
import { CONFIG } from '../config.js';
import { clampVolume, validateAssetPath } from '../audio.js';
import {
  decodeWishPayload,
  encodeWishPayload,
  isPointInsideTree,
} from '../decorate.js';

// --- Volume clamping (default 60%) ---
assert.equal(clampVolume(0.6), 0.6);
assert.equal(clampVolume(1.5), 1);
assert.equal(clampVolume(-0.2), 0);
assert.equal(clampVolume(Number.NaN, 0.6), 0.6);

// --- Safe relative asset paths ---
assert.equal(validateAssetPath('', ['.mp3']).ok, true);
assert.equal(validateAssetPath('./music/christmas.mp3', ['.mp3']).ok, true);
assert.equal(validateAssetPath('assets/photo.JPG', ['.jpg', '.png']).ok, true);
assert.equal(validateAssetPath('../secret.mp3', ['.mp3']).ok, false);
assert.equal(validateAssetPath('https://evil.example/a.mp3', ['.mp3']).ok, false);
assert.equal(validateAssetPath('javascript:alert(1).mp3', ['.mp3']).ok, false);
assert.equal(validateAssetPath('./music/song.wav', ['.mp3']).ok, false);

// --- Tree hit boundaries ---
assert.equal(isPointInsideTree(0.5, 0.5), true);
assert.equal(isPointInsideTree(0.35, 0.7), true);
assert.equal(isPointInsideTree(0.1, 0.2), false);
assert.equal(isPointInsideTree(0.95, 0.5), false);
assert.equal(isPointInsideTree(0.5, 0.05), false);
assert.equal(isPointInsideTree(0.5, 0.95), false);

// --- Shareable friend wish encode/decode with Vietnamese diacritics ---
{
  const enc = encodeWishPayload({
    name: 'Nguyễn Minh Anh',
    message: 'Chúc cậu Giáng sinh ấm áp & thật nhiều niềm vui!',
  });
  assert.equal(enc.ok, true);
  assert.match(enc.token, /^[A-Za-z0-9_-]+$/);

  const dec = decodeWishPayload(enc.token);
  assert.equal(dec.ok, true);
  assert.equal(dec.name, 'Nguyễn Minh Anh');
  assert.equal(dec.message, 'Chúc cậu Giáng sinh ấm áp & thật nhiều niềm vui!');
}
assert.equal(encodeWishPayload({ name: '   ', message: 'Hi' }).ok, false);
assert.equal(encodeWishPayload({ name: 'An', message: '' }).ok, false);
assert.equal(encodeWishPayload({ name: 'A'.repeat(41), message: 'Hi' }).ok, false);
assert.equal(encodeWishPayload({ name: 'An', message: 'B'.repeat(241) }).ok, false);
assert.equal(decodeWishPayload('not valid base64!').ok, false);
assert.equal(decodeWishPayload('').ok, false);

// --- Owner CONFIG schema ---
assert.ok(CONFIG.site?.title, 'CONFIG.site.title required');
assert.equal(validateAssetPath(CONFIG.music?.src, ['.mp3']).ok, true);
assert.equal(CONFIG.music?.volume, 0.6);
assert.equal(CONFIG.music?.autoplay, true);
assert.ok(CONFIG.card?.title, 'CONFIG.card.title required');
assert.ok(Array.isArray(CONFIG.card?.paragraphs) && CONFIG.card.paragraphs.length >= 1);
assert.ok(CONFIG.card?.signature, 'CONFIG.card.signature required');
assert.equal(validateAssetPath(CONFIG.card?.photo, ['.jpg', '.jpeg', '.png', '.webp', '.gif']).ok, true);

console.log('PASS: scrollytelling smoke tests passed (audio 60%, Polaroid, tree bounds, wish codec)');
