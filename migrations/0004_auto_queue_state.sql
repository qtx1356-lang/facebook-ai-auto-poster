-- Durable lease prevents overlapping scheduled trend-to-post generation.
-- Include heartbeat columns here so a fresh install does not need a non-idempotent ALTER.
CREATE TABLE IF NOT EXISTS auto_queue_state (
 id INTEGER PRIMARY KEY CHECK (id = 1),
 lease_until TEXT,
 last_run_at TEXT,
 last_created INTEGER NOT NULL DEFAULT 0,
 last_error TEXT,
 retry_after TEXT,
 last_cron_at TEXT,
 last_cron_error TEXT
);
INSERT OR IGNORE INTO auto_queue_state (id) VALUES (1);
