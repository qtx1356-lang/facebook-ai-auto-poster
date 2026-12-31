# Trend-to-post pipeline

## Objective
Prepare six original image posts per rolling day, exactly four hours apart, using current, region-aware public-interest signals. A trend score is a prioritization heuristic, not a prediction of virality.

## Discovery inputs
Use a pluggable provider interface so no single search vendor is required:
- Google Trends / Trends RSS across 12 markets (US, UK, India, Canada, Australia, Japan, Germany, France, Brazil, South Korea, Singapore, and South Africa): rising search interest and related queries. Merge matching topics across markets and prioritize cross-market momentum; a topic need not appear in every market to qualify. Use browser-compatible request headers, at most three concurrent country feeds, one bounded retry for transient errors, per-country failure diagnostics, and a short-lived cache to avoid polling Google every minute.
- Reddit public community feeds/API: discussion velocity and recurring questions, filtered to relevant communities.
- Reputable news RSS feeds: fast-moving public events, with source and publication timestamp retained.
- Optional creator/industry trend feeds configured by the Page owner.

Do not scrape behind logins, bypass rate limits, or use prohibited automation. Keep provider attribution and source URLs in the trend record.

## Ranking and safety
Score candidates using recency, growth/velocity, cross-source corroboration, audience relevance, and freshness relative to the Page's recent posts. Down-rank stale, duplicate, highly speculative, sensitive personal events, tragedy, misinformation, severe-weather and emergency-alert topics without verified context, and topics that cannot be represented accurately. Require at least one credible source for factual claims. Avoid using a single social post as evidence.

## Image and caption creation
For each selected topic:
1. Create a short creative brief that states the topic, factual context, intended audience, visual concept, and source URLs.
2. Generate a new image from the brief; do not reproduce a copyrighted photograph, logo, celebrity likeness, or another creator's distinctive composition.
3. Generate a concise caption with a natural hook, accurate context, and a small number of relevant hashtags. No fabricated quotes, statistics, or claims.
4. Run duplicate checks against recent captions, image hashes, and semantic topic history.
5. Save as a draft until the Page owner enables automatic publishing.

## Publishing cadence
The schedule anchor is configurable in Asia/Kolkata by default. Six daily slots are spaced four hours apart, wrapping across midnight. Example for 06:00 anchor: 06:00, 10:00, 14:00, 18:00, 22:00, 02:00. Store schedule instants in UTC and display them in the configured timezone. Do not create a second daily batch at midnight; the six-slot cycle is continuous.

## Reliability
Claim a due post atomically before sending it to Meta. Persist Meta's returned post ID before marking success. Use bounded exponential retry for transient failures; do not retry permission, policy, or invalid-media errors indefinitely. Log provider, request correlation ID, response code, and a redacted error. Never log access tokens.

## Metrics
Track reach, impressions, reactions, comments, shares, link clicks (when available), and post age. Use the Page's own results to learn which topics and visual formats resonate; do not promise viral reach.


## Current implementation status
The Worker now exposes an authenticated manual draft-generation endpoint, `POST /api/queue/generate`. It:
- reads Google Trends RSS across 12 markets and scores candidates using approximate traffic, recency, and the number of markets where each topic is trending;
- excludes a conservative list of sensitive-event topics;
- avoids topics already recorded in the previous 14 days;
- asks Workers AI Z.ai GLM-4.7 Flash with reasoning disabled for a caption and an original image brief in JSON mode, with instructions not to invent factual claims; if the model response is malformed, a neutral template caption and abstract image brief are used instead;
- generates an original image using FLUX.1 schnell, stores it in the private Supabase bucket, and writes media metadata to D1;
- labels discovered topics as `GLOBAL` and prompts captions for an international audience rather than assuming India-only readership;
- creates a `draft` post at an available upcoming schedule slot.

The dashboard retains a manual control for generating one, two, three, or up to six drafts. In addition, when `settings.auto_publish=1`, the every-minute Cron Trigger invokes a separate automatic replenishment path. It creates at most one post per invocation and inserts it directly as `queued` at the next free future schedule slot; it does not require dashboard approval. The D1 `auto_queue_state` lease prevents overlapping generation and records the last run, created count and latest error. The existing publisher independently enforces the four-hour minimum gap and six-post India-calendar-day cap before sending anything to Meta. If auto-publishing is off, automatic generation does not run. Image and text inference consume Workers AI allocation only when a new queue item is needed.
