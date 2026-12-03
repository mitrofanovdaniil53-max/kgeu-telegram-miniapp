const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const crypto = require('node:crypto').webcrypto;

// HTTP-level hardening of the shared API: rate limits, error hygiene, body limits
// and the cheap "not modified" poll.
const source = fs.readFileSync('backend/worker.js', 'utf8')
  .replace('export default {', 'globalThis.__worker = {');
let upstreamCalls = 0;
const sandbox = {
  TextEncoder, console: { ...console, error() {} }, Date, URL, URLSearchParams, Response, Request, Headers, crypto,
  btoa: globalThis.btoa, FormData, Blob,
  fetch: async () => {
    upstreamCalls++;
    return new Response(JSON.stringify({ data: { lessons: [] } }), { status: 200 });
  }
};
vm.runInNewContext(source, sandbox, { filename: 'backend/worker.js' });
const worker = sandbox.__worker;

const APP_SECRET = 'test-only-vk-mini-app-secret';

async function vkHeaders(userId = '424242') {
  const params = new URLSearchParams({ vk_app_id: '1', vk_user_id: userId, vk_ts: String(Math.floor(Date.now() / 1000)) });
  const signedString = new URLSearchParams([...params.entries()].sort(([a], [b]) => a.localeCompare(b))).toString();
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(APP_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sign = Buffer.from(new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signedString)))).toString('base64url');
  params.set('sign', sign);
  return { 'X-VK-Launch-Params': params.toString() };
}

function fakeDb({ revision = 7, failWith = null } = {}) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      const statement = sql.replace(/\s+/g, ' ').trim();
      return {
        bind() { return this; },
        async first() {
          calls.push(statement);
          if (failWith) throw new Error(failWith);
          if (statement.startsWith('SELECT account_id FROM account_identities')) return { account_id: 'vk:424242' };
          if (statement.startsWith('SELECT revision, updated_at FROM account_state')) return { revision, updated_at: 1000 };
          if (statement.startsWith('SELECT state_json')) {
            return { state_json: JSON.stringify({ envelopeVersion: 1, serviceData: { tasks: [] }, personalData: {}, profileData: {} }), schema_version: 4, revision, updated_at: 1000 };
          }
          return null;
        },
        async run() { calls.push(statement); return { meta: { changes: 1 } }; },
        async all() { calls.push(statement); return { results: [] }; }
      };
    }
  };
}

function limiter(allowed) {
  const keys = [];
  return { keys, async limit({ key }) { keys.push(key); return { success: allowed }; } };
}

test('authenticated endpoints are rate limited per platform user', async () => {
  const RATE_LIMIT_USER = limiter(false);
  const env = { DB: fakeDb(), VK_APP_SECRET: APP_SECRET, RATE_LIMIT_USER };
  const response = await worker.fetch(new Request('https://w.test/api/sync', { headers: await vkHeaders() }), env);
  assert.equal(response.status, 429);
  assert.equal((await response.json()).error, 'rate_limited');
  assert.deepEqual(RATE_LIMIT_USER.keys, ['vk:424242']);
});

test('a broken or missing rate limiter never blocks requests', async () => {
  const env = { DB: fakeDb(), VK_APP_SECRET: APP_SECRET, RATE_LIMIT_USER: { async limit() { throw new Error('down'); } } };
  const response = await worker.fetch(new Request('https://w.test/api/sync', { headers: await vkHeaders() }), env);
  assert.equal(response.status, 200);
});

test('public timetable proxy is rate limited per IP before calling upstream', async () => {
  upstreamCalls = 0;
  const RATE_LIMIT_PUBLIC = limiter(false);
  const request = new Request('https://w.test/api/rasp?idGroup=1&sdate=2026-12-01', { headers: { 'CF-Connecting-IP': '203.0.113.5' } });
  const response = await worker.fetch(request, { RATE_LIMIT_PUBLIC });
  assert.equal(response.status, 429);
  assert.equal(upstreamCalls, 0);
  assert.deepEqual(RATE_LIMIT_PUBLIC.keys, ['ip:203.0.113.5']);
});

test('timetable proxy rejects dates far outside the academic range', async () => {
  upstreamCalls = 0;
  for (const date of ['1999-01-01', '2099-01-01']) {
    const response = await worker.fetch(new Request('https://w.test/api/rasp?idGroup=1&sdate=' + date), {});
    assert.equal(response.status, 400, date);
  }
  assert.equal(upstreamCalls, 0);
});

test('internal errors are not leaked to clients', async () => {
  const env = { DB: fakeDb({ failWith: 'D1_ERROR: no such table: account_identities: SQLITE_ERROR' }), VK_APP_SECRET: APP_SECRET };
  const response = await worker.fetch(new Request('https://w.test/api/sync', { headers: await vkHeaders() }), env);
  const body = await response.json();
  assert.equal(response.status, 500);
  assert.equal(body.error, 'server_error');
  assert.ok(!JSON.stringify(body).includes('SQLITE'));
});

test('known client errors keep their codes', async () => {
  const response = await worker.fetch(new Request('https://w.test/api/sync'), { DB: fakeDb() });
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error, 'auth_required');
});

test('oversized sync bodies are rejected before parsing', async () => {
  const env = { DB: fakeDb(), VK_APP_SECRET: APP_SECRET };
  const body = JSON.stringify({ serviceData: { blob: 'x'.repeat(1_300_000) } });
  const response = await worker.fetch(new Request('https://w.test/api/sync', { method: 'POST', body, headers: await vkHeaders() }), env);
  assert.equal(response.status, 413);
  assert.equal((await response.json()).error, 'payload_too_large');
});

test('malformed JSON is a client error, not a server error', async () => {
  const env = { DB: fakeDb(), VK_APP_SECRET: APP_SECRET };
  const response = await worker.fetch(new Request('https://w.test/api/sync', { method: 'POST', body: '{bad', headers: await vkHeaders() }), env);
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, 'invalid_json');
});

test('poll with the current revision returns notModified without the state document', async () => {
  const DB = fakeDb({ revision: 7 });
  const env = { DB, VK_APP_SECRET: APP_SECRET };
  const response = await worker.fetch(new Request('https://w.test/api/sync?knownRevision=7', { headers: await vkHeaders() }), env);
  const body = await response.json();
  assert.equal(body.notModified, true);
  assert.equal(body.revision, 7);
  assert.equal(body.serviceData, undefined);
  assert.equal(DB.calls.some(sql => sql.startsWith('SELECT state_json')), false);
});

test('poll with an older revision returns the full state', async () => {
  const env = { DB: fakeDb({ revision: 8 }), VK_APP_SECRET: APP_SECRET };
  const response = await worker.fetch(new Request('https://w.test/api/sync?knownRevision=7', { headers: await vkHeaders() }), env);
  const body = await response.json();
  assert.equal(body.notModified, undefined);
  assert.equal(body.revision, 8);
  assert.ok(body.serviceData);
});
