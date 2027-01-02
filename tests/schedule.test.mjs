import test from "node:test";
import assert from "node:assert/strict";
import { nextScheduleSlots } from "../src/schedule.ts";

test("returns twelve upcoming India slots at two-hour intervals", () => {
  const slots = nextScheduleSlots(new Date("2026-12-31T00:00:00.000Z"), "Asia/Kolkata", "06:00", 2, 12);
  assert.deepEqual(slots, [
    "2026-12-31T00:30:00.000Z",
    "2026-12-31T02:30:00.000Z",
    "2026-12-31T04:30:00.000Z",
    "2026-12-31T06:30:00.000Z",
    "2026-12-31T08:30:00.000Z",
    "2026-12-31T10:30:00.000Z",
    "2026-12-31T12:30:00.000Z",
    "2026-12-31T14:30:00.000Z",
    "2026-12-31T16:30:00.000Z",
    "2026-12-31T18:30:00.000Z",
    "2026-12-31T20:30:00.000Z",
    "2026-12-31T22:30:00.000Z"
  ]);
});

test("excludes the current slot and returns only future slots", () => {
  const slots = nextScheduleSlots(new Date("2026-12-31T04:30:00.000Z"), "Asia/Kolkata", "06:00", 2, 3);
  assert.deepEqual(slots, [
    "2026-12-31T06:30:00.000Z",
    "2026-12-31T08:30:00.000Z",
    "2026-12-31T10:30:00.000Z"
  ]);
});

test("supports a full 24-slot daily schedule", () => {
  const slots = nextScheduleSlots(new Date("2026-12-31T00:00:00.000Z"), "UTC", "00:00", 24, 24);
  assert.equal(slots.length, 24);
  assert.equal(slots[0], "2027-01-01T00:00:00.000Z");
  assert.equal(slots[23], "2027-01-24T00:00:00.000Z");
});

test("rejects invalid schedule configuration", () => {
  for (const anchor of ["6:00", "24:00", "06:60", "not-a-time"]) {
    assert.throws(() => nextScheduleSlots(new Date("2026-12-31T00:00:00.000Z"), "Asia/Kolkata", anchor, 4, 6));
  }
  assert.throws(() => nextScheduleSlots(new Date("2026-12-31T00:00:00.000Z"), "Not/A_Time", "06:00", 2, 12));
  assert.throws(() => nextScheduleSlots(new Date("2026-12-31T00:00:00.000Z"), "UTC", "06:00", 0, 6));
});

test("Tier-1 optimized anchor starts at 06:00 UTC and keeps two-hour cadence", () => {
  const slots = nextScheduleSlots(new Date("2027-01-02T00:00:00.000Z"), "Asia/Kolkata", "11:30", 2, 12);
  assert.equal(slots[0], "2027-01-02T06:00:00.000Z");
  assert.equal(slots[1], "2027-01-02T08:00:00.000Z");
  assert.equal(slots[11], "2027-01-03T04:00:00.000Z");
  for (let i = 1; i < slots.length; i++) {
    assert.equal(Date.parse(slots[i]) - Date.parse(slots[i - 1]), 2 * 3600000);
  }
});
