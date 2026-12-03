const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');

const source = fs.readFileSync('backend/worker.js', 'utf8')
  .replace('export default {', 'globalThis.__worker = {');
const sandbox = { TextEncoder, console, Date, URLSearchParams, Response, Request, Headers, crypto: globalThis.crypto };
vm.runInNewContext(source, sandbox, { filename: 'backend/worker.js' });

const norm = (sql) => sql.replace(/\s+/g, ' ').trim();

function env0(task) {
  return { schemaVersion: 4, tasks: task ? [{ id: task }] : [] };
}

// Small in-memory D1 double for the account-link flow.
function createLinkFlowDb({ onFirstCas, failBatch } = {}) {
  const identities = new Map([
    ['telegram:1', 'tg:1'],
    ['vk:2', 'vk:2']
  ]);
  const states = new Map([
    ['tg:1', { json: JSON.stringify({ envelopeVersion: 1, serviceData: env0('tg-task'), personalData: { version: 1, notes: {} }, profileData: {} }), revision: 3, schema: 4 }],
    ['vk:2', { json: JSON.stringify({ envelopeVersion: 1, serviceData: env0('vk-task'), personalData: { version: 1, notes: {} }, profileData: {} }), revision: 1, schema: 4 }]
  ]);
  const codes = new Map();
  const log = { casAttempts: 0, revisionSelects: 0, batches: 0, deletedAccounts: [] };
  let casHook = onFirstCas;

  function exec(statement, params, mode) {
    if (statement.startsWith('INSERT INTO account_link_attempts')) return { meta: { changes: 1 } };
    if (statement.startsWith('SELECT attempts FROM account_link_attempts')) return { attempts: 1 };
    if (statement.startsWith('SELECT source_account_id, source_provider FROM account_link_codes')) {
      const row = codes.get(params[0]);
      return row && row.consumed_at == null ? row : null;
    }
    if (statement.startsWith('SELECT account_id FROM account_identities')) {
      const id = identities.get(params[0] + ':' + params[1]);
      return id ? { account_id: id } : null;
    }
    if (statement.startsWith('SELECT state_json, schema_version, revision, updated_at FROM account_state')) {
      const s = states.get(params[0]);
      return s ? { state_json: s.json, schema_version: s.schema, revision: s.revision, updated_at: 1 } : null;
    }
    if (statement.startsWith("SELECT provider_user_id FROM account_identities WHERE account_id = ? AND provider = 'telegram'")) return null;
    if (statement.startsWith('SELECT provider_user_id FROM account_identities WHERE account_id = ? AND provider = ?')) return null;
    if (statement.startsWith('SELECT revision FROM account_state')) { log.revisionSelects++; return { revision: 999 }; }
    if (statement.startsWith('SELECT 1 AS has_identity')) {
      for (const v of identities.values()) if (v === params[0]) return { has_identity: 1 };
      return null;
    }
    if (statement.startsWith('UPDATE account_link_codes SET consumed_at = ? WHERE code_hash = ? AND consumed_at IS NULL AND expires_at > ?')) {
      const row = codes.get(params[1]);
      if (!row || row.consumed_at != null) return { meta: { changes: 0 } };
      row.consumed_at = params[0];
      return { meta: { changes: 1 } };
    }
    if (statement.startsWith('UPDATE account_link_codes SET consumed_at = NULL')) {
      const row = codes.get(params[0]);
      if (row && row.consumed_at === params[1]) { row.consumed_at = null; return { meta: { changes: 1 } }; }
      return { meta: { changes: 0 } };
    }
    if (statement.startsWith('INSERT INTO account_state') && statement.includes('SELECT ?, ?, ?, 1, ?')) {
      log.casAttempts++;
      if (casHook) { const hook = casHook; casHook = null; hook(states); }
      const [accountId, json, schema, , expected] = params;
      const current = states.get(accountId);
      const ok = current ? current.revision === Number(expected) : Number(expected) === 0;
      if (!ok) return { meta: { changes: 0 } };
      states.set(accountId, { json, schema, revision: current ? current.revision + 1 : 1 });
      return { meta: { changes: 1 } };
    }
    if (statement.startsWith('UPDATE accounts SET updated_at')) return { meta: { changes: 1 } };
    if (statement.startsWith('DELETE FROM account_identities')) {
      identities.delete(params[0] + ':' + params[1]);
      return { meta: { changes: 1 } };
    }
    if (statement.startsWith('INSERT INTO account_identities')) {
      identities.set(params[0] + ':' + params[1], params[2]);
      return { meta: { changes: 1 } };
    }
    if (statement.startsWith('DELETE FROM accounts')) { log.deletedAccounts.push(params[0]); return { meta: { changes: 1 } }; }
    throw new Error('Unexpected fake D1 ' + mode + ' query: ' + statement);
  }

  const DB = {
    identities, states, codes, log,
    prepare(sql) {
      const statement = norm(sql);
      let params = [];
      const stmt = {
        bind(...v) { params = v; return stmt; },
        async first() { return exec(statement, params, 'first'); },
        async run() { return exec(statement, params, 'run'); }
      };
      return stmt;
    },
    async batch(statements) {
      log.batches++;
      if (failBatch) throw new Error('d1_batch_failed');
      const out = [];
      for (const s of statements) out.push(await s.run());
      return out;
    }
  };
  return DB;
}

async function addCode(DB, code) {
  const hash = await sandbox.hashLinkCode(code);
  DB.codes.set(hash, { source_account_id: 'tg:1', source_provider: 'telegram', consumed_at: null, expires_at: Date.now() + 600000 });
  return hash;
}

const VK = { provider: 'vk', userId: '2' };

test('saveAccountState returns expectedRevision + 1 without re-reading the revision', async () => {
  const DB = createLinkFlowDb();
  const incoming = sandbox.normalizeIncoming({
    serviceData: env0('x'), personalData: { version: 1, notes: {} }, profileData: {}, expectedRevision: 3
  });
  const result = await sandbox.saveAccountState({ DB }, VK, 'tg:1', incoming);
  // A separate SELECT would have returned 999, as if another device had written in between.
  assert.equal(result.revision, 4);
  assert.equal(DB.log.revisionSelects, 0);
});

test('account link merges with CAS and retries when the source account changes concurrently', async () => {
  const DB = createLinkFlowDb({
    onFirstCas(states) {
      // Another Telegram device writes right before our merge is saved.
      const s = states.get('tg:1');
      states.set('tg:1', {
        json: JSON.stringify({ envelopeVersion: 1, serviceData: env0('late-tg-task'), personalData: { version: 1, notes: {} }, profileData: {} }),
        revision: s.revision + 1, schema: 4
      });
    }
  });
  await addCode(DB, 'ABCDEFGH');
  const result = await sandbox.consumeAccountLinkCode({ DB }, VK, 'ABCDEFGH');
  assert.equal(result.linked, true);
  assert.equal(DB.log.casAttempts, 2, 'first CAS loses the race, second succeeds');
  const ids = JSON.parse(DB.states.get('tg:1').json).serviceData.tasks.map(t => t.id).sort();
  assert.ok(ids.includes('late-tg-task'), 'concurrent edit must not be lost');
  assert.ok(ids.includes('vk-task'));
  assert.equal(DB.identities.get('vk:2'), 'tg:1');
});

test('account link moves the identity in one batch', async () => {
  const DB = createLinkFlowDb();
  await addCode(DB, 'ABCDEFGH');
  await sandbox.consumeAccountLinkCode({ DB }, VK, 'ABCDEFGH');
  assert.equal(DB.log.batches, 1);
  assert.equal(DB.identities.get('vk:2'), 'tg:1');
});

test('failed identity move leaves the link code reusable and the identity untouched', async () => {
  const DB = createLinkFlowDb({ failBatch: true });
  const hash = await addCode(DB, 'ABCDEFGH');
  await assert.rejects(sandbox.consumeAccountLinkCode({ DB }, VK, 'ABCDEFGH'), /d1_batch_failed/);
  assert.equal(DB.identities.get('vk:2'), 'vk:2');
  assert.equal(DB.codes.get(hash).consumed_at, null);
});
