export type PageFactoryPostMetric = {
  id: string;
  message?: string;
  created_time?: string | null;
  permalink_url?: string | null;
  shares?: number | null;
  reactions?: number | null;
  comments?: number | null;
  insights?: { available?: boolean; data?: Array<{ name?: string; values?: Array<{ value?: unknown }> }> };
};

export function numericMetric(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return null;
}

export function latestMetricValue(metric: unknown): number | null {
  if (!metric || typeof metric !== "object") return null;
  const item = metric as { data?: Array<{ values?: Array<{ value?: unknown }> }> };
  const series = item.data?.[0]?.values;
  if (!Array.isArray(series) || !series.length) return null;
  for (let i = series.length - 1; i >= 0; i--) {
    const value = numericMetric(series[i]?.value);
    if (value !== null) return value;
  }
  return null;
}

function hourOf(value: string | null | undefined): number | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.getUTCHours() : null;
}

export function summarizePageFactoryAnalytics(input: {
  pageMetrics?: Record<string, unknown>;
  posts?: PageFactoryPostMetric[];
}) {
  const pageMetrics = input.pageMetrics || {};
  const posts = Array.isArray(input.posts) ? input.posts : [];
  const metrics: Record<string, number | null> = {};
  for (const [name, value] of Object.entries(pageMetrics)) {
    const entry = value as { ok?: boolean };
    metrics[name] = entry?.ok === false ? null : latestMetricValue(value);
  }
  const ranked = posts.map(post => {
    const reactions = numericMetric(post.reactions) || 0;
    const comments = numericMetric(post.comments) || 0;
    const shares = numericMetric(post.shares) || 0;
    const interactions = reactions + comments + shares;
    return { id: post.id, message: String(post.message || "").slice(0, 180), created_time: post.created_time || null,
      permalink_url: post.permalink_url || null, reactions, comments, shares, interactions };
  }).sort((a, b) => b.interactions - a.interactions);
  const buckets = new Map<number, { posts: number; interactions: number }>();
  for (const post of ranked) {
    const hour = hourOf(post.created_time);
    if (hour === null) continue;
    const bucket = buckets.get(hour) || { posts: 0, interactions: 0 };
    bucket.posts++;
    bucket.interactions += post.interactions;
    buckets.set(hour, bucket);
  }
  const best = [...buckets.entries()].filter(([, value]) => value.posts >= 2)
    .map(([hour, value]) => ({ hour_utc: hour, sample_posts: value.posts, average_interactions: Math.round(value.interactions / value.posts * 100) / 100 }))
    .sort((a, b) => b.average_interactions - a.average_interactions)[0] || null;
  const availableMetricCount = Object.values(metrics).filter(value => value !== null).length;
  const recommendations: string[] = [];
  if (ranked.length >= 5 && ranked[0].interactions > 0) recommendations.push("Use the strongest post as a topic and format reference; do not copy its wording.");
  if (best) recommendations.push("Consider testing the strongest observed UTC posting hour against the current schedule; keep the existing schedule unchanged until a larger sample confirms the pattern.");
  if (ranked.length < 5) recommendations.push("Collect at least five published posts before drawing reliable content-performance conclusions.");
  if (!availableMetricCount) recommendations.push("Page Insights metrics are not available yet; check Page ANALYZE access, read_insights permission, and Meta's Page eligibility rules.");
  return {
    sample_posts: ranked.length,
    available_page_metrics: availableMetricCount,
    page_metrics: metrics,
    top_posts: ranked.slice(0, 5),
    best_observed_posting_hour: best,
    recommendations
  };
}
