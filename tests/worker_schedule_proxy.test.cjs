const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');

const source = fs.readFileSync('backend/worker.js', 'utf8')
  .replace('export default {', 'globalThis.__worker = {');

let upstreamCalls = 0;
let lastUpstreamUrl = '';
let upstreamBody = { data: { lessons: [] } };
const sandbox = {
  TextEncoder,
  console,
  Date,
  URL,
  URLSearchParams,
  Response,
  Request,
  Headers,
  fetch: async (url) => {
    upstreamCalls++;
    lastUpstreamUrl = String(url);
    return new Response(JSON.stringify(upstreamBody), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
vm.runInNewContext(source, sandbox, { filename: 'backend/worker.js' });

test('schedule proxy rejects impossible calendar dates before calling upstream', async () => {
  for (const date of ['2026-02-30', '2025-02-29', '2026-13-01', '2026-00-10', 'not-a-date']) {
    upstreamCalls = 0;
    const request = new Request('https://worker.test/api/rasp?idGroup=123&sdate=' + encodeURIComponent(date));
    const response = await sandbox.__worker.fetch(request, {});
    const body = await response.json();

    assert.equal(response.status, 400, date);
    assert.equal(body.error, 'invalid_schedule_query', date);
    assert.equal(upstreamCalls, 0, date + ' must not reach the upstream API');
  }
});

test('schedule proxy accepts a valid leap-day date', async () => {
  upstreamCalls = 0;
  const request = new Request('https://worker.test/api/rasp?idGroup=123&sdate=2024-02-29');
  const response = await sandbox.__worker.fetch(request, {});
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(JSON.parse(JSON.stringify(body)), { data: { lessons: [] } });
  assert.equal(upstreamCalls, 1);
});

async function call(path) {
  const response = await sandbox.__worker.fetch(new Request('https://worker.test' + path), {});
  return { status: response.status, body: JSON.parse(JSON.stringify(await response.json())) };
}

test('schedule proxy serves a teacher schedule by idTeacher', async () => {
  upstreamCalls = 0;
  upstreamBody = { data: { lessons: [] } };
  const { status } = await call('/api/rasp?idTeacher=419&sdate=2026-12-03');
  assert.equal(status, 200);
  assert.equal(upstreamCalls, 1);
  const upstream = new URL(lastUpstreamUrl);
  assert.equal(upstream.origin + upstream.pathname, 'https://kabinet.kgeu.ru/api/Rasp');
  assert.equal(upstream.searchParams.get('idTeacher'), '419');
  assert.equal(upstream.searchParams.get('idGroup'), null);
  assert.equal(upstream.searchParams.get('sdate'), '2026-12-03');
});

test('schedule proxy requires exactly one valid subject id', async () => {
  for (const query of [
    'sdate=2026-12-03',
    'idGroup=1&idTeacher=2&sdate=2026-12-03',
    'idTeacher=&sdate=2026-12-03',
    'idTeacher=0&sdate=2026-12-03',
    'idTeacher=-5&sdate=2026-12-03',
    'idTeacher=12a&sdate=2026-12-03',
    'idTeacher=12345678901&sdate=2026-12-03',
    'idAud=5&sdate=2026-12-03',
    'idTeacher=419&sdate=2026-02-30',
  ]) {
    upstreamCalls = 0;
    const { status, body } = await call('/api/rasp?' + query);
    assert.equal(status, 400, query);
    assert.equal(body.error, 'invalid_schedule_query', query);
    assert.equal(upstreamCalls, 0, query + ' must not reach the upstream API');
  }
});

test('teacher directory proxy returns only ids and trimmed names', async () => {
  upstreamCalls = 0;
  upstreamBody = { state: 1, data: [
    { name: '  Синицин   Алексей Михайлович ', kaf: null, id: 419, idFromRasp: false },
    { name: 'Без номера', id: 0 },
    { name: '', id: 5 },
    { name: 'Строка вместо числа', id: '7' },
    null,
  ] };
  const { status, body } = await call('/api/teachers?year=2026-2027');
  assert.equal(status, 200);
  assert.deepEqual(body, { data: [{ id: 419, name: 'Синицин Алексей Михайлович' }] });
  assert.equal(lastUpstreamUrl, 'https://kabinet.kgeu.ru/api/raspTeacherlist?year=2026-2027');
});

test('teacher directory proxy rejects bad years and empty upstream data', async () => {
  upstreamCalls = 0;
  let res = await call('/api/teachers?year=2026');
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'invalid_year');
  assert.equal(upstreamCalls, 0);

  upstreamBody = { data: [] };
  res = await call('/api/teachers?year=2026-2027');
  assert.equal(res.status, 502);
  assert.equal(res.body.error, 'teacher_directory_invalid_response');

  upstreamBody = { data: [{ name: '', id: 1 }] };
  res = await call('/api/teachers');
  assert.equal(res.status, 502);
  assert.equal(res.body.error, 'teacher_directory_invalid_response');
});
