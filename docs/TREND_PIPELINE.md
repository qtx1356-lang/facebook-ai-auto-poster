# Trend-to-post pipeline

## Objective
Create up to twelve original, useful image posts per rolling 24 hours for Tier-1 and Tier-2 audiences. Trend scores are prioritization heuristics, not predictions of virality.

## Discovery
- Google Trends Trending Now RSS is aggregated across twelve markets: US, UK, Canada, Australia, New Zealand, Germany, France, Japan, South Korea, Singapore, Brazil and South Africa.
- Topic matches across markets increase priority, but a search trend is not proof of broad public interest.
- The feed is cached for ten minutes and uses bounded concurrency and transient-error retries. RSS is an observed public feed, not a stable versioned developer API.
- Do not use Tavily, scrape behind logins, bypass rate limits, or copy other creators' posts or images.
- Reddit is not enabled by default. Commercial use of Reddit's Data API requires permission; do not scrape Reddit pages or call unauthorized endpoints.
- Retain source and publication metadata with trend records. A single social post is not sufficient evidence for factual claims.

## Market selection
The queue planner targets five Tier-1 markets (US, UK, Canada, Australia, New Zealand) and seven Tier-2 markets (Germany, France, Japan, South Korea, Singapore, Brazil, South Africa). It aims for an approximately 2:1 Tier-1/Tier-2 mix over rolling 30-day history and rotates across eligible markets. Local language, spelling, units and currency are used only where relevant. Country tags are localized and generic reach-bait hashtags are removed.

## Content quality and safety
- Each post should explain one accurate point, provide a practical implication or useful context, and invite a genuine discussion question.
- Never invent statistics, quotations, dates, causes, predictions, breaking-news details or unsupported medical, financial or legal advice.
- Avoid tragedy, emergencies, sensitive personal events, misinformation and ambiguous breaking-news topics unless reliable context can be established and the subject can be handled responsibly.
- Use an original editorial-cartoon or polished 3D illustration with a clear focal idea and visual metaphor. Do not imitate a real person's likeness, copyrighted character, logo, another creator's composition or a news photograph.
- Add a short readable headline and concrete takeaway directly on each image, plus the short caption. Do not rely on a logo badge or decorative text as the substance of the post.
- Before queueing, compare generated captions with recent Page copy. A conservative token-overlap guard skips near-duplicates across the last 30 days; hashtags do not make repeated text appear new. This is a heuristic, not a semantic plagiarism detector.
- Automatic generation skips a topic when value-first caption validation fails; it must not publish filler merely to meet a daily quota.
- Prefer useful originality and viewer trust over maximizing raw post count. Twelve is a ceiling, not a requirement to publish weak material.

## AI-generated media transparency
The default image prompt requests illustrative/cartoon visuals rather than photorealistic depictions. Do not create realistic synthetic depictions of real people, events or evidence. If a future format uses realistic AI-generated or materially manipulated media, follow Meta's current disclosure and labeling requirements and do not publish it as authentic documentary imagery. Meta announced in December 2026 that certain undisclosed realistic AI-generated content may become ineligible for recommendations; self-disclose when applicable and review Meta's notice/appeal flow if a label is incorrect.

## Publishing schedule
The live scheduler uses three UTC audience windows:
- 07:00 UTC: four slots, 15 minutes apart.
- 17:00 UTC: four slots, 15 minutes apart.
- 22:00 UTC: four slots, 15 minutes apart.

In India (IST), these are 12:30–13:15, 22:30–23:15, and 03:30–04:15 the following day. These UTC windows are a broad compromise across geographically separated Tier-1 markets, not a claim that every market reaches its local peak simultaneously. UK and North American local times shift with daylight saving. The former interval setting is retained only for backward compatibility and does not impose a two-hour gap. A rolling 24-hour publishing cap remains.

The scheduler assigns future slots and avoids exact-time collisions. Cron publishes due items serially; it does not intentionally burst multiple overdue posts at once.

## Reliability
- Claim a due post atomically before sending it to Meta.
- Persist Meta's returned post ID before marking success.
- Use bounded retry for transient failures; do not retry permission, policy or invalid-media errors indefinitely.
- Never retry an uncertain upload until the Page has been checked to prevent duplicates.
- Record provider, request correlation ID, response code and redacted errors. Never log access tokens.

## Metrics and learning
A scheduled Worker task stores one read-only snapshot per active Page per day in D1, independent of dashboard use. Each snapshot covers the prior 30 days of Page-level insights and up to 25 recent published posts, including available post media views, unique viewers, clicks, reactions, comments and shares. Meta may withhold individual metrics or demographic breakdowns based on Page eligibility, permissions, post ownership or API availability; unavailable values are stored as explicit per-metric errors rather than fabricated zeros. The collector is throttled to one attempt per 24 hours and stores no access tokens. Use snapshots to compare actual audience response by topic, format and posting window; do not promise viral reach or monetization. Meta's current Graph API v27 Insights reference lists `page_media_view` and `post_media_view` as current media-view metrics and marks older post-impression metrics deprecated above v25: https://developers.facebook.com/docs/graph-api/reference/insights/

## References
- Meta, [Rewarding Original Creators on Facebook](https://about.fb.com/news/2026/03/rewarding-original-creators-on-facebook/) (March 2026).
- Meta, [Cracking Down on Spammy Content on Facebook](https://about.fb.com/news/2025/04/cracking-down-spammy-content-facebook/) (April 2025).
- Meta, [Our Approach to Labeling AI-Generated Content and Manipulated Media](https://about.fb.com/news/2024/04/metas-approach-to-labeling-ai-generated-content-and-manipulated-media/) (updated December 2, 2026).
- Google Trends Help: https://support.google.com/trends/answer/6248105
- Reddit Data API access policy: https://support.reddithelp.com/hc/en-us/articles/14945211791892-Developer-Platform-Accessing-Reddit-Data
