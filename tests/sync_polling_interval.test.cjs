const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const tg = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const vk = fs.readFileSync(path.join(root, 'apps/vk/index.html'), 'utf8');

// Cloudflare Workers Free: 100 000 requests/day for the whole account. Periodic cloud polling
// must stay slow; fast refresh comes from visibilitychange and local-edit syncs instead.
const MIN_POLL_MS = 30000;

function pollIntervals(html, marker) {
  const out = [];
  const re = new RegExp(marker + '[\\s\\S]{0,200}?\\},\\s*(\\d+)\\s*\\)', 'g');
  let m;
  while ((m = re.exec(html))) out.push(Number(m[1]));
  return out;
}

test('Telegram periodic cloud sync is not faster than 30 s', () => {
  const found = pollIntervals(tg, "serviceAutoSync\\('periodic'\\)");
  assert.ok(found.length >= 1, 'periodic auto sync loop not found');
  for (const ms of found) assert.ok(ms >= MIN_POLL_MS, 'interval ' + ms + ' ms is too fast');
});

test('VK periodic cloud sync loops are not faster than 30 s', () => {
  const found = [
    ...pollIntervals(vk, "serviceAutoSync\\('periodic'\\)"),
    ...pollIntervals(vk, "syncNow\\('periodic'\\)"),
  ];
  assert.ok(found.length >= 2, 'expected both VK sync loops');
  for (const ms of found) assert.ok(ms >= MIN_POLL_MS, 'interval ' + ms + ' ms is too fast');
});

test('VK stops polling and explains when the VK session expired', () => {
  assert.match(vk, /__kgeuSyncAuthExpired\s*=\s*true/);
  assert.match(vk, /Сессия VK устарела/);
  assert.match(vk, /if \(window\.__kgeuSyncAuthExpired\) return;/);
});

test('VK shared sync refreshes on return to the app', () => {
  assert.match(vk, /syncNow\('visible'\)/);
});
