ALTER TABLE reel_posts ADD COLUMN attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE reel_posts ADD COLUMN scheduled_at TEXT;
CREATE INDEX IF NOT EXISTS reel_posts_due_idx ON reel_posts(status, scheduled_at);