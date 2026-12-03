const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const crypto = require('node:crypto').webcrypto;

// Behavioural tests for bot webhook authenticity and the KV-budget-aware cron.

function loadWorker(file) {
  const source = fs.readFileSync(file, 'utf8').replace('export default {', 'globalThis.__worker = {');
  const logs = [];
  const sandbox = {
    console: {
      log: (...args) => logs.push(args.map(String).join(' ')),
      error: (...args) => logs.push(args.map(String).join(' ')),
    },
    crypto, TextEncoder, Response, Request, Headers, URL, URLSearchParams, Date, Intl,
    fetch: async () => new Response(JSON.stringify({ ok: true, response: 1, result: {}, data: { rasp: [] } }), { status: 200 })
  };
  vm.runInNewContext(source, sandbox, { filename: file });
  return { sandbox, worker: sandbox.__worker, logs };
}

function makeKv(initial = {}) {
  const values = new Map(Object.entries(initial));
  const ops = { get: 0, list: 0, put: 0, delete: 0 };
  return {
    values, ops,
    async get(key, type) { ops.get++; const v = values.get(key); if (v == null) return null; const t = type && typeof type === 'object' ? type.type : type; return t === 'json' ? JSON.parse(v) : v; },
    async put(key, value) { ops.put++; values.set(key, String(value)); },
    async delete(key) { ops.delete++; values.delete(key); },
    async list({ prefix = '' } = {}) {
      ops.list++;
      return { keys: [...values.keys()].filter(k => k.startsWith(prefix)).sort().map(name => ({ name })), list_complete: true };
    }
  };
}

// Moscow is UTC+3 all year.
function moscow(hour, minute) {
  return new Date(Date.UTC(2026, 11, 3, hour - 3, minute));
}

// ── Telegram bot ──────────────────────────────────────────────────────────────

const tg = loadWorker('workers/kgeu-schedule-bot/worker.js');

function tgUpdate(headers = {}) {
  return new Request('https://bot.test/webhook', { method: 'POST', headers, body: JSON.stringify({ update_id: 1 }) });
}

test('Telegram webhook rejects updates without the configured secret token', async () => {
  const env = { WEBHOOK_SECRET: 's3cret-value', KGEU_SCHEDULE: makeKv() };
  assert.equal((await tg.worker.fetch(tgUpdate(), env)).status, 401);
  assert.equal((await tg.worker.fetch(tgUpdate({ 'X-Telegram-Bot-Api-Secret-Token': 'wrong-value!' }), env)).status, 401);
  assert.equal((await tg.worker.fetch(tgUpdate({ 'X-Telegram-Bot-Api-Secret-Token': 's3cret-value' }), env)).status, 200);
});

test('Telegram webhook keeps working before the secret is configured (safe rollout)', async () => {
  assert.equal((await tg.worker.fetch(tgUpdate(), { KGEU_SCHEDULE: makeKv() })).status, 200);
});

test('Telegram bot no longer exposes a public cron trigger or the unused /api/me route', async () => {
  for (const path of ['/cron', '/api/me']) {
    const response = await tg.worker.fetch(new Request('https://bot.test' + path), { KGEU_SCHEDULE: makeKv() });
    assert.equal(response.status, 404, path);
  }
});

test('Telegram notification job reads the user directory only when there is work', async () => {
  const quiet = makeKv({ 'user:1': JSON.stringify({ telegramId: 1, groupId: 5 }), 'job:changes:2026-12-03T1000': '{"done":true}' });
  await tg.sandbox.runNotificationsJob({ KGEU_SCHEDULE: quiet }, moscow(10, 12));
  assert.equal(quiet.ops.list, 0, 'no list once the half-hour check is done');
  assert.equal(quiet.ops.get, 1, 'a finished window costs one KV read');

  const busy = makeKv({ 'user:1': JSON.stringify({ telegramId: 1, groupId: 5 }) });
  await tg.sandbox.runNotificationsJob({ KGEU_SCHEDULE: busy }, moscow(10, 31));
  assert.equal(busy.ops.list, 1, 'change check runs every 30 minutes');
  assert.equal(busy.values.get('job:changes:2026-12-03T1030'), '{"done":true}');
  await tg.sandbox.runNotificationsJob({ KGEU_SCHEDULE: busy }, moscow(10, 32));
  assert.equal(busy.ops.list, 1, 'the finished window is not scanned again');

  const night = makeKv({ 'user:1': JSON.stringify({ telegramId: 1, groupId: 5 }) });
  await tg.sandbox.runNotificationsJob({ KGEU_SCHEDULE: night }, moscow(2, 0));
  assert.equal(night.ops.list, 0, 'no checks at night');
});

test('Telegram lesson reminders 15 minutes before class are retired', () => {
  const source = fs.readFileSync('workers/kgeu-schedule-bot/worker.js', 'utf8');
  assert.ok(!source.includes('За 15 минут до пары'));
  assert.ok(!source.includes('REMINDER_MINUTES'));
});

test('Telegram personal reminders skip the KV list while nothing is due', async () => {
  const now = Date.UTC(2026, 11, 3, 10, 7); // minute 7: not a safety-scan minute
  const kv = makeKv({ 'personal-reminders:next': String(now + 3600_000) });
  await tg.sandbox.processPersonalReminders({ KGEU_SCHEDULE: kv }, now);
  assert.equal(kv.ops.list, 0);
  assert.equal(kv.ops.get, 1);
});

test('Telegram personal reminders are scanned when the marker is due, and the marker advances', async () => {
  const now = Date.UTC(2026, 11, 3, 10, 7);
  const later = now + 7200_000;
  const kv = makeKv({
    'personal-reminders:next': String(now - 1000),
    'personal-reminder:1:a': JSON.stringify({ telegramId: '1', title: 'T', date: '2026-12-03', time: '13:07', fireAt: now - 1000 }),
    'personal-reminder:1:b': JSON.stringify({ telegramId: '1', title: 'L', date: '2026-12-03', time: '15:07', fireAt: later }),
  });
  await tg.sandbox.processPersonalReminders({ KGEU_SCHEDULE: kv, BOT_TOKEN: 'test' }, now);
  assert.equal(kv.ops.list, 1);
  assert.equal(kv.values.has('personal-reminder:1:a'), false, 'due reminder sent and removed');
  assert.equal(kv.values.get('personal-reminders:next'), String(later));
});

test('Telegram reminder creation lowers the next-due marker', async () => {
  const kv = makeKv({ 'personal-reminders:next': '8640000000000000' });
  await tg.sandbox.notePersonalReminderFireAt({ KGEU_SCHEDULE: kv }, 1_900_000_000_000);
  assert.equal(kv.values.get('personal-reminders:next'), '1900000000000');
  await tg.sandbox.notePersonalReminderFireAt({ KGEU_SCHEDULE: kv }, 2_000_000_000_000);
  assert.equal(kv.values.get('personal-reminders:next'), '1900000000000', 'a later reminder keeps the earlier marker');
});

// ── VK bot ────────────────────────────────────────────────────────────────────

const vk = loadWorker('workers/kgeu-vk-bot/worker.js');
const ctx = { waitUntil() {} };

function vkEvent(body) {
  return new Request('https://vk-bot.test/', { method: 'POST', body: JSON.stringify(body) });
}

test('VK Callback API turns strict after the first event with the right key, whatever the setup order', async () => {
  // Separate isolate: the "registered" flag is cached per isolate.
  const fresh = loadWorker('workers/kgeu-vk-bot/worker.js');
  const kv = makeKv();
  const env = { VK_CALLBACK_SECRET: 'vk-secret', CONFIRMATION_CODE: 'abc123', KGEU_VK_USERS: kv };
  const base = { type: 'confirmation', group_id: 241328142 };
  assert.equal((await fresh.worker.fetch(vkEvent(base), env, ctx)).status, 200, 'key not yet typed in VK: still served');
  const ok = await fresh.worker.fetch(vkEvent({ ...base, secret: 'vk-secret' }), env, ctx);
  assert.equal(ok.status, 200);
  assert.equal(await ok.text(), 'abc123');
  assert.equal(kv.values.get('callback-secret:registered:v1'), '1');
  assert.equal((await fresh.worker.fetch(vkEvent(base), env, ctx)).status, 403, 'no key after confirmation');
  assert.equal((await fresh.worker.fetch(vkEvent({ ...base, secret: 'nope-nope' }), env, ctx)).status, 403, 'wrong key');
});

test('VK Callback API rejects events addressed to another community', async () => {
  const response = await vk.worker.fetch(vkEvent({ type: 'confirmation', group_id: 1 }), { KGEU_VK_USERS: makeKv() }, ctx);
  assert.equal(response.status, 403);
});

test('VK Callback API keeps working before the secret is configured (safe rollout)', async () => {
  const response = await vk.worker.fetch(vkEvent({ type: 'confirmation', group_id: 241328142 }), { CONFIRMATION_CODE: 'abc123', KGEU_VK_USERS: makeKv() }, ctx);
  assert.equal(response.status, 200);
});

test('VK bot does not log message texts or sender IDs', async () => {
  vk.logs.length = 0;
  const env = { KGEU_VK_USERS: makeKv() };
  const pending = [];
  await vk.worker.fetch(vkEvent({
    type: 'message_new', group_id: 241328142,
    object: { message: { from_id: 777000111, peer_id: 777000111, text: 'секретный текст' } }
  }), env, { waitUntil(p) { pending.push(p); } });
  await Promise.allSettled(pending);
  const joined = vk.logs.join('\n');
  assert.ok(!joined.includes('секретный текст'), joined);
  assert.ok(!joined.includes('777000111'), joined);
});

test('VK cron reads the user directory only for the 07:00 digest and 30-minute change checks', async () => {
  const quiet = makeKv({ 'user:1': JSON.stringify({ vkId: 1, groupId: 5 }), 'vk-personal-reminders:next': String(Date.now() + 86_400_000) });
  await vk.sandbox.runCron({ KGEU_VK_USERS: quiet }, moscow(10, 12));
  assert.equal(quiet.ops.list, 0);

  const busy = makeKv({ 'user:1': JSON.stringify({ vkId: 1, groupId: 5 }), 'vk-personal-reminders:next': String(Date.now() + 86_400_000) });
  await vk.sandbox.runCron({ KGEU_VK_USERS: busy }, moscow(10, 31));
  assert.ok(busy.ops.list >= 1);
});

test('VK bot opens the canonical Mini App address', () => {
  const source = fs.readFileSync('workers/kgeu-vk-bot/worker.js', 'utf8');
  assert.ok(source.includes('"https://mitrofanovdaniil53-max.github.io/kgeu-telegram-miniapp/apps/vk/"'));
  assert.ok(!source.includes('kgeu-schedule-vk/index.html'));
});

// ── KV write budget for notifications ─────────────────────────────────────────

function loadWorkerWithSend(file, sendOk = () => true) {
  const source = fs.readFileSync(file, 'utf8').replace('export default {', 'globalThis.__worker = {');
  const sent = [];
  const sandbox = {
    console: { log() {}, error() {} },
    crypto, TextEncoder, Response, Request, Headers, URL, URLSearchParams, Date, Intl,
    fetch: async (url, options = {}) => {
      const u = String(url);
      if (u.includes('sendMessage') || u.includes('messages.send')) {
        const body = options.body == null ? '' : String(options.body);
        let chat = '';
        try { chat = String(JSON.parse(body).chat_id); } catch (_) { chat = new URLSearchParams(body).get('peer_id') || new URLSearchParams(body).get('user_id') || ''; }
        sent.push(chat);
        const ok = sendOk(chat);
        if (u.includes('messages.send')) return new Response(JSON.stringify(ok === true ? { response: 1 } : { error: { error_code: 901, error_msg: 'denied' } }), { status: 200 });
        if (ok === true) return new Response(JSON.stringify({ ok: true }), { status: 200 });
        const code = ok === 'blocked' ? 403 : 500;
        return new Response(JSON.stringify({ ok: false, error_code: code, description: 'test' }), { status: code });
      }
      return new Response(JSON.stringify({ data: { rasp: [] } }), { status: 200 });
    }
  };
  vm.runInNewContext(source, sandbox, { filename: file });
  return { sandbox, sent };
}

test('Telegram 07:00 digest costs one KV write per run, not per user, and is not repeated', async () => {
  const { sandbox, sent } = loadWorkerWithSend('workers/kgeu-schedule-bot/worker.js');
  const users = {};
  for (let i = 1; i <= 30; i++) users['user:' + i] = JSON.stringify({ telegramId: i, groupId: 5, groupName: 'Г-1' });
  const kv = makeKv({ ...users, 'job:changes:2026-12-03T0700': '{"done":true}' });
  await sandbox.runNotificationsJob({ KGEU_SCHEDULE: kv, BOT_TOKEN: 't' }, moscow(7, 0));
  assert.equal(sent.length, 30);
  const writes = [...kv.values.keys()].filter(k => !k.startsWith('user:') && !k.startsWith('job:changes:'));
  assert.deepEqual(writes, ['job:daily:2026-12-03']);
  await sandbox.runNotificationsJob({ KGEU_SCHEDULE: kv, BOT_TOKEN: 't' }, moscow(7, 1));
  assert.equal(sent.length, 30, 'a repeated tick must not resend the digest');
});

test('Telegram digest larger than one run continues on the next minute without duplicates', async () => {
  const { sandbox, sent } = loadWorkerWithSend('workers/kgeu-schedule-bot/worker.js');
  const users = {};
  for (let i = 1; i <= 100; i++) users['user:' + i] = JSON.stringify({ telegramId: i, groupId: 100 + (i % 7), groupName: 'Г' });
  const kv = makeKv({ ...users, 'job:changes:2026-12-03T0700': '{"done":true}' });
  let runs = 0;
  while (!String(kv.values.get('job:daily:2026-12-03') || '').includes('done') && runs < 10) {
    const budget = { left: 45 };
    await sandbox.runNotificationsJob({ KGEU_SCHEDULE: kv, BOT_TOKEN: 't' }, moscow(7, runs), budget);
    assert.ok(budget.left >= 0);
    runs++;
  }
  assert.ok(runs >= 3, 'needs several runs: ' + runs);
  assert.equal(sent.length, 100);
  assert.equal(new Set(sent).size, 100, 'nobody gets the digest twice');
});

test('Telegram cron run stops starting new work at its time limit', async () => {
  const { sandbox, sent } = loadWorkerWithSend('workers/kgeu-schedule-bot/worker.js');
  const users = {};
  for (let i = 1; i <= 10; i++) users['user:' + i] = JSON.stringify({ telegramId: i, groupId: 5 });
  const kv = makeKv({ ...users, 'job:changes:2026-12-03T0700': '{"done":true}' });
  await sandbox.runNotificationsJob({ KGEU_SCHEDULE: kv, BOT_TOKEN: 't' }, moscow(7, 0), { left: 45, deadline: Date.now() - 1 });
  assert.equal(sent.length, 0);
  assert.notEqual(kv.values.get('job:daily:2026-12-03'), '{"done":true}', 'job resumes on the next minute');
  await sandbox.runNotificationsJob({ KGEU_SCHEDULE: kv, BOT_TOKEN: 't' }, moscow(7, 1));
  assert.equal(sent.length, 10);
});

test('Telegram users who blocked the bot are flagged once and skipped afterwards', async () => {
  const { sandbox, sent } = loadWorkerWithSend('workers/kgeu-schedule-bot/worker.js', chat => chat === '2' ? 'blocked' : true);
  const kv = makeKv({
    'user:1': JSON.stringify({ telegramId: 1, groupId: 5 }),
    'user:2': JSON.stringify({ telegramId: 2, groupId: 5 }),
    'job:changes:2026-12-03T0700': '{"done":true}', 'job:changes:2026-12-04T0700': '{"done":true}'
  });
  await sandbox.runNotificationsJob({ KGEU_SCHEDULE: kv, BOT_TOKEN: 't' }, moscow(7, 0));
  assert.deepEqual(sent, ['1', '2']);
  assert.ok(JSON.parse(kv.values.get('user:2')).unreachableAt);
  sent.length = 0;
  await sandbox.runNotificationsJob({ KGEU_SCHEDULE: kv, BOT_TOKEN: 't' }, new Date(Date.UTC(2026, 11, 4, 4, 0)));
  assert.deepEqual(sent, ['1'], 'blocked user skipped the next day');
});

test('Telegram change notice writes per-user markers only after a partial failure', async () => {
  const users = {};
  for (let i = 1; i <= 5; i++) users['user:' + i] = JSON.stringify({ telegramId: i, groupId: 5, groupName: 'Г-1' });

  const ok = loadWorkerWithSend('workers/kgeu-schedule-bot/worker.js');
  const kv = makeKv({ ...users, 'schedule-snapshot:5:2026-12-03': 'old', 'schedule-snapshot:5:2026-12-04': 'old' });
  await ok.sandbox.runNotificationsJob({ KGEU_SCHEDULE: kv, BOT_TOKEN: 't' }, moscow(10, 30));
  assert.equal(ok.sent.length, 10, 'today and tomorrow changed for 5 users');
  assert.equal([...kv.values.keys()].filter(k => k.startsWith('schedule-change:')).length, 0);

  const flaky = loadWorkerWithSend('workers/kgeu-schedule-bot/worker.js', chat => chat !== '3');
  // chat 3 fails with a temporary error (500), so it is retried; 403 would mean "blocked".
  const kv2 = makeKv({ ...users, 'schedule-snapshot:5:2026-12-03': 'old' });
  await flaky.sandbox.runNotificationsJob({ KGEU_SCHEDULE: kv2, BOT_TOKEN: 't' }, moscow(10, 30));
  assert.equal(kv2.values.get('schedule-snapshot:5:2026-12-03'), 'old', 'snapshot kept so the failed user is retried');
  assert.equal([...kv2.values.keys()].filter(k => k.startsWith('schedule-change:')).length, 4);
  flaky.sent.length = 0;
  await flaky.sandbox.runNotificationsJob({ KGEU_SCHEDULE: kv2, BOT_TOKEN: 't' }, moscow(11, 0));
  assert.deepEqual(flaky.sent, ['3'], 'only the user who missed the notice is retried');
});

test('VK 07:00 digest costs one KV write per group and is not repeated', async () => {
  const { sandbox, sent } = loadWorkerWithSend('workers/kgeu-vk-bot/worker.js');
  const users = {};
  for (let i = 1; i <= 20; i++) users['user:' + i] = JSON.stringify({ vkId: i, groupId: 5, groupName: 'Г-1', dailyNotifications: true, changeNotifications: false });
  const kv = makeKv({ ...users, 'vk-personal-reminders:next': String(Date.now() + 86_400_000) });
  await sandbox.runCron({ KGEU_VK_USERS: kv, VK_TOKEN: 't' }, moscow(7, 0));
  assert.equal(sent.length, 20);
  const notificationKeys = [...kv.values.keys()].filter(k => !k.startsWith('user:') && k !== 'vk-personal-reminders:next').sort();
  assert.deepEqual(notificationKeys, ['vk-daily-sent:5:2026-12-03', 'vk-job:daily:2026-12-03']);
  await sandbox.runCron({ KGEU_VK_USERS: kv, VK_TOKEN: 't' }, moscow(7, 5));
  assert.equal(sent.length, 20);
});

test('VK digest that exceeds one run continues on the next tick without duplicates', async () => {
  const { sandbox, sent } = loadWorkerWithSend('workers/kgeu-vk-bot/worker.js');
  const users = {};
  for (let i = 1; i <= 60; i++) users['user:' + i] = JSON.stringify({ vkId: i, groupId: 10 + (i % 4), groupName: 'Г', dailyNotifications: true, changeNotifications: false });
  const kv = makeKv({ ...users, 'vk-personal-reminders:next': String(Date.now() + 86_400_000) });
  await sandbox.runCron({ KGEU_VK_USERS: kv, VK_TOKEN: 't' }, moscow(7, 0));
  assert.ok(sent.length < 60 && sent.length > 0, 'first tick stops within its budget: ' + sent.length);
  assert.equal(kv.values.has('vk-job:daily:2026-12-03'), false);
  await sandbox.runCron({ KGEU_VK_USERS: kv, VK_TOKEN: 't' }, moscow(7, 5));
  assert.equal(sent.length, 60);
  assert.equal(new Set(sent).size, 60);
  assert.equal(kv.values.get('vk-job:daily:2026-12-03'), '1');
});

test('the two bots share one KV namespace without touching each other\'s keys', async () => {
  const now = Date.UTC(2026, 11, 3, 10, 0); // safety-scan minute for both bots
  const tgReminder = JSON.stringify({ id: 'a', telegramId: '11', title: 'T', date: '2026-12-04', time: '10:00', fireAt: now + 86_400_000 });
  const vkReminder = JSON.stringify({ id: 'b', vkId: 22, title: 'V', date: '2026-12-04', time: '11:00', fireAt: now + 90_000_000 });
  const kv = makeKv({ 'personal-reminder:11:a': tgReminder, 'personal-reminder:22:b': vkReminder });
  await tg.sandbox.processPersonalReminders({ KGEU_SCHEDULE: kv, BOT_TOKEN: 't' }, now);
  await vk.sandbox.processPersonalReminders({ KGEU_VK_USERS: kv, VK_TOKEN: 't' }, now);
  assert.equal(kv.values.get('personal-reminder:11:a'), tgReminder, 'VK bot keeps Telegram reminders');
  assert.equal(kv.values.get('personal-reminder:22:b'), vkReminder, 'Telegram bot keeps VK reminders');
  assert.equal(kv.values.get('personal-reminders:next'), String(now + 86_400_000), 'Telegram marker counts only Telegram reminders');
  assert.equal(kv.values.get('vk-personal-reminders:next'), String(now + 90_000_000), 'VK has its own marker');
  const vkSource = fs.readFileSync('workers/kgeu-vk-bot/worker.js', 'utf8');
  assert.ok(!vkSource.includes('`daily-sent:'), 'VK digest markers must not collide with Telegram');
});

// ── Self-registered webhook secrets (derived from the bot token) ──────────────

function loadWithFetch(file, handler) {
  const source = fs.readFileSync(file, 'utf8').replace('export default {', 'globalThis.__worker = {');
  const calls = [];
  const sandbox = {
    console: { log() {}, error() {} },
    crypto, TextEncoder, Response, Request, Headers, URL, URLSearchParams, Date, Intl,
    fetch: async (url, options = {}) => { calls.push({ url: String(url), body: options.body }); return handler(String(url), options); }
  };
  vm.runInNewContext(source, sandbox, { filename: file });
  return { sandbox, worker: sandbox.__worker, calls };
}

test('Telegram bot registers a token-derived webhook secret and then enforces it', async () => {
  const bot = loadWithFetch('workers/kgeu-schedule-bot/worker.js', (url) => {
    if (url.endsWith('/getWebhookInfo')) return new Response(JSON.stringify({ ok: true, result: { url: 'https://kgeu-schedule-bot.example.workers.dev/', allowed_updates: ['message', 'callback_query'] } }));
    return new Response(JSON.stringify({ ok: true, result: true }));
  });
  const env = { BOT_TOKEN: '123:test-token', KGEU_SCHEDULE: makeKv() };
  const secret = await bot.sandbox.webhookSecret(env);
  assert.match(secret, /^[0-9a-f]{64}$/);
  assert.ok(!secret.includes('test-token'));

  assert.equal((await bot.worker.fetch(tgUpdate(), env)).status, 200, 'before registration: accepted without header');
  assert.equal((await bot.worker.fetch(tgUpdate({ 'X-Telegram-Bot-Api-Secret-Token': 'forged' }), env)).status, 401);

  await bot.sandbox.ensureWebhookSecret(env);
  const setCall = bot.calls.find(c => c.url.endsWith('/setWebhook'));
  const params = JSON.parse(setCall.body);
  assert.equal(params.url, 'https://kgeu-schedule-bot.example.workers.dev/');
  assert.equal(params.secret_token, secret);
  assert.deepEqual(params.allowed_updates, ['message', 'callback_query']);
  assert.equal(env.KGEU_SCHEDULE.values.get('webhook-secret:registered:v1'), '1');

  assert.equal((await bot.worker.fetch(tgUpdate(), env)).status, 401, 'after registration: header required');
  assert.equal((await bot.worker.fetch(tgUpdate({ 'X-Telegram-Bot-Api-Secret-Token': secret }), env)).status, 200);
});

test('VK bot writes a token-derived secret into its own Callback API server and then enforces it', async () => {
  const bot = loadWithFetch('workers/kgeu-vk-bot/worker.js', (url) => {
    if (url.includes('groups.getCallbackServers')) {
      return new Response(JSON.stringify({ response: { count: 2, items: [
        { id: 7, title: 'KGEU', url: 'https://kgeu-vk-bot.2vkv544dmd.workers.dev/', secret_key: '' },
        { id: 8, title: 'Other', url: 'https://example.org/hook', secret_key: '' }
      ] } }));
    }
    return new Response(JSON.stringify({ response: 1 }));
  });
  const env = { VK_TOKEN: 'vk1.test-token', CONFIRMATION_CODE: 'abc', KGEU_VK_USERS: makeKv() };
  const secret = await bot.sandbox.callbackSecret(env);
  assert.match(secret, /^[0-9a-f]{40}$/);
  const event = (extra = {}) => vkEvent({ type: 'confirmation', group_id: 241328142, ...extra });

  assert.equal((await bot.worker.fetch(event(), env, ctx)).status, 200);
  // Before registration a forged key is no worse than no key (both accepted, as before
  // the rollout); it must not switch the bot to strict mode.
  assert.equal((await bot.worker.fetch(event({ secret: 'forged' }), env, ctx)).status, 200);
  assert.equal(env.KGEU_VK_USERS.values.has('callback-secret:registered:v1'), false);

  await bot.sandbox.ensureCallbackSecret(env);
  const edits = bot.calls.filter(c => c.url.includes('groups.editCallbackServer'));
  assert.equal(edits.length, 1, 'only this Worker\'s server is edited');
  const body = new URLSearchParams(String(edits[0].body));
  assert.equal(body.get('server_id'), '7');
  assert.equal(body.get('url'), 'https://kgeu-vk-bot.2vkv544dmd.workers.dev/');
  assert.equal(body.get('secret_key'), secret);

  assert.equal((await bot.worker.fetch(event(), env, ctx)).status, 403, 'after registration: key required');
  assert.equal((await bot.worker.fetch(event({ secret: 'forged' }), env, ctx)).status, 403, 'after registration: wrong key rejected');
  assert.equal((await bot.worker.fetch(event({ secret }), env, ctx)).status, 200);
});

test('a failed VK secret setup leaves the bot accepting events (no outage)', async () => {
  const bot = loadWithFetch('workers/kgeu-vk-bot/worker.js', () =>
    new Response(JSON.stringify({ error: { error_code: 15, error_msg: 'Access denied' } })));
  const env = { VK_TOKEN: 'vk1.test-token', CONFIRMATION_CODE: 'abc', KGEU_VK_USERS: makeKv() };
  await assert.rejects(bot.sandbox.ensureCallbackSecret(env));
  assert.equal((await bot.worker.fetch(vkEvent({ type: 'confirmation', group_id: 241328142 }), env, ctx)).status, 200);
});
