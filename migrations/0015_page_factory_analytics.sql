CREATE TABLE IF NOT EXISTS page_factory_analytics_state (
  page_id TEXT PRIMARY KEY REFERENCES facebook_pages(id) ON DELETE CASCADE,
  last_attempt_at TEXT,
  last_success_at TEXT,
  last_error TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS page_factory_insights_snapshots (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL REFERENCES facebook_pages(id) ON DELETE CASCADE,
  page_name TEXT NOT NULL,
  captured_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  window_days INTEGER NOT NULL DEFAULT 30,
  page_metrics_json TEXT NOT NULL,
  posts_json TEXT NOT NULL,
  posts_returned INTEGER NOT NULL DEFAULT 0,
  posts_has_more INTEGER NOT NULL DEFAULT 0,
  collection_status TEXT NOT NULL DEFAULT 'complete',
  error_summary TEXT
);
CREATE INDEX IF NOT EXISTS idx_page_factory_insights_page_time
  ON page_factory_insights_snapshots(page_id, captured_at DESC);
CREATE INDEX IF NOT EXISTS idx_page_factory_analytics_state_attempt
  ON page_factory_analytics_state(last_attempt_at);
