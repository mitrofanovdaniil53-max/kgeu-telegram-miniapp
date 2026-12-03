# VK community bot Worker

Canonical source for Cloudflare Worker `kgeu-vk-bot`: `workers/kgeu-vk-bot/worker.js`.

## Runtime bindings

- KV namespace: `KGEU_VK_USERS`
- Secret: `VK_TOKEN` — community access token.
- Secret: `CONFIRMATION_CODE` — the Callback API confirmation string.
- Callback API secret key: derived from `VK_TOKEN` (HMAC) and written into this Worker's own Callback API server by the bot (`groups.getCallbackServers` + `groups.editCallbackServer`) on the first cron tick after deploy; marker `callback-secret:registered:v1` in KV. Then events without the key get 403; a wrong key is always rejected. If VK refuses (community token without the «Управление» right), the bot keeps accepting events and logs `CALLBACK SECRET SETUP FAILED` — then set the key manually and store it as secret `VK_CALLBACK_SECRET`. Events of another community (`group_id` ≠ 241328142) are always rejected. If `VK_TOKEN` is rotated, delete the KV marker.

## Cron trigger

```text
*/5 * * * *
```

Each tick: the 07:00 Europe/Moscow digest, a schedule-change check every 30 minutes from 06:00 to 22:59, and personal reminders (they may arrive up to 5 minutes late). Ticks with no planned work read only the `personal-reminders:next` marker.

Retired in December 2026: lesson reminders 15 minutes before class (they needed a full user scan every 5 minutes, beyond the Cloudflare Free KV budget).

## Logging

Only event types and error messages are logged. Message texts and VK user IDs are personal data and are never written to logs.

## Personal reminder API

`GET/POST/DELETE /api/reminders` with the signed VK launch parameters in `X-VK-Launch-Params`; the user is verified through the shared API (`/api/account/me`). Same rules as the Telegram bot: up to 50 active reminders, Moscow time, at most a year ahead.

## Rollout

See `docs/SECURITY-ROLLOUT-2026-12.md`.
