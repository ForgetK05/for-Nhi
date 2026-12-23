import assert from 'node:assert/strict';
import { CONFIG } from '../config.js';
import { parseMusicUrl } from '../music.js';

const validBoxStyles = new Set(['ruby', 'emerald', 'sapphire', 'ginger', 'starlight']);

// --- YouTube URL parsing ---
{
  const r = parseMusicUrl('https://www.youtube.com/watch?v=fEvM-OUbaKs');
  assert.equal(r.ok, true);
  assert.equal(r.provider, 'youtube');
  assert.equal(r.id, 'fEvM-OUbaKs');
  assert.equal(
    r.embedUrl,
    'https://www.youtube-nocookie.com/embed/fEvM-OUbaKs?playsinline=1&rel=0',
  );
}
{
  const r = parseMusicUrl('https://youtu.be/dQw4w9WgXcQ?t=42', { autoplay: true });
  assert.equal(r.ok, true);
  assert.equal(r.provider, 'youtube');
  assert.equal(r.id, 'dQw4w9WgXcQ');
  assert.match(r.embedUrl, /autoplay=1/);
}
{
  const r = parseMusicUrl('https://www.youtube.com/shorts/abcdefghijk');
  assert.equal(r.ok, true);
  assert.equal(r.id, 'abcdefghijk');
}
{
  const r = parseMusicUrl('https://music.youtube.com/watch?v=fEvM-OUbaKs');
  assert.equal(r.ok, true);
  assert.equal(r.provider, 'youtube');
}
{
  const r = parseMusicUrl('https://www.youtube.com/playlist?list=PL1234567890abcdef');
  assert.equal(r.ok, true);
  assert.equal(r.kind, 'playlist');
  assert.match(r.embedUrl, /videoseries\?playsinline=1&rel=0&list=PL1234567890abcdef/);
}

// --- Spotify URL parsing ---
{
  const r = parseMusicUrl('https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=abc');
  assert.equal(r.ok, true);
  assert.equal(r.provider, 'spotify');
  assert.equal(r.kind, 'track');
  assert.equal(
    r.embedUrl,
    'https://open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC?utm_source=generator&theme=0',
  );
}
{
  const r = parseMusicUrl('https://open.spotify.com/intl-vi/playlist/37i9dQZF1DX0Yxoavh5qJV');
  assert.equal(r.ok, true);
  assert.equal(r.provider, 'spotify');
  assert.equal(r.kind, 'playlist');
}
{
  const r = parseMusicUrl('https://open.spotify.com/album/1DFixLWuPkv3KT3TnV35m3');
  assert.equal(r.ok, true);
  assert.equal(r.kind, 'album');
}

// --- Invalid & unsafe URLs ---
for (const bad of [
  '',
  '   ',
  'not-a-url',
  'javascript:alert(1)',
  'data:text/html,<script>alert(1)</script>',
  'https://evil.example/watch?v=fEvM-OUbaKs',
  'https://youtube.com.evil.example/watch?v=fEvM-OUbaKs',
  'https://open.spotify.com/user/somebody',
  'https://www.youtube.com/watch?v=short',
]) {
  const r = parseMusicUrl(bad);
  assert.equal(r.ok, false, `Expected failure for: ${bad}`);
  assert.ok(r.error && r.error.length > 0);
}

// --- Owner CONFIG schema ---
assert.ok(CONFIG.site?.title, 'CONFIG.site.title is required');
const defaultMusic = parseMusicUrl(CONFIG.music?.defaultUrl);
assert.equal(defaultMusic.ok, true, 'CONFIG.music.defaultUrl must be a valid YouTube/Spotify URL');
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

console.log(`PASS: smoke tests passed (${CONFIG.gifts.length} gifts, default music: ${defaultMusic.provider})`);
