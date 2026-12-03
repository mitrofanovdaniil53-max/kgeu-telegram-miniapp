# VK community bot Worker

Canonical source for Cloudflare Worker `kgeu-vk-bot`: `workers/kgeu-vk-bot/worker.js`.

## Runtime bindings

- KV namespace: `KGEU_VK_USERS`
- Secret: `VK_TOKEN` — community access token.
- Secret: `CONFIRMATION_CODE` — the Callback API confirmation string.
- Callback API secret key: `VK_CALLBACK_SECRET` if set, otherwise derived from `VK_TOKEN` (HMAC). With a token that has the «Управление» right the bot writes the derived key into its own Callback API server itself (`groups.getCallbackServers` + `groups.editCallbackServer`, 5-minute cron). The current production token lacks that right (log: `CALLBACK SECRET SETUP FAILED … 15 Access denied`), so the key is set manually: the same value in VK («Управление» → «Работа с API» → «Callback API» → «Секретный ключ») and as Worker secret `VK_CALLBACK_SECRET`, in any order. Until VK is seen sending the right key, events of the community are accepted as before; the first event with the right key writes `callback-secret:registered:v1` and from then on events without it or with a wrong key get 403. Events of another community (`group_id` ≠ 241328142) are always rejected. If the key or `VK_TOKEN` changes, delete the KV marker.

## Cron trigger

```text
*/5 * * * *
```

Each tick: the 07:00 Europe/Moscow digest (window 07:00–07:59: a tick sends at most ~40 messages, Cloudflare Free allows 50 outbound requests per run, the rest goes on the next tick; `vk-daily-sent:<group>:<date>` per group, `vk-job:daily:<date>` when done), a schedule-change check every 30 minutes from 06:00 to 22:59, and personal reminders (they may arrive up to 5 minutes late). Ticks with no planned work read only the `vk-personal-reminders:next` marker.

The KV namespace is shared with `kgeu-schedule-bot`; see the key table in `workers/kgeu-schedule-bot/README.md`.

Retired in December 2026: lesson reminders 15 minutes before class (they needed a full user scan every 5 minutes, beyond the Cloudflare Free KV budget).

## Logging

Only event types and error messages are logged. Message texts and VK user IDs are personal data and are never written to logs.

## Personal reminder API

`GET/POST/DELETE /api/reminders` with the signed VK launch parameters in `X-VK-Launch-Params`; the user is verified through the shared API (`/api/account/me`). Same rules as the Telegram bot: up to 50 active reminders, Moscow time, at most a year ahead.

## Rollout

See `docs/SECURITY-ROLLOUT-2026-12.md`.
