// Runs the worker's real sync SQL against a real SQLite database built from
// backend/schema.sql (D1 is SQLite), so CAS, legacy hydration and the batched
// bookkeeping writes are checked with true SQL semantics, not a hand-written fake.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');

let DatabaseSync = null;
try { ({ DatabaseSync } = require('node:sqlite')); } catch (_) { /* older Node: tests are skipped */ }

const source = fs.readFileSync('backend/worker.js', 'utf8')
  .replace('export default {', 'globalThis.__worker = {');
const schema = fs.readFileSync('backend/schema.sql', 'utf8');
const sandbox = { TextEncoder, console, Date, URLSearchParams, Response, Request, Headers, crypto: globalThis.crypto };
vm.runInNewContext(source, sandbox, { filename: 'backend/worker.js' });

// Minimal D1 binding over node:sqlite: prepare/bind/first/run/all, and batch() as
// one transaction that is rolled back entirely when any statement fails.
function createD1() {
  const db = new DatabaseSync(':memory:');
  db.exec(schema);
  const log = [];
  const plain = row => (row ? Object.assign({}, row) : null);
  const statement = sql => {
    let params = [];
    const stmt = {
      bind(...values) { params = values; return stmt; },
      async first() { log.push(sql); return plain(db.prepare(sql).get(...params)); },
      execute() {
        const result = db.prepare(sql).run(...params);
        return { success: true, meta: { changes: Number(result.changes) } };
      },
      async run() { log.push(sql); return stmt.execute(); },
      async all() { log.push(sql); return { results: db.prepare(sql).all(...params).map(plain) }; },
    };
    return stmt;
  };
  return {
    raw: db,
    log,
    prepare: statement,
    async batch(statements) {
      log.push('BATCH(' + statements.length + ')');
      db.exec('BEGIN');
      try {
        const results = [];
        for (const stmt of statements) results.push(stmt.execute());
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

function seedAccount(DB, accountId, identities) {
  DB.raw.prepare('INSERT INTO accounts (account_id, created_at, updated_at) VALUES (?, 1, 1)').run(accountId);
  for (const [provider, userId] of identities) {
    DB.raw.prepare('INSERT INTO account_identities (provider, provider_user_id, account_id, linked_at) VALUES (?, ?, ?, 1)')
      .run(provider, userId, accountId);
  }
}

const row = (DB, sql, ...params) => {
  const found = DB.raw.prepare(sql).get(...params);
  return found ? Object.assign({}, found) : null;
};
const state = (DB, accountId) => row(DB, 'SELECT * FROM account_state WHERE account_id = ?', accountId);
const legacy = (DB, tgId) => row(DB, 'SELECT * FROM student_services WHERE telegram_user_id = ?', tgId);
const envelope = tasks => ({ serviceData: { schemaVersion: 4, tasks }, personalData: { version: 1, notes: {} }, profileData: {} });
const skip = !DatabaseSync && 'node:sqlite is not available in this Node version';

async function save(DB, accountId, payload, identity = { provider: 'telegram', userId: '42' }) {
  await sandbox.readAccountStateHead({ DB }, accountId);
  return sandbox.saveAccountState({ DB }, identity, accountId, sandbox.normalizeIncoming(payload));
}

test('first write creates state and the legacy Telegram copy in one batch', { skip }, async () => {
  const DB = createD1();
  seedAccount(DB, 'tg:42', [['telegram', '42']]);
  const result = await save(DB, 'tg:42', { ...envelope([{ id: 'a' }]), expectedRevision: 0, deviceId: 'phone' });

  assert.equal(result.revision, 1);
  assert.equal(state(DB, 'tg:42').revision, 1);
  const copy = legacy(DB, '42');
  assert.equal(JSON.parse(copy.service_json).serviceData.tasks[0].id, 'a');
  assert.equal(copy.device_id, 'phone');
  assert.equal(copy.updated_at, result.updatedAt);
  assert.equal(row(DB, 'SELECT updated_at FROM accounts WHERE account_id = ?', 'tg:42').updated_at, result.updatedAt);
  assert.equal(DB.log.filter(sql => sql.startsWith('BATCH')).length, 1, 'bookkeeping writes share one batch');
});

test('a stale revision is rejected and neither the state nor the legacy copy changes', { skip }, async () => {
  const DB = createD1();
  seedAccount(DB, 'tg:42', [['telegram', '42']]);
  await save(DB, 'tg:42', { ...envelope([{ id: 'first' }]), expectedRevision: 0 });
  await save(DB, 'tg:42', { ...envelope([{ id: 'second' }]), expectedRevision: 1 });
  const before = { state: state(DB, 'tg:42'), legacy: legacy(DB, '42') };

  await assert.rejects(save(DB, 'tg:42', { ...envelope([{ id: 'stale' }]), expectedRevision: 1 }), /sync_revision_conflict/);
  assert.deepEqual(state(DB, 'tg:42'), before.state);
  assert.deepEqual(legacy(DB, '42'), before.legacy);
});

test('a nonzero revision cannot create missing state', { skip }, async () => {
  const DB = createD1();
  seedAccount(DB, 'vk:7', [['vk', '7']]);
  await assert.rejects(save(DB, 'vk:7', { ...envelope([]), expectedRevision: 3 }, { provider: 'vk', userId: '7' }), /sync_revision_conflict/);
  assert.equal(state(DB, 'vk:7'), null);
});

test('legacy Telegram data is hydrated before a write, so a fresh client gets a conflict instead of erasing it', { skip }, async () => {
  const DB = createD1();
  seedAccount(DB, 'tg:42', [['telegram', '42']]);
  DB.raw.prepare('INSERT INTO student_services (telegram_user_id, service_json, schema_version, device_id, updated_at) VALUES (?, ?, 4, ?, 500)')
    .run('42', JSON.stringify({ tasks: [{ id: 'old-build-task' }] }), 'old-phone');

  await assert.rejects(save(DB, 'tg:42', { ...envelope([]), expectedRevision: 0 }), /sync_revision_conflict/);
  const hydrated = state(DB, 'tg:42');
  assert.equal(hydrated.revision, 1);
  assert.equal(JSON.parse(hydrated.state_json).serviceData.tasks[0].id, 'old-build-task');
  assert.equal(JSON.parse(legacy(DB, '42').service_json).tasks[0].id, 'old-build-task', 'legacy copy untouched');

  const head = await sandbox.readAccountStateHead({ DB }, 'tg:42');
  assert.deepEqual({ ...head }, { found: true, revision: 1, updatedAt: 500 });
});

test('an empty deviceId keeps the stored device; a new one replaces it', { skip }, async () => {
  const DB = createD1();
  seedAccount(DB, 'tg:42', [['telegram', '42']]);
  await save(DB, 'tg:42', { ...envelope([]), expectedRevision: 0, deviceId: 'phone' });
  await save(DB, 'tg:42', { ...envelope([]), expectedRevision: 1 });
  assert.equal(legacy(DB, '42').device_id, 'phone');
  await save(DB, 'tg:42', { ...envelope([]), expectedRevision: 2, deviceId: 'laptop' });
  assert.equal(legacy(DB, '42').device_id, 'laptop');
});

test('VK-only accounts get no legacy Telegram row; linked accounts keep the Telegram copy current', { skip }, async () => {
  const DB = createD1();
  seedAccount(DB, 'vk:7', [['vk', '7']]);
  await save(DB, 'vk:7', { ...envelope([{ id: 'vk' }]), expectedRevision: 0 }, { provider: 'vk', userId: '7' });
  assert.equal(row(DB, 'SELECT COUNT(*) AS n FROM student_services').n, 0);

  seedAccount(DB, 'tg:42', [['telegram', '42'], ['vk', '8']]);
  await save(DB, 'tg:42', { ...envelope([{ id: 'from-vk' }]), expectedRevision: 0 }, { provider: 'vk', userId: '8' });
  assert.equal(JSON.parse(legacy(DB, '42').service_json).serviceData.tasks[0].id, 'from-vk');
});

test('clients without expectedRevision still write unconditionally and keep omitted fields', { skip }, async () => {
  const DB = createD1();
  seedAccount(DB, 'tg:42', [['telegram', '42']]);
  await save(DB, 'tg:42', {
    serviceData: { schemaVersion: 4, tasks: [] },
    personalData: { version: 1, notes: { Math: 'keep' } },
    profileData: { settings: { theme: 'dark' } },
    expectedRevision: 0,
  });
  const result = await save(DB, 'tg:42', { serviceData: { schemaVersion: 4, tasks: [{ id: 'legacy-client' }] } });
  assert.equal(result.revision, 2);
  const saved = JSON.parse(state(DB, 'tg:42').state_json);
  assert.equal(saved.serviceData.tasks[0].id, 'legacy-client');
  assert.equal(saved.personalData.notes.Math, 'keep');
  assert.equal(saved.profileData.settings.theme, 'dark');
});

test('a failing bookkeeping statement rolls back the whole batch', { skip }, async () => {
  const DB = createD1();
  seedAccount(DB, 'tg:42', [['telegram', '42']]);
  await save(DB, 'tg:42', { ...envelope([{ id: 'v1' }]), expectedRevision: 0 });
  const accountsBefore = row(DB, 'SELECT updated_at FROM accounts WHERE account_id = ?', 'tg:42');
  DB.raw.exec("CREATE TRIGGER fail_legacy BEFORE UPDATE ON student_services BEGIN SELECT RAISE(ABORT, 'boom'); END");

  await assert.rejects(save(DB, 'tg:42', { ...envelope([{ id: 'v2' }]), expectedRevision: 1 }), /boom/);
  assert.deepEqual(row(DB, 'SELECT updated_at FROM accounts WHERE account_id = ?', 'tg:42'), accountsBefore,
    'account timestamp is not updated without the legacy copy');
  assert.equal(JSON.parse(legacy(DB, '42').service_json).serviceData.tasks[0].id, 'v1');
});

test('a regular write needs four database round trips and never reads the stored document', { skip }, async () => {
  const DB = createD1();
  seedAccount(DB, 'tg:42', [['telegram', '42']]);
  await save(DB, 'tg:42', { ...envelope([]), expectedRevision: 0 });
  DB.log.length = 0;
  await sandbox.resolveAccount({ DB }, { provider: 'telegram', userId: '42' });
  await save(DB, 'tg:42', { ...envelope([{ id: 'x' }]), expectedRevision: 1 });
  assert.equal(DB.log.length, 4, DB.log.join('\n'));
  assert.equal(DB.log.some(sql => /SELECT[^;]*state_json[^;]*FROM account_state/.test(sql)), false);
});
