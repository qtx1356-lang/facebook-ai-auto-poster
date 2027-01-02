-- Speed up per-Page queue diagnostics and publishing-attempt age checks.
CREATE INDEX IF NOT EXISTS page_factory_publish_events_queue_event_time_idx
  ON page_factory_publish_events(queue_id, event, created_at DESC);
CREATE INDEX IF NOT EXISTS page_factory_queue_status_created_idx
  ON page_factory_queue(status, created_at);
