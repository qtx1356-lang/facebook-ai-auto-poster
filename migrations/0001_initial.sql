PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS settings (
 id INTEGER PRIMARY KEY CHECK (id=1), timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
 schedule_anchor TEXT NOT NULL DEFAULT '06:00', posts_per_day INTEGER NOT NULL DEFAULT 12 CHECK(posts_per_day=12),
 interval_hours INTEGER NOT NULL DEFAULT 2 CHECK(interval_hours=2), trend_region TEXT NOT NULL DEFAULT 'IN',
 auto_publish INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT OR IGNORE INTO settings (id) VALUES (1);

CREATE TABLE IF NOT EXISTS facebook_pages (
 id TEXT PRIMARY KEY, page_name TEXT NOT NULL, page_access_token_enc TEXT NOT NULL,
 token_expires_at TEXT, connected_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, is_active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS trend_topics (
 id TEXT PRIMARY KEY, topic TEXT NOT NULL, source TEXT NOT NULL, region TEXT NOT NULL DEFAULT 'IN',
 score REAL NOT NULL DEFAULT 0, discovered_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, expires_at TEXT
);
CREATE TABLE IF NOT EXISTS posts (
 id TEXT PRIMARY KEY, page_id TEXT NOT NULL REFERENCES facebook_pages(id), trend_topic_id TEXT REFERENCES trend_topics(id),
 caption TEXT NOT NULL, image_key TEXT NOT NULL, image_hash TEXT NOT NULL, scheduled_at TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('draft','queued','publishing','published','failed','cancelled')),
 meta_post_id TEXT, attempts INTEGER NOT NULL DEFAULT 0, last_error TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, published_at TEXT
);
CREATE INDEX IF NOT EXISTS posts_due_idx ON posts(status, scheduled_at);
CREATE UNIQUE INDEX IF NOT EXISTS posts_page_schedule_unique ON posts(page_id, scheduled_at);
CREATE UNIQUE INDEX IF NOT EXISTS posts_image_dedupe ON posts(page_id, image_hash, scheduled_at);
CREATE TABLE IF NOT EXISTS publish_events (
 id INTEGER PRIMARY KEY AUTOINCREMENT, post_id TEXT NOT NULL REFERENCES posts(id), event TEXT NOT NULL, detail TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
