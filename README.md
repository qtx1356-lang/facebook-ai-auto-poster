# Facebook AI Auto Poster

Standalone cloud app for trend-informed AI images and publishing six image posts per day to a connected Facebook Page.

## Product rules
- Six posts daily, four hours apart; configurable anchor time, default 06:00 Asia/Kolkata (06:00, 10:00, 14:00, 18:00, 22:00, 02:00).
- Trend discovery informs topics; virality is never guaranteed and protected creative work is not copied.
- Original AI-generated images and captions.
- Official Meta Graph API Page publishing.
- Server-side scheduler; no device needs to stay online.
- Safe retries and duplicate prevention.

## Architecture
Cloudflare Worker + D1 + R2, Cron Trigger every minute, Meta OAuth/Page tokens, trend and image-generation providers.

## Current status
Foundation scaffold. Production publishing requires Cloudflare resources, Meta app credentials/permissions, trend provider and image generation provider credentials. Never commit secrets.

## Local development
Install Wrangler, create the D1 database, apply migrations/0001_initial.sql, configure secrets from .dev.vars.example, set resource IDs in wrangler.toml, then deploy.
