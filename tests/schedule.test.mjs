import test from "node:test";
import assert from "node:assert/strict";
import { nextScheduleSlots } from "../src/schedule.ts";

test("prioritizes three Tier-1 prime-time windows with 15-minute slots", () => {
  const slots = nextScheduleSlots(new Date("2027-01-02T00:00:00.000Z"), "Asia/Kolkata", "11:30", 2, 12);
  assert.deepEqual(slots, [
    "2027-01-02T07:00:00.000Z",
    "2027-01-02T07:15:00.000Z",
    "2027-01-02T07:30:00.000Z",
    "2027-01-02T07:45:00.000Z",
    "2027-01-02T17:00:00.000Z",
    "2027-01-02T17:15:00.000Z",
    "2027-01-02T17:30:00.000Z",
    "2027-01-02T17:45:00.000Z",
    "2027-01-02T22:00:00.000Z",
    "2027-01-02T22:15:00.000Z",
    "2027-01-02T22:30:00.000Z",
    "2027-01-02T22:45:00.000Z"
  ]);
});

test("returns only future prime-time slots when the current window has passed", () => {
  const slots = nextScheduleSlots(new Date("2027-01-02T18:00:00.000Z"), "Asia/Kolkata", "11:30", 2, 4);
  assert.deepEqual(slots, [
    "2027-01-02T22:00:00.000Z",
    "2027-01-02T22:15:00.000Z",
    "2027-01-02T22:30:00.000Z",
    "2027-01-02T22:45:00.000Z"
  ]);
});

test("does not apply the legacy two-hour interval setting", () => {
  const hourly = nextScheduleSlots(new Date("2027-01-02T00:00:00.000Z"), "UTC", "00:00", 1, 2);
  const legacyTwoHour = nextScheduleSlots(new Date("2027-01-02T00:00:00.000Z"), "UTC", "00:00", 2, 2);
  assert.deepEqual(hourly, legacyTwoHour);
  assert.equal(Date.parse(hourly[1]) - Date.parse(hourly[0]), 15 * 60 * 1000);
});

test("rejects invalid schedule configuration", () => {
  for (const anchor of ["6:00", "24:00", "06:60", "not-a-time"]) {
    assert.throws(() => nextScheduleSlots(new Date("2026-12-31T00:00:00.000Z"), "Asia/Kolkata", anchor, 2, 6));
  }
  assert.throws(() => nextScheduleSlots(new Date("2026-12-31T00:00:00.000Z"), "Not/A_Time", "06:00", 2, 12));
  assert.throws(() => nextScheduleSlots(new Date("2026-12-31T00:00:00.000Z"), "UTC", "06:00", 0, 6));
});
