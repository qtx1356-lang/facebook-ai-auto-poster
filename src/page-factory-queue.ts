export type PageFactorySchedule = {
  timezone: string;
  postingTimes: string[];
};

function localParts(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const values: Record<string, number> = {};
  for (const part of parts) if (["year", "month", "day", "hour", "minute"].includes(part.type)) values[part.type] = Number(part.value);
  return values as { year: number; month: number; day: number; hour: number; minute: number };
}

function localToUtc(year: number, month: number, day: number, hour: number, minute: number, timezone: string) {
  const desired = Date.UTC(year, month - 1, day, hour, minute);
  let guess = desired;
  for (let i = 0; i < 6; i++) {
    const p = localParts(new Date(guess), timezone);
    const observed = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    const delta = desired - observed;
    if (!delta) break;
    guess += delta;
  }
  return new Date(guess);
}

export function validatePageFactorySchedule(timezone: string, postingTimes: unknown): PageFactorySchedule {
  if (typeof timezone !== "string" || !timezone.trim() || timezone.length > 80) throw new Error("A valid IANA timezone is required");
  try { new Intl.DateTimeFormat("en-US", { timeZone: timezone }).format(new Date()); }
  catch { throw new Error("The timezone must be a valid IANA timezone"); }
  if (!Array.isArray(postingTimes) || postingTimes.length < 1 || postingTimes.length > 12) throw new Error("Provide 1–12 daily posting times");
  const times = postingTimes.map(value => String(value));
  if (times.some(value => !/^([01]\\d|2[0-3]):[0-5]\\d$/.test(value))) throw new Error("Posting times must use 24-hour HH:MM format");
  if (new Set(times).size !== times.length) throw new Error("Daily posting times must be unique");
  return { timezone, postingTimes: times.sort() };
}

export function nextPageFactorySlot(now: Date, schedule: PageFactorySchedule, occupied: string[] = []): string {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) throw new Error("A valid current date is required");
  const normalized = validatePageFactorySchedule(schedule.timezone, schedule.postingTimes);
  const blocked = occupied.map(value => Date.parse(value)).filter(Number.isFinite);
  const local = localParts(now, normalized.timezone);
  const start = Date.UTC(local.year, local.month - 1, local.day);
  for (let offset = 0; offset < 15; offset++) {
    const day = new Date(start + offset * 86400000);
    for (const time of normalized.postingTimes) {
      const [hour, minute] = time.split(":").map(Number);
      const candidate = localToUtc(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), hour, minute, normalized.timezone);
      if (candidate.getTime() <= now.getTime()) continue;
      if (blocked.some(value => Math.abs(value - candidate.getTime()) < 60_000)) continue;
      return candidate.toISOString();
    }
  }
  throw new Error("No free Page Factory posting slot is available in the next 15 days");
}
