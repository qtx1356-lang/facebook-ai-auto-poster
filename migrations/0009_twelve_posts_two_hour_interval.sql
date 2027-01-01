-- Expand the supported schedule from six posts every four hours to twelve every two hours.
-- Preserve the existing timezone, anchor, trend region and publishing mode.
DROP TABLE IF EXISTS settings_v2;
CREATE TABLE settings_v2 (
 id INTEGER PRIMARY KEY CHECK (id=1),
 timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
 schedule_anchor TEXT NOT NULL DEFAULT '06:00',
 posts_per_day INTEGER NOT NULL DEFAULT 12 CHECK(posts_per_day=12),
 interval_hours INTEGER NOT NULL DEFAULT 2 CHECK(interval_hours=2),
 trend_region TEXT NOT NULL DEFAULT 'IN',
 auto_publish INTEGER NOT NULL DEFAULT 0,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO settings_v2 (id,timezone,schedule_anchor,posts_per_day,interval_hours,trend_region,auto_publish,created_at,updated_at)
SELECT id,timezone,schedule_anchor,12,2,trend_region,auto_publish,created_at,updated_at FROM settings;
DROP TABLE settings;
ALTER TABLE settings_v2 RENAME TO settings;
