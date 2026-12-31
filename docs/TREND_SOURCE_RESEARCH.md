# Trend discovery research and provider policy

## Initial source: Google Trends Trending Now RSS
The first adapter reads Google's public Trending Now RSS feed for India:
`https://trends.google.com/trending/rss?geo=IN`
The Worker exposes the normalized feed at `GET /api/trends`. It returns topic text, approximate traffic where supplied, publication time and source. This is a discovery signal, not a promise that a topic will perform well on Facebook.

Google's official Trends help describes Trending now as a way to explore popular searches by location. The RSS URL is a currently observed public feed, but it is not a stable, versioned developer API. Treat failures, schema changes and rate limits as normal; cache successful results and retain a manual/provider fallback.

## Reddit is deliberately not enabled by default
Reddit's official help says commercial use of its Data API requires permission and may require a contract. The app must not scrape Reddit pages or use unauthorised endpoints. Add a Reddit connector only after the operator has documented approved access and commercial-use permission. This avoids making a key assumption that could break the product or violate platform terms.

## Additional source adapters
- Licensed news/RSS feeds selected by the operator; store source URL, publication timestamp and attribution.
- Google Trends RSS for configured country codes; start with IN.
- A future licensed social listening provider, behind a provider interface and per-source rate limits.

Do not use Tavily. Do not scrape search result pages or copy other creators' posts/images.

## Ranking and safety
Rank candidate topics using freshness, traffic bucket, number of independent sources, regional relevance and content suitability. Deduplicate normalized titles. Down-rank topics that are stale, ambiguous, tragedy-related, medical misinformation, political persuasion, adult content, or require copying a public figure's likeness or a protected character. A human-editable blocklist should override every score.

For every chosen topic, generate a new visual concept and original caption. Do not use a trending image as an image-generation reference unless the user has rights to it. Avoid asserting unverified facts in captions. Include a source note in internal metadata for traceability.

## Research references
- Google Trends Help: https://support.google.com/trends/answer/6248105
- Google Trends Trending Now RSS observed endpoint: https://trends.google.com/trending/rss?geo=IN
- Reddit Developer Platform and Data API access policy: https://support.reddithelp.com/hc/en-us/articles/14945211791892-Developer-Platform-Accessing-Reddit-Data
- Reddit Data API Terms: https://redditinc.com/policies/data-api-terms
