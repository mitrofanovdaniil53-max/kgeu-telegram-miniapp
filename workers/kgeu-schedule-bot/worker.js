/**
 * KGEU Schedule Bot — Cloudflare Worker
 * Расписание + выбор группы + уведомления (напоминания / замены)
 *
 * Bindings:
 *   KGEU_SCHEDULE  — KV namespace
 * Secrets:
 *   BOT_TOKEN       — Telegram Bot token
 *   WEBHOOK_SECRET  — optional; by default the webhook secret is derived from BOT_TOKEN
 *                     and registered with Telegram by the bot itself (see ensureWebhookSecret)
 *
 * Cron Triggers: каждые 5 минут (утреннее расписание, изменения) и каждую минуту (личные напоминания).
 */

const API_RASP = 'https://kabinet.kgeu.ru/api/Rasp';
const API_GROUPS = 'https://kabinet.kgeu.ru/api/raspGrouplist?year=2026-2027';
const MINI_APP_URL = 'https://mitrofanovdaniil53-max.github.io/kgeu-telegram-miniapp/';
const YEAR = '2026-2027';
const DAILY_HOUR = 7;
const MINI_APP_ORIGIN = 'https://mitrofanovdaniil53-max.github.io';
const TZ = 'Europe/Moscow';

// ──────────────────── Moscow time helpers ────────────────────

function moscowParts(date = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    weekday: 'short',
  });

  const parts = {};

  for (const p of fmt.formatToParts(date)) {
    if (p.type !== 'literal') {
      parts[p.type] = p.value;
    }
  }

  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour === '24' ? '0' : parts.hour),
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: parts.weekday,
  };
}

function moscowDateStr(date = new Date()) {
  const p = moscowParts(date);

  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}


function addDaysMoscow(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);

  const utc = Date.UTC(y, m - 1, d + days);
  const dt = new Date(utc);

  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');

  return `${yy}-${mm}-${dd}`;
}

function parseTimeMinutes(t) {
  if (!t) return null;

  const [h, m] = t.split(':').map(Number);

  if (Number.isNaN(h) || Number.isNaN(m)) {
    return null;
  }

  return h * 60 + m;
}

function formatRuDate(dateStr) {
  const [y, m, d] = dateStr.split('-');

  const months = [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря'
  ];

  return `${d} ${months[Number(m) - 1]}`;
}

// ──────────────────── Telegram API ────────────────────

async function tg(env, method, body) {
  const res = await fetch(
    `https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body),
    }
  );

  const data = await res.json().catch(() => ({}));

  if (!data.ok) {
    console.error('Telegram error', method, data);
  }

  return data;
}

async function sendMessage(env, chatId, text, extra = {}) {
  return tg(env, 'sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...extra,
  });
}

async function editMessage(env, chatId, messageId, text, extra = {}) {
  return tg(env, 'editMessageText', {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...extra,
  });
}

async function answerCallback(env, id, text) {
  return tg(env, 'answerCallbackQuery', {
    callback_query_id: id,
    text: text || '',
    show_alert: false,
  });
}

// ──────────────────── KV helpers ────────────────────

function userKey(telegramId) {
  return `user:${telegramId}`;
}


function replacementKey(telegramId, lessonCode) {
  return `replacement:${telegramId}:${lessonCode}`;
}

async function getUser(env, telegramId) {
  const key = userKey(telegramId);

  try {
    const raw = await env.KGEU_SCHEDULE.get(key);

    if (!raw) {
      // Пробуем миграцию из старой структуры
      return await migrateLegacyUser(env, telegramId);
    }

    const user = JSON.parse(raw);

    if (!user || !user.telegramId) {
      console.error('Invalid user profile record in KV');
      return null;
    }

    return user;

  } catch (e) {
    console.error('getUser error:', e && e.message);
    throw new Error('KGEU_STORAGE_UNAVAILABLE: user profile read failed');
  }
}

async function saveUser(env, user) {
  const key = userKey(user.telegramId);
  const legacyEnabled = user.notifications !== false;
  const daily = user.dailyNotifications == null ? legacyEnabled : user.dailyNotifications !== false;
  const reminder = user.reminderNotifications == null ? legacyEnabled : user.reminderNotifications !== false;
  const change = user.changeNotifications == null ? legacyEnabled : user.changeNotifications !== false;
  const data = {
    telegramId: user.telegramId, username: user.username || null, firstName: user.firstName || null,
    groupId: user.groupId != null ? Number(user.groupId) : null,
    groupName: user.groupName || null, course: user.course != null ? user.course : null,
    faculty: user.faculty || null, facultyId: user.facultyId != null ? user.facultyId : null,
    notifications: daily || change,
    dailyNotifications: daily, reminderNotifications: reminder, changeNotifications: change,
    createdAt: user.createdAt || Date.now()
  };
  await env.KGEU_SCHEDULE.put(key, JSON.stringify(data));
  return data;
}

// ──────────────────── Legacy migration (добавлено) ────────────────────
async function migrateLegacyUser(env, telegramId) {
  const legacyGroupKey = `user:${telegramId}:group`;
  const legacyNotifyKey = `user:${telegramId}:notify`;

  const legacyGroupRaw = await env.KGEU_SCHEDULE.get(legacyGroupKey);
  const legacyNotifyRaw = await env.KGEU_SCHEDULE.get(legacyNotifyKey);

  if (!legacyGroupRaw) {
    return null;
  }

  try {
    const group = JSON.parse(legacyGroupRaw);

    const user = {
      telegramId,
      username: null,
      firstName: null,
      groupId: group && group.id ? Number(group.id) : null,
      groupName: group && group.name ? group.name : null,
      course: group && group.kurs != null ? group.kurs : null,
      faculty: group && group.facul ? group.facul : null,
      facultyId: group && group.facultyID != null ? group.facultyID : null,
      notifications: legacyNotifyRaw === null ? true : legacyNotifyRaw === '1',
      createdAt: Date.now()
    };

    await saveUser(env, user);

    // Удаляем старые ключи
    await env.KGEU_SCHEDULE.delete(legacyGroupKey);
    await env.KGEU_SCHEDULE.delete(legacyNotifyKey);

    return user;
  } catch (e) {
    console.error('Legacy migration error:', e);
    return null;
  }
}

async function listUsers(env) {
  const users = [];
  let cursor;

  do {
    const page = await env.KGEU_SCHEDULE.list({
      prefix: 'user:',
      cursor,
      limit: 1000
    });

    for (const key of page.keys) {
      // Skip legacy `user:<id>:group` / `user:<id>:notify` keys: they are not profiles.
      if (key.name.split(':').length !== 2) continue;
      const raw = await env.KGEU_SCHEDULE.get(key.name);

      if (!raw) {
        continue;
      }

      try {
        const u = JSON.parse(raw);

        if (u && u.telegramId) {
          users.push(u);
        }
      } catch {
        // skip invalid records
      }
    }

    cursor = page.list_complete
      ? undefined
      : page.cursor;

  } while (cursor);

  return users;
}

async function wasSent(env, key) {
  return !!(await env.KGEU_SCHEDULE.get(key));
}

async function markSent(
  env,
  key,
  ttlSeconds = 60 * 60 * 36
) {
  await env.KGEU_SCHEDULE.put(
    key,
    '1',
    {
      expirationTtl: ttlSeconds
    }
  );
}

// ──────────────────── Groups API ────────────────────

let groupsCache = null;
let groupsCacheAt = 0;

async function loadGroups() {
  const now = Date.now();

  if (
    groupsCache &&
    now - groupsCacheAt < 6 * 60 * 60 * 1000
  ) {
    return groupsCache;
  }

  const res = await fetch(API_GROUPS);

  if (!res.ok) {
    throw new Error('groups API ' + res.status);
  }

  const data = await res.json();

  const list = (data && data.data) || [];

  groupsCache = list;
  groupsCacheAt = now;

  return list;
}

function uniqueFaculties(groups) {
  const set = new Set();

  for (const g of groups) {
    if (g.facul) {
      set.add(g.facul);
    }
  }

  return Array.from(set).sort();
}

function coursesForFaculty(groups, faculty) {
  const set = new Set();

  for (const g of groups) {
    if (
      g.facul === faculty &&
      g.kurs != null
    ) {
      set.add(g.kurs);
    }
  }

  return Array.from(set).sort(
    (a, b) => a - b
  );
}

function groupsFor(groups, faculty, course) {
  return groups
    .filter(
      (g) =>
        g.facul === faculty &&
        g.kurs === course
    );
}

// ──────────────────── Schedule API ────────────────────

// Per-invocation memo: one cron run asks for the same group/date only once, which
// keeps the run under the Workers Free limit of 50 outbound requests.
let scheduleMemo = new Map();

async function fetchSchedule(groupId, sdate) {
  const memoKey = groupId + '|' + sdate;
  if (!scheduleMemo.has(memoKey)) {
    const pending = fetchScheduleUncached(groupId, sdate);
    scheduleMemo.set(memoKey, pending);
    pending.catch(() => scheduleMemo.delete(memoKey));
  }
  return scheduleMemo.get(memoKey);
}

async function fetchScheduleUncached(groupId, sdate) {
  const url =
    `${API_RASP}` +
    `?idGroup=${encodeURIComponent(groupId)}` +
    `&sdate=${encodeURIComponent(sdate)}`;

  const res = await fetch(url, { cf: { cacheTtl: 300, cacheEverything: true } });

  if (!res.ok) {
    throw new Error(
      'rasp API ' + res.status
    );
  }

  const data = await res.json();

  return (
    data &&
    data.data &&
    data.data.rasp
  ) || [];
}

function cleanSubject(disc) {
  return String(disc || '')
    .replace(
      /^(лек|пр|лаб|практ)\s+/i,
      ''
    )
    .trim();
}

function typeLabel(disc) {
  const m = String(disc || '')
    .match(
      /^(лек|пр|лаб|практ)/i
    );

  if (!m) {
    return '';
  }

  const t = m[1].toLowerCase();

  if (t === 'лек') {
    return 'Лекция';
  }

  if (
    t === 'пр' ||
    t === 'практ'
  ) {
    return 'Практика';
  }

  if (t === 'лаб') {
    return 'Лаба';
  }

  return '';
}

function lessonCode(lesson) {
  return lesson['код'] != null
    ? String(lesson['код'])
    : `${lesson['дата']}|${lesson['начало']}|${lesson['дисциплина']}`;
}

// ──────────────────── Keyboards ────────────────────

function mainKeyboard(user) {
  const rows = [
    [
      {
        text: '📅 Расписание',
        callback_data: 'menu:schedule'
      }
    ],
    [
      {
        text: '🌐 Открыть Mini App',
        web_app: {
          url: miniAppUrl(user)
        }
      }
    ],
    [
      {
        text: '🔔 Уведомления',
        callback_data: 'menu:notify'
      }
    ],
    [
      {
        text: '👥 Сменить группу',
        callback_data: 'menu:group'
      }
    ],
  ];

  return {
    inline_keyboard: rows
  };
}

function miniAppUrl(user) {
  if (
    user &&
    user.groupId
  ) {
    return `${MINI_APP_URL}?groupId=${user.groupId}`;
  }

  return MINI_APP_URL;
}

function notifyKeyboard(user) {
  const mark = value => value ? '✅' : '⬜';
  return { inline_keyboard: [
    [{ text: mark(user.dailyNotifications !== false) + ' Расписание в 07:00', callback_data: 'notify:daily' }],
    [{ text: mark(user.changeNotifications !== false) + ' Изменения расписания', callback_data: 'notify:change' }],
    [{ text: 'Включить всё', callback_data: 'notify:on' }, { text: 'Выключить всё', callback_data: 'notify:off' }],
    [{ text: '« Назад', callback_data: 'menu:home' }]
  ] };
}

function facultiesKeyboard(faculties) {
  const rows =
    faculties.map(
      (f) => [
        {
          text: f,
          callback_data: `fac:${f}`
        }
      ]
    );

  rows.push([
    {
      text: '« Отмена',
      callback_data: 'menu:home'
    }
  ]);

  return {
    inline_keyboard: rows
  };
}

function coursesKeyboard(
  faculty,
  courses
) {
  const rows =
    courses.map(
      (c) => [
        {
          text: `${c} курс`,
          callback_data:
            `course:${faculty}:${c}`
        }
      ]
    );

  rows.push([
    {
      text: '« Назад',
      callback_data:
        'menu:group'
    }
  ]);

  return {
    inline_keyboard: rows
  };
}

function groupsKeyboard(
  faculty,
  course,
  groups
) {
  const rows = [];

  const slice =
    groups.slice(0, 80);

  for (
    let i = 0;
    i < slice.length;
    i += 2
  ) {
    const row = [
      {
        text: slice[i].name,
        callback_data:
          `grp:${slice[i].id}`
      }
    ];

    if (slice[i + 1]) {
      row.push({
        text:
          slice[i + 1].name,
          callback_data:
            `grp:${slice[i + 1].id}`
      });
    }

    rows.push(row);
  }

  rows.push([
    {
      text: '« Назад',
      callback_data:
        `fac:${faculty}`
    }
  ]);

  return {
    inline_keyboard: rows
  };
}

// ──────────────────── Text builders ────────────────────

function welcomeText(user) {
  if (
    user &&
    user.groupId
  ) {
    return (
      `Привет! 👋\n\n` +
      `Твоя группа: <b>${esc(user.groupName)}</b>\n` +
      `Уведомления: <b>${
        user.notifications !== false
          ? 'включены'
          : 'выключены'
      }</b>\n\n` +
      `Открой Mini App или посмотри расписание кнопками ниже.`
    );
  }

  return (
    `Привет! 👋\n\n` +
    `Это бот расписания КГЭУ.\n` +
    `Сначала выбери свою группу — после этого откроется расписание и уведомления.`
  );
}

function notifyStatusText(user) {
  return '🔔 <b>Уведомления</b>\n\n' +
    '🌅 Расписание в 07:00: <b>' + (user.dailyNotifications !== false ? 'включено' : 'выключено') + '</b>\n' +
    '🔄 Изменения расписания: <b>' + (user.changeNotifications !== false ? 'включено' : 'выключено') + '</b>\n\n' +
    'Часовой пояс: ' + TZ;
}

function formatDaySchedule(
  lessons,
  dateStr
) {
  if (!lessons.length) {
    return `На ${formatRuDate(dateStr)} пар нет.`;
  }

  const lines =
    lessons.map(
      (l, i) => {
        const subj =
          cleanSubject(
            l['дисциплина']
          );

        const room =
          (l['аудитория'] || '')
            .trim();

        const teacher =
          (
            l['фиоПреподавателя'] ||
            l['преподаватель'] ||
            ''
          ).trim();

        const repl =
          l['замена']
            ? ' ⚠️замена'
            : '';

        return (
          `${i + 1}. ` +
          `<b>${esc(l['начало'])}–${esc(l['конец'])}</b> ` +
          `${esc(subj)}${repl}` +
          (
            room
              ? `\n   📍 ${esc(room)}`
              : ''
          ) +
          (
            teacher
              ? `\n   👨‍🏫 ${esc(teacher)}`
              : ''
          )
        );
      }
    );

  return (
    `📅 <b>${formatRuDate(dateStr)}</b>\n\n` +
    lines.join('\n\n')
  );
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ──────────────────── Mini App user authentication ────────────────────

function bytesToHex(bytes) {
  return Array.from(
    new Uint8Array(bytes)
  )
    .map(
      (b) =>
        b.toString(16)
          .padStart(2, '0')
    )
    .join('');
}

async function hmacSha256(
  keyBytes,
  message
) {
  const key =
    await crypto.subtle.importKey(
      'raw',
      keyBytes,
      {
        name: 'HMAC',
        hash: 'SHA-256'
      },
      false,
      ['sign']
    );

  return crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(
      message
    )
  );
}

async function validateTelegramInitData(
  initData,
  botToken
) {
  if (
    !initData ||
    !botToken
  ) {
    return null;
  }

  const params =
    new URLSearchParams(
      initData
    );

  const receivedHash =
    params.get('hash');

  if (!receivedHash) {
    return null;
  }

  const pairs = [];

  for (
    const [key, value]
    of params.entries()
  ) {
    if (key !== 'hash') {
      pairs.push(
        `${key}=${value}`
      );
    }
  }

  pairs.sort();

  const dataCheckString =
    pairs.join('\n');

  const secretKey =
    await hmacSha256(
      new TextEncoder().encode(
        'WebAppData'
      ),
      botToken
    );

  const calculated =
    bytesToHex(
      await hmacSha256(
        secretKey,
        dataCheckString
      )
    );

  if (
    calculated.length !==
    receivedHash.length
  ) {
    return null;
  }

  let diff = 0;

  for (
    let i = 0;
    i < calculated.length;
    i++
  ) {
    diff |=
      calculated.charCodeAt(i) ^
      receivedHash.charCodeAt(i);
  }

  if (diff !== 0) {
    return null;
  }

  const authDate =
    Number(
      params.get('auth_date') || 0
    );

  if (
    !authDate ||
    Math.abs(
      Date.now() / 1000 -
      authDate
    ) > 24 * 60 * 60
  ) {
    return null;
  }

  let tgUser = null;

  try {
    tgUser =
      JSON.parse(
        params.get('user') ||
        'null'
      );
  } catch {}

  if (
    !tgUser ||
    !tgUser.id
  ) {
    return null;
  }

  return tgUser;
}

// ──────────────────── Command / callback handlers ────────────────────

async function ensureUser(env, from) {
  let user = await getUser(env, from.id);
  if (!user) {
    user = {
      telegramId: from.id, username: from.username || null, firstName: from.first_name || null,
      groupId: null, groupName: null, course: null, faculty: null, facultyId: null,
      notifications: true, dailyNotifications: true, reminderNotifications: true, changeNotifications: true,
      createdAt: Date.now()
    };
    return await saveUser(env, user);
  }
  if (user.dailyNotifications == null || user.reminderNotifications == null || user.changeNotifications == null) {
    const legacyEnabled = user.notifications !== false;
    user.dailyNotifications = user.dailyNotifications == null ? legacyEnabled : user.dailyNotifications;
    user.reminderNotifications = user.reminderNotifications == null ? legacyEnabled : user.reminderNotifications;
    user.changeNotifications = user.changeNotifications == null ? legacyEnabled : user.changeNotifications;
    user = await saveUser(env, user);
  }
  return user;
}

async function handleStart(
  env,
  msg
) {
  const user =
    await ensureUser(
      env,
      msg.from
    );

  if (!user.groupId) {
    await sendMessage(
      env,
      msg.chat.id,
      welcomeText(user),
      {
        reply_markup: {
          inline_keyboard: [
            [
              {
                text:
                  '👥 Выбрать группу',
                callback_data:
                  'menu:group'
              }
            ]
          ]
        }
      }
    );

    return;
  }

  await sendMessage(
    env,
    msg.chat.id,
    welcomeText(user),
    {
      reply_markup:
        mainKeyboard(user)
    }
  );
}

async function handleSchedule(
  env,
  chatId,
  user
) {
  if (!user.groupId) {
    await sendMessage(
      env,
      chatId,
      'Сначала выбери группу.',
      {
        reply_markup: {
          inline_keyboard: [
            [
              {
                text:
                  '👥 Выбрать группу',
                callback_data:
                  'menu:group'
              }
            ]
          ]
        }
      }
    );

    return;
  }

  try {
    const today =
      moscowDateStr();

    const lessons =
      await fetchSchedule(
        user.groupId,
        today
      );

    const todayLessons =
      lessons
        .filter(
          (l) =>
            (
              l['дата'] || ''
            ).slice(0, 10) ===
            today
        )
        .sort(
          (a, b) =>
            String(
              a['начало']
            ).localeCompare(
              String(
                b['начало']
              )
            )
        );

    const text =
      `Группа <b>${esc(user.groupName)}</b>\n\n` +
      formatDaySchedule(
        todayLessons,
        today
      ) +
      `\n\nПолное расписание — в Mini App.`;

    await sendMessage(
      env,
      chatId,
      text,
      {
        reply_markup: {
          inline_keyboard: [
            [
              {
                text:
                  '🌐 Mini App',
                web_app: {
                  url:
                    miniAppUrl(user)
                }
              }
            ],
            [
              {
                text:
                  '🔔 Уведомления',
                callback_data:
                  'menu:notify'
              }
            ],
            [
              {
                text:
                  '« Меню',
                callback_data:
                  'menu:home'
              }
            ]
          ]
        }
      }
    );

  } catch (e) {
    console.error(
      'schedule error',
      e
    );

    await sendMessage(
      env,
      chatId,
      'Не удалось загрузить расписание. Попробуй позже.'
    );
  }
}

async function handleNotifyOn(env, chatId, user) {
  user.dailyNotifications = true;
  user.reminderNotifications = true;
  user.changeNotifications = true;
  user.notifications = true;
  await saveUser(env, user);
  await sendMessage(env, chatId, '✅ Все уведомления включены.', { reply_markup: notifyKeyboard(user) });
}

async function handleNotifyOff(env, chatId, user) {
  user.dailyNotifications = false;
  user.reminderNotifications = false;
  user.changeNotifications = false;
  user.notifications = false;
  await saveUser(env, user);
  await sendMessage(env, chatId, '❌ Все уведомления выключены.', { reply_markup: notifyKeyboard(user) });
}

async function handleNotifyStatus(
  env,
  chatId,
  user
) {
  await sendMessage(
    env,
    chatId,
    notifyStatusText(user),
    {
      reply_markup:
        notifyKeyboard(user)
    }
  );
}

// ──────────────────── handleCallback (исправлено) ────────────────────

async function handleCallback(
  env,
  cq
) {
  const data =
    cq.data || '';

  const chatId =
    cq.message.chat.id;

  const messageId =
    cq.message.message_id;

  const user =
    await ensureUser(
      env,
      cq.from
    );

  await answerCallback(
    env,
    cq.id
  );

  if (
    data === 'menu:home'
  ) {
    await editMessage(
      env,
      chatId,
      messageId,
      welcomeText(user),
      {
        reply_markup:
          user.groupId
            ? mainKeyboard(user)
            : {
                inline_keyboard: [
                  [
                    {
                      text:
                        '👥 Выбрать группу',
                      callback_data:
                        'menu:group'
                    }
                  ]
                ]
              }
      }
    );

    return;
  }

  if (
    data === 'menu:schedule'
  ) {
    await handleSchedule(
      env,
      chatId,
      user
    );

    return;
  }

  if (
    data === 'menu:notify'
  ) {
    await editMessage(
      env,
      chatId,
      messageId,
      notifyStatusText(user),
      {
        reply_markup:
          notifyKeyboard(user)
    }
  );

  return;
}

if (
    data === 'notify:on'
  ) {
    user.notifications =
      true;

    await saveUser(
      env,
      user
    );

    await editMessage(
      env,
      chatId,
      messageId,
      '✅ Уведомления включены.\n\n' +
        notifyStatusText(user),
      {
        reply_markup:
          notifyKeyboard(user)
      }
    );

    return;
  }

  if (
    data === 'notify:off'
  ) {
    user.notifications =
      false;

    await saveUser(
      env,
      user
    );

    await editMessage(
      env,
      chatId,
      messageId,
      '❌ Уведомления выключены.\n\n' +
        notifyStatusText(user),
      {
        reply_markup:
          notifyKeyboard(user)
    }
  );

  return;
}

if (
    data === 'notify:status'
  ) {
    await editMessage(
      env,
      chatId,
      messageId,
      notifyStatusText(user),
      {
        reply_markup:
          notifyKeyboard(user)
    }
  );

  return;
}

if (data === 'notify:daily' || data === 'notify:reminder' || data === 'notify:change') {
    if (data === 'notify:daily') user.dailyNotifications = user.dailyNotifications === false;
    // 'notify:reminder' can still arrive from old keyboards: lesson reminders were
    // retired, so it only re-renders the current settings.
    if (data === 'notify:change') user.changeNotifications = user.changeNotifications === false;
    user.notifications = user.dailyNotifications !== false || user.changeNotifications !== false;
    await saveUser(env, user);
    await editMessage(env, chatId, messageId, notifyStatusText(user), { reply_markup: notifyKeyboard(user) });
    return;
  }

  if (
    data === 'menu:group'
  ) {
    try {
      const groups =
        await loadGroups();

      const faculties =
        uniqueFaculties(
          groups
        );

      await editMessage(
        env,
        chatId,
        messageId,
        'Выбери институт / факультет:',
        {
          reply_markup:
            facultiesKeyboard(
              faculties
            )
        }
      );

    } catch (e) {
      console.error(
        e
      );

      await sendMessage(
        env,
        chatId,
        'Не удалось загрузить список групп.'
      );
    }

    return;
  }

  if (
    data.startsWith('fac:')
  ) {
    const faculty =
      data.slice(4);

    try {
      const groups =
        await loadGroups();

      const courses =
        coursesForFaculty(
          groups,
          faculty
        );

      await editMessage(
        env,
        chatId,
        messageId,
        `Факультет: <b>${esc(faculty)}</b>\nВыбери курс:`,
        {
          reply_markup:
            coursesKeyboard(
              faculty,
              courses
            )
        }
      );

    } catch (e) {
      console.error(
        e
      );

      await sendMessage(
        env,
        chatId,
        'Ошибка загрузки курсов.'
      );
    }

    return;
  }

  if (
    data.startsWith('course:')
  ) {
    const parts =
      data.split(':');

    const faculty =
      parts[1];

    const course =
      Number(
        parts[2]
      );

    try {
      const groups =
        await loadGroups();

      const list =
        groupsFor(
          groups,
          faculty,
          course
        );

      await editMessage(
        env,
        chatId,
        messageId,
        `Факультет: <b>${esc(faculty)}</b>\nКурс: <b>${course}</b>\nВыбери группу:`,
        {
          reply_markup:
            groupsKeyboard(
              faculty,
              course,
              list
            )
        }
      );

    } catch (e) {
      console.error(
        e
      );

      await sendMessage(
        env,
        chatId,
        'Ошибка загрузки групп.'
      );
    }

    return;
  }

  if (
    data.startsWith('grp:')
  ) {
    const groupId =
      Number(
        data.slice(4)
      );

    try {
      const groups =
        await loadGroups();

      const g =
        groups.find(
          (x) =>
            Number(x.id) === groupId
        );

      if (!g) {
        await sendMessage(
          env,
          chatId,
          'Группа не найдена.'
        );

        return;
      }

      user.groupId =
        Number(g.id);

      user.groupName =
        g.name;

      user.course =
        g.kurs;

      user.faculty =
        g.facul;

      user.facultyId =
        g.facultyID;

      if (
        user.notifications ==
        null
      ) {
        user.notifications =
          true;
      }

      await saveUser(
        env,
        user
      );

      await editMessage(
        env,
        chatId,
        messageId,
        `✅ Группа сохранена: <b>${esc(g.name)}</b>\n\n` +
          `Уведомления: <b>${
            user.notifications !== false
              ? 'включены'
              : 'выключены'
          }</b>\n` +
          `Можно открыть расписание.`,
        {
          reply_markup:
            mainKeyboard(user)
        }
      );

    } catch (e) {
      console.error(
        e
      );

      await sendMessage(
        env,
        chatId,
        'Не удалось сохранить группу.'
      );
    }

    return;
  }
}

// ──────────────────── Command / callback handlers ────────────────────

async function handleMessage(
  env,
  msg
) {
  if (
    !msg.from ||
    !msg.chat
  ) {
    return;
  }

  const text =
    (msg.text || '').trim();

  const user =
    await ensureUser(
      env,
      msg.from
    );

  if (
    text.startsWith('/start')
  ) {
    await handleStart(
      env,
      msg
    );

    return;
  }

  if (
    text.startsWith('/schedule') ||
    text === '📅 Расписание'
  ) {
    await handleSchedule(
      env,
      msg.chat.id,
      user
    );

    return;
  }

  if (
    text.startsWith('/group')
  ) {
    try {
      const groups =
        await loadGroups();

      const faculties =
        uniqueFaculties(
          groups
        );

      await sendMessage(
        env,
        msg.chat.id,
        'Выбери институт / факультет:',
        {
          reply_markup:
            facultiesKeyboard(
              faculties
            )
        }
      );

    } catch (e) {
      console.error(e);

      await sendMessage(
        env,
        msg.chat.id,
        'Не удалось загрузить список групп.'
      );
    }

    return;
  }

  if (
    text.startsWith('/notify_on')
  ) {
    await handleNotifyOn(
      env,
      msg.chat.id,
      user
    );

    return;
  }

  if (
    text.startsWith('/notify_off')
  ) {
    await handleNotifyOff(
      env,
      msg.chat.id,
      user
    );

    return;
  }

  if (
    text.startsWith('/notify_status') ||
    text.startsWith('/notify')
  ) {
    await handleNotifyStatus(
      env,
      msg.chat.id,
      user
    );

    return;
  }

  if (user.groupId) {
    await sendMessage(
      env,
      msg.chat.id,
      welcomeText(user),
      {
        reply_markup:
          mainKeyboard(user)
      }
    );
  } else {
    await handleStart(
      env,
      msg
    );
  }
}

// ──────────────────── Notifications (cron) ────────────────────
//
// Cloudflare Free budget (KV limits are shared by the whole account, both bots):
// 1 000 list / 1 000 writes / 100 000 reads per day. Therefore:
//  * lesson reminders "15 minutes before class" were retired (they forced a full
//    user scan every 5 minutes);
//  * the user directory is read only when there is work: the 07:00 digest and a
//    schedule-change check every 30 minutes during the day;
//  * personal reminders are scanned with `list` only when the stored "next due"
//    marker says something is due, plus a safety scan every 15 minutes.

const CHANGE_CHECK_EVERY_MINUTES = 30;
const CHANGE_CHECK_FIRST_HOUR = 6;
const CHANGE_CHECK_LAST_HOUR = 22;
const PERSONAL_NEXT_KEY = 'personal-reminders:next';
const PERSONAL_SAFETY_SCAN_MINUTES = 15;

function notificationPlan(parts) {
  const daily = parts.hour === DAILY_HOUR && parts.minute < 5;
  const changes = parts.hour >= CHANGE_CHECK_FIRST_HOUR && parts.hour <= CHANGE_CHECK_LAST_HOUR &&
    parts.minute % CHANGE_CHECK_EVERY_MINUTES < 5;
  return { daily, changes };
}

async function processGroupChanges(env, groupId, users, todayStr, tomorrowStr) {
  async function checkChanges(dateStr, lessons) {
    const signatureSource = lessons.map(lesson => [
      lessonCode(lesson), lesson['начало'] || '', lesson['конец'] || '',
      lesson['дисциплина'] || '', lesson['аудитория'] || '',
      lesson['фиоПреподавателя'] || lesson['преподаватель'] || '',
      lesson['типЗанятия'] || '', lesson['замена'] ? '1' : '0'
    ].join('|')).sort().join('\n');
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(signatureSource));
    const signature = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
    const snapshotKey = `schedule-snapshot:${groupId}:${dateStr}`;
    const previous = await env.KGEU_SCHEDULE.get(snapshotKey);
    if (previous === null) {
      await env.KGEU_SCHEDULE.put(snapshotKey, signature, { expirationTtl: 3 * 24 * 60 * 60 });
      return;
    }
    if (previous === signature) return;
    // KV writes are the scarcest Free quota (1 000/day for the whole account). When
    // everyone is reached, only the snapshot is written. Per-user "sent" markers are
    // written only after a partial failure, so the retry 30 minutes later skips users
    // who already got the message.
    const delivered = [];
    let allDelivered = true;
    for (const user of users) {
      if (user.notifications === false || user.changeNotifications === false) continue;
      const key = `schedule-change:${user.telegramId}:${dateStr}:${signature}`;
      if (await wasSent(env, key)) continue;
      try {
        const result = await sendMessage(env, user.telegramId,
          `🔄 <b>Изменение расписания</b>\nВ расписании группы <b>${esc(user.groupName || groupId)}</b> обнаружены изменения на ${formatRuDate(dateStr)}.\n\nОткрой Mini App, чтобы посмотреть актуальное расписание.`);
        if (result && result.ok) delivered.push(key);
        else allDelivered = false;
      } catch (error) {
        allDelivered = false;
        console.error('schedule change notification failed', error && error.message);
      }
    }
    if (allDelivered) {
      await env.KGEU_SCHEDULE.put(snapshotKey, signature, { expirationTtl: 3 * 24 * 60 * 60 });
    } else {
      for (const key of delivered) await markSent(env, key, 3 * 24 * 60 * 60);
    }
  }

  for (const dateStr of [todayStr, tomorrowStr]) {
    let lessons;
    try {
      lessons = (await fetchSchedule(groupId, dateStr)).filter(l => String(l['дата'] || '').slice(0, 10) === dateStr);
    } catch (e) {
      console.error('schedule fetch failed', groupId, dateStr, e && e.message);
      continue;
    }
    await checkChanges(dateStr, lessons);
  }
}

async function sendDailyNotifications(env, users, dateStr) {
  const byGroup = new Map();
  for (const user of users) {
    if (!user.groupId || user.notifications === false || user.dailyNotifications === false) continue;
    const key = String(user.groupId);
    if (!byGroup.has(key)) byGroup.set(key, []);
    byGroup.get(key).push(user);
  }
  for (const [groupId, groupUsers] of byGroup) {
    // One KV marker per group and day instead of one per user: the digest runs on a
    // single cron tick and KV writes are limited to 1 000 per day for the account.
    const groupDailyKey = `daily-sent:${groupId}:${dateStr}`;
    if (await wasSent(env, groupDailyKey)) continue;
    let lessons;
    try { lessons = await fetchSchedule(Number(groupId), dateStr); }
    catch (e) { console.error('daily schedule fetch failed', groupId, e && e.message); continue; }
    const dayLessons = lessons.filter(l => String(l['дата'] || '').slice(0, 10) === dateStr)
      .sort((a, b) => String(a['начало'] || '').localeCompare(String(b['начало'] || '')));
    for (const user of groupUsers) {
      const text = `🌅 <b>Доброе утро!</b>\n\nГруппа: <b>${esc(user.groupName || groupId)}</b>\n\n` + formatDaySchedule(dayLessons, dateStr);
      try { await sendMessage(env, user.telegramId, text, { reply_markup: mainKeyboard(user) }); }
      catch (e) { console.error('daily send failed', e && e.message); }
    }
    await markSent(env, groupDailyKey, 2 * 24 * 60 * 60);
  }
}

function personalReminderKey(telegramId, reminderId) {
  return `personal-reminder:${telegramId}:${reminderId}`;
}

async function readPersonalNextFire(env) {
  const raw = await env.KGEU_SCHEDULE.get(PERSONAL_NEXT_KEY);
  if (raw === null) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

async function notePersonalReminderFireAt(env, fireAt) {
  const current = await readPersonalNextFire(env);
  if (current === null || fireAt < current) {
    await env.KGEU_SCHEDULE.put(PERSONAL_NEXT_KEY, String(fireAt));
  }
}

async function processPersonalReminders(env, now = Date.now(), { force = false } = {}) {
  if (!force) {
    const minute = new Date(now).getUTCMinutes();
    const nextFire = await readPersonalNextFire(env);
    const safetyScan = minute % PERSONAL_SAFETY_SCAN_MINUTES === 0;
    // An empty marker means "nothing scheduled" only after a scan has written it.
    if (!safetyScan && nextFire !== null && nextFire > now) return;
  }
  let earliest = Infinity;
  let cursor;
  do {
    const page = await env.KGEU_SCHEDULE.list({ prefix: 'personal-reminder:', cursor, limit: 1000 });
    for (const item of page.keys) {
      let reminder;
      try { reminder = await env.KGEU_SCHEDULE.get(item.name, 'json'); } catch (_) { reminder = null; }
      if (!reminder || !Number.isFinite(Number(reminder.fireAt))) {
        await env.KGEU_SCHEDULE.delete(item.name);
        continue;
      }
      const fireAt = Number(reminder.fireAt);
      if (fireAt > now) { earliest = Math.min(earliest, fireAt); continue; }
      if (fireAt < now - 10 * 60 * 1000) {
        await env.KGEU_SCHEDULE.delete(item.name);
        continue;
      }
      const text = `🔔 <b>Напоминание</b>\n\n<b>${esc(reminder.title)}</b>\n📅 ${esc(formatRuDate(reminder.date))} · ${esc(reminder.time)}` +
        (reminder.note ? `\n\n${esc(reminder.note)}` : '');
      const result = await sendMessage(env, reminder.telegramId, text);
      if (result && result.ok) await env.KGEU_SCHEDULE.delete(item.name);
      else earliest = Math.min(earliest, now + 60 * 1000); // retry next minute
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  // "No reminders" is stored as a far-future marker so idle minutes cost one read.
  const marker = String(Number.isFinite(earliest) ? earliest : 8640000000000000);
  const previous = await env.KGEU_SCHEDULE.get(PERSONAL_NEXT_KEY);
  if (previous !== marker) await env.KGEU_SCHEDULE.put(PERSONAL_NEXT_KEY, marker);
}

async function runNotificationsJob(env, now = new Date()) {
  const todayStr = moscowDateStr(now);
  const parts = moscowParts(now);
  const plan = notificationPlan(parts);
  if (!plan.daily && !plan.changes) return;
  scheduleMemo = new Map();
  let users;
  try { users = await listUsers(env); }
  catch (e) { console.error('listUsers failed', e && e.message); return; }
  if (plan.daily) await sendDailyNotifications(env, users, todayStr);
  if (!plan.changes) return;
  const byGroup = new Map();
  for (const user of users) {
    if (!user.groupId || user.notifications === false || user.changeNotifications === false) continue;
    const gid = String(user.groupId);
    if (!byGroup.has(gid)) byGroup.set(gid, []);
    byGroup.get(gid).push(user);
  }
  for (const [gid, groupUsers] of byGroup.entries()) {
    try { await processGroupChanges(env, Number(gid), groupUsers, todayStr, addDaysMoscow(todayStr, 1)); }
    catch (e) { console.error('processGroup failed', gid, e && e.message); }
  }
}

// ──────────────────── HTTP / webhook ────────────────────

function constantTimeEqual(a, b) {
  const left = String(a || '');
  const right = String(b || '');
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

// Webhook authenticity. Telegram sends the `secret_token` given to setWebhook in
// the X-Telegram-Bot-Api-Secret-Token header. The secret is WEBHOOK_SECRET when
// configured, otherwise it is derived from BOT_TOKEN (HMAC), so no extra secret has
// to be handled by people. The bot registers it itself (ensureWebhookSecret, run by
// cron); until Telegram confirms, updates without the header are still accepted so
// a deploy can never take the bot offline. A wrong header is always rejected.
const WEBHOOK_REGISTERED_KEY = 'webhook-secret:registered:v1';
let webhookRegisteredCache = { value: false, checkedAt: 0 };

async function webhookSecret(env) {
  if (env.WEBHOOK_SECRET) return String(env.WEBHOOK_SECRET);
  if (!env.BOT_TOKEN) return '';
  return bytesToHex(await hmacSha256(new TextEncoder().encode(String(env.BOT_TOKEN)), 'kgeu-webhook-secret-v1'));
}

async function webhookSecretRegistered(env) {
  if (env.WEBHOOK_SECRET) return true;
  const now = Date.now();
  if (webhookRegisteredCache.value || now - webhookRegisteredCache.checkedAt < 60 * 1000) return webhookRegisteredCache.value;
  let value = false;
  try { value = (await env.KGEU_SCHEDULE.get(WEBHOOK_REGISTERED_KEY)) === '1'; } catch (_) { value = false; }
  webhookRegisteredCache = { value, checkedAt: now };
  return value;
}

async function isTrustedWebhook(request, env) {
  const received = request.headers.get('X-Telegram-Bot-Api-Secret-Token');
  if (received != null) return constantTimeEqual(received, await webhookSecret(env));
  return !(await webhookSecretRegistered(env));
}

async function ensureWebhookSecret(env) {
  if (env.WEBHOOK_SECRET || !env.BOT_TOKEN) return;
  if (await webhookSecretRegistered(env)) return;
  const info = await tg(env, 'getWebhookInfo', {});
  const url = info && info.ok && info.result && info.result.url;
  if (!url) { console.error('webhook secret: no webhook URL registered, skipped'); return; }
  const params = { url, secret_token: await webhookSecret(env) };
  if (Array.isArray(info.result.allowed_updates)) params.allowed_updates = info.result.allowed_updates;
  if (info.result.max_connections) params.max_connections = info.result.max_connections;
  const result = await tg(env, 'setWebhook', params);
  if (result && result.ok) {
    await env.KGEU_SCHEDULE.put(WEBHOOK_REGISTERED_KEY, '1');
    webhookRegisteredCache = { value: true, checkedAt: Date.now() };
    console.log('webhook secret registered');
  }
}

async function handleWebhook(request, env) {
  if (request.method !== 'POST') return new Response('KGEU Schedule Bot', { status: 200 });
  if (!(await isTrustedWebhook(request, env))) return new Response('forbidden', { status: 401 });

  let update;
  try { update = await request.json(); }
  catch { return new Response('bad json', { status: 400 }); }

  try {
    if (update.callback_query) await handleCallback(env, update.callback_query);
    else if (update.message) await handleMessage(env, update.message);
  } catch (e) {
    console.error('update handler error', e && e.message);
    const unavailableText = 'Сервис временно перегружен. Данные группы не изменены. Попробуй ещё раз немного позже.';
    try {
      if (update.callback_query) {
        await answerCallback(env, update.callback_query.id, 'Временно недоступно');
        const chatId = update.callback_query.message?.chat?.id;
        if (chatId) await sendMessage(env, chatId, unavailableText);
      } else if (update.message?.chat?.id) {
        await sendMessage(env, update.message.chat.id, unavailableText);
      }
    } catch (notifyError) {
      console.error('storage outage notification failed', notifyError && notifyError.message);
    }
  }
  return new Response('ok', { status: 200 });
}

// ──────────────────── Mini App personal reminders API ────────────────────

function miniAppJson(request, data, status = 200) {
  const origin = request.headers.get('Origin') || '';
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Vary': 'Origin',
    'Access-Control-Allow-Headers': 'Content-Type, X-Telegram-Init-Data',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS'
  };
  if (origin === MINI_APP_ORIGIN) headers['Access-Control-Allow-Origin'] = MINI_APP_ORIGIN;
  return new Response(status === 204 ? null : JSON.stringify(data), { status, headers });
}

async function handleMiniAppReminders(request, env) {
  if (request.method === 'OPTIONS') return miniAppJson(request, null, 204);
  if (!['GET', 'POST', 'DELETE'].includes(request.method)) return miniAppJson(request, { ok: false, error: 'method_not_allowed' }, 405);
  const initData = request.headers.get('X-Telegram-Init-Data') || '';
  const tgUser = await validateTelegramInitData(initData, env.BOT_TOKEN);
  if (!tgUser) return miniAppJson(request, { ok: false, error: 'invalid_init_data' }, 401);
  const prefix = `personal-reminder:${tgUser.id}:`;
  if (request.method === 'GET') {
    const reminders = [];
    let cursor;
    do {
      const page = await env.KGEU_SCHEDULE.list({ prefix, cursor, limit: 1000 });
      for (const item of page.keys) {
        const reminder = await env.KGEU_SCHEDULE.get(item.name, 'json');
        if (reminder && Number(reminder.fireAt) > Date.now()) reminders.push(reminder);
      }
      cursor = page.list_complete ? undefined : page.cursor;
    } while (cursor);
    reminders.sort((a, b) => Number(a.fireAt) - Number(b.fireAt));
    return miniAppJson(request, { ok: true, reminders });
  }
  if (request.method === 'POST') {
    const declared = Number(request.headers.get('Content-Length') || 0);
    if (declared > 8192) return miniAppJson(request, { ok: false, error: 'payload_too_large' }, 413);
    let payload;
    try { payload = await request.json(); } catch (_) { return miniAppJson(request, { ok: false, error: 'invalid_json' }, 400); }
    const title = String(payload && payload.title || '').trim().slice(0, 120);
    const note = String(payload && payload.note || '').trim().slice(0, 500);
    const date = String(payload && payload.date || '');
    const time = String(payload && payload.time || '');
    if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      return miniAppJson(request, { ok: false, error: 'invalid_reminder' }, 400);
    }
    const parsedDate = new Date(date + 'T00:00:00Z');
    if (!Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) return miniAppJson(request, { ok: false, error: 'invalid_date' }, 400);
    const fireAt = new Date(`${date}T${time}:00+03:00`).getTime();
    if (!Number.isFinite(fireAt) || fireAt <= Date.now() || fireAt > Date.now() + 366 * 24 * 60 * 60 * 1000) {
      return miniAppJson(request, { ok: false, error: 'reminder_time_out_of_range' }, 400);
    }
    if (!await getUser(env, tgUser.id)) return miniAppJson(request, { ok: false, error: 'start_bot_first' }, 409);
    const existing = await env.KGEU_SCHEDULE.list({ prefix, limit: 100 });
    if (existing.keys.length >= 50) return miniAppJson(request, { ok: false, error: 'reminder_limit_reached' }, 429);
    const id = crypto.randomUUID();
    const reminder = { id, telegramId: String(tgUser.id), title, note, date, time, fireAt, createdAt: Date.now() };
    await env.KGEU_SCHEDULE.put(personalReminderKey(tgUser.id, id), JSON.stringify(reminder), { expirationTtl: 366 * 24 * 60 * 60 });
    await notePersonalReminderFireAt(env, fireAt);
    return miniAppJson(request, { ok: true, reminder }, 201);
  }
  const id = String(new URL(request.url).searchParams.get('id') || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return miniAppJson(request, { ok: false, error: 'invalid_reminder_id' }, 400);
  const key = personalReminderKey(tgUser.id, id);
  if (!await env.KGEU_SCHEDULE.get(key)) return miniAppJson(request, { ok: false, error: 'reminder_not_found' }, 404);
  await env.KGEU_SCHEDULE.delete(key);
  return miniAppJson(request, { ok: true, deleted: true });
}

// ──────────────────── Export ────────────────────

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Telegram webhook. POST / must be handled as a webhook before the GET health check.
    if (url.pathname === '/webhook' || (url.pathname === '/' && request.method === 'POST')) {
      return handleWebhook(request, env);
    }

    if (url.pathname === '/' || url.pathname === '/health') {
      return new Response('ok', { status: 200 });
    }

    if (url.pathname === '/api/reminders') {
      return handleMiniAppReminders(request, env);
    }

    // The former public `/cron` trigger and the unused `/api/me` route were removed:
    // anyone could start the whole notification job and drain the KV quota.
    return new Response('Not found', { status: 404 });
  },

  async scheduled(controller, env, ctx) {
    if (controller.cron === '* * * * *') {
      ctx.waitUntil(processPersonalReminders(env));
      return;
    }
    ctx.waitUntil((async () => {
      try { await ensureWebhookSecret(env); } catch (e) { console.error('webhook secret setup failed', e && e.message); }
      await runNotificationsJob(env);
    })());
  },
};
