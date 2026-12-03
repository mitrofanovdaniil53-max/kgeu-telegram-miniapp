# Security hardening — rollout order

Status of this document: describes code in branch `security-hardening`. Nothing here is deployed
until the owner explicitly approves merge and Worker deploy. Do not paste secret values into chat,
issues or commits; set them only with `wrangler secret put` or the Cloudflare dashboard.

## What the code now does

| Component | Change | Behavior while secret is NOT set | Behavior once set |
|---|---|---|---|
| `kgeu-schedule-bot` | Checks `X-Telegram-Bot-Api-Secret-Token` against `TELEGRAM_WEBHOOK_SECRET` | Works as before (open) | Rejects other requests with 403 |
| `kgeu-vk-bot` | Checks `secret` against `VK_CALLBACK_SECRET`; checks `group_id` against `VK_GROUP_ID` | Works as before (open) | Rejects other events with 403 |
| `kgeu-vk-bot` | Confirmation code only from `CONFIRMATION_CODE` | Confirmation request returns 500 (no hardcoded fallback) | Returns the code |
| `kgeu-schedule-bot` | `/cron` debug route (was open to anyone) now needs header `X-Cron-Secret` = `CRON_SECRET` | Route returns 404 (closed). Scheduled cron triggers are unaffected | Route works for the owner only |
| `backend/worker.js` | `/api/rasp` accepts only dates from 2020 to current year + 2 | — | — |
| `backend/worker.js` | Optional per-IP limit via `SCHEDULE_LIMITER` binding on `/api/rasp` and `/api/groups` | No-op | 429 above the limit |

The "open until configured" choice is deliberate: it lets the secret be rolled out without
downtime. After all secrets are set and verified, a follow-up change should make missing secrets
fail closed.

## Order (per bot, one at a time)

1. Make sure the existing `CONFIRMATION_CODE` secret is set on `kgeu-vk-bot` **before** deploying
   this code; otherwise a future VK re-confirmation would fail.
2. Telegram: generate a random string (A–Z, a–z, 0–9, `_`, `-`, up to 256 chars). Put it into the
   Worker secret `TELEGRAM_WEBHOOK_SECRET`, deploy, then re-register the webhook with the same value
   as `secret_token`. Verify the bot still answers `/start`.
3. VK: put a random string into the Worker secret `VK_CALLBACK_SECRET` and the community id into
   `VK_GROUP_ID`, deploy, then enter the same string as "Secret key" in the community's Callback API
   settings. Verify the bot answers a message.
4. Rate limiting (optional): the limit is deliberately generous (600/min per IP) because one app load makes 5 timetable requests and students share campus Wi-Fi. Uncomment the `[[ratelimits]]` block in `backend/wrangler.toml`, deploy
   the shared Worker, check `/api/health` and the timetable in both apps.

## Rollback

Remove the secret (or redeploy the previous Worker version from the Cloudflare dashboard).
No D1 schema or data is touched by this change.

## Known follow-ups

- Rotate the VK confirmation code if it is considered sensitive: the old value remains in git history.
- `kgeu-schedule-bot` and `kgeu-vk-bot` have no `wrangler.toml` in the repository, so their deploys
  are not reproducible from source.
- `/api/health` reports `v23-shared`; `RELEASE_NOTES_v22.md` describes the previous release.
