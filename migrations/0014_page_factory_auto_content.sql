-- Per-Page autonomous content generation and source provenance.
ALTER TABLE page_factory_page_settings ADD COLUMN auto_generate INTEGER NOT NULL DEFAULT 0 CHECK(auto_generate IN (0,1));
ALTER TABLE page_factory_page_settings ADD COLUMN queue_target_depth INTEGER NOT NULL DEFAULT 3 CHECK(queue_target_depth BETWEEN 1 AND 12);
ALTER TABLE page_factory_queue ADD COLUMN content_topic TEXT;
ALTER TABLE page_factory_queue ADD COLUMN source_title TEXT;
ALTER TABLE page_factory_queue ADD COLUMN source_url TEXT;
ALTER TABLE page_factory_queue ADD COLUMN source_published_at TEXT;
ALTER TABLE page_factory_queue ADD COLUMN research_checked_at TEXT;
ALTER TABLE page_factory_queue ADD COLUMN generation_key TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS page_factory_queue_generation_unique ON page_factory_queue(page_id,generation_key) WHERE generation_key IS NOT NULL;
CREATE TABLE IF NOT EXISTS page_factory_generation_state (
  page_id TEXT PRIMARY KEY REFERENCES page_brand_profiles(page_id) ON DELETE CASCADE,
  lease_until TEXT,
  last_run_at TEXT,
  last_created INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
