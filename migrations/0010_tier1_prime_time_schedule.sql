-- Move the global two-hour cadence to 06:00 UTC (11:30 Asia/Kolkata).
-- Existing queued post timestamps are intentionally preserved; the scheduler
-- avoids inserting new posts within two hours of any already-scheduled post.
UPDATE settings
SET schedule_anchor = '11:30',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 1;
