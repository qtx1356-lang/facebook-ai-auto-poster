-- Each connected Facebook Page gets its own niche and visual identity.
-- Existing Pages remain valid and keep their current publishing configuration.
CREATE TABLE IF NOT EXISTS page_brand_profiles (
  page_id TEXT PRIMARY KEY REFERENCES facebook_pages(id) ON DELETE CASCADE,
  niche_key TEXT NOT NULL,
  niche_name TEXT NOT NULL,
  brand_name TEXT NOT NULL,
  logo_object_key TEXT,
  cover_object_key TEXT,
  visual_style TEXT NOT NULL DEFAULT 'editorial-cartoon',
  brand_colors_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS page_brand_profiles_niche_idx
  ON page_brand_profiles(niche_key);

-- One monthly cycle is recorded independently from Page publishing.
-- A cycle can be planned while Meta Page-creation eligibility is pending.
CREATE TABLE IF NOT EXISTS page_factory_cycles (
  id TEXT PRIMARY KEY,
  cycle_month TEXT NOT NULL UNIQUE,
  niche_key TEXT NOT NULL,
  niche_name TEXT NOT NULL,
  proposed_page_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN (
    'planned','awaiting_meta_eligibility','awaiting_manual_page',
    'page_connected','branding_ready','active','skipped','failed'
  )),
  facebook_page_id TEXT REFERENCES facebook_pages(id) ON DELETE SET NULL,
  research_json TEXT NOT NULL DEFAULT '{}',
  last_error TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS page_factory_cycles_status_idx
  ON page_factory_cycles(status, cycle_month);
