import assert from 'node:assert/strict';
import { CONFIG } from '../config.js';
import { formatTime, validateDefaultMp3Path, validateMp3File } from '../music.js';

const validBoxStyles = new Set(['ruby', 'emerald', 'sapphire', 'ginger', 'starlight']);

// --- MP3 file validation ---
assert.equal(validateMp3File({ name: 'LastChristmas.mp3', type: 'audio/mpeg' }).ok, true);
assert.equal(validateMp3File({ name: 'noel.MP3', type: '' }).ok, true); // iOS Files app case
assert.equal(validateMp3File({ name: 'track', type: 'audio/mp3' }).ok, true);
assert.equal(validateMp3File({ name: 'song.wav', type: 'audio/wav' }).ok, false);
assert.equal(validateMp3File({ name: 'photo.png', type: 'image/png' }).ok, false);
assert.equal(validateMp3File(null).ok, false);

// --- Owner defaultFile path validation ---
assert.equal(validateDefaultMp3Path('').ok, true);
assert.equal(validateDefaultMp3Path('./music/noel.mp3').ok, true);
assert.equal(validateDefaultMp3Path('music/winter-song.MP3').ok, true);
assert.equal(validateDefaultMp3Path('../secret.mp3').ok, false);
assert.equal(validateDefaultMp3Path('https://evil.example/a.mp3').ok, false);
assert.equal(validateDefaultMp3Path('javascript:alert(1).mp3').ok, false);
assert.equal(validateDefaultMp3Path('./music/noel.wav').ok, false);

// --- Time formatting ---
assert.equal(formatTime(0), '0:00');
assert.equal(formatTime(65.9), '1:05');
assert.equal(formatTime(192), '3:12');
assert.equal(formatTime(Number.NaN), '0:00');
assert.equal(formatTime(-5), '0:00');

// --- Owner CONFIG schema ---
assert.ok(CONFIG.site?.title, 'CONFIG.site.title is required');
const defaultMusic = validateDefaultMp3Path(CONFIG.music?.defaultFile);
assert.equal(defaultMusic.ok, true, 'CONFIG.music.defaultFile must be empty or a valid relative .mp3 path');
assert.ok(Array.isArray(CONFIG.gifts) && CONFIG.gifts.length >= 1, 'Need at least 1 gift');
const seenIds = new Set();
for (const gift of CONFIG.gifts) {
  assert.ok(gift.id && !seenIds.has(gift.id), `Duplicate or missing gift.id: ${gift.id}`);
  seenIds.add(gift.id);
  assert.ok(validBoxStyles.has(gift.boxStyle), `Invalid boxStyle: ${gift.boxStyle}`);
  assert.ok(gift.label && gift.title && gift.from && gift.message, `Incomplete gift: ${gift.id}`);
}
for (const key of ['santa', 'reindeer', 'elves', 'tree']) {
  assert.ok(
    Array.isArray(CONFIG.characterQuotes?.[key]) && CONFIG.characterQuotes[key].length >= 1,
    `Missing quotes for ${key}`,
  );
}

console.log(
  `PASS: smoke tests passed (${CONFIG.gifts.length} gifts, default music: ${defaultMusic.path || 'built-in music box'})`,
);
