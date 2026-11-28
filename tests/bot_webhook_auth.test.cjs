const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');

function load(file) {
  const source = fs.readFileSync(file, 'utf8').replace('export default {', 'globalThis.__worker = {');
  const sandbox = { console, URL, URLSearchParams, Response, Request, Headers, TextEncoder, Date, Math, JSON, fetch: async () => new Response('{}') };
  vm.runInNewContext(source, sandbox, { filename: file });
  return sandbox.__worker;
}

const ctx = { waitUntil() {} };
const tg = load('workers/kgeu-schedule-bot/worker.js');
const vk = load('workers/kgeu-vk-bot/worker.js');

function tgRequest(headers, body) {
  return new Request('https://bot.test/webhook', { method: 'POST', headers, body });
}
function vkRequest(payload) {
  return new Request('https://vk.test/', { method: 'POST', body: JSON.stringify(payload) });
}

test('Telegram webhook rejects missing or wrong secret token when a secret is configured', async () => {
  const env = { TELEGRAM_WEBHOOK_SECRET: 's3cret-value' };
  for (const headers of [{}, { 'X-Telegram-Bot-Api-Secret-Token': 'wrong' }, { 'X-Telegram-Bot-Api-Secret-Token': 's3cret-valu' }]) {
    const response = await tg.fetch(tgRequest(headers, '{}'), env, ctx);
    assert.equal(response.status, 403);
  }
});

test('Telegram webhook with the correct secret reaches request processing', async () => {
  const env = { TELEGRAM_WEBHOOK_SECRET: 's3cret-value' };
  const response = await tg.fetch(tgRequest({ 'X-Telegram-Bot-Api-Secret-Token': 's3cret-value' }, 'not json'), env, ctx);
  assert.equal(response.status, 400, 'authenticated request must get past the guard and fail on bad JSON');
});

test('Telegram webhook stays open until a secret is configured (safe rollout)', async () => {
  const response = await tg.fetch(tgRequest({}, 'not json'), {}, ctx);
  assert.equal(response.status, 400);
});

test('VK callback rejects events with a wrong or missing secret when configured', async () => {
  const env = { VK_CALLBACK_SECRET: 'vk-s3cret' };
  for (const payload of [{ type: 'message_new', object: {} }, { type: 'message_new', secret: 'nope', object: {} }]) {
    const response = await vk.fetch(vkRequest(payload), env, ctx);
    assert.equal(response.status, 403);
  }
});

test('VK callback rejects events from another community when VK_GROUP_ID is configured', async () => {
  const env = { VK_GROUP_ID: '123' };
  const bad = await vk.fetch(vkRequest({ type: 'message_new', group_id: 999, object: {} }), env, ctx);
  assert.equal(bad.status, 403);
  const good = await vk.fetch(vkRequest({ type: 'unknown_event', group_id: 123 }), env, ctx);
  assert.notEqual(good.status, 403);
});

test('VK callback accepts events with the correct secret', async () => {
  const env = { VK_CALLBACK_SECRET: 'vk-s3cret' };
  const response = await vk.fetch(vkRequest({ type: 'unknown_event', secret: 'vk-s3cret' }), env, ctx);
  assert.notEqual(response.status, 403);
});

test('VK confirmation uses only the CONFIRMATION_CODE secret and has no hardcoded fallback', async () => {
  const missing = await vk.fetch(vkRequest({ type: 'confirmation' }), {}, ctx);
  assert.equal(missing.status, 500);
  const configured = await vk.fetch(vkRequest({ type: 'confirmation' }), { CONFIRMATION_CODE: 'abc123' }, ctx);
  assert.equal(configured.status, 200);
  assert.equal(await configured.text(), 'abc123');
});

test('Telegram bot /cron debug trigger is closed unless CRON_SECRET matches', async () => {
  let started = 0;
  const trackingCtx = { waitUntil(p) { started++; Promise.resolve(p).catch(() => {}); } };
  const req = headers => new Request('https://bot.test/cron', { method: 'GET', headers });
  for (const [env, headers] of [[{}, {}], [{ CRON_SECRET: 'c-secret' }, {}], [{ CRON_SECRET: 'c-secret' }, { 'X-Cron-Secret': 'wrong' }]]) {
    const response = await tg.fetch(req(headers), env, trackingCtx);
    assert.equal(response.status, 404);
  }
  assert.equal(started, 0, 'no notification job may start without the secret');
  const ok = await tg.fetch(req({ 'X-Cron-Secret': 'c-secret' }), { CRON_SECRET: 'c-secret' }, trackingCtx);
  assert.equal(ok.status, 200);
  assert.equal(started, 1);
});

const backend = (() => {
  const source = fs.readFileSync('backend/worker.js', 'utf8').replace('export default {', 'globalThis.__worker = {');
  let upstream = 0;
  const sandbox = { TextEncoder, console, Date, URL, URLSearchParams, Response, Request, Headers,
    fetch: async () => { upstream++; return new Response(JSON.stringify({ data: { lessons: [] } })); } };
  vm.runInNewContext(source, sandbox, { filename: 'backend/worker.js' });
  return { worker: sandbox.__worker, calls: () => upstream };
})();

test('schedule proxy rejects dates outside the accepted window before calling upstream', async () => {
  const before = backend.calls();
  for (const date of ['1999-01-01', '2019-12-31', '2099-01-01']) {
    const response = await backend.worker.fetch(new Request('https://w.test/api/rasp?idGroup=1&sdate=' + date), {});
    assert.equal(response.status, 400, date);
  }
  assert.equal(backend.calls(), before);
});

test('schedule proxy returns 429 when the optional limiter denies the request, and is a no-op without it', async () => {
  const denied = { SCHEDULE_LIMITER: { limit: async () => ({ success: false }) } };
  const limited = await backend.worker.fetch(new Request('https://w.test/api/rasp?idGroup=1&sdate=2026-11-01'), denied);
  assert.equal(limited.status, 429);
  const limitedGroups = await backend.worker.fetch(new Request('https://w.test/api/groups?year=2026-2027'), denied);
  assert.equal(limitedGroups.status, 429);
  const broken = { SCHEDULE_LIMITER: { limit: async () => { throw new Error('boom'); } } };
  const ok = await backend.worker.fetch(new Request('https://w.test/api/rasp?idGroup=1&sdate=2026-11-01'), broken);
  assert.equal(ok.status, 200, 'a limiter failure must not take the timetable down');
  const none = await backend.worker.fetch(new Request('https://w.test/api/rasp?idGroup=1&sdate=2026-11-01'), {});
  assert.equal(none.status, 200);
});
