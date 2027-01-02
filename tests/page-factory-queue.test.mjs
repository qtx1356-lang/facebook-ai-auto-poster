import test from "node:test";
import assert from "node:assert/strict";
import { nextPageFactorySlot, validatePageFactorySchedule } from "../src/page-factory-queue.ts";

test("validates per-Page IANA timezone and local posting times", () => {
  assert.deepEqual(validatePageFactorySchedule("America/New_York", ["18:30", "09:00"]), {
    timezone: "America/New_York", postingTimes: ["09:00", "18:30"],
  });
  assert.throws(() => validatePageFactorySchedule("not/a-zone", ["09:00"]), /IANA timezone/);
  assert.throws(() => validatePageFactorySchedule("UTC", ["9am"]), /HH:MM/);
  assert.throws(() => validatePageFactorySchedule("UTC", ["09:00", "09:00"]), /unique/);
});

test("calculates the next slot in the Page timezone and skips occupied slots", () => {
  const now = new Date("2027-01-02T08:00:00.000Z");
  const schedule = { timezone: "Asia/Kolkata", postingTimes: ["14:00", "19:00"] };
  assert.equal(nextPageFactorySlot(now, schedule), "2027-01-02T08:30:00.000Z");
  assert.equal(nextPageFactorySlot(now, schedule, ["2027-01-02T08:30:00.000Z"]), "2027-01-02T13:30:00.000Z");
});

test("does not return a slot in the past", () => {
  const now = new Date("2027-01-02T09:00:00.000Z");
  assert.equal(nextPageFactorySlot(now, { timezone: "UTC", postingTimes: ["08:00", "10:00"] }), "2027-01-02T10:00:00.000Z");
});
