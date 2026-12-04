const MAX_BODY_BYTES = 900_000;
// Raw request limits (checked before JSON parsing so oversized bodies cost no CPU).
const MAX_SYNC_REQUEST_BYTES = 1_200_000;
const MAX_LINK_REQUEST_BYTES = 4_096;
const MAX_REPORT_REQUEST_BYTES = 9 * 1024 * 1024;
const SYNC_ENVELOPE_VERSION = 1;

// Only these error codes are returned to clients. Anything else (for example a D1
// error text) becomes `server_error` so internal details never leak.
const PUBLIC_ERROR_STATUS = {
  database_not_configured: 503,
  vk_auth_unavailable: 503,
  telegram_auth_unavailable: 401,
  telegram_init_data_invalid: 401,
  telegram_init_data_expired: 401,
  telegram_user_missing: 401,
  vk_auth_invalid: 401,
  vk_auth_expired: 401,
  auth_required: 401,
  payload_too_large: 413,
  rate_limited: 429,
  link_rate_limited: 429,
  provider_already_linked: 409,
  link_requires_other_platform: 409,
  sync_revision_conflict: 409,
  invalid_json: 400,
  invalid_payload: 400,
  service_data_missing: 400,
  invalid_expected_revision: 400,
  link_code_invalid: 400,
  link_code_expired_or_invalid: 400,
};

function publicError(error) {
  const code = error && typeof error.message === 'string' ? error.message : '';
  if (Object.prototype.hasOwnProperty.call(PUBLIC_ERROR_STATUS, code)) {
    return { code, status: PUBLIC_ERROR_STATUS[code] };
  }
  console.error('unexpected worker error', error && error.name, code.slice(0, 200));
  return { code: 'server_error', status: 500 };
}

async function readJsonBody(request, maxBytes) {
  const declared = Number(request.headers.get('Content-Length') || 0);
  if (declared > maxBytes) throw new Error('payload_too_large');
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > maxBytes) throw new Error('payload_too_large');
  try { return JSON.parse(text); } catch (_) { throw new Error('invalid_json'); }
}

// Optional Cloudflare Workers Rate Limiting bindings (see wrangler.toml). When a
// binding is missing or the limiter itself fails, requests are allowed: rate
// limiting must never take the service down.
async function enforceRateLimit(binding, key) {
  if (!binding || typeof binding.limit !== 'function') return;
  let outcome;
  try { outcome = await binding.limit({ key }); } catch (_) { return; }
  if (outcome && outcome.success === false) throw new Error('rate_limited');
}

function clientIp(request) {
  return request.headers.get('CF-Connecting-IP') || 'unknown';
}

// The upstream timetable is only meaningful around the current academic years.
function isScheduleDateInRange(value) {
  const time = new Date(value + 'T00:00:00Z').getTime();
  const now = Date.now();
  return time >= Date.UTC(2015, 0, 1) && time <= now + 2 * 366 * 24 * 60 * 60 * 1000;
}


function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const headers = {
    'Access-Control-Allow-Headers': 'Content-Type, X-Telegram-Init-Data, X-VK-Launch-Params',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Vary': 'Origin',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };
  // Both production Mini Apps are served from the same GitHub Pages origin.
  // Do not reflect arbitrary Origin values for endpoints that read/write personal data.
  if (origin === 'https://mitrofanovdaniil53-max.github.io') {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function json(request, data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders(request) });
}

function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function hex(buffer) {
  return [...new Uint8Array(buffer)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function hmac(keyBytes, message) {
  const key = await crypto.subtle.importKey(
    'raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message)));
}

function timingSafeEqualHex(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function validateTelegramInitData(initData, botToken, maxAgeSeconds = 86400) {
  if (!initData || !botToken) throw new Error('telegram_auth_unavailable');
  const params = new URLSearchParams(initData);
  const receivedHash = params.get('hash');
  const authDate = Number(params.get('auth_date') || 0);
  if (!receivedHash || !authDate) throw new Error('telegram_init_data_invalid');
  if (Math.abs(Math.floor(Date.now() / 1000) - authDate) > maxAgeSeconds) {
    throw new Error('telegram_init_data_expired');
  }

  params.delete('hash');
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secretKey = await hmac(new TextEncoder().encode('WebAppData'), botToken);
  const calculated = hex(await hmac(secretKey, dataCheckString));
  if (!timingSafeEqualHex(calculated, receivedHash)) throw new Error('telegram_init_data_invalid');

  let user = null;
  try { user = JSON.parse(params.get('user') || 'null'); } catch (_) {}
  if (!user || !user.id) throw new Error('telegram_user_missing');
  return { userId: String(user.id) };
}

function normalizeIncoming(payload) {
  if (!payload || typeof payload !== 'object') throw new Error('invalid_payload');
  const data = payload.serviceData;
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('service_data_missing');
  const hasPersonalData = !!(payload.personalData && typeof payload.personalData === 'object' && !Array.isArray(payload.personalData));
  const personal = hasPersonalData ? payload.personalData : { version: 1, notes: {} };
  const hasProfileData = !!(payload.profileData && typeof payload.profileData === 'object' && !Array.isArray(payload.profileData));
  const profile = hasProfileData ? payload.profileData : {};
  const hasExpectedRevision = Object.prototype.hasOwnProperty.call(payload, 'expectedRevision');
  if (hasExpectedRevision && (!Number.isSafeInteger(payload.expectedRevision) || payload.expectedRevision < 0)) {
    throw new Error('invalid_expected_revision');
  }
  const envelope = { envelopeVersion: SYNC_ENVELOPE_VERSION, serviceData: data, personalData: personal, profileData: profile };
  if (new TextEncoder().encode(JSON.stringify(envelope)).byteLength > MAX_BODY_BYTES) {
    throw new Error('payload_too_large');
  }
  return {
    schemaVersion: Number(payload.schemaVersion || data.schemaVersion || data.version || 1),
    deviceId: String(payload.deviceId || '').slice(0, 120),
    hasPersonalData,
    hasProfileData,
    hasExpectedRevision,
    expectedRevision: hasExpectedRevision ? payload.expectedRevision : null,
    envelope,
  };
}

function unpackStoredValue(raw) {
  let value;
  try { value = JSON.parse(raw); } catch (_) { throw new Error('stored_data_invalid'); }
  // v21 stored serviceData directly; v22 stores an envelope so subject notes travel too.
  if (value && value.envelopeVersion === SYNC_ENVELOPE_VERSION && value.serviceData && typeof value.serviceData === 'object') {
    return {
      serviceData: value.serviceData,
      personalData: value.personalData && typeof value.personalData === 'object' ? value.personalData : { version: 1, notes: {} },
      profileData: value.profileData && typeof value.profileData === 'object' ? value.profileData : {},
    };
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return { serviceData: value, personalData: { version: 1, notes: {} }, profileData: {} };
  }
  throw new Error('stored_data_invalid');
}

// The VK secret is specific to the configured Mini App. VK_APP_ID is an optional
// additional pin; the HMAC signature remains the primary authenticity check.
const LINK_CODE_TTL_MS = 10 * 60 * 1000;
const LINK_CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function base64Url(bytes) {
  let binary = '';
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

async function validateVkLaunchParams(raw, appSecret, envAppId) {
  if (!raw || !appSecret) throw new Error('vk_auth_unavailable');
  const params = new URLSearchParams(String(raw).replace(/^\?/, ''));
  const receivedSign = params.get('sign') || '';
  const appId = params.get('vk_app_id') || '';
  const userId = params.get('vk_user_id') || '';
  if (!receivedSign || ((envAppId && appId !== String(envAppId)) || !/^\d+$/.test(appId)) || !/^\d+$/.test(userId) || Number(userId) <= 0) {
    throw new Error('vk_auth_invalid');
  }

  const timestamp = Number(params.get('vk_ts') || 0);
  if (!Number.isFinite(timestamp) || timestamp <= 0) throw new Error('vk_auth_invalid');
  if (Math.abs(Math.floor(Date.now() / 1000) - timestamp) > 3600) throw new Error('vk_auth_expired');

  const signedEntries = [...params.entries()]
    .filter(([key]) => key.startsWith('vk_'))
    .sort(([a], [b]) => a.localeCompare(b));
  if (!signedEntries.length) throw new Error('vk_auth_invalid');
  const signedString = new URLSearchParams(signedEntries).toString();
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(appSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const calculated = base64Url(await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(signedString)
  ));
  // VK signatures are base64url text, not hex; compare in constant time.
  if (calculated.length !== receivedSign.length) throw new Error('vk_auth_invalid');
  let diff = 0;
  for (let i = 0; i < calculated.length; i++) diff |= calculated.charCodeAt(i) ^ receivedSign.charCodeAt(i);
  if (diff !== 0) throw new Error('vk_auth_invalid');
  return { provider: 'vk', userId };
}

async function authenticateIdentity(request, env) {
  const telegramData = request.headers.get('X-Telegram-Init-Data') || '';
  const vkLaunchParams = request.headers.get('X-VK-Launch-Params') || '';
  if (telegramData) {
    const auth = await validateTelegramInitData(telegramData, env.TELEGRAM_BOT_TOKEN, 86400);
    return { provider: 'telegram', userId: auth.userId };
  }
  if (vkLaunchParams) return validateVkLaunchParams(vkLaunchParams, env.VK_APP_SECRET, env.VK_APP_ID);
  throw new Error('auth_required');
}

async function resolveAccount(env, identity) {
  let row = await env.DB.prepare(
    'SELECT account_id FROM account_identities WHERE provider = ? AND provider_user_id = ? LIMIT 1'
  ).bind(identity.provider, identity.userId).first();
  if (row) return String(row.account_id);

  const accountId = (identity.provider === 'telegram' ? 'tg:' : 'vk:') + identity.userId;
  const now = Date.now();
  await env.DB.prepare(
    'INSERT OR IGNORE INTO accounts (account_id, created_at, updated_at) VALUES (?, ?, ?)'
  ).bind(accountId, now, now).run();
  await env.DB.prepare(
    'INSERT OR IGNORE INTO account_identities (provider, provider_user_id, account_id, linked_at) VALUES (?, ?, ?, ?)'
  ).bind(identity.provider, identity.userId, accountId, now).run();

  row = await env.DB.prepare(
    'SELECT account_id FROM account_identities WHERE provider = ? AND provider_user_id = ? LIMIT 1'
  ).bind(identity.provider, identity.userId).first();
  if (!row) throw new Error('account_identity_unavailable');
  return String(row.account_id);
}

// Copies a Telegram account's pre-account-model data (student_services) into
// account_state the first time the account is touched. Returns true when legacy data
// exists (account_state then has a row), so callers never mistake an old Telegram
// user for a brand-new account.
async function hydrateLegacyAccountState(env, accountId) {
  const telegramIdentity = await env.DB.prepare(
    "SELECT provider_user_id FROM account_identities WHERE account_id = ? AND provider = 'telegram' LIMIT 1"
  ).bind(accountId).first();
  if (!telegramIdentity) return false;
  const legacy = await env.DB.prepare(
    'SELECT service_json, schema_version, device_id, updated_at FROM student_services WHERE telegram_user_id = ? LIMIT 1'
  ).bind(String(telegramIdentity.provider_user_id)).first();
  if (!legacy) return false;
  const unpacked = unpackStoredValue(legacy.service_json);
  const envelope = {
    envelopeVersion: SYNC_ENVELOPE_VERSION,
    serviceData: unpacked.serviceData,
    personalData: unpacked.personalData || { version: 1, notes: {} },
    profileData: unpacked.profileData || {},
  };
  const now = Number(legacy.updated_at || Date.now());
  await env.DB.prepare(
    'INSERT OR IGNORE INTO account_state (account_id, state_json, schema_version, revision, updated_at) VALUES (?, ?, ?, 1, ?)'
  ).bind(accountId, JSON.stringify(envelope), Number(legacy.schema_version || 1), now).run();
  return true;
}

// Revision metadata only: no state document is read or parsed (it can be ~900 KB).
async function readAccountStateHead(env, accountId) {
  const selectHead = () => env.DB.prepare(
    'SELECT revision, updated_at FROM account_state WHERE account_id = ? LIMIT 1'
  ).bind(accountId).first();
  let head = await selectHead();
  if (!head && await hydrateLegacyAccountState(env, accountId)) head = await selectHead();
  if (!head) return { found: false, updatedAt: null, revision: 0 };
  return { found: true, revision: Number(head.revision || 1), updatedAt: Number(head.updated_at || 0) };
}

async function unpackAccountState(env, accountId) {
  const selectState = () => env.DB.prepare(
    'SELECT state_json, schema_version, revision, updated_at FROM account_state WHERE account_id = ? LIMIT 1'
  ).bind(accountId).first();
  let row = await selectState();
  if (!row && await hydrateLegacyAccountState(env, accountId)) row = await selectState();

  if (!row) return { found: false, updatedAt: null, revision: 0 };
  let envelope;
  try { envelope = JSON.parse(row.state_json); } catch (_) { throw new Error('stored_data_invalid'); }
  if (!envelope || typeof envelope !== 'object' || !envelope.serviceData) throw new Error('stored_data_invalid');
  return {
    found: true,
    serviceData: envelope.serviceData,
    personalData: envelope.personalData && typeof envelope.personalData === 'object' ? envelope.personalData : { version: 1, notes: {} },
    profileData: envelope.profileData && typeof envelope.profileData === 'object' ? envelope.profileData : {},
    schemaVersion: Number(row.schema_version || 1),
    revision: Number(row.revision || 1),
    updatedAt: Number(row.updated_at || 0),
  };
}

function stableSyncValue(value) {
  if (Array.isArray(value)) return value.map(stableSyncValue);
  if (!value || typeof value !== 'object') return value;
  const out = {};
  Object.keys(value).filter(key => !['updatedAt', 'version', 'schemaVersion'].includes(key)).sort().forEach(key => {
    out[key] = stableSyncValue(value[key]);
  });
  return out;
}

function sameSyncValue(a, b) {
  try { return JSON.stringify(stableSyncValue(a)) === JSON.stringify(stableSyncValue(b)); }
  catch (_) { return false; }
}

function mergeSyncRecords(sourceItems, targetItems, suffix) {
  const result = [];
  const byId = new Map();
  const add = (item, fromTarget) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return;
    const id = item.id == null ? '' : String(item.id);
    if (!id) {
      if (!result.some(existing => sameSyncValue(existing, item))) result.push(item);
      return;
    }
    if (!byId.has(id)) {
      byId.set(id, result.length);
      result.push(item);
      return;
    }
    const index = byId.get(id);
    if (sameSyncValue(result[index], item)) return;
    if (!fromTarget) {
      // Source account wins for a conflicting ID; preserve the other copy when added below.
      return;
    }
    let n = 1;
    let alternateId = id + '-' + suffix;
    while (byId.has(alternateId)) alternateId = id + '-' + suffix + '-' + (++n);
    const alternate = Object.assign({}, item, { id: alternateId });
    byId.set(alternateId, result.length);
    result.push(alternate);
  };
  (Array.isArray(sourceItems) ? sourceItems : []).forEach(item => add(item, false));
  (Array.isArray(targetItems) ? targetItems : []).forEach(item => add(item, true));
  return result;
}

function mergeAccountEnvelopes(source, target) {
  const sourceService = source && source.serviceData && typeof source.serviceData === 'object' ? source.serviceData : {};
  const targetService = target && target.serviceData && typeof target.serviceData === 'object' ? target.serviceData : {};
  const serviceData = Object.assign({}, targetService, sourceService, {
    schemaVersion: Math.max(Number(sourceService.schemaVersion || 4), Number(targetService.schemaVersion || 4)),
    version: Math.max(Number(sourceService.version || 4), Number(targetService.version || 4)),
    updatedAt: Date.now()
  });
  ['tasks', 'deadlines', 'events'].forEach(key => {
    serviceData[key] = mergeSyncRecords(sourceService[key], targetService[key], 'vk-' + key);
  });
  const sourceHostel = sourceService.hostel && typeof sourceService.hostel === 'object' ? sourceService.hostel : {};
  const targetHostel = targetService.hostel && typeof targetService.hostel === 'object' ? targetService.hostel : {};
  serviceData.hostel = Object.assign({}, targetHostel, sourceHostel);
  ['work', 'social'].forEach(key => {
    serviceData.hostel[key] = mergeSyncRecords(sourceHostel[key], targetHostel[key], 'vk-' + key);
  });

  const sourcePersonal = source && source.personalData && typeof source.personalData === 'object' ? source.personalData : { version: 1, notes: {} };
  const targetPersonal = target && target.personalData && typeof target.personalData === 'object' ? target.personalData : { version: 1, notes: {} };
  const notes = Object.assign({}, targetPersonal.notes && typeof targetPersonal.notes === 'object' ? targetPersonal.notes : {});
  const sourceNotes = sourcePersonal.notes && typeof sourcePersonal.notes === 'object' ? sourcePersonal.notes : {};
  Object.keys(sourceNotes).forEach(key => {
    if (!Object.prototype.hasOwnProperty.call(notes, key) || String(notes[key]) === String(sourceNotes[key])) {
      notes[key] = sourceNotes[key];
      return;
    }
    let alternateKey = key + ' (Telegram)';
    let n = 1;
    while (Object.prototype.hasOwnProperty.call(notes, alternateKey) && String(notes[alternateKey]) !== String(sourceNotes[key])) {
      alternateKey = key + ' (Telegram ' + (++n) + ')';
    }
    notes[alternateKey] = sourceNotes[key];
  });

  const sourceProfile = source && source.profileData && typeof source.profileData === 'object' ? source.profileData : {};
  const targetProfile = target && target.profileData && typeof target.profileData === 'object' ? target.profileData : {};
  const profileData = Object.assign({}, targetProfile, sourceProfile);
  if (!sourceProfile.activeGroup && targetProfile.activeGroup) profileData.activeGroup = targetProfile.activeGroup;
  profileData.settings = Object.assign({}, targetProfile.settings || {}, sourceProfile.settings || {});
  return {
    serviceData,
    personalData: { version: 1, notes, updatedAt: Date.now() },
    profileData
  };
}

async function saveAccountState(env, identity, accountId, incoming) {
  const now = Date.now();
  if (!incoming.hasProfileData || !incoming.hasPersonalData) {
    const current = await env.DB.prepare('SELECT state_json FROM account_state WHERE account_id = ? LIMIT 1').bind(accountId).first();
    if (current) {
      try {
        const existingEnvelope = JSON.parse(current.state_json);
        if (!incoming.hasProfileData) {
          incoming.envelope.profileData = existingEnvelope && existingEnvelope.profileData && typeof existingEnvelope.profileData === 'object' ? existingEnvelope.profileData : {};
        }
        if (!incoming.hasPersonalData) {
          incoming.envelope.personalData = existingEnvelope && existingEnvelope.personalData && typeof existingEnvelope.personalData === 'object'
            ? existingEnvelope.personalData : { version: 1, notes: {} };
        }
      } catch (_) {
        if (!incoming.hasProfileData) incoming.envelope.profileData = {};
        if (!incoming.hasPersonalData) incoming.envelope.personalData = { version: 1, notes: {} };
      }
    }
  }
  // Serialized once: the document can be ~900 KB and is written to two tables.
  const stateJson = JSON.stringify(incoming.envelope);
  // The revision is taken from the write itself (RETURNING). A separate SELECT could
  // observe a later write from another device and hand this client a revision whose
  // content it has never seen, which would let its next CAS write erase that change.
  let written;
  if (incoming.hasExpectedRevision) {
    // Atomic compare-and-swap: only the revision observed by the client may be replaced.
    // The SELECT guard permits a first insert only when the client observed revision 0.
    written = await env.DB.prepare(
      `INSERT INTO account_state (account_id, state_json, schema_version, revision, updated_at)
       SELECT ?, ?, ?, 1, ?
       WHERE ? = 0 OR EXISTS (
         SELECT 1 FROM account_state WHERE account_id = ? AND revision = ?
       )
       ON CONFLICT(account_id) DO UPDATE SET
         state_json = excluded.state_json,
         schema_version = excluded.schema_version,
         revision = account_state.revision + 1,
         updated_at = excluded.updated_at
       WHERE account_state.revision = ?
       RETURNING revision`
    ).bind(
      accountId, stateJson, incoming.schemaVersion, now,
      incoming.expectedRevision, accountId, incoming.expectedRevision, incoming.expectedRevision
    ).first();
    if (!written || !Number.isSafeInteger(Number(written.revision))) {
      throw new Error('sync_revision_conflict');
    }
  } else {
    // Legacy clients that predate revisions still use unconditional writes.
    written = await env.DB.prepare(
      `INSERT INTO account_state (account_id, state_json, schema_version, revision, updated_at)
       VALUES (?, ?, ?, 1, ?)
       ON CONFLICT(account_id) DO UPDATE SET
         state_json = excluded.state_json,
         schema_version = excluded.schema_version,
         revision = account_state.revision + 1,
         updated_at = excluded.updated_at
       RETURNING revision`
    ).bind(accountId, stateJson, incoming.schemaVersion, now).first();
  }
  const newRevision = Number(written && written.revision || 1);

  // Bookkeeping after a successful write, in one round trip and one transaction:
  // the account timestamp and the legacy Telegram copy (student_services, kept so
  // old builds and a rollback still see current data) change together or not at all.
  // The legacy row is written only for accounts with a Telegram identity; an empty
  // incoming deviceId keeps the device stored earlier.
  await env.DB.batch([
    env.DB.prepare('UPDATE accounts SET updated_at = ? WHERE account_id = ?').bind(now, accountId),
    env.DB.prepare(`
      INSERT INTO student_services (telegram_user_id, service_json, schema_version, device_id, updated_at)
      SELECT provider_user_id, ?, ?, ?, ?
      FROM account_identities
      WHERE account_id = ? AND provider = 'telegram'
      LIMIT 1
      ON CONFLICT(telegram_user_id) DO UPDATE SET
        service_json = excluded.service_json,
        schema_version = excluded.schema_version,
        device_id = CASE WHEN excluded.device_id <> '' THEN excluded.device_id ELSE student_services.device_id END,
        updated_at = excluded.updated_at
    `).bind(stateJson, incoming.schemaVersion, incoming.deviceId, now, accountId),
  ]);

  return { updatedAt: now, revision: newRevision };
}

async function hashLinkCode(code) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(code).toUpperCase()));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function generateLinkCode() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  let code = '';
  for (const byte of bytes) code += LINK_CODE_ALPHABET[byte % LINK_CODE_ALPHABET.length];
  return code;
}

async function createAccountLinkCode(env, identity, accountId) {
  const now = Date.now();
  // Housekeeping: expired codes and old attempt windows are technical rows, not user
  // data. Keep a day of history for debugging and drop the rest.
  const housekeepingBefore = now - 24 * 60 * 60 * 1000;
  await env.DB.prepare(
    'DELETE FROM account_link_codes WHERE expires_at < ?'
  ).bind(housekeepingBefore).run();
  await env.DB.prepare(
    'DELETE FROM account_link_attempts WHERE window_started_at < ?'
  ).bind(housekeepingBefore).run();
  await env.DB.prepare(
    'UPDATE account_link_codes SET consumed_at = ? WHERE source_account_id = ? AND consumed_at IS NULL'
  ).bind(now, accountId).run();

  for (let attempt = 0; attempt < 3; attempt++) {
    const code = generateLinkCode();
    const codeHash = await hashLinkCode(code);
    try {
      await env.DB.prepare(
        'INSERT INTO account_link_codes (code_hash, source_account_id, source_provider, expires_at, consumed_at, created_at) VALUES (?, ?, ?, ?, NULL, ?)'
      ).bind(codeHash, accountId, identity.provider, now + LINK_CODE_TTL_MS, now).run();
      return { code, expiresAt: now + LINK_CODE_TTL_MS };
    } catch (error) {
      if (attempt === 2) throw error;
    }
  }
  throw new Error('link_code_generation_failed');
}

async function enforceLinkAttemptLimit(env, identity, now) {
  const windowMs = 10 * 60 * 1000;
  await env.DB.prepare(`
    INSERT INTO account_link_attempts (provider, provider_user_id, window_started_at, attempts)
    VALUES (?, ?, ?, 1)
    ON CONFLICT(provider, provider_user_id) DO UPDATE SET
      window_started_at = CASE
        WHEN account_link_attempts.window_started_at <= ? THEN excluded.window_started_at
        ELSE account_link_attempts.window_started_at
      END,
      attempts = CASE
        WHEN account_link_attempts.window_started_at <= ? THEN 1
        ELSE account_link_attempts.attempts + 1
      END
  `).bind(identity.provider, identity.userId, now, now - windowMs, now - windowMs).run();
  const row = await env.DB.prepare(
    'SELECT attempts FROM account_link_attempts WHERE provider = ? AND provider_user_id = ? LIMIT 1'
  ).bind(identity.provider, identity.userId).first();
  if (Number(row && row.attempts || 0) > 10) throw new Error('link_rate_limited');
}

async function consumeAccountLinkCode(env, identity, code) {
  const normalized = String(code || '').trim().toUpperCase();
  const now = Date.now();
  await enforceLinkAttemptLimit(env, identity, now);
  if (!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/.test(normalized)) throw new Error('link_code_invalid');
  const codeHash = await hashLinkCode(normalized);
  const link = await env.DB.prepare(
    'SELECT source_account_id, source_provider FROM account_link_codes WHERE code_hash = ? AND consumed_at IS NULL AND expires_at > ? LIMIT 1'
  ).bind(codeHash, now).first();
  if (!link) throw new Error('link_code_expired_or_invalid');

  if (String(link.source_provider) === identity.provider) throw new Error('link_requires_other_platform');
  const sourceAccountId = String(link.source_account_id);
  const currentAccountId = await resolveAccount(env, identity);
  if (currentAccountId === sourceAccountId) {
    await env.DB.prepare(
      'UPDATE account_link_codes SET consumed_at = ? WHERE code_hash = ? AND consumed_at IS NULL'
    ).bind(now, codeHash).run();
    return { linked: true, alreadyLinked: true, accountId: sourceAccountId };
  }

  // Hydrate both accounts (including legacy Telegram storage) before linking.
  let sourceState = await unpackAccountState(env, sourceAccountId);
  const targetState = await unpackAccountState(env, currentAccountId);

  const existingProviderLink = await env.DB.prepare(
    'SELECT provider_user_id FROM account_identities WHERE account_id = ? AND provider = ? LIMIT 1'
  ).bind(sourceAccountId, identity.provider).first();
  if (existingProviderLink && String(existingProviderLink.provider_user_id) !== identity.userId) {
    throw new Error('provider_already_linked');
  }

  // The VK identity may already have its own cloud state (for example, tasks were
  // created before linking). Merge both accounts into the Telegram/source account
  // before moving the identity; never reject or overwrite that existing state.
  // The merge is a CAS write: if a Telegram device syncs meanwhile, re-read and
  // merge again instead of silently replacing that device's newer data.
  if (targetState.found) {
    for (let attempt = 0; ; attempt++) {
      const sourceEnvelope = sourceState.found ? sourceState : { serviceData: {}, personalData: { version: 1, notes: {} }, profileData: {} };
      const merged = mergeAccountEnvelopes(sourceEnvelope, targetState);
      const incoming = normalizeIncoming({
        schemaVersion: Math.max(Number(sourceState.schemaVersion || 1), Number(targetState.schemaVersion || 1), 4),
        serviceData: merged.serviceData,
        personalData: merged.personalData,
        profileData: merged.profileData,
        expectedRevision: sourceState.found ? Number(sourceState.revision || 0) : 0
      });
      try {
        await saveAccountState(env, identity, sourceAccountId, incoming);
        break;
      } catch (error) {
        if (!error || error.message !== 'sync_revision_conflict' || attempt >= 2) throw error;
        sourceState = await unpackAccountState(env, sourceAccountId);
      }
    }
  }

  // Claim the code only after the merge succeeded, so a failed merge does not burn it.
  const claim = await env.DB.prepare(
    'UPDATE account_link_codes SET consumed_at = ? WHERE code_hash = ? AND consumed_at IS NULL AND expires_at > ?'
  ).bind(now, codeHash, now).run();
  if (!claim.meta || Number(claim.meta.changes || 0) !== 1) throw new Error('link_code_expired_or_invalid');

  // One atomic statement moves the identity: there is no moment where it is deleted
  // but not yet re-inserted.
  await env.DB.prepare(
    `INSERT INTO account_identities (provider, provider_user_id, account_id, linked_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(provider, provider_user_id) DO UPDATE SET
       account_id = excluded.account_id,
       linked_at = excluded.linked_at`
  ).bind(identity.provider, identity.userId, sourceAccountId, now).run();
  await env.DB.prepare(
    'UPDATE accounts SET updated_at = ? WHERE account_id = ?'
  ).bind(now, sourceAccountId).run();

  const remaining = await env.DB.prepare(
    'SELECT 1 AS has_identity FROM account_identities WHERE account_id = ? LIMIT 1'
  ).bind(currentAccountId).first();
  if (!remaining) {
    await env.DB.prepare(
      'DELETE FROM accounts WHERE account_id = ? AND NOT EXISTS (SELECT 1 FROM account_state WHERE account_id = ?)'
    ).bind(currentAccountId, currentAccountId).run();
  }

  return { linked: true, alreadyLinked: false, accountId: sourceAccountId };
}


export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    const url = new URL(request.url);
    if (url.pathname === '/api/health' && request.method === 'GET') {
      return json(request, { ok: true, service: 'kgeu-student-service', version: 'v24-hardened', database: !!env.DB, vkAuthConfigured: !!env.VK_APP_SECRET });
    }

    const publicProxy = (url.pathname === '/api/rasp' || url.pathname === '/api/groups' || url.pathname === '/api/teachers') && request.method === 'GET';
    if (publicProxy) {
      try {
        await enforceRateLimit(env.RATE_LIMIT_PUBLIC, 'ip:' + clientIp(request));
      } catch (_) {
        return json(request, { ok: false, error: 'rate_limited' }, 429);
      }
    }

    // Public read-only proxy for the KGEU timetable API. Mini App WebViews can be
    // blocked by upstream browser CORS even when the API is reachable server-side.
    // Exactly one subject: a group (idGroup) or a teacher (idTeacher).
    if (url.pathname === '/api/rasp' && request.method === 'GET') {
      const groupId = url.searchParams.get('idGroup');
      const teacherId = url.searchParams.get('idTeacher');
      const subjectKey = groupId !== null && teacherId === null ? 'idGroup'
        : teacherId !== null && groupId === null ? 'idTeacher'
        : '';
      const subjectId = subjectKey === 'idGroup' ? groupId : (teacherId || '');
      const sdate = url.searchParams.get('sdate') || '';
      if (!subjectKey || !/^\d{1,10}$/.test(subjectId) || Number(subjectId) <= 0 || !isValidIsoDate(sdate) || !isScheduleDateInRange(sdate)) {
        return json(request, { ok: false, error: 'invalid_schedule_query' }, 400);
      }
      try {
        const upstreamUrl = new URL('https://kabinet.kgeu.ru/api/Rasp');
        upstreamUrl.searchParams.set(subjectKey, subjectId);
        upstreamUrl.searchParams.set('sdate', sdate);
        const upstream = await fetch(upstreamUrl.toString(), {
          cf: { cacheTtl: 300, cacheEverything: true },
        });
        if (!upstream.ok) {
          return json(request, { ok: false, error: 'schedule_upstream', status: upstream.status }, 502);
        }
        const payload = await upstream.json();
        if (!payload || typeof payload !== 'object' || !payload.data || typeof payload.data !== 'object') {
          return json(request, { ok: false, error: 'schedule_invalid_response' }, 502);
        }
        return json(request, payload);
      } catch (error) {
        return json(request, { ok: false, error: 'schedule_unavailable' }, 502);
      }
    }

    // Public, read-only proxy for the KGEU group directory. Fetching it from
    // Mini Apps directly can fail when the upstream does not permit browser CORS.
    if (url.pathname === '/api/groups' && request.method === 'GET') {
      const year = url.searchParams.get('year') || '2026-2027';
      if (!/^\d{4}-\d{4}$/.test(year)) {
        return json(request, { ok: false, error: 'invalid_year' }, 400);
      }
      try {
        const upstream = await fetch(
          'https://kabinet.kgeu.ru/api/raspGrouplist?year=' + encodeURIComponent(year),
          { cf: { cacheTtl: 21600, cacheEverything: true } }
        );
        if (!upstream.ok) return json(request, { ok: false, error: 'group_directory_upstream', status: upstream.status }, 502);
        const payload = await upstream.json();
        if (!payload || !Array.isArray(payload.data) || !payload.data.length) {
          return json(request, { ok: false, error: 'group_directory_invalid_response' }, 502);
        }
        return json(request, payload);
      } catch (error) {
        return json(request, { ok: false, error: 'group_directory_unavailable' }, 502);
      }
    }

    // Public, read-only proxy for the KGEU teacher directory (full names and ids
    // usable with /api/rasp?idTeacher=). One request replaces scanning every group.
    if (url.pathname === '/api/teachers' && request.method === 'GET') {
      const year = url.searchParams.get('year') || '2026-2027';
      if (!/^\d{4}-\d{4}$/.test(year)) {
        return json(request, { ok: false, error: 'invalid_year' }, 400);
      }
      try {
        const upstream = await fetch(
          'https://kabinet.kgeu.ru/api/raspTeacherlist?year=' + encodeURIComponent(year),
          { cf: { cacheTtl: 21600, cacheEverything: true } }
        );
        if (!upstream.ok) return json(request, { ok: false, error: 'teacher_directory_upstream', status: upstream.status }, 502);
        const payload = await upstream.json();
        if (!payload || !Array.isArray(payload.data) || !payload.data.length) {
          return json(request, { ok: false, error: 'teacher_directory_invalid_response' }, 502);
        }
        const data = payload.data
          .filter((t) => t && Number.isInteger(t.id) && t.id > 0 && typeof t.name === 'string' && t.name.trim())
          .map((t) => ({ id: t.id, name: t.name.replace(/\s+/g, ' ').trim() }));
        if (!data.length) return json(request, { ok: false, error: 'teacher_directory_invalid_response' }, 502);
        return json(request, { data });
      } catch (error) {
        return json(request, { ok: false, error: 'teacher_directory_unavailable' }, 502);
      }
    }

    const syncPath = url.pathname === '/api/sync';
    const mePath = url.pathname === '/api/account/me';
    const linkCodePath = url.pathname === '/api/account/link-code';
    const linkPath = url.pathname === '/api/account/link';
    const telegramReportPath = url.pathname === '/api/report/telegram';
    if (!syncPath && !mePath && !linkCodePath && !linkPath && !telegramReportPath) return json(request, { ok: false, error: 'not_found' }, 404);
    if (mePath && request.method !== 'GET') return json(request, { ok: false, error: 'method_not_allowed' }, 405);
    if ((syncPath && request.method !== 'GET' && request.method !== 'POST') ||
        ((linkCodePath || linkPath || telegramReportPath) && request.method !== 'POST')) {
      return json(request, { ok: false, error: 'method_not_allowed' }, 405);
    }

    try {
      const identity = await authenticateIdentity(request, env);
      const userKey = identity.provider + ':' + identity.userId;
      await enforceRateLimit(env.RATE_LIMIT_USER, userKey);
      if (telegramReportPath) {
        if (identity.provider !== 'telegram') return json(request, { ok: false, error: 'telegram_only' }, 403);
        await enforceRateLimit(env.RATE_LIMIT_REPORT, 'report:' + userKey);
        const payload = await readJsonBody(request, MAX_REPORT_REQUEST_BYTES);
        const filename = String(payload && payload.filename || 'KGEU_отчет_по_баллам.doc')
          .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 100);
        const content = String(payload && payload.content || '');
        const contentBytes = new TextEncoder().encode(content).byteLength;
        if (!content || !/<html[\s>]/i.test(content) || !/<body[\s>]/i.test(content)) {
          return json(request, { ok: false, error: 'invalid_report' }, 400);
        }
        if (contentBytes > 8 * 1024 * 1024) return json(request, { ok: false, error: 'telegram_report_too_large' }, 413);
        if (!env.TELEGRAM_BOT_TOKEN) return json(request, { ok: false, error: 'telegram_auth_unavailable' }, 503);
        const form = new FormData();
        form.append('chat_id', identity.userId);
        form.append('caption', 'Word-отчёт по баллам общежития');
        form.append('document', new Blob([content], { type: 'application/msword;charset=utf-8' }), filename.endsWith('.doc') ? filename : filename + '.doc');
        const telegramResponse = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendDocument', {
          method: 'POST',
          body: form,
        });
        const telegramResult = await telegramResponse.json().catch(() => ({}));
        if (!telegramResponse.ok || !telegramResult.ok) {
          const description = String(telegramResult.description || '').toLowerCase();
          if (description.includes('chat not found') || description.includes('bot was blocked') || description.includes('user is deactivated')) {
            return json(request, { ok: false, error: 'telegram_start_bot_first' }, 400);
          }
          return json(request, { ok: false, error: 'telegram_delivery_failed' }, 502);
        }
        return json(request, { ok: true, status: 'sent', messageId: telegramResult.result && telegramResult.result.message_id });
      }
      if (!env.DB) throw new Error('database_not_configured');
      const accountId = await resolveAccount(env, identity);

      if (mePath) {
        const linked = await env.DB.prepare(
          'SELECT provider FROM account_identities WHERE account_id = ? ORDER BY provider'
        ).bind(accountId).all();
        const state = await readAccountStateHead(env, accountId);
        return json(request, {
          ok: true,
          accountId,
          provider: identity.provider,
          providerUserId: identity.userId,
          linkedProviders: (linked.results || []).map(row => String(row.provider)),
          found: state.found,
          updatedAt: state.updatedAt,
          revision: state.revision,
        });
      }

      if (linkCodePath) {
        const result = await createAccountLinkCode(env, identity, accountId);
        return json(request, { ok: true, ...result });
      }

      if (linkPath) {
        const payload = await readJsonBody(request, MAX_LINK_REQUEST_BYTES);
        const result = await consumeAccountLinkCode(env, identity, payload && payload.code);
        return json(request, { ok: true, ...result });
      }

      if (request.method === 'GET') {
        // Cheap poll: when the client already holds the current revision, answer
        // without reading or sending the (possibly large) state document.
        const knownRaw = url.searchParams.get('knownRevision');
        if (knownRaw != null && /^\d{1,15}$/.test(knownRaw)) {
          const head = await env.DB.prepare(
            'SELECT revision, updated_at FROM account_state WHERE account_id = ? LIMIT 1'
          ).bind(accountId).first();
          if (head && Number(head.revision) === Number(knownRaw)) {
            return json(request, {
              ok: true, found: true, notModified: true,
              revision: Number(head.revision), updatedAt: Number(head.updated_at || 0),
              provider: identity.provider, accountId,
            });
          }
        }
        const state = await unpackAccountState(env, accountId);
        if (!state.found) return json(request, {
          ok: true, found: false, updatedAt: null, revision: 0,
          provider: identity.provider, accountId,
        });
        const deviceId = identity.provider === 'telegram' ? String((await env.DB.prepare(
          'SELECT device_id FROM student_services WHERE telegram_user_id = ? LIMIT 1'
        ).bind(identity.userId).first())?.device_id || '') : '';
        return json(request, {
          ok: true,
          found: true,
          serviceData: state.serviceData,
          personalData: state.personalData,
          profileData: state.profileData,
          schemaVersion: state.schemaVersion,
          revision: state.revision,
          deviceId,
          provider: identity.provider,
          accountId,
          updatedAt: state.updatedAt,
        });
      }

      const payload = await readJsonBody(request, MAX_SYNC_REQUEST_BYTES);
      // Hydrate legacy Telegram data before accepting a write, so older clients cannot
      // accidentally replace an existing account envelope with an empty bootstrap state.
      // Only the revision row is read here; the stored document itself is not needed.
      await readAccountStateHead(env, accountId);
      const incoming = normalizeIncoming(payload);
      const result = await saveAccountState(env, identity, accountId, incoming);
      return json(request, {
        ok: true, status: 'uploaded', provider: identity.provider,
        accountId, updatedAt: result.updatedAt, revision: result.revision,
      });
    } catch (error) {
      const { code, status } = publicError(error);
      return json(request, { ok: false, error: code }, status);
    }
  }
};
