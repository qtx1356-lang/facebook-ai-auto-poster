# Facebook AI Auto Poster

Standalone cloud app for trend-informed AI images and publishing six image posts per day to a connected Facebook Page.

## Product rules
- Six posts daily, four hours apart; configurable anchor time, default 06:00 Asia/Kolkata (06:00, 10:00, 14:00, 18:00, 22:00, 02:00).
- Trend discovery informs topics; virality is never guaranteed and protected creative work is not copied.
- Original AI-generated images and captions.
- Official Meta Graph API Page publishing.
- Server-side scheduler; no device needs to stay online.
- Safe retries and duplicate prevention; publishing stays fail-closed until setup is complete.

## Architecture
Cloudflare Worker + D1 + R2, Cron Trigger every minute, Meta OAuth/Page tokens, trend and image-generation providers.

## Implemented in the current scaffold
- Password-protected dashboard at `/` showing API, next schedule slots, mode, recent post state, connected Facebook Pages and a manual AI image test panel.
- `GET /api/health`, `GET /api/config`, `GET /api/posts`, `GET /api/schedule/preview`.
- India Google Trends Trending Now RSS adapter at `GET /api/trends`.
- Cron scheduler checks the database's `auto_publish` flag and does nothing while it is off.
- Trend-source research and compliance policy in `docs/TREND_SOURCE_RESEARCH.md`.

## Not production-ready yet
Facebook OAuth, encrypted Page-token vault, authenticated dashboard/API, AI image/caption provider, topic scoring and queue generation, real Meta photo publishing, reconciliation for ambiguous network outcomes, integration tests, and Cloudflare resource deployment remain to be implemented. Do not set `auto_publish=1` until these are complete and tested. Never commit secrets.

## Local development
Install Wrangler, create the D1 database, apply migrations/0001_initial.sql, configure secrets from .dev.vars.example, set resource IDs in wrangler.toml, then deploy.

## Admin access and Facebook Page connection
- Configure `ADMIN_PASSWORD` and `SESSION_SECRET` as Worker secrets. The dashboard login issues an HttpOnly, Secure, SameSite=Lax session cookie stored as a hash in D1.
- Apply migration `0002_auth_and_oauth.sql` before deploying this version.
- Configure a Meta app with Facebook Login and set the exact OAuth redirect URI to `https://YOUR-WORKER-DOMAIN/auth/facebook/callback`.
- Set `META_APP_ID`, `META_APP_SECRET`, `META_REDIRECT_URI`, and `META_GRAPH_VERSION` as secrets/vars. Request only `pages_show_list`, `pages_read_engagement`, and `pages_manage_posts`.
- OAuth state is single-use, expires after ten minutes, and is bound to the signed-in admin session. Page access tokens are encrypted with AES-GCM using `SESSION_SECRET`; the D1 database stores ciphertext only.
- The dashboard can list connected Pages and choose one active Page. Publishing remains disabled.\n- `POST /api/images/generate` invokes Workers AI FLUX.1 schnell and stores deduplicated JPEG assets in R2; the manual dashboard test uses an explicit button.

### Required Worker secrets
`ADMIN_PASSWORD`, `SESSION_SECRET`, `META_APP_ID`, `META_APP_SECRET`, `META_REDIRECT_URI`.

## AI image generation
- Uses the Cloudflare Workers AI binding and `@cf/black-forest-labs/flux-1-schnell` (4 inference steps) to generate original images.
- `POST /api/images/generate` stores generated JPEG assets in R2 and records metadata/hash in D1. Exact duplicate image bytes are not stored twice.
- The dashboard includes an explicit manual test control; it does not automatically spend inference or publish anything.
- Current Cloudflare Workers AI pricing lists a 10,000-Neuron daily free allocation. Actual usage depends on model, resolution/tiles and steps; monitor the Workers AI dashboard. Six 4-step FLUX.1 schnell images per day are expected to be well below that allocation under the current model pricing, but this is an estimate, not a billing guarantee.
- R2 must be enabled in the Cloudflare Dashboard before the media bucket can be created or image storage can work.

## Infrastructure state (2026-12-31)
- Cloudflare D1 database `facebook-ai-auto-poster` has been created in APAC and migrations 0001–0003 have been applied. The default settings row is verified: Asia/Kolkata, 06:00 anchor, 6 posts, 4-hour interval, region IN, automatic publishing OFF.
- Cloudflare R2 is not enabled on the connected account yet. The Cloudflare API returned the account-level instruction to enable R2 in the Cloudflare Dashboard. Until then, the configured bucket cannot be created and generated images cannot be stored.
- The Worker has not been deployed. Production secrets still need to be set: `ADMIN_PASSWORD`, `SESSION_SECRET`, `META_APP_ID`, `META_APP_SECRET`, and the exact `META_REDIRECT_URI`.
- GitHub Actions now runs strict TypeScript validation on pushes and pull requests.
