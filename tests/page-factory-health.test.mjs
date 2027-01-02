import test from "node:test";
import assert from "node:assert/strict";
import { summarizePageFactoryQueue } from "../src/page-factory-health.ts";

test("summarizes independent queue states without mutating them", () => {
  const result = summarizePageFactoryQueue([
    { id: "a", status: "queued", age_minutes: 12 },
    { id: "b", status: "publishing", age_minutes: 4, age_source: "publish_started" },
    { id: "c", status: "published", age_minutes: 60 },
  ]);
  assert.equal(result.total, 3);
  assert.equal(result.queued, 1);
  assert.equal(result.publishing, 1);
  assert.equal(result.published, 1);
  assert.equal(result.health, "healthy");
});

test("flags a publishing attempt older than the safety threshold as critical", () => {
  const result = summarizePageFactoryQueue([
    { id: "a", status: "publishing", age_minutes: 21, age_source: "publish_started" },
  ]);
  assert.equal(result.stale_publishing, 1);
  assert.equal(result.health, "critical");
});

test("does not mistake legacy publishing rows with no start event for confirmed stale work", () => {
  const result = summarizePageFactoryQueue([
    { id: "legacy", status: "publishing", age_minutes: null, age_source: null },
  ]);
  assert.equal(result.stale_publishing, 0);
  assert.equal(result.unknown_age_publishing, 1);
  assert.equal(result.health, "attention");
});

test("flags failures and queues waiting over 24 hours", () => {
  const failed = summarizePageFactoryQueue([{ id: "f", status: "failed", age_minutes: 2 }]);
  const waiting = summarizePageFactoryQueue([{ id: "q", status: "queued", age_minutes: 1441 }]);
  assert.equal(failed.health, "critical");
  assert.equal(waiting.health, "attention");
});
