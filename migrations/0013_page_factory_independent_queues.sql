-- Independent queue and schedule for each branded Page Factory Page.
-- Publishing is disabled by default and never changes TrendSpark settings.
CREATE TABLE IF NOT EXISTS page_factory_page_settings (
  page_id TEXT PRIMARY KEY REFERENCES page_brand_profiles(page_id) ON DELETE CASCADE,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  posting_times_json TEXT NOT NULL DEFAULT '["09:00","13:00","18:00"]',
  posts_per_day INTEGER NOT NULL DEFAULT 3 CHECK(posts_per_day BETWEEN 1 AND 12),
  auto_publish INTEGER NOT NULL DEFAULT 0 CHECK(auto_publish IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS page_factory_queue (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL REFERENCES page_brand_profiles(page_id) ON DELETE CASCADE,
  asset_id TEXT NOT NULL REFERENCES media_assets(id),
  caption TEXT NOT NULL,
  scheduled_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','publishing','published','failed','cancelled')),
  attempts INTEGER NOT NULL DEFAULT 0,
  meta_post_id TEXT,
  last_error TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  published_at TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS page_factory_queue_page_schedule_unique
  ON page_factory_queue(page_id, scheduled_at);
CREATE INDEX IF NOT EXISTS page_factory_queue_due_idx
  ON page_factory_queue(status, scheduled_at);
CREATE INDEX IF NOT EXISTS page_factory_queue_page_status_idx
  ON page_factory_queue(page_id, status, scheduled_at);

CREATE TABLE IF NOT EXISTS page_factory_publish_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  queue_id TEXT NOT NULL REFERENCES page_factory_queue(id) ON DELETE CASCADE,
  event TEXT NOT NULL,
  detail TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
