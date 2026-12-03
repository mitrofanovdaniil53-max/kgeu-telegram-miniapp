# Telegram schedule bot Worker

Canonical source for Cloudflare Worker `kgeu-schedule-bot`: `workers/kgeu-schedule-bot/worker.js`.

## Runtime bindings

- KV namespace: `KGEU_SCHEDULE`
- Secret: `BOT_TOKEN`
- Secret: `WEBHOOK_SECRET` — the `secret_token` given to Telegram `setWebhook`. Every update must carry it in `X-Telegram-Bot-Api-Secret-Token`; otherwise the Worker answers 401. While the secret is not configured the check is skipped (safe rollout), so configure it right after `setWebhook`.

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
