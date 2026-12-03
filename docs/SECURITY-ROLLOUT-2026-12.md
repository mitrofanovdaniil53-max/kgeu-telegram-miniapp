# Раскатка исправлений безопасности и оптимизации (декабрь 2026)

Что меняется — в `docs/AUDIT-2026-12.md`, раздел «Статус исправлений». Здесь только шаги для владельца: деплой, секреты и настройки Cloudflare по правилам проекта делает владелец.

Порядок важен: каждый шаг совместим и с предыдущей, и со следующей версией, поэтому сервис не останавливается ни на одном этапе.

## 0. Перед началом

- PR прошёл CI.
- Под рукой доступ к панели Cloudflare (или `npx wrangler login`), к боту в Telegram (@BotFather не нужен) и к настройкам сообщества VK.
- Значения токенов **никуда не вставлять в чат и в репозиторий**. Ниже они берутся из переменных окружения вашего терминала.

## 1. Общий API (`kgeu-telegram-miniapp`)

```bash
cd backend
```

```bash
npx wrangler deploy
```

- Вместе с кодом включатся три ограничителя частоты (`[[ratelimits]]` в `backend/wrangler.toml`): 60 запросов в минуту на пользователя, 3 отправки Word-отчёта в минуту, 120 запросов в минуту на IP к публичному расписанию. Если деплоите через панель Cloudflare, а не через wrangler, их можно не добавлять: без них API работает как раньше. Если wrangler откажется деплоить из-за этих блоков (например, из-за тарифа), удалите три блока `[[ratelimits]]` и повторите: код без них не ломается.
- Проверка: `https://kgeu-telegram-miniapp.2vkv544dmd.workers.dev/api/health` должен вернуть `"version":"v24-hardened"`.
- База D1 не меняется: новых миграций нет. `0001_initial.sql` — это просто запись в репозитории того, что уже есть в базе.

## 2. Мини-приложения (Telegram и VK)

Публикуются слиянием PR в `main` (GitHub Pages). Новые фронтенды работают и со старым API: если сервер не понимает `knownRevision`, он просто возвращает полные данные.

## 3. Telegram-бот (`kgeu-schedule-bot`)

1. Задеплоить `workers/kgeu-schedule-bot/worker.js` в существующий Worker, сохранив `BOT_TOKEN` и KV `KGEU_SCHEDULE`. Пока секрет не задан, бот принимает обновления как раньше.
2. Придумать секрет (только латиница, цифры, `_` и `-`, до 256 символов):

   ```bash
   export WEBHOOK_SECRET=$(openssl rand -hex 32)
   ```

3. Узнать текущий адрес webhook (поле `url`), чтобы не поменять его случайно. `BOT_TOKEN` должен быть в переменной окружения терминала:

   ```bash
   curl -s "https://api.telegram.org/bot$BOT_TOKEN/getWebhookInfo"
   ```

4. Сообщить Telegram секрет, оставив тот же адрес (подставьте `url` из шага 3):

   ```bash
   curl -s "https://api.telegram.org/bot$BOT_TOKEN/setWebhook" --data-urlencode "url=https://kgeu-schedule-bot.2vkv544dmd.workers.dev/webhook" --data-urlencode "secret_token=$WEBHOOK_SECRET"
   ```

5. Сохранить тот же секрет в Worker:

   ```bash
   echo "$WEBHOOK_SECRET" | npx wrangler secret put WEBHOOK_SECRET --name kgeu-schedule-bot
   ```

6. Cron Triggers в панели Worker: `*/5 * * * *` и `* * * * *`.
7. Проверка: написать боту `/start`, открыть «Уведомления» — там два переключателя (07:00 и изменения). Создать личное напоминание в Mini App на ближайшие 2–3 минуты и дождаться сообщения.

## 4. VK-бот (`kgeu-vk-bot`)

1. Задеплоить `workers/kgeu-vk-bot/worker.js`, сохранив `VK_TOKEN`, `CONFIRMATION_CODE` и KV `KGEU_VK_USERS`.
2. В сообществе VK: «Управление» → «Работа с API» → «Callback API» → «Настройки сервера» → поле «Секретный ключ». Вписать случайную строку (например, результат `openssl rand -hex 32`) и сохранить.
3. Сохранить ту же строку в Worker:

   ```bash
   npx wrangler secret put VK_CALLBACK_SECRET --name kgeu-vk-bot
   ```

4. Cron Trigger: `*/5 * * * *`.
5. Проверка: написать сообществу «Начать», открыть «Уведомления».

## Откат

- Любой Worker откатывается в панели Cloudflare: «Deployments» → предыдущая версия. Данные D1 и KV не мигрировали, откат безопасен.
- Если после шага 3.5 или 4.3 бот перестал отвечать — значит, секреты в Telegram/VK и в Worker не совпадают. Удалите секрет из Worker (`npx wrangler secret delete WEBHOOK_SECRET --name kgeu-schedule-bot` или `VK_CALLBACK_SECRET --name kgeu-vk-bot`) и повторите шаги заново.
