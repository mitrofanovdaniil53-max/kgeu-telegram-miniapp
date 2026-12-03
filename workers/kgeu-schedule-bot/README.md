# Telegram schedule bot Worker

Canonical source for Cloudflare Worker `kgeu-schedule-bot`: `workers/kgeu-schedule-bot/worker.js`.

## Runtime bindings

- KV namespace: `KGEU_SCHEDULE`
- Secret: `BOT_TOKEN`
- Webhook secret: derived from `BOT_TOKEN` (HMAC) and registered with Telegram by the bot itself on the first 5-minute cron tick after deploy (`setWebhook` with the same URL and `secret_token`; marker `webhook-secret:registered:v1` in KV). After that every update must carry `X-Telegram-Bot-Api-Secret-Token`, otherwise 401. A wrong header is always rejected. Optional override: secret `WEBHOOK_SECRET` (then register it with `setWebhook` yourself). If `BOT_TOKEN` is ever rotated, delete the KV marker so the bot registers the new derived secret.

## Cron triggers

Configure **both** triggers (they are also in `wrangler.toml`):

```text
* * * * *
*/5 * * * *
```

The Worker distinguishes them using `controller.cron`:
- Every minute: personal reminders first, then the notification jobs: the 07:00 Europe/Moscow digest (window 07:00–07:59) and, from 06:00 to 22:59, one schedule-change check per half hour. A run spends at most 45 outbound requests (Cloudflare Free allows 50 per invocation: Telegram sends and schedule requests both count) and at most 40 seconds (so it never overlaps the next minute's run, which would send duplicates), and stores where it stopped in `job:daily:<date>` / `job:changes:<date>T<HHMM>` (read with a 30-second edge cache); the next minute continues. User profiles are read in parallel batches of 25. A finished job costs one KV read per minute.
- Every 5 minutes: webhook-secret upkeep only.

Users who blocked the bot (Telegram answers 403) are flagged once (`unreachableAt` in the profile) and skipped; the flag is cleared when they write to the bot again.

Retired in December 2026: lesson reminders 15 minutes before class (they needed a full user scan every 5 minutes, beyond the Cloudflare Free KV budget) and the public `/cron` and `/api/me` routes.

## KV keys (namespace shared with `kgeu-vk-bot`)

Both bots are bound to the same KV namespace. Keys are kept apart:

| Key | Owner |
|---|---|
| `user:<id>` | both: Telegram profiles have `telegramId`, VK profiles `vkId`; each bot reads only its own |
| `personal-reminder:<id>:<uuid>` | both: filtered by `telegramId` / `vkId`; neither bot deletes the other's |
| `personal-reminders:next`, `job:*`, `schedule-snapshot:*`, `schedule-change:*`, `webhook-secret:registered:v1` | Telegram |
| `vk-personal-reminders:next`, `vk-job:*`, `vk-daily-sent:*`, `snapshot:*`, `cache:groups`, `callback-secret:registered:v1` | VK |

Profile keys `user:<id>` would collide only if a Telegram and a VK user had the same numeric ID; this is not handled.

## KV budget (Cloudflare Free, shared by the whole account)

| Operation | Daily limit | This bot, approx. |
|---|---|---|
| `list` | 1 000 | ~35–70 (user scans) + ~100 (reminder scans) |
| writes | 1 000 | 1–2 per job window (~70), snapshots of changed schedules, reminders created, blocked users once |
| reads | 100 000 | 1 440 (reminder marker) + ~1 000 (job markers) + users × scans |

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
