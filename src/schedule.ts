function localDateParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(date);
  const out: { year: number; month: number; day: number; hour: number; minute: number } = { year: 0, month: 0, day: 0, hour: 0, minute: 0 };
  for (const part of parts) {
    if (part.type === "year" || part.type === "month" || part.type === "day" || part.type === "hour" || part.type === "minute") {
      out[part.type] = Number(part.value);
    }
  }
  return out;
}

function localDateTimeToUtc(year: number, month: number, day: number, hour: number, minute: number, timeZone: string) {
  const desired = Date.UTC(year, month - 1, day, hour, minute, 0);
  let guess = desired;
  for (let i = 0; i < 6; i++) {
    const local = localDateParts(new Date(guess), timeZone);
    const observed = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, 0);
    const delta = desired - observed;
    if (delta === 0) break;
    guess += delta;
  }
  return new Date(guess);
}

const PRIME_TIME_UTC_WINDOWS = [7, 17, 22] as const;
const POSTS_PER_WINDOW = 4;
const SLOT_GAP_MS = 15 * 60 * 1000;

/**
 * Builds up to 12 daily slots in three Tier-1 audience windows:
 * 07:00 UTC (Australia/New Zealand evening), 17:00 UTC (UK evening /
 * North American daytime), and 22:00 UTC (US/Canada evening).
 * Each window has four 15-minute slots. The former two-hour interval setting
 * is intentionally ignored; only exact-time collisions are avoided by callers.
 */
export function nextScheduleSlots(now: Date, timeZone: string, anchor: string, intervalHours: number, count: number): string[] {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime()) ||
      typeof timeZone !== "string" || !timeZone.trim() ||
      !/^([01]\\d|2[0-3]):[0-5]\\d$/.test(anchor) ||
      !Number.isInteger(intervalHours) || intervalHours < 1 || intervalHours > 24 ||
      !Number.isInteger(count) || count < 1 || count > 24) {
    throw new Error("Invalid schedule configuration");
  }

  // Validate the IANA timezone even though the global prime-time windows are
  // anchored in UTC to cover several widely separated Tier-1 time zones.
  localDateParts(now, timeZone);
  const startDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const candidates: number[] = [];

  for (let dayOffset = 0; candidates.length < count; dayOffset++) {
    const day = new Date(startDay.getTime() + dayOffset * 86400000);
    for (const hour of PRIME_TIME_UTC_WINDOWS) {
      const windowStart = day.getTime() + hour * 3600000;
      for (let slot = 0; slot < POSTS_PER_WINDOW; slot++) {
        const timestamp = windowStart + slot * SLOT_GAP_MS;
        if (timestamp > now.getTime()) candidates.push(timestamp);
      }
    }
  }

  return candidates.slice(0, count).map(timestamp => new Date(timestamp).toISOString());
}
