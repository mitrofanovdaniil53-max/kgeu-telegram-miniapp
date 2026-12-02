const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');

const tg = fs.readFileSync('index.html', 'utf8');
const vk = fs.readFileSync('apps/vk/index.html', 'utf8');

test('VK frontend loads vk-bridge from a pinned version with subresource integrity', () => {
  const tag = vk.match(/<script[^>]*vk-bridge[^>]*>/);
  assert.ok(tag, 'vk-bridge script tag must exist');
  assert.match(tag[0], /vk-bridge@\d+\.\d+\.\d+\//, 'version must be pinned');
  assert.match(tag[0], /integrity="sha384-[A-Za-z0-9+/=]+"/, 'integrity hash required');
  assert.match(tag[0], /crossorigin="anonymous"/);
});

test('both frontends enlarge tap targets to 44px without changing layout', () => {
  for (const [name, html] of [['telegram', tg], ['vk', vk]]) {
    const block = html.match(/<style id="kgeu-tap-targets">([\s\S]*?)<\/style>/);
    assert.ok(block, name + ': tap-target block missing');
    assert.ok(block[1].includes('.top-shell .icon-btn::after'), name);
    assert.ok(block[1].includes('.kgeu-note-icon::after'), name);
    assert.ok(block[1].includes('.tabs .tab::after'), name);
    assert.ok(!/width\s*:|height\s*:/.test(block[1]), name + ': must not resize elements, only extend hit areas');
  }
});

test('Telegram and VK keep identical tap-target rules (parity)', () => {
  const pick = html => html.match(/<style id="kgeu-tap-targets">([\s\S]*?)<\/style>/)[1];
  assert.equal(pick(tg), pick(vk));
});
