export type QueueHealthItem = {
  id: string;
  status: string;
  age_minutes: number | null;
  age_source: "publish_started" | "legacy_created_at" | null;
  last_error?: string | null;
};

export type QueueHealthSummary = {
  total: number;
  queued: number;
  publishing: number;
  published: number;
  failed: number;
  cancelled: number;
  stale_publishing: number;
  unknown_age_publishing: number;
  oldest_queued_minutes: number | null;
  health: "healthy" | "attention" | "critical";
};

export function summarizePageFactoryQueue(items: QueueHealthItem[], staleAfterMinutes = 20): QueueHealthSummary {
  const counts = { queued: 0, publishing: 0, published: 0, failed: 0, cancelled: 0 };
  let stalePublishing = 0;
  let unknownAgePublishing = 0;
  let oldestQueued: number | null = null;

  for (const item of items) {
    if (item.status in counts) counts[item.status as keyof typeof counts]++;
    if (item.status === "publishing") {
      if (item.age_minutes === null || !Number.isFinite(item.age_minutes)) unknownAgePublishing++;
      else if (item.age_minutes >= staleAfterMinutes) stalePublishing++;
    }
    if (item.status === "queued" && item.age_minutes !== null && Number.isFinite(item.age_minutes)) {
      oldestQueued = oldestQueued === null ? item.age_minutes : Math.max(oldestQueued, item.age_minutes);
    }
  }

  const critical = stalePublishing > 0 || counts.failed > 0;
  const attention = unknownAgePublishing > 0 || oldestQueued !== null && oldestQueued >= 24 * 60;
  return {
    total: items.length,
    ...counts,
    stale_publishing: stalePublishing,
    unknown_age_publishing: unknownAgePublishing,
    oldest_queued_minutes: oldestQueued,
    health: critical ? "critical" : attention ? "attention" : "healthy",
  };
}
