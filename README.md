# Facebook AI Auto Poster

Standalone cloud app for trend-informed AI images and publishing twelve image posts per day to a connected Facebook Page.

## Product rules
- Up to twelve posts daily, with no fixed two-hour spacing. Posts are concentrated into three Tier-1 audience windows: 07:00 UTC (Australia/New Zealand evening), 17:00 UTC (UK evening / North American daytime), and 22:00 UTC (US/Canada evening), using 15-minute slots within each window. A rolling 24-hour cap remains in place.
- Trend discovery informs topics; virality is never guaranteed and protected creative work is not copied.
- Value-first international posts: one useful explanation, a practical implication and a genuine discussion question; no fabricated statistics or engagement bait. Captions include one relevant topic hashtag plus a localized country hashtag for the assigned Tier-1 or Tier-2 market. Automatic queueing skips trends when copy fails validation instead of publishing low-value filler.
- Original colourful editorial-cartoon / polished 3D illustrations that explain the topic with a clear visual metaphor.
- Every image carries a short curiosity-led headline plus a concrete “Why it matters” takeaway and TrendSpark branding.
- Official Meta Graph API Page publishing.
- Server-side scheduler; no device needs to stay online.
- Safe retries and duplicate prevention; publishing stays fail-closed until setup is complete.

## Architecture
Cloudflare Worker + D1 + Supabase Storage (private bucket), Cron Trigger every minute, Meta OAuth/Page tokens, trend and Workers AI image generation.

## Implemented in the current scaffold
- Passwordless email sign-in dashboard at `/` showing API, next schedule slots, mode, recent post state, connected Facebook Pages and a manual AI image test panel.
- `GET /api/health`, `GET /api/config`, `GET /api/posts`, `GET /api/schedule/preview`.
- Worldwide Google Trends Trending Now RSS aggregation across 12 markets (US, UK, Canada, Australia, New Zealand, Japan, Germany, France, Brazil, South Korea, Singapore, and South Africa) at `GET /api/trends`; topics are deduplicated and ranked higher when they trend in multiple markets. Feed requests use browser-compatible headers, limited concurrency, transient-error retries, detailed per-market failure reporting, and a 10-minute D1 cache.
- Manual draft pipeline at `POST /api/queue/generate` remains available for admin-created drafts.
- Automatic trend-to-post replenishment runs from the existing every-minute Cron Trigger only while `settings.auto_publish=1`. It creates at most one new post per invocation, uses the worldwide 12-market trend feed covering five Tier-1 and seven Tier-2 countries, generates an original caption and FLUX image, stores media privately in Supabase Storage, and inserts the post directly as `queued` at a future free schedule slot. The existing publisher remains the only component that sends posts to Facebook.
- A D1 lease in `auto_queue_state` prevents overlapping generation runs, backs off for 15 minutes after a generation failure, and records run time, created count and the latest error. Cron heartbeat and task errors are recorded separately so missed triggers can be distinguished from failed generation.
- Draft approval at `POST /api/posts/approve` moves an upcoming draft to the queued state. The cron publisher uses the Meta Page Photos endpoint with multipart image upload only when the database `auto_publish` setting is explicitly enabled.
- Manual publishing reconciliation: `GET /api/publish/events` exposes recent publishing events and failed posts. `POST /api/posts/reconcile` lets an admin mark a failed post as published only with a verified Meta post ID, or requeue an ambiguous outcome only after explicitly confirming the post is absent from the Page. Requeues use the next free schedule slot; ambiguous uploads are never retried blindly.
- Cron scheduler checks the database's `auto_publish` flag before queue replenishment and before publishing; both paths do nothing while it is off.
- Trend-source research and compliance policy in `docs/TREND_PIPELINE.md`.

## Production verification status
The Facebook Page connection and one-time publishing test have been verified, automatic publishing is enabled with the Page owner's authorization, and the worldwide automatic queue engine is deployed. The first automatic queue attempt exposed two external blockers: a retired caption model (now replaced and live-inference tested) and Google Trends RSS feed access from the Worker runtime. The current feed-resilience update adds browser-compatible headers, limited concurrency, retries, diagnostics, and caching. Do not call the system fully operational until a successful Cron heartbeat, at least one automatically generated queued post, and a scheduled Facebook publication are verified. Never commit secrets.

## Local development
Install Wrangler, create the D1 database, apply migrations 0001–0010, create the private Supabase Storage bucket using `docs/SUPABASE_SETUP.md`, configure local values from `.dev.vars.example`, set resource IDs in `wrangler.toml`, then deploy.

## Admin access and Facebook Page connection
- Configure `ADMIN_EMAIL`, `SUPABASE_URL`, and `SUPABASE_SECRET_KEY` for the allowlisted passwordless email sign-in. Configure `SESSION_SECRET` (32+ characters) as a Worker secret. Successful sign-in issues an HttpOnly, Secure, SameSite=Lax session cookie stored as a hash in D1.
- Apply migrations `0002_auth_and_oauth.sql` through `0009_twelve_posts_two_hour_interval.sql` before deploying a fresh installation; existing production databases use the guarded schedule-upgrade step.
- Configure a Meta app with Facebook Login and set the exact OAuth redirect URI to `https://YOUR-WORKER-DOMAIN/auth/facebook/callback`.
- Set `META_APP_ID`, `META_APP_SECRET`, `META_REDIRECT_URI`, and `META_GRAPH_VERSION` as secrets/vars. Request only `pages_show_list`, `pages_read_engagement`, and `pages_manage_posts`.
- OAuth state is single-use, expires after ten minutes, and is bound to the signed-in admin session. Page access tokens are encrypted with AES-GCM using `SESSION_SECRET`; the D1 database stores ciphertext only.
- The dashboard can list connected Pages and choose one active Page. The cron publisher is gated by the database `auto_publish` flag.
- `POST /api/images/generate` invokes Workers AI FLUX.1 schnell and stores deduplicated JPEG assets in a private Supabase Storage bucket; the manual dashboard test uses an explicit button.

### Required Worker secrets and variables
`ADMIN_EMAIL`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and `SESSION_SECRET` are required for passwordless sign-in and session security. `META_APP_ID`, `META_APP_SECRET`, and `META_REDIRECT_URI` are required for Facebook Page OAuth. Keep all secret values server-side; only the app ID and redirect URI are non-secret configuration.

## Publishing recovery
- The dashboard includes a Publishing recovery panel for failed posts.
- For an uncertain Meta upload, verify the Page manually before choosing a recovery action. If the post exists, record its Meta post ID. If it does not exist, explicitly confirm absence before requeueing.
- This manual step prevents duplicate posts when Meta may have accepted an upload but the response was lost.

## AI image generation
- Uses the Cloudflare Workers AI binding and `@cf/black-forest-labs/flux-1-schnell` (4 inference steps) to generate original images.
- `POST /api/images/generate` stores generated JPEG assets in Supabase Storage and records metadata/hash in D1. Exact duplicate image bytes are not stored twice.
- The dashboard includes an explicit manual test control; it does not automatically spend inference or publish anything.
- Current Cloudflare Workers AI pricing lists a 10,000-Neuron daily free allocation. Actual usage depends on model, resolution/tiles and steps; monitor the Workers AI dashboard. Twelve 4-step FLUX.1 schnell images per day are expected to remain within the published daily free allocation under the current model pricing, but actual usage depends on retries and other Workers AI calls; monitor usage and never assume a billing guarantee.
- Supabase Storage must be configured with a private bucket and Worker secrets before image storage can work.

## Infrastructure state (2027-01-01)
- Cloudflare Worker `facebook-ai-auto-poster` is deployed and the passwordless email sign-in flow has been verified in production.
- Cloudflare D1 database `facebook-ai-auto-poster` is in APAC. Production schedule: 12 posts/day across 07:00, 17:00 and 22:00 UTC windows, with four 15-minute slots per window. There is no fixed two-hour gap; the rolling 24-hour publishing cap remains. Legacy anchor/interval settings are retained for backward compatibility but do not determine the new slot times. In India (IST), these windows are 12:30–13:15, 22:30–23:15 and 03:30–04:15 the following day.
- The private Supabase Storage bucket is configured in the Worker as `fb-auto-poster-media`; verify live bucket connectivity from the dashboard before generating images.
- Keep the Meta Page connection and publishing readiness under background checks; never expose Page tokens or OAuth secrets.
- The production database's automatic publishing setting is preserved separately from code deployment; the scheduler obeys its D1 value.
- GitHub Actions runs strict TypeScript validation and automated schedule tests on pushes and pull requests.

## Supabase Storage setup
- Create a Supabase project and a **private** bucket named `fb-auto-poster-media` (or set `SUPABASE_BUCKET` to another bucket name).
- Configure Worker secrets `SUPABASE_URL` and `SUPABASE_SECRET_KEY`; set `SUPABASE_BUCKET` as a Worker variable if using a different bucket name. Use a server-only Supabase secret key; never expose it in browser code or commit it.
- Generated images are uploaded through the Supabase Storage REST API. The Worker can retrieve private objects server-side for future Meta photo publishing.
- Supabase free-plan storage and egress quotas apply; monitor usage and avoid enabling paid upgrades without reviewing costs. See [Supabase Storage uploads](https://supabase.com/docs/guides/storage/uploads/standard-uploads) and [private bucket access](https://supabase.com/docs/guides/storage/buckets/fundamentals).

 