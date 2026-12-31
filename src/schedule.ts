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

export function nextScheduleSlots(now: Date, timeZone: string, anchor: string, intervalHours: number, count: number): string[] {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime()) ||
      typeof timeZone !== "string" || !timeZone.trim() ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(anchor) ||
      !Number.isInteger(intervalHours) || intervalHours < 1 || intervalHours > 24 ||
      !Number.isInteger(count) || count < 1 || count > 24) {
    throw new Error("Invalid schedule configuration");
  }

  // Validate the IANA timezone before calculating any slots.
  localDateParts(now, timeZone);
  const [hour, minute] = anchor.split(":").map(Number);
  const today = localDateParts(now, timeZone);
  const base = Date.UTC(today.year, today.month - 1, today.day);
  const daysToScan = Math.ceil((count * intervalHours) / 24) + 2;
  const candidates: string[] = [];

  for (let day = -1; day <= daysToScan; day++) {
    const date = new Date(base + day * 86400000);
    const anchorUtc = localDateTimeToUtc(
      date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(),
      hour, minute, timeZone
    );
    for (let slot = 0; slot < count; slot++) {
      const scheduled = new Date(anchorUtc.getTime() + slot * intervalHours * 3600000);
      if (scheduled.getTime() > now.getTime()) candidates.push(scheduled.toISOString());
    }
  }

  return [...new Set(candidates)].sort().slice(0, count);
}
