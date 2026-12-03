const APP_ID = 54754459;
const COMMUNITY_ID = 241328142;
const VK_API_VERSION = "5.199";

const APP_URL =
  "https://mitrofanovdaniil53-max.github.io/kgeu-telegram-miniapp/apps/vk/";

const BACKEND_ME_URL =
  "https://kgeu-telegram-miniapp.2vkv544dmd.workers.dev/api/account/me";
const PERSONAL_REMINDER_PREFIX = "personal-reminder:";
const VK_MINI_APP_ORIGIN = "https://mitrofanovdaniil53-max.github.io";

const API_RASP = "https://kabinet.kgeu.ru/api/Rasp";
const API_GROUPS =
  "https://kabinet.kgeu.ru/api/raspGrouplist?year=2026-2027";

const YEAR = "2026-2027";
const TZ = "Europe/Moscow";

const DAILY_HOUR = 7;
const CRON_MINUTES = 5;
const DAILY_SEND_BUDGET = 40;

const USER_PREFIX = "user:";
const GROUP_CACHE_KEY = "cache:groups";
const GROUP_CACHE_TTL = 6 * 60 * 60 * 1000;


/* =========================================================
   TIME
========================================================= */

function moscowParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
  }).formatToParts(date);

  const get = (type) =>
    parts.find((p) => p.type === type)?.value || "";

  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    weekday: get("weekday"),
  };
}

function isoDateInMoscow(date = new Date()) {
  const p = moscowParts(date);

  return (
    `${p.year}-` +
    `${String(p.month).padStart(2, "0")}-` +
    `${String(p.day).padStart(2, "0")}`
  );
}

function addDaysISO(iso, days) {
  const d = new Date(`${iso}T12:00:00+03:00`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}


/* =========================================================
   USERS / KV
========================================================= */

function userKey(vkId) {
  return `${USER_PREFIX}${vkId}`;
}

async function getUser(env, vkId) {
  if (!env.KGEU_VK_USERS) {
    throw new Error("KV binding KGEU_VK_USERS is missing");
  }

  try {
    const raw = await env.KGEU_VK_USERS.get(userKey(vkId));

    if (!raw) {
      return null;
    }

    return JSON.parse(raw);
  } catch (e) {
    console.error("getUser ERROR:", e?.stack || e);
    throw new Error("KGEU_STORAGE_UNAVAILABLE: VK profile read failed");
  }
}

async function saveUser(env, user) {
  if (!env.KGEU_VK_USERS) {
    throw new Error("KV binding KGEU_VK_USERS is missing");
  }

  const clean = {
    vkId: Number(user.vkId),

    firstName: user.firstName || null,
    lastName: user.lastName || null,
    username: user.username || null,

    groupId:
      user.groupId != null
        ? Number(user.groupId)
        : null,

    groupName: user.groupName || null,

    faculty: user.faculty || null,
    facultyId: user.facultyId ?? null,
    course: user.course ?? null,

    notifications:
      user.notifications !== false,

    dailyNotifications:
      user.dailyNotifications !== false,

    reminderNotifications:
      user.reminderNotifications !== false,

    changeNotifications:
      user.changeNotifications !== false,

    state: user.state || null,

    createdAt:
      user.createdAt || Date.now(),

    updatedAt: Date.now(),
  };

  await env.KGEU_VK_USERS.put(
    userKey(clean.vkId),
    JSON.stringify(clean)
  );

  return clean;
}

async function ensureUser(env, msg) {
  const vkId = Number(msg.from_id);

  if (!Number.isFinite(vkId) || vkId <= 0) {
    throw new Error(
      `Invalid VK user id: ${msg.from_id}`
    );
  }

  let user = await getUser(env, vkId);

  if (!user) {
    user = await saveUser(env, {
      vkId,

      firstName:
        msg.first_name || null,

      lastName:
        msg.last_name || null,

      username: null,

      notifications: true,
      dailyNotifications: true,
      reminderNotifications: true,
      changeNotifications: true,
    });
  } else {
    user.firstName =
      msg.first_name || user.firstName;

    user.lastName =
      msg.last_name || user.lastName;

    user = await saveUser(env, user);
  }

  return user;
}


/* =========================================================
   VK API
========================================================= */

async function vkApi(env, method, params = {}) {
  if (!env.VK_TOKEN) {
    throw new Error(
      "VK_TOKEN secret is missing"
    );
  }

  const body = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (
      value !== undefined &&
      value !== null
    ) {
      body.set(
        key,
        typeof value === "object"
          ? JSON.stringify(value)
          : String(value)
      );
    }
  }

  body.set(
    "access_token",
    env.VK_TOKEN
  );

  body.set(
    "v",
    VK_API_VERSION
  );

  const response = await fetch(
    `https://api.vk.com/method/${method}`,
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded",
      },
      body,
    }
  );

  const rawText = await response.text();

  let data;

  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error(
      `${method}: VK returned non-JSON response: ${rawText.slice(
        0,
        500
      )}`
    );
  }

  if (!response.ok) {
    throw new Error(
      `${method}: HTTP ${response.status}: ${rawText.slice(
        0,
        500
      )}`
    );
  }

  if (data.error) {
    throw new Error(
      `${method}: ` +
        `${data.error.error_code} ` +
        `${data.error.error_msg}`
    );
  }

  return data.response;
}

async function sendMessage(
  env,
  peerId,
  message,
  keyboard = null
) {
  const params = {
    peer_id: Number(peerId),
    random_id:
      Math.floor(
        Math.random() * 2147483647
      ),
    message: String(message),
  };

  if (keyboard) {
    params.keyboard = keyboard;
  }

  return vkApi(
    env,
    "messages.send",
    params
  );
}


/* =========================================================
   KEYBOARDS
========================================================= */

function openAppButton(user) {
  let hash = "";

  if (user?.groupId) {
    hash =
      `groupId=${encodeURIComponent(
        user.groupId
      )}` +
      `&groupName=${encodeURIComponent(
        user.groupName || ""
      )}` +
      `&institute=${encodeURIComponent(
        user.faculty || ""
      )}`;
  }

  return {
    action: {
      type: "open_app",
      label: "📱 Открыть расписание",
      app_id: APP_ID,
      owner_id: -COMMUNITY_ID,
      hash,
    },
  };
}

function textButton(
  label,
  color = "secondary"
) {
  return {
    action: {
      type: "text",
      label: String(label).slice(0, 40),
    },
    color,
  };
}

function mainKeyboard(user) {
  return {
    one_time: false,
    inline: false,

    buttons: [
      [
        openAppButton(user),
      ],

      [
        textButton(
          "📅 Расписание",
          "primary"
        ),

        textButton(
          "👥 Сменить группу",
          "secondary"
        ),
      ],

      [
        textButton(
          "🔔 Уведомления",
          "secondary"
        ),

        textButton(
          "ℹ️ Помощь",
          "secondary"
        ),
      ],
    ],
  };
}

function backKeyboard() {
  return {
    one_time: false,
    inline: false,

    buttons: [
      [
        textButton(
          "⬅️ Назад",
          "secondary"
        ),
      ],

      [
        textButton(
          "📅 Расписание",
          "primary"
        ),
      ],
    ],
  };
}

function facultyKeyboard(faculties) {
  const buttons = [];

  for (
    const faculty of faculties.slice(0, 40)
  ) {
    buttons.push(
      textButton(
        faculty.label,
        "secondary"
      )
    );
  }

  const rows = [];

  for (
    let i = 0;
    i < buttons.length;
    i += 2
  ) {
    rows.push(
      buttons.slice(i, i + 2)
    );
  }

  rows.push([
    textButton(
      "⬅️ Назад",
      "secondary"
    ),
  ]);

  return {
    one_time: false,
    inline: false,
    buttons: rows,
  };
}

function courseKeyboard() {
  return {
    one_time: false,
    inline: false,

    buttons: [
      [
        textButton("1 курс"),
        textButton("2 курс"),
      ],

      [
        textButton("3 курс"),
        textButton("4 курс"),
      ],

      [
        textButton("5 курс"),
        textButton(
          "⬅️ Назад"
        ),
      ],
    ],
  };
}

function groupInputKeyboard() {
  return {
    one_time: false,
    inline: false,
    buttons: [
      [
        textButton(
          "⬅️ К курсам",
          "secondary"
        ),
      ],
    ],
  };
}

function notificationKeyboard(user) {
  const mark = (value) =>
    value ? "✅" : "⬜";

  return {
    one_time: false,
    inline: false,

    buttons: [
      [
        textButton(
          `${mark(
            user.dailyNotifications
          )} 07:00 — расписание`
        ),
      ],

      [
        textButton(
          `${mark(
            user.changeNotifications
          )} Изменения / замены`
        ),
      ],

      [
        textButton(
          "⬅️ Назад",
          "secondary"
        ),
      ],
    ],
  };
}


/* =========================================================
   TEXT / GROUPS
========================================================= */

function normalizeText(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeGroups(raw) {
  const arr =
    Array.isArray(raw?.data)
      ? raw.data
      : Array.isArray(raw)
        ? raw
        : [];

  return arr
    .map((g) => ({
      id: Number(
        g.id ??
        g.ID ??
        g.idGroup
      ),

      name: normalizeText(
        g.name ??
        g.название ??
        g.groupName
      ),

      course:
        Number(
          g.kurs ??
          g.course ??
          g.Kurs ??
          0
        ) || null,

      faculty: normalizeText(
        g.facul ??
        g.faculty ??
        g.fakultet
      ),

      facultyId:
        g.facultyID ??
        g.facultyId ??
        null,
    }))

    .filter(
      (g) =>
        Number.isFinite(g.id) &&
        g.name
    );
}

async function loadGroups(env) {
  if (!env.KGEU_VK_USERS) {
    throw new Error(
      "KV binding KGEU_VK_USERS is missing"
    );
  }

  let cached = null;
  try {
    cached = await env.KGEU_VK_USERS.get(GROUP_CACHE_KEY);
  } catch (e) {
    console.warn("GROUP CACHE READ UNAVAILABLE; using source API:", e?.message || e);
  }

  if (cached) {
    try {
      const obj =
        JSON.parse(cached);

      if (
        obj.ts &&
        Date.now() - obj.ts <
          GROUP_CACHE_TTL &&
        Array.isArray(obj.groups)
      ) {
        return obj.groups;
      }
    } catch (e) {
      console.error(
        "GROUP CACHE PARSE ERROR:",
        e
      );
    }
  }

  const response = await fetch(
    API_GROUPS,
    {
      cf: {
        cacheTtl: 3600,
        cacheEverything: true,
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Groups API HTTP ${response.status}`
    );
  }

  const json =
    await response.json();

  const groups =
    normalizeGroups(json);

  if (!groups.length) {
    throw new Error(
      "Group directory is empty"
    );
  }

  try {
    await env.KGEU_VK_USERS.put(
      GROUP_CACHE_KEY,
      JSON.stringify({
        ts: Date.now(),
        groups,
      }),
      {
        expirationTtl:
          12 * 60 * 60,
      }
    );
  } catch (e) {
    console.warn("GROUP CACHE WRITE SKIPPED:", e?.message || e);
  }

  return groups;
}

function uniqueFaculties(groups) {
  const map = new Map();

  for (const g of groups) {
    const facultyName = String(
      g.faculty ?? ""
    ).trim();

    // Не показываем записи без названия факультета
    if (!facultyName) {
      continue;
    }

    const key =
      `${g.facultyId ?? ""}|${facultyName}`;

    if (!map.has(key)) {
      map.set(key, {
        key,
        label: facultyName,
        faculty: facultyName,
        facultyId:
          g.facultyId ?? null,
      });
    }
  }

  return [
    ...map.values(),
  ].sort(
    (a, b) =>
      a.label.localeCompare(
        b.label,
        "ru"
      )
  );
}

function getFacultyByLabel(
  groups,
  label
) {
  const target =
    normalizeText(label);

  return (
    uniqueFaculties(groups)
      .find(
        (f) =>
          f.label === target
      ) || null
  );
}

function getCourseGroups(
  groups,
  faculty,
  course
) {
  return groups
    .filter((g) => {
      const facultyMatch =
        (
          faculty.facultyId != null &&
          String(g.facultyId) ===
            String(
              faculty.facultyId
            )
        ) ||
        (
          faculty.faculty &&
          g.faculty ===
            faculty.faculty
        );

      return (
        facultyMatch &&
        Number(g.course) ===
          Number(course)
      );
    })
    .sort(
      (a, b) =>
        a.name.localeCompare(
          b.name,
          "ru"
        )
    );
}

function findGroup(
  groups,
  text
) {
  const target =
    normalizeText(text)
      .toLowerCase();

  if (!target) {
    return null;
  }

  const exact =
    groups.find(
      (g) =>
        g.name
          .toLowerCase() ===
        target
    );

  if (exact) {
    return exact;
  }

  return (
    groups.find(
      (g) =>
        g.name
          .toLowerCase()
          .includes(target)
    ) || null
  );
}


/* =========================================================
   SCHEDULE PARSING
========================================================= */

function parseLessonDate(
  lesson
) {
  const raw =
    lesson?.дата ??
    lesson?.date ??
    lesson?.Date ??
    lesson?.Дата ??
    lesson?.датаЗанятия ??
    "";

  const s =
    String(raw).trim();

  const m = s.match(
    /(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/
  );

  if (m) {
    return (
      `${m[1]}-` +
      `${String(m[2]).padStart(2, "0")}-` +
      `${String(m[3]).padStart(2, "0")}`
    );
  }

  const m2 = s.match(
    /(\d{1,2})[.](\d{1,2})[.](\d{4})/
  );

  if (m2) {
    return (
      `${m2[3]}-` +
      `${String(m2[2]).padStart(2, "0")}-` +
      `${String(m2[1]).padStart(2, "0")}`
    );
  }

  return null;
}

function lessonStart(lesson) {
  return normalizeText(
    lesson?.начало ??
    lesson?.началоЗанятия ??
    lesson?.timeStart ??
    lesson?.start ??
    lesson?.ВремяНачала ??
    ""
  );
}

function lessonEnd(lesson) {
  return normalizeText(
    lesson?.конец ??
    lesson?.окончание ??
    lesson?.конецЗанятия ??
    lesson?.timeEnd ??
    lesson?.end ??
    lesson?.ВремяОкончания ??
    ""
  );
}

function lessonSubject(lesson) {
  return normalizeText(
    lesson?.дисциплина ??
    lesson?.предмет ??
    lesson?.subject ??
    lesson?.name ??
    lesson?.Название ??
    "Занятие"
  );
}

function lessonTeacher(lesson) {
  return normalizeText(
    lesson?.фиоПреподавателя ??
    lesson?.преподаватель ??
    lesson?.teacher ??
    lesson?.teacherName ??
    lesson?.ФИОПреподавателя ??
    ""
  );
}

function lessonRoom(lesson) {
  return normalizeText(
    lesson?.аудитория ??
    lesson?.кабинет ??
    lesson?.room ??
    lesson?.auditory ??
    lesson?.Аудитория ??
    ""
  );
}

function lessonType(lesson) {
  return normalizeText(
    lesson?.видЗанятия ??
    lesson?.типЗанятия ??
    lesson?.type ??
    lesson?.вид ??
    ""
  );
}

function lessonCode(lesson) {
  return String(
    lesson?.код ??
    lesson?.кодЗанятия ??
    lesson?.id ??
    lesson?.ID ??
    `${lessonStart(
      lesson
    )}|${lessonSubject(
      lesson
    )}|${lessonTeacher(
      lesson
    )}`
  );
}

function normalizeLessons(
  json,
  date
) {
  const candidates = [
    json?.data?.rasp,
    json?.data,
    json?.rasp,
    json?.result,
    Array.isArray(json)
      ? json
      : null,
  ];

  const arr =
    candidates.find(
      Array.isArray
    ) || [];

  return arr
    .map((lesson) => ({
      ...lesson,
      __date:
        parseLessonDate(
          lesson
        ) || date,
    }))

    .filter(
      (lesson) => {
        const parsed =
          parseLessonDate(
            lesson
          );

        return (
          !parsed ||
          parsed === date
        );
      }
    )

    .sort(
      (a, b) =>
        lessonStart(a).localeCompare(
          lessonStart(b),
          "ru"
        )
    );
}

// Per-invocation memo: one cron run asks for the same group/date only once, which
// keeps the run under the Workers Free limit of 50 outbound requests.
let scheduleMemo = new Map();

async function fetchSchedule(groupId, date) {
  const memoKey = String(groupId) + "|" + date;
  if (!scheduleMemo.has(memoKey)) {
    const pending = fetchScheduleUncached(groupId, date);
    scheduleMemo.set(memoKey, pending);
    pending.catch(() => scheduleMemo.delete(memoKey));
  }
  return scheduleMemo.get(memoKey);
}

async function fetchScheduleUncached(
  groupId,
  date
) {
  const url =
    new URL(API_RASP);

  url.searchParams.set(
    "idGroup",
    String(groupId)
  );

  url.searchParams.set(
    "sdate",
    date
  );

  const response =
    await fetch(
      url.toString(),
      {
        cf: {
          cacheTtl: 300,
          cacheEverything: true,
        },
      }
    );

  if (!response.ok) {
    throw new Error(
      `Schedule API HTTP ${response.status}`
    );
  }

  const json =
    await response.json();

  return normalizeLessons(
    json,
    date
  );
}


/* =========================================================
   SCHEDULE FORMAT
========================================================= */

function formatDateRu(iso) {
  const d =
    new Date(
      `${iso}T12:00:00+03:00`
    );

  return new Intl.DateTimeFormat(
    "ru-RU",
    {
      timeZone: TZ,
      weekday: "long",
      day: "numeric",
      month: "long",
    }
  ).format(d);
}

function formatLesson(
  lesson,
  index
) {
  const start =
    lessonStart(lesson);

  const end =
    lessonEnd(lesson);

  const time =
    start && end
      ? `${start}–${end}`
      : start ||
        "Время не указано";

  const lines = [
    `${index + 1}. ${time} — ${lessonSubject(
      lesson
    )}`,
  ];

  const teacher =
    lessonTeacher(lesson);

  const room =
    lessonRoom(lesson);

  const type =
    lessonType(lesson);

  if (teacher) {
    lines.push(
      `   Преподаватель: ${teacher}`
    );
  }

  if (room) {
    lines.push(
      `   Аудитория: ${room}`
    );
  }

  if (type) {
    lines.push(
      `   Тип: ${type}`
    );
  }

  return lines.join("\n");
}

function formatScheduleText(
  groupName,
  date,
  lessons
) {
  const header =
    `📅 ${formatDateRu(
      date
    )}\n` +
    `👥 ${groupName}\n`;

  if (!lessons.length) {
    return (
      `${header}\n` +
      "Занятий нет."
    );
  }

  return (
    `${header}\n` +
    lessons
      .map(
        (lesson, index) =>
          formatLesson(
            lesson,
            index
          )
      )
      .join("\n\n")
  );
}

function timeToMinutes(s) {
  const m = String(s).match(
    /(\d{1,2})[:.](\d{2})/
  );

  if (!m) {
    return null;
  }

  return (
    Number(m[1]) * 60 +
    Number(m[2])
  );
}

function lessonSignature(
  lesson
) {
  return [
    lessonCode(lesson),
    lessonStart(lesson),
    lessonEnd(lesson),
    lessonSubject(lesson),
    lessonTeacher(lesson),
    lessonRoom(lesson),
    lessonType(lesson),
  ].join("¦");
}

function scheduleSignature(
  lessons
) {
  return lessons
    .map(lessonSignature)
    .join("¶");
}


/* =========================================================
   USER COMMANDS
========================================================= */

async function sendCurrentSchedule(
  env,
  peerId,
  user
) {
  if (!user.groupId) {
    await sendMessage(
      env,
      peerId,
      "Сначала выбери учебную группу. Нажми «👥 Сменить группу».",
      mainKeyboard(user)
    );

    return;
  }

  const date =
    isoDateInMoscow();

  const lessons =
    await fetchSchedule(
      user.groupId,
      date
    );

  await sendMessage(
    env,
    peerId,
    formatScheduleText(
      user.groupName ||
        `ID ${user.groupId}`,
      date,
      lessons
    ),
    mainKeyboard(user)
  );
}

async function sendStart(
  env,
  peerId,
  user
) {
  if (user.groupId) {
    await sendMessage(
      env,
      peerId,

      `Привет${
        user.firstName
          ? ", " + user.firstName
          : ""
      }!\n\n` +
        `Твоя группа: ${user.groupName}.\n` +
        "Выбирай действие ниже.",

      mainKeyboard(user)
    );

    return;
  }

  user.state = "faculty";

  await saveUser(
    env,
    user
  );

  const groups =
    await loadGroups(env);

  await sendMessage(
    env,
    peerId,

    "Привет! Это бот расписания КГЭУ.\n\n" +
      "Сначала выбери институт / факультет:",

    facultyKeyboard(
      uniqueFaculties(groups)
    )
  );
}

async function sendHelp(
  env,
  peerId,
  user
) {
  await sendMessage(
    env,
    peerId,

    "Команды и возможности:\n\n" +
      "📅 Расписание — расписание на сегодня\n" +
      "👥 Сменить группу — выбрать другую группу\n" +
      "🔔 Уведомления — управление уведомлениями\n" +
      "📱 Открыть расписание — запустить Mini App\n\n" +
      "Ежедневное расписание отправляется в 07:00 по Москве. " +
      "Также можно включить уведомления об изменениях в расписании.",

    mainKeyboard(user)
  );
}

async function startGroupSelection(
  env,
  peerId,
  user
) {
  user.state = "faculty";

  await saveUser(
    env,
    user
  );

  const groups =
    await loadGroups(env);

  await sendMessage(
    env,
    peerId,

    "Выбери институт / факультет:",

    facultyKeyboard(
      uniqueFaculties(groups)
    )
  );
}


/* =========================================================
   GROUP SELECTION
========================================================= */

async function handleGroupState(
  env,
  peerId,
  user,
  text
) {
  const groups =
    await loadGroups(env);

  if (
    text === "⬅️ Назад"
  ) {
    user.state = null;

    await saveUser(
      env,
      user
    );

    await sendMessage(
      env,
      peerId,
      "Главное меню.",
      mainKeyboard(user)
    );

    return true;
  }

  if (
    user.state === "faculty"
  ) {
    const faculty =
      getFacultyByLabel(
        groups,
        text
      );

    if (!faculty) {
      const maybeGroup =
        findGroup(
          groups,
          text
        );

      if (maybeGroup) {
        user.groupId =
          maybeGroup.id;

        user.groupName =
          maybeGroup.name;

        user.faculty =
          maybeGroup.faculty;

        user.facultyId =
          maybeGroup.facultyId;

        user.course =
          maybeGroup.course;

        user.state = null;

        await saveUser(
          env,
          user
        );

        await sendMessage(
          env,
          peerId,
          `Группа сохранена: ${maybeGroup.name}`,
          mainKeyboard(user)
        );

        return true;
      }

      await sendMessage(
        env,
        peerId,

        "Не нашёл такой вариант. " +
          "Выбери институт / факультет кнопкой ниже.",

        facultyKeyboard(
          uniqueFaculties(groups)
        )
      );

      return true;
    }

    user.state =
      JSON.stringify({
        step: "course",
        faculty,
      });

    await saveUser(
      env,
      user
    );

    await sendMessage(
      env,
      peerId,

      `Институт / факультет: ${faculty.label}\n\n` +
        "Выбери курс:",

      courseKeyboard()
    );

    return true;
  }

  if (
  typeof user.state === "string" &&
  user.state.startsWith(
    '{"step":"course"'
  )
) {
  let state = null;

  try {
    state =
      JSON.parse(
        user.state
      );
  } catch {
    state = null;
  }

  if (
    !state?.faculty
  ) {
    user.state = null;

    await saveUser(
      env,
      user
    );

    await sendMessage(
      env,
      peerId,
      "Состояние выбора группы сброшено. Начни выбор группы заново.",
      mainKeyboard(user)
    );

    return true;
  }

  const courseMatch =
    text.match(
      /^([1-5]) курс$/
    );

  if (!courseMatch) {
    await sendMessage(
      env,
      peerId,
      "Выбери курс кнопкой ниже.",
      courseKeyboard()
    );

    return true;
  }

  const course =
    Number(
      courseMatch[1]
    );

  const filtered =
    getCourseGroups(
      groups,
      state.faculty,
      course
    );

  if (!filtered.length) {
    await sendMessage(
      env,
      peerId,
      "Для этого курса группы не найдены. Попробуй другой курс.",
      courseKeyboard()
    );

    return true;
  }

  user.state =
    JSON.stringify({
      step: "group",
      faculty:
        state.faculty,
      course,
    });

  await saveUser(
    env,
    user
  );

  await sendMessage(
    env,
    peerId,
    `Курс: ${course}\n\n` +
      "✍️ Напиши название своей группы сообщением.\n\n" +
      "Например: М-1-25",
    groupInputKeyboard()
  );

  return true;
}

 if (
  typeof user.state === "string" &&
  user.state.startsWith(
    '{"step":"group"'
  )
) {
  let state = null;

  try {
    state =
      JSON.parse(
        user.state
      );
  } catch {
    state = null;
  }

  if (
    !state?.faculty ||
    !state?.course
  ) {
    user.state = null;

    await saveUser(
      env,
      user
    );

    await sendMessage(
      env,
      peerId,
      "Состояние выбора группы сброшено. Начни выбор группы заново.",
      mainKeyboard(user)
    );

    return true;
  }

  if (
    text === "⬅️ К курсам" ||
    text === "⬅️ Назад"
  ) {
    user.state =
      JSON.stringify({
        step: "course",
        faculty:
          state.faculty,
      });

    await saveUser(
      env,
      user
    );

    await sendMessage(
      env,
      peerId,
      "Выбери курс:",
      courseKeyboard()
    );

    return true;
  }

  const filtered =
    getCourseGroups(
      groups,
      state.faculty,
      state.course
    );

  const target =
    normalizeText(
      text
    ).toLowerCase();

  // Ищем группу по названию во всём справочнике: API может
  // отдавать неполные/устаревшие данные курса или факультета.
  const exactMatches =
    groups.filter(
      (group) =>
        normalizeText(group.name).toLowerCase() === target
    );

  const facultyMatches =
    exactMatches.filter((group) => {
      const facultyIdMatch =
        state.faculty.facultyId != null &&
        group.facultyId != null &&
        String(group.facultyId) === String(state.faculty.facultyId);
      const facultyNameMatch =
        normalizeText(group.faculty).toLowerCase() ===
        normalizeText(state.faculty.faculty).toLowerCase();
      return facultyIdMatch || facultyNameMatch;
    });

  const courseMatches =
    facultyMatches.filter(
      (group) => Number(group.course) === Number(state.course)
    );

  // Приоритет: факультет + курс, затем тот же факультет.
  // Если группа уникальна во всём справочнике — не блокируем её
  // из-за ошибочных метаданных API. Неоднозначные совпадения не принимаем.
  const selected =
    courseMatches[0] ||
    facultyMatches[0] ||
    (exactMatches.length === 1 ? exactMatches[0] : null);

  if (!selected) {
    await sendMessage(
      env,
      peerId,
      `❌ Группа «${text}» не найдена для ${state.course} курса.\n\n` +
        "Проверь написание и отправь название группы ещё раз.\n\n" +
        "Например: М-1-25",
      groupInputKeyboard()
    );

    return true;
  }

  user.groupId =
    selected.id;

  user.groupName =
    selected.name;

  user.faculty =
    selected.faculty;

  user.facultyId =
    selected.facultyId;

  user.course =
    selected.course;

  user.state = null;

  await saveUser(
    env,
    user
  );

  await sendMessage(
    env,
    peerId,
    `✅ Группа сохранена: ${selected.name}\n\n` +
      "Теперь она используется для расписания, уведомлений и открытия Mini App.",
    mainKeyboard(user)
  );

  return true;
}

  return false;
}


/* =========================================================
   NOTIFICATIONS
========================================================= */

async function showNotifications(
  env,
  peerId,
  user
) {
  await sendMessage(
    env,
    peerId,

    "🔔 Уведомления\n\n" +
      "Выбери, какие уведомления получать.\n" +
      "Все времена — по Москве.",

    notificationKeyboard(user)
  );
}

async function toggleNotification(
  env,
  peerId,
  user,
  type
) {
  if (type === "daily") {
    user.dailyNotifications =
      !user.dailyNotifications;
  }

  if (type === "change") {
    user.changeNotifications =
      !user.changeNotifications;
  }

  user.notifications =
    user.dailyNotifications ||
    user.changeNotifications;

  await saveUser(
    env,
    user
  );

  await sendMessage(
    env,
    peerId,

    "Настройки уведомлений обновлены.",

    notificationKeyboard(user)
  );
}



/* =========================================================
   DAILY NOTIFICATIONS
========================================================= */

async function sendDailyNotifications(
  env,
  now = new Date(),
  users = null
) {
  const date =
    isoDateInMoscow(now);

  users = users || await listUsers(env);

  const byGroup =
    new Map();

  for (const user of users) {
    if (
      !user.groupId ||
      !user.dailyNotifications ||
      user.notifications === false
    ) {
      continue;
    }

    const key =
      String(user.groupId);

    if (!byGroup.has(key)) {
      byGroup.set(
        key,
        []
      );
    }

    byGroup
      .get(key)
      .push(user);
  }

  // Cloudflare Free: 50 outbound requests per run. A group is started only if its
  // schedule request and all its messages fit; the rest waits for the next 5-minute
  // tick of the 07:00–07:59 window (runCron).
  const budget = { left: DAILY_SEND_BUDGET };
  let complete = true;

  for (
    const [groupId, groupUsers]
    of byGroup
  ) {
    // KV writes are limited to 1 000 per day for the whole account, so delivery is
    // recorded once per group and day, not once per user. Keys carry the `vk-` prefix:
    // the Telegram bot shares this KV namespace.
    const groupDailyKey = `vk-daily-sent:${groupId}:${date}`;
    if (await env.KGEU_VK_USERS.get(groupDailyKey)) continue;

    const cost = 1 + groupUsers.length;
    if (cost > budget.left && budget.left < DAILY_SEND_BUDGET) {
      complete = false;
      break;
    }
    budget.left -= cost;

    let lessons;

    try {
      lessons =
        await fetchSchedule(
          Number(groupId),
          date
        );
    } catch (e) {
      console.error(
        "DAILY SCHEDULE ERROR",
        groupId,
        e?.stack || e
      );

      continue;
    }

    for (const user of groupUsers) {
      const text =
        formatScheduleText(
          user.groupName ||
            `ID ${groupId}`,
          date,
          lessons
        );

      try {
        await sendMessage(
          env,
          user.vkId,

          `🌅 Доброе утро!\n\n${text}`,

          mainKeyboard(user)
        );
      } catch (e) {
        console.error(
          "DAILY SEND ERROR",
          e?.message || e
        );
      }
    }

    await env.KGEU_VK_USERS.put(groupDailyKey, "1", { expirationTtl: 2 * 24 * 60 * 60 });
  }

  return complete;
}


/* =========================================================
   PERSONAL REMINDERS FROM VK MINI APP
========================================================= */

function personalReminderKey(vkId, id) {
  return PERSONAL_REMINDER_PREFIX + String(vkId) + ":" + String(id);
}

function personalReminderCors(request) {
  const origin = request.headers.get("Origin") || "";
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "Content-Type, X-VK-Launch-Params",
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Max-Age": "86400",
  };
  if (origin === VK_MINI_APP_ORIGIN) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function personalReminderJson(request, payload, status = 200) {
  return new Response(
    status === 204 ? null : JSON.stringify(payload),
    { status, headers: personalReminderCors(request) }
  );
}

async function resolveVkMiniAppUser(request) {
  const launchParams = request.headers.get("X-VK-Launch-Params") || "";
  if (!launchParams) throw new Error("vk_auth_required");
  const response = await fetch(BACKEND_ME_URL, {
    method: "GET",
    headers: { "X-VK-Launch-Params": launchParams },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload || payload.ok !== true ||
      payload.provider !== "vk" || !/^\d+$/.test(String(payload.providerUserId || ""))) {
    throw new Error("vk_auth_invalid");
  }
  return String(payload.providerUserId);
}

function validPersonalReminderDate(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function formatPersonalReminderDate(date) {
  const parts = String(date || "").split("-");
  return parts.length === 3 ? parts[2] + "." + parts[1] + "." + parts[0] : String(date || "");
}

async function handlePersonalReminders(request, env) {
  if (request.method === "OPTIONS") return personalReminderJson(request, null, 204);
  if (!["GET", "POST", "DELETE"].includes(request.method)) {
    return personalReminderJson(request, { ok: false, error: "method_not_allowed" }, 405);
  }

  let vkId;
  try {
    vkId = await resolveVkMiniAppUser(request);
  } catch (error) {
    const code = error && error.message ? error.message : "vk_auth_invalid";
    return personalReminderJson(request, { ok: false, error: code }, 401);
  }

  const user = await getUser(env, vkId);
  if (!user) {
    return personalReminderJson(request, { ok: false, error: "start_bot_first" }, 409);
  }

  const prefix = PERSONAL_REMINDER_PREFIX + vkId + ":";
  if (request.method === "GET") {
    const reminders = [];
    let cursor;
    do {
      const page = await env.KGEU_VK_USERS.list({ prefix, cursor, limit: 1000 });
      for (const item of page.keys || []) {
        const reminder = await env.KGEU_VK_USERS.get(item.name, "json");
        if (reminder && String(reminder.vkId) === String(vkId) && Number(reminder.fireAt) > Date.now()) reminders.push(reminder);
      }
      cursor = page.list_complete ? undefined : page.cursor;
    } while (cursor);
    reminders.sort((a, b) => Number(a.fireAt) - Number(b.fireAt));
    return personalReminderJson(request, { ok: true, reminders });
  }

  if (request.method === "POST") {
    let payload;
    try {
      payload = await request.json();
    } catch (_) {
      return personalReminderJson(request, { ok: false, error: "invalid_json" }, 400);
    }
    const title = String(payload && payload.title || "").trim().slice(0, 120);
    const note = String(payload && payload.note || "").trim().slice(0, 500);
    const date = String(payload && payload.date || "");
    const time = String(payload && payload.time || "");
    if (!title || !validPersonalReminderDate(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      return personalReminderJson(request, { ok: false, error: "invalid_reminder" }, 400);
    }

    // All reminder times are interpreted in Moscow time (UTC+03:00).
    const fireAt = new Date(date + "T" + time + ":00+03:00").getTime();
    if (!Number.isFinite(fireAt) || fireAt <= Date.now() ||
        fireAt > Date.now() + 366 * 24 * 60 * 60 * 1000) {
      return personalReminderJson(request, { ok: false, error: "reminder_time_out_of_range" }, 400);
    }

    const existing = await env.KGEU_VK_USERS.list({ prefix, limit: 100 });
    if ((existing.keys || []).length >= 50) {
      return personalReminderJson(request, { ok: false, error: "reminder_limit_reached" }, 429);
    }

    const id = crypto.randomUUID();
    const reminder = {
      id,
      vkId,
      title,
      note,
      date,
      time,
      fireAt,
      createdAt: Date.now(),
    };
    await env.KGEU_VK_USERS.put(
      personalReminderKey(vkId, id),
      JSON.stringify(reminder),
      { expirationTtl: 366 * 24 * 60 * 60 }
    );
    await notePersonalReminderFireAt(env, fireAt);
    return personalReminderJson(request, { ok: true, reminder }, 201);
  }

  const id = String(new URL(request.url).searchParams.get("id") || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return personalReminderJson(request, { ok: false, error: "invalid_reminder_id" }, 400);
  }
  const key = personalReminderKey(vkId, id);
  const stored = await env.KGEU_VK_USERS.get(key, "json");
  if (!stored || String(stored.vkId) !== String(vkId)) {
    return personalReminderJson(request, { ok: false, error: "reminder_not_found" }, 404);
  }
  await env.KGEU_VK_USERS.delete(key);
  return personalReminderJson(request, { ok: true, deleted: true });
}

// The Telegram bot shares this KV namespace and owns `personal-reminders:next`.
const PERSONAL_NEXT_KEY = "vk-personal-reminders:next";
const PERSONAL_SAFETY_SCAN_MINUTES = 30;

async function readPersonalNextFire(env) {
  const raw = await env.KGEU_VK_USERS.get(PERSONAL_NEXT_KEY);
  if (raw === null) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

async function notePersonalReminderFireAt(env, fireAt) {
  const current = await readPersonalNextFire(env);
  if (current === null || fireAt < current) {
    await env.KGEU_VK_USERS.put(PERSONAL_NEXT_KEY, String(fireAt));
  }
}

async function processPersonalReminders(env, now = Date.now(), { force = false } = {}) {
  if (!force) {
    const minute = new Date(now).getUTCMinutes();
    const nextFire = await readPersonalNextFire(env);
    const safetyScan = minute % PERSONAL_SAFETY_SCAN_MINUTES < CRON_MINUTES;
    if (!safetyScan && nextFire !== null && nextFire > now) return;
  }
  let earliest = Infinity;
  let cursor;
  do {
    const page = await env.KGEU_VK_USERS.list({
      prefix: PERSONAL_REMINDER_PREFIX,
      cursor,
      limit: 1000,
    });
    for (const item of page.keys || []) {
      let reminder;
      try {
        reminder = await env.KGEU_VK_USERS.get(item.name, "json");
      } catch (_) {
        reminder = null;
      }
      // Telegram reminders live under the same prefix (shared namespace): skip them.
      if (reminder && reminder.telegramId != null && reminder.vkId == null) continue;
      if (!reminder || !/^\d+$/.test(String(reminder.vkId || "")) ||
          !Number.isFinite(Number(reminder.fireAt))) {
        await env.KGEU_VK_USERS.delete(item.name);
        continue;
      }
      const fireAt = Number(reminder.fireAt);
      if (fireAt > now) { earliest = Math.min(earliest, fireAt); continue; }
      if (fireAt < now - 10 * 60 * 1000) {
        await env.KGEU_VK_USERS.delete(item.name);
        continue;
      }

      const message =
        "🔔 Напоминание\n\n" +
        String(reminder.title || "Напоминание") +
        "\n📅 " + formatPersonalReminderDate(reminder.date) +
        " · " + String(reminder.time || "");
      const fullMessage = reminder.note
        ? message + "\n\n" + String(reminder.note)
        : message;

      try {
        await sendMessage(env, Number(reminder.vkId), fullMessage);
        await env.KGEU_VK_USERS.delete(item.name);
      } catch (error) {
        earliest = Math.min(earliest, now + 60 * 1000);
        console.error("PERSONAL REMINDER SEND ERROR", error?.message || error);
      }
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  // "No reminders" is stored as a far-future marker so idle ticks cost one read.
  const marker = String(Number.isFinite(earliest) ? earliest : 8640000000000000);
  const previous = await env.KGEU_VK_USERS.get(PERSONAL_NEXT_KEY);
  if (previous !== marker) await env.KGEU_VK_USERS.put(PERSONAL_NEXT_KEY, marker);
}

/* =========================================================
   CHANGE NOTIFICATIONS
========================================================= */

async function sendChangeNotifications(
  env,
  now = new Date(),
  users = null
) {
  const date =
    isoDateInMoscow(now);

  users = users || await listUsers(env);

  const byGroup =
    new Map();

  for (const user of users) {
    if (
      !user.groupId ||
      !user.changeNotifications ||
      user.notifications === false
    ) {
      continue;
    }

    const key =
      String(user.groupId);

    if (!byGroup.has(key)) {
      byGroup.set(
        key,
        []
      );
    }

    byGroup
      .get(key)
      .push(user);
  }

  for (
    const [groupId, groupUsers]
    of byGroup
  ) {
    let lessons;

    try {
      lessons =
        await fetchSchedule(
          Number(groupId),
          date
        );
    } catch (e) {
      console.error(
        "CHANGE SCHEDULE ERROR",
        groupId,
        e?.stack || e
      );

      continue;
    }

    const snapshotKey =
      `snapshot:${groupId}:${date}`;

    const current =
      scheduleSignature(
        lessons
      );

    const previous =
      await env.KGEU_VK_USERS.get(
        snapshotKey
      );

    if (!previous) {
      await env.KGEU_VK_USERS.put(
        snapshotKey,
        current,
        {
          expirationTtl:
            3 * 24 * 60 * 60,
        }
      );

      continue;
    }

    if (
      previous === current
    ) {
      continue;
    }

    await env.KGEU_VK_USERS.put(
      snapshotKey,
      current,
      {
        expirationTtl:
          3 * 24 * 60 * 60,
      }
    );

    // The snapshot above is updated before sending, so each change is announced once
    // per group without per-user KV markers (KV writes are the scarcest Free quota).
    for (const user of groupUsers) {
      try {
        await sendMessage(
          env,
          user.vkId,

          `🔄 В расписании группы ${
            user.groupName ||
            groupId
          } обнаружены изменения.\n\n` +
            "Открой Mini App, чтобы посмотреть актуальное расписание.",

          mainKeyboard(user)
        );
      } catch (e) {
        console.error(
          "CHANGE SEND ERROR",
          e?.message || e
        );
      }
    }
  }
}


/* =========================================================
   USER LIST
========================================================= */

async function listUsers(env) {
  if (!env.KGEU_VK_USERS) {
    throw new Error(
      "KV binding KGEU_VK_USERS is missing"
    );
  }

  const users = [];

  let cursor;

  do {
    const page =
      await env.KGEU_VK_USERS.list({
        prefix:
          USER_PREFIX,
        cursor,
      });

    // Parallel batches: the namespace also holds Telegram profiles (`user:` prefix,
    // no vkId), and sequential reads made a run take over a minute.
    const names = page.keys
      .map((item) => item.name)
      .filter((name) => name.startsWith(USER_PREFIX));
    for (let i = 0; i < names.length; i += 25) {
      const batch = await Promise.all(
        names.slice(i, i + 25).map((name) =>
          env.KGEU_VK_USERS.get(name, "json").catch((e) => {
            console.error("LIST USER PARSE ERROR", e?.message || e);
            return null;
          })
        )
      );
      for (const user of batch) {
        if (user?.vkId) users.push(user);
      }
    }

    cursor =
      page.list_complete
        ? undefined
        : page.cursor;

  } while (cursor);

  return users;
}


/* =========================================================
   CRON
========================================================= */

// Cloudflare Free budget: KV limits (1 000 list / 1 000 writes / 100 000 reads per
// day) are shared by the whole account, both bots included. The user directory is
// read only when there is work to do: the 07:00 digest and a schedule-change check
// every 30 minutes during the day. Lesson reminders 15 minutes before class were
// retired because they required a full user scan every 5 minutes.
const CHANGE_CHECK_EVERY_MINUTES = 30;
const CHANGE_CHECK_FIRST_HOUR = 6;
const CHANGE_CHECK_LAST_HOUR = 22;

function notificationPlan(parts) {
  // The digest window is the whole 07:00 hour: a run that ran out of its request
  // budget continues on the next tick; a finished day costs one KV read per tick.
  const daily = parts.hour === DAILY_HOUR;
  const changes = parts.hour >= CHANGE_CHECK_FIRST_HOUR &&
    parts.hour <= CHANGE_CHECK_LAST_HOUR &&
    parts.minute % CHANGE_CHECK_EVERY_MINUTES < CRON_MINUTES;
  return { daily, changes };
}

async function runCron(env, now = new Date()) {
  scheduleMemo = new Map();
  const parts = moscowParts(now);
  const plan = notificationPlan(parts);

  const dailyDoneKey = "vk-job:daily:" + isoDateInMoscow(now);
  if (plan.daily && await env.KGEU_VK_USERS.get(dailyDoneKey)) plan.daily = false;
  // A digest tick already uses most of the 50-request budget; the digest carries the
  // fresh timetable anyway, so the change check waits for the 07:30 tick.
  if (plan.daily) plan.changes = false;

  if (plan.daily || plan.changes) {
    let users;
    try {
      users = await listUsers(env);
    } catch (e) {
      console.error("CRON USER LOAD FAILED; notification jobs skipped:", e?.message || e);
      users = null;
    }
    if (users) {
      if (plan.daily && await sendDailyNotifications(env, now, users)) {
        await env.KGEU_VK_USERS.put(dailyDoneKey, "1", { expirationTtl: 2 * 24 * 60 * 60 });
      }
      if (plan.changes) await sendChangeNotifications(env, now, users);
    }
  }

  await processPersonalReminders(env, now.getTime());
}


/* =========================================================
   VK CALLBACK MESSAGE EXTRACTION
   КЛЮЧЕВОЕ ИСПРАВЛЕНИЕ
========================================================= */

function extractMessage(update) {
  return (
    update?.object?.message ??
    update?.object?.object?.message ??
    update?.object?.object ??
    update?.object ??
    null
  );
}


/* =========================================================
   MESSAGE HANDLER
========================================================= */

async function handleMessageNew(
  env,
  msg
) {
  // Дополнительная защита на случай
  // ещё одного уровня вложенности.
  msg =
    msg?.message ??
    msg;

  if (
    !msg ||
    !msg.from_id
  ) {
    throw new Error(
      "message_new object has no from_id"
    );
  }


  const user =
    await ensureUser(
      env,
      msg
    );

  const peerId =
    msg.peer_id ||
    msg.from_id;

  const text =
    normalizeText(
      msg.text || ""
    );

  if (!text) {
    await sendStart(
      env,
      peerId,
      user
    );

    return;
  }

  /*
   * Сначала обрабатываем состояние выбора группы.
   */
  if (user.state) {
    const handled =
      await handleGroupState(
        env,
        peerId,
        user,
        text
      );

    if (handled) {
      return;
    }
  }

  /*
   * START
   */
  if (
    text === "Начать" ||
    text === "/start" ||
    text === "start" ||
    text === "привет"
  ) {
    await sendStart(
      env,
      peerId,
      user
    );

    return;
  }

  /*
   * РАСПИСАНИЕ
   */
  if (
    text === "📅 Расписание" ||
    text.toLowerCase() ===
      "расписание"
  ) {
    try {
      await sendCurrentSchedule(
        env,
        peerId,
        user
      );
    } catch (e) {
      console.error(
        "SCHEDULE MESSAGE ERROR:",
        e?.stack || e
      );

      try {
        await sendMessage(
          env,
          peerId,

          "Не удалось загрузить расписание. " +
            "Попробуй ещё раз через минуту.",

          mainKeyboard(user)
        );
      } catch (sendError) {
        console.error(
          "SCHEDULE ERROR MESSAGE SEND FAILED:",
          sendError?.stack ||
            sendError
        );
      }
    }

    return;
  }

  /*
   * СМЕНИТЬ ГРУППУ
   */
  if (
    text ===
      "👥 Сменить группу" ||
    text.toLowerCase() ===
      "группа"
  ) {
    await startGroupSelection(
      env,
      peerId,
      user
    );

    return;
  }

  /*
   * УВЕДОМЛЕНИЯ
   */
  if (
    text ===
      "🔔 Уведомления" ||
    text.toLowerCase() ===
      "уведомления"
  ) {
    await showNotifications(
      env,
      peerId,
      user
    );

    return;
  }

  /*
   * DAILY 07:00
   */
  if (
    text.startsWith(
      "✅ 07:00"
    ) ||
    text.startsWith(
      "⬜ 07:00"
    )
  ) {
    await toggleNotification(
      env,
      peerId,
      user,
      "daily"
    );

    return;
  }

  /*
   * REMINDER
   */
  if (
    text.startsWith(
      "✅ За 15 минут"
    ) ||
    text.startsWith(
      "⬜ За 15 минут"
    )
  ) {
    // Lesson reminders were retired; an old keyboard may still send this text.
    await sendMessage(
      env,
      peerId,
      "Напоминания за 15 минут до пары больше не отправляются: " +
        "утреннее расписание в 07:00 и уведомления об изменениях продолжают работать.",
      notificationKeyboard(user)
    );

    return;
  }

  /*
   * CHANGES
   */
  if (
    text.startsWith(
      "✅ Изменения"
    ) ||
    text.startsWith(
      "⬜ Изменения"
    )
  ) {
    await toggleNotification(
      env,
      peerId,
      user,
      "change"
    );

    return;
  }

  /*
   * HELP
   */
  if (
    text === "ℹ️ Помощь" ||
    text.toLowerCase() ===
      "помощь"
  ) {
    await sendHelp(
      env,
      peerId,
      user
    );

    return;
  }

  /*
   * BACK
   */
  if (
    text === "⬅️ Назад"
  ) {
    user.state = null;

    await saveUser(
      env,
      user
    );

    await sendMessage(
      env,
      peerId,
      "Главное меню.",
      mainKeyboard(user)
    );

    return;
  }

  /*
   * Можно отправить название группы
   * напрямую, например М-1-25.
   */
  try {
    const groups =
      await loadGroups(env);

    const direct =
      findGroup(
        groups,
        text
      );

    if (
      direct &&
      (
        !user.groupId ||
        direct.name !==
          user.groupName
      )
    ) {
      user.groupId =
        direct.id;

      user.groupName =
        direct.name;

      user.faculty =
        direct.faculty;

      user.facultyId =
        direct.facultyId;

      user.course =
        direct.course;

      user.state = null;

      await saveUser(
        env,
        user
      );

      await sendMessage(
        env,
        peerId,

        `✅ Группа сохранена: ${direct.name}`,

        mainKeyboard(user)
      );

      return;
    }
  } catch (e) {
    console.error(
      "DIRECT GROUP SEARCH ERROR:",
      e?.stack || e
    );
  }

  /*
   * Если группа уже выбрана —
   * показываем главное меню.
   */
  if (user.groupId) {
    await sendMessage(
      env,
      peerId,

      "Не понял команду. Используй кнопки ниже.",

      mainKeyboard(user)
    );
  } else {
    await sendStart(
      env,
      peerId,
      user
    );
  }
}


/* =========================================================
   CALLBACK API
========================================================= */

function constantTimeEqual(a, b) {
  const left = String(a || "");
  const right = String(b || "");
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

// Callback API authenticity. VK sends the server's "secret key" in every event.
// The key is VK_CALLBACK_SECRET when configured, otherwise it is derived from
// VK_TOKEN (HMAC), so nobody has to handle an extra secret. The bot writes it into
// its own Callback API server settings (ensureCallbackSecret, run by cron); until
// that succeeds, events without a key are still accepted so a deploy can never take
// the bot offline. A wrong key and events of another community are always rejected.
const CALLBACK_REGISTERED_KEY = "callback-secret:registered:v1";
let callbackRegisteredCache = { value: false, checkedAt: 0 };

async function callbackSecret(env) {
  if (env.VK_CALLBACK_SECRET) return String(env.VK_CALLBACK_SECRET);
  if (!env.VK_TOKEN) return "";
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(String(env.VK_TOKEN)),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("kgeu-vk-callback-secret-v1")));
  // VK accepts up to 50 latin letters and digits.
  return [...mac].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
}

async function callbackSecretRegistered(env) {
  const now = Date.now();
  if (callbackRegisteredCache.value || now - callbackRegisteredCache.checkedAt < 60 * 1000) return callbackRegisteredCache.value;
  let value = false;
  try { value = (await env.KGEU_VK_USERS.get(CALLBACK_REGISTERED_KEY)) === "1"; } catch (_) { value = false; }
  callbackRegisteredCache = { value, checkedAt: now };
  return value;
}

async function markCallbackSecretRegistered(env) {
  try { await env.KGEU_VK_USERS.put(CALLBACK_REGISTERED_KEY, "1"); } catch (_) { return; }
  callbackRegisteredCache = { value: true, checkedAt: Date.now() };
  console.log("callback secret confirmed by VK; events without it are now rejected");
}

// Order-independent rollout: until VK has been seen sending our key, events of our
// community are accepted as before, so neither a deploy nor a half-finished manual
// setup (key typed in VK before or after the Worker secret) takes the bot offline.
// The first event carrying the right key switches the bot to strict mode for good.
async function isTrustedCallback(update, env) {
  if (!update || typeof update !== "object") return false;
  if (update.group_id != null && Number(update.group_id) !== COMMUNITY_ID) return false;
  const registered = await callbackSecretRegistered(env);
  const hasSecret = update.secret != null && update.secret !== "";
  if (hasSecret && constantTimeEqual(update.secret, await callbackSecret(env))) {
    if (!registered) await markCallbackSecretRegistered(env);
    return true;
  }
  if (hasSecret && !registered && !callbackMismatchLogged) {
    // Diagnostic for the manual setup: the key typed in VK differs from the Worker
    // secret. Values are never logged.
    callbackMismatchLogged = true;
    console.error("CALLBACK SECRET MISMATCH: VK sends a key that differs from VK_CALLBACK_SECRET; events are still accepted");
  }
  return !registered;
}
let callbackMismatchLogged = false;

async function ensureCallbackSecret(env) {
  if (env.VK_CALLBACK_SECRET || !env.VK_TOKEN) return;
  if (await callbackSecretRegistered(env)) return;
  const secret = await callbackSecret(env);
  const servers = await vkApi(env, "groups.getCallbackServers", { group_id: COMMUNITY_ID });
  const ours = (servers && Array.isArray(servers.items) ? servers.items : [])
    .filter((item) => /kgeu-vk-bot\.[a-z0-9-]+\.workers\.dev/i.test(String(item.url || "")));
  if (!ours.length) {
    console.error("callback secret: no Callback API server of this Worker found, skipped");
    return;
  }
  for (const server of ours) {
    if (server.secret_key === secret) continue;
    await vkApi(env, "groups.editCallbackServer", {
      group_id: COMMUNITY_ID,
      server_id: server.id,
      url: server.url,
      title: server.title || "KGEU bot",
      secret_key: secret,
    });
  }
  await env.KGEU_VK_USERS.put(CALLBACK_REGISTERED_KEY, "1");
  callbackRegisteredCache = { value: true, checkedAt: Date.now() };
  console.log("callback secret registered");
}

export default {
  async fetch(
    request,
    env,
    ctx
  ) {
    const requestUrl = new URL(request.url);
    if (requestUrl.pathname === "/api/reminders") {
      return handlePersonalReminders(request, env);
    }

    /*
     * GET — проверка Worker в браузере.
     */
    if (
      request.method ===
      "GET"
    ) {
      return new Response(
        "KGEU VK Bot is running",
        {
          status: 200,
        }
      );
    }

    /*
     * Только POST от VK Callback API.
     */
    if (
      request.method !==
      "POST"
    ) {
      return new Response(
        "Method Not Allowed",
        {
          status: 405,
        }
      );
    }

    let update;
    try {
      update = await request.json();
    } catch (e) {
      return new Response("bad json", { status: 400 });
    }

    if (!(await isTrustedCallback(update, env))) {
      return new Response("forbidden", { status: 403 });
    }

    // Only the event type is logged: message texts and user IDs are personal data.
    console.log("VK CALLBACK EVENT:", update?.type);

    if (update?.type === "confirmation") {
      return new Response(env.CONFIRMATION_CODE || "907c494e", { status: 200 });
    }

    if (update?.type === "message_new") {
      const msg = extractMessage(update);

      // VK must receive 200 OK quickly; the message is handled in waitUntil().
      ctx.waitUntil(
        handleMessageNew(env, msg).catch(async (e) => {
          console.error("MESSAGE_NEW ERROR:", e?.message || e);
          const peerId = msg?.peer_id || msg?.from_id;
          if (peerId) {
            try {
              await sendMessage(
                env,
                peerId,
                "Сервис временно перегружен. Данные группы не изменены. Попробуй ещё раз немного позже."
              );
            } catch (sendError) {
              console.error("VK STORAGE OUTAGE NOTICE FAILED:", sendError?.message || sendError);
            }
          }
        })
      );
      return new Response("ok", { status: 200 });
    }

    // Other events are acknowledged.
    return new Response("ok", { status: 200 });
  },

  /*
   * Cloudflare Cron.
   */
  async scheduled(
    event,
    env,
    ctx
  ) {
    ctx.waitUntil(
      ensureCallbackSecret(env)
        .catch((e) => console.error("CALLBACK SECRET SETUP FAILED:", e?.message || e))
        .then(() => runCron(env))
        .catch(
        (e) => {
          console.error(
            "CRON ERROR STACK:",
            e?.stack || e
          );
        }
      )
    );
  },
};
