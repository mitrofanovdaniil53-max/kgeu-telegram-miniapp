const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const crypto = require('node:crypto').webcrypto;

// KV Free is limited per whole Cloudflare account: 1 000 list() and 1 000 write operations per day.
// These tests pin the behaviour that keeps the Telegram bot cron far below those limits.
const source = fs.readFileSync('workers/kgeu-schedule-bot/worker.js', 'utf8')
  .replace('export default {', 'globalThis.__worker = {');
const sent = [];
const sandbox = {
  console, crypto, TextEncoder, Response, Request, Headers, URL, URLSearchParams, Date,
  fetch: async (url, options = {}) => {
    if (String(url).includes('/sendMessage')) {
      sent.push(JSON.parse(options.body || '{}'));
      return new Response(JSON.stringify({ ok: true, result: {} }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    throw new Error('Unexpected fetch URL: ' + String(url));
  }
};
vm.runInNewContext(source, sandbox, { filename: 'workers/kgeu-schedule-bot/worker.js' });

function makeKv(initial = {}) {
  const values = new Map(Object.entries(initial));
  const stats = { lists: 0, puts: 0, deletes: 0 };
  return {
    values, stats,
    async get(key, type) {
      const v = values.get(key);
      if (v == null) return null;
      return type === 'json' ? JSON.parse(v) : v;
    },
    async put(key, value) { stats.puts++; values.set(key, String(value)); },
    async delete(key) { stats.deletes++; values.delete(key); },
    async list({ prefix = '' } = {}) {
      stats.lists++;
      return { keys: [...values.keys()].filter(k => k.startsWith(prefix)).sort().map(name => ({ name })), list_complete: true };
    }
  };
}

const user = (id, groupId = 1) => JSON.stringify({ telegramId: String(id), groupId, notifications: true });
const MINUTE = 60 * 1000;
// A timestamp whose minute is NOT a multiple of 10 (no sweep), and one that is.
const T_NO_SWEEP = Date.UTC(2026, 11, 3, 10, 3, 0);
const T_SWEEP = Date.UTC(2026, 11, 3, 10, 10, 0);

test('listUsers builds the index once and then lists nothing for an hour', async () => {
  const kv = makeKv({ 'user:1': user(1), 'user:2': user(2), 'user:3:group': '{}', 'user:3:notify': '1' });
  const env = { KGEU_SCHEDULE: kv };
  const first = await sandbox.listUsers(env, T_NO_SWEEP);
  assert.deepEqual(Array.from(first, u => u.telegramId).sort(), ['1', '2'], 'legacy sub-keys are not users');
  assert.equal(kv.stats.lists, 1);

  const second = await sandbox.listUsers(env, T_NO_SWEEP + 5 * MINUTE);
  assert.equal(second.length, 2);
  assert.equal(kv.stats.lists, 1, 'no list() within the hour');

  await sandbox.listUsers(env, T_NO_SWEEP + 61 * MINUTE);
  assert.equal(kv.stats.lists, 2, 'rebuilt after an hour');
});

test('saveUser adds a new user to the index without a list()', async () => {
  const kv = makeKv({ 'user:1': user(1) });
  const env = { KGEU_SCHEDULE: kv };
  await sandbox.listUsers(env, T_NO_SWEEP);
  await sandbox.saveUser(env, { telegramId: '9', groupId: 5, notifications: true });
  const users = await sandbox.listUsers(env, T_NO_SWEEP + MINUTE);
  assert.deepEqual(Array.from(users, u => u.telegramId).sort(), ['1', '9']);
  assert.equal(kv.stats.lists, 1);
});

test('listUsers skips ids whose profile no longer exists', async () => {
  const kv = makeKv({ 'user:1': user(1), 'user:2': user(2) });
  const env = { KGEU_SCHEDULE: kv };
  await sandbox.listUsers(env, T_NO_SWEEP);
  kv.values.delete('user:2');
  const users = await sandbox.listUsers(env, T_NO_SWEEP + MINUTE);
  assert.deepEqual(Array.from(users, u => u.telegramId), ['1']);
});

function reminder(id, fireAt, tgId = '7') {
  return JSON.stringify({ id, telegramId: tgId, title: 'Сдать отчёт', note: '', date: '2026-12-03', time: '13:05', fireAt });
}

test('minute cron reads only the reminder index: no list() and no write when nothing is due', async () => {
  const key = 'personal-reminder:7:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const kv = makeKv({
    [key]: reminder('a', T_NO_SWEEP + 60 * MINUTE),
    'reminder-index': JSON.stringify({ v: 1, items: [{ k: key, fireAt: T_NO_SWEEP + 60 * MINUTE }] })
  });
  sent.length = 0;
  await sandbox.processPersonalReminders({ KGEU_SCHEDULE: kv, BOT_TOKEN: 't' }, T_NO_SWEEP);
  assert.equal(kv.stats.lists, 0);
  assert.equal(kv.stats.puts, 0);
  assert.equal(sent.length, 0);
});

test('a due reminder in the index is sent once, deleted and removed from the index', async () => {
  const key = 'personal-reminder:7:bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  const fireAt = T_NO_SWEEP - MINUTE;
  const kv = makeKv({
    [key]: reminder('b', fireAt),
    'reminder-index': JSON.stringify({ v: 1, items: [{ k: key, fireAt }] })
  });
  sent.length = 0;
  const env = { KGEU_SCHEDULE: kv, BOT_TOKEN: 't' };
  await sandbox.processPersonalReminders(env, T_NO_SWEEP);
  assert.equal(sent.length, 1);
  assert.equal(kv.values.has(key), false);
  assert.deepEqual(JSON.parse(kv.values.get('reminder-index')).items, []);
  assert.equal(kv.stats.lists, 0);
  await sandbox.processPersonalReminders(env, T_NO_SWEEP + MINUTE);
  assert.equal(sent.length, 1, 'not sent twice');
});

test('every 10th minute a sweep finds legacy reminders that are missing from the index', async () => {
  const key = 'personal-reminder:7:cccccccc-cccc-cccc-cccc-cccccccccccc';
  const kv = makeKv({ [key]: reminder('c', T_SWEEP - 2 * MINUTE) });
  sent.length = 0;
  await sandbox.processPersonalReminders({ KGEU_SCHEDULE: kv, BOT_TOKEN: 't' }, T_SWEEP);
  assert.equal(kv.stats.lists, 1);
  assert.equal(sent.length, 1, 'legacy reminder still delivered');
  assert.equal(kv.values.has(key), false);
});

test('sweep indexes future legacy reminders so later minutes need no list()', async () => {
  const key = 'personal-reminder:7:dddddddd-dddd-dddd-dddd-dddddddddddd';
  const fireAt = T_SWEEP + 30 * MINUTE;
  const kv = makeKv({ [key]: reminder('d', fireAt) });
  const env = { KGEU_SCHEDULE: kv, BOT_TOKEN: 't' };
  await sandbox.processPersonalReminders(env, T_SWEEP);
  assert.deepEqual(JSON.parse(kv.values.get('reminder-index')).items, [{ k: key, fireAt }]);
  await sandbox.processPersonalReminders(env, T_SWEEP + MINUTE);
  assert.equal(kv.stats.lists, 1, 'only the sweep listed');
});

test('a reminder older than the 10 minute grace period is dropped, not sent', async () => {
  const key = 'personal-reminder:7:eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee';
  const fireAt = T_NO_SWEEP - 30 * MINUTE;
  const kv = makeKv({
    [key]: reminder('e', fireAt),
    'reminder-index': JSON.stringify({ v: 1, items: [{ k: key, fireAt }] })
  });
  sent.length = 0;
  await sandbox.processPersonalReminders({ KGEU_SCHEDULE: kv, BOT_TOKEN: 't' }, T_NO_SWEEP);
  assert.equal(sent.length, 0);
  assert.equal(kv.values.has(key), false);
});
