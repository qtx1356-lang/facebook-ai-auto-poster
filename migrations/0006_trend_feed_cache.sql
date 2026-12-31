CREATE TABLE IF NOT EXISTS trend_feed_cache (
 id INTEGER PRIMARY KEY CHECK (id = 1),
 payload TEXT NOT NULL,
 fetched_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 expires_at TEXT NOT NULL,
 last_error TEXT
);
