# Telegram schedule bot Worker

Canonical source for Cloudflare Worker `kgeu-schedule-bot`: `workers/kgeu-schedule-bot/worker.js`.

## Runtime bindings

- KV namespace: `KGEU_SCHEDULE`
- Secret: `BOT_TOKEN`
- Webhook secret: derived from `BOT_TOKEN` (HMAC) and registered with Telegram by the bot itself on the first 5-minute cron tick after deploy (`setWebhook` with the same URL and `secret_token`; marker `webhook-secret:registered:v1` in KV). After that every update must carry `X-Telegram-Bot-Api-Secret-Token`, otherwise 401. A wrong header is always rejected. Optional override: secret `WEBHOOK_SECRET` (then register it with `setWebhook` yourself). If `BOT_TOKEN` is ever rotated, delete the KV marker so the bot registers the new derived secret.

## Cron triggers

Configure **both** triggers:

```text
*/5 * * * *
* * * * *
```

The Worker distinguishes them using `controller.cron`:
- Every 5 minutes: the daily timetable at 07:00 Europe/Moscow and, from 06:00 to 22:59, a schedule-change check every 30 minutes. Other ticks exit without touching KV.
- Every minute: personal one-off reminders created in the Mini App. Idle minutes cost one KV read (the `personal-reminders:next` marker); KV `list` runs only when a reminder is due and as a safety scan every 15 minutes.

Retired in December 2026: lesson reminders 15 minutes before class (they needed a full user scan every 5 minutes, beyond the Cloudflare Free KV budget) and the public `/cron` and `/api/me` routes.

## KV budget (Cloudflare Free, shared by the whole account)

| Operation | Daily limit | This bot, approx. |
|---|---|---|
| `list` | 1 000 | ~35 (user scans) + ~100 (reminder scans) |
| writes | 1 000 | 1 per group for the 07:00 digest, 1 per changed group/date, reminders created |
| reads | 100 000 | 1 440 (reminder marker) + users × ~35 |

## Personal reminder API

Base URL: `https://kgeu-schedule-bot.2vkv544dmd.workers.dev`.

Every request includes the signed Telegram Mini App value in `X-Telegram-Init-Data`. The user must open the bot and send `/start` before the bot can send direct messages.

- `GET /api/reminders`: list the authenticated user's active reminders.
- `POST /api/reminders`: create `{ "title": "...", "date": "YYYY-MM-DD", "time": "HH:MM", "note": "optional" }`.
- `DELETE /api/reminders?id=<uuid>`: delete one reminder owned by the authenticated Telegram account.

Date and time are interpreted in `Europe/Moscow`. The Worker limits each account to 50 active reminders and rejects past or more-than-one-year-ahead dates. The bot sends the message at the event time.

## Bot notification settings

Separate toggles:
- Daily text timetable at 07:00 Moscow time.
- Schedule changes / replacements.

## Rollout

See `docs/SECURITY-ROLLOUT-2026-12.md`. Never expose bot tokens, signed initData or user IDs in logs or repository files.
