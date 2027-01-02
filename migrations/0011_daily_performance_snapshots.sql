-- Daily read-only snapshots of Page and post performance for trend analysis.
CREATE TABLE IF NOT EXISTS performance_snapshots (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 page_id TEXT NOT NULL,
 page_name TEXT NOT NULL,
 captured_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 window_days INTEGER NOT NULL DEFAULT 30,
 page_metrics_json TEXT NOT NULL,
 posts_json TEXT NOT NULL,
 posts_returned INTEGER NOT NULL DEFAULT 0,
 posts_has_more INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS performance_snapshots_page_date_idx
 ON performance_snapshots(page_id,captured_at DESC);

CREATE TABLE IF NOT EXISTS performance_collection_state (
 id INTEGER PRIMARY KEY CHECK(id=1),
 last_attempt_at TEXT,
 last_success_at TEXT,
 last_error TEXT
);
INSERT OR IGNORE INTO performance_collection_state(id) VALUES(1);
