# Facebook AI Auto Poster

Standalone cloud app for trend-informed AI images and publishing six image posts per day to a connected Facebook Page.

## Product rules
- Six posts daily, four hours apart; configurable anchor time, default 06:00 Asia/Kolkata (06:00, 10:00, 14:00, 18:00, 22:00, 02:00).
- Trend discovery informs topics; virality is never guaranteed and protected creative work is not copied.
- Value-first international posts: one useful explanation, a practical implication and a genuine discussion question; no fabricated statistics or engagement bait. Automatic queueing skips trends when copy fails validation instead of publishing low-value filler.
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
- Worldwide Google Trends Trending Now RSS aggregation across 12 markets (US, UK, India, Canada, Australia, Japan, Germany, France, Brazil, South Korea, Singapore, and South Africa) at `GET /api/trends`; topics are deduplicated and ranked higher when they trend in multiple markets. Feed requests use browser-compatible headers, limited concurrency, transient-error retries, detailed per-market failure reporting, and a 10-minute D1 cache.
- Manual draft pipeline at `POST /api/queue/generate` remains available for admin-created drafts.
- Automatic trend-to-post replenishment runs from the existing every-minute Cron Trigger only while `settings.auto_publish=1`. It creates at most one new post per invocation, uses the worldwide 12-market trend feed, generates an original caption and FLUX image, stores media privately in Supabase Storage, and inserts the post directly as `queued` at a future free schedule slot. The existing publisher remains the only component that sends posts to Facebook.
- A D1 lease in `auto_queue_state` prevents overlapping generation runs, backs off for 15 minutes after a generation failure, and records run time, created count and the latest error. Cron heartbeat and task errors are recorded separately so missed triggers can be distinguished from failed generation.
- Draft approval at `POST /api/posts/approve` moves an upcoming draft to the queued state. The cron publisher uses the Meta Page Photos endpoint with multipart image upload only when the database `auto_publish` setting is explicitly enabled.
- Manual publishing reconciliation: `GET /api/publish/events` exposes recent publishing events and failed posts. `POST /api/posts/reconcile` lets an admin mark a failed post as published only with a verified Meta post ID, or requeue an ambiguous outcome only after explicitly confirming the post is absent from the Page. Requeues use the next free schedule slot; ambiguous uploads are never retried blindly.
- Cron scheduler checks the database's `auto_publish` flag before queue replenishment and before publishing; both paths do nothing while it is off.
- Trend-source research and compliance policy in `docs/TREND_PIPELINE.md`.

## Production verification status
The Facebook Page connection and one-time publishing test have been verified, automatic publishing is enabled with the Page owner's authorization, and the worldwide automatic queue engine is deployed. The first automatic queue attempt exposed two external blockers: a retired caption model (now replaced and live-inference tested) and Google Trends RSS feed access from the Worker runtime. The current feed-resilience update adds browser-compatible headers, limited concurrency, retries, diagnostics, and caching. Do not call the system fully operational until a successful Cron heartbeat, at least one automatically generated queued post, and a scheduled Facebook publication are verified. Never commit secrets.

## Local development
Install Wrangler, create the D1 database, apply migrations 0001–0007, create the private Supabase Storage bucket using `docs/SUPABASE_SETUP.md`, configure local values from `.dev.vars.example`, set resource IDs in `wrangler.toml`, then deploy.

## Admin access and Facebook Page connection
- Configure `ADMIN_EMAIL`, `SUPABASE_URL`, and `SUPABASE_SECRET_KEY` for the allowlisted passwordless email sign-in. Configure `SESSION_SECRET` (32+ characters) as a Worker secret. Successful sign-in issues an HttpOnly, Secure, SameSite=Lax session cookie stored as a hash in D1.
- Apply migration `0002_auth_and_oauth.sql` before deploying this version.
- Configure a Meta app with Facebook Login and set the exact OAuth redirect URI to `https://YOUR-WORKER-DOMAIN/auth/facebook/callback`.
- Set `META_APP_ID`, `META_APP_SECRET`, `META_REDIRECT_URI`, and `META_GRAPH_VERSION` as secrets/vars. Request only `pages_show_list`, `pages_read_engagement`, and `pages_manage_posts`.
- OAuth state is single-use, expires after ten minutes, and is bound to the signed-in admin session. Page access tokens are encrypted with AES-GCM using `SESSION_SECRET`; the D1 database stores ciphertext only.
- The dashboard can list connected Pages and choose one active Page. Publishing remains disabled.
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
- Current Cloudflare Workers AI pricing lists a 10,000-Neuron daily free allocation. Actual usage depends on model, resolution/tiles and steps; monitor the Workers AI dashboard. Six 4-step FLUX.1 schnell images per day are expected to be well below that allocation under the current model pricing, but this is an estimate, not a billing guarantee.
- Supabase Storage must be configured with a private bucket and Worker secrets before image storage can work.

## Infrastructure state (2026-12-31)
- Cloudflare Worker `facebook-ai-auto-poster` is deployed and the passwordless email sign-in flow has been verified in production.
- Cloudflare D1 database `facebook-ai-auto-poster` is in APAC with migrations 0001–0003 applied. Verified defaults: Asia/Kolkata, 06:00 anchor, 6 posts/day, 4-hour interval, region GLOBAL, automatic publishing OFF.
- The private Supabase Storage bucket is configured in the Worker as `fb-auto-poster-media`; verify live bucket connectivity from the dashboard before generating images.
- Facebook Page OAuth is the next setup gate: create/configure a Meta developer app and set `META_APP_ID`, `META_APP_SECRET`, and the exact `META_REDIRECT_URI` shown in the dashboard. No Facebook Pages or posts are currently recorded in D1.
- The production database's automatic publishing setting is controlled separately from code deployment; verify it before making operational claims.
- GitHub Actions runs strict TypeScript validation and automated schedule tests on pushes and pull requests.

## Supabase Storage setup
- Create a Supabase project and a **private** bucket named `fb-auto-poster-media` (or set `SUPABASE_BUCKET` to another bucket name).
- Configure Worker secrets `SUPABASE_URL` and `SUPABASE_SECRET_KEY`; set `SUPABASE_BUCKET` as a Worker variable if using a different bucket name. Use a server-only Supabase secret key; never expose it in browser code or commit it.
- Generated images are uploaded through the Supabase Storage REST API. The Worker can retrieve private objects server-side for future Meta photo publishing.
- Supabase free-plan storage and egress quotas apply; monitor usage and avoid enabling paid upgrades without reviewing costs. See [Supabase Storage uploads](https://supabase.com/docs/guides/storage/uploads/standard-uploads) and [private bucket access](https://supabase.com/docs/guides/storage/buckets/fundamentals).

 
## TrendSpark Reels (isolated preview pipeline)
- Reel drafts are stored in a dedicated `reel_posts` table and under the private `reels/` Supabase Storage prefix. They do not read or write the image `posts` table, its schedule slots, image hashes, or photo-publishing events.
- The authenticated dashboard can create a 15-second, 9:16, 720p publish-quality video with generated audio using Cloudflare Workers AI `pruna/p-video`, then preview the MP4 from private storage.
- Video generation is an explicit user action only. Automatic Reel generation and Reel publishing are not enabled by this first phase; the existing six-image-post automation remains unchanged.
- Publish-quality 720p video generation is billable. Cloudflare currently lists P-Video 720p generation at USD $0.02 per second (approximately USD $0.30 for a 15-second Reel), before any applicable taxes or other usage. See [Cloudflare P-Video model pricing and parameters](https://developers.cloudflare.com/ai/models/pruna/p-video/).
- Apply migration `0007_reel_posts.sql` before deploying this feature.

 
## Facebook Reel publishing (separate manual release)
- Reel drafts can be published on demand from the dedicated Reel panel. This uses the Page `/{page_id}/video_reels` Graph API flow: initialize, upload MP4 bytes to Meta's returned `rupload.facebook.com` URL, then finish with `video_state=PUBLISHED`.
- The request declares `is_ai_generated=true` because TrendSpark generates these videos with AI. Existing Page scopes `pages_show_list`, `pages_read_engagement`, and `pages_manage_posts` are reused.
- The Reel record is claimed once from `draft` to `publishing`; duplicate requests are rejected. If the upload has started but the result is uncertain, the record is failed for manual verification and is never retried automatically.
- The minute cron independently polls Meta Reel status and marks a Reel `published` only after Meta reports it. This task reads and updates only `reel_posts`; the image post queue, daily limit and image publisher are unchanged.
- Automatic Reel scheduling is not enabled in this phase. The image publishing automation does not control Reel publishing.
- Apply migration `0008_reel_publish_state.sql` after migration 0007.
