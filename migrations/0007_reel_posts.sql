CREATE TABLE IF NOT EXISTS reel_posts (
 id TEXT PRIMARY KEY,
 page_id TEXT NOT NULL REFERENCES facebook_pages(id),
 title TEXT NOT NULL,
 caption TEXT NOT NULL,
 video_key TEXT NOT NULL UNIQUE,
 mime_type TEXT NOT NULL DEFAULT 'video/mp4',
 byte_size INTEGER NOT NULL CHECK(byte_size > 0),
 duration_seconds INTEGER NOT NULL CHECK(duration_seconds BETWEEN 1 AND 20),
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','queued','publishing','published','failed','cancelled')),
 meta_video_id TEXT,
 last_error TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 published_at TEXT,
 attempts INTEGER NOT NULL DEFAULT 0,
 scheduled_at TEXT
);
CREATE INDEX IF NOT EXISTS reel_posts_status_created_idx ON reel_posts(status, created_at DESC);
