import test from "node:test";
import assert from "node:assert/strict";
import { buildPageFactoryCyclePlan } from "../src/page-factory-cycle.ts";

const candidate = (key, overrides = {}) => ({
  key,
  name: key.replace(/-/g, " "),
  demandScore: 80,
  competitionScore: 35,
  monetizationScore: 75,
  contentDepthScore: 90,
  evidenceSources: ["Google Trends RSS", "Meta Page Insights"],
  marketSignals: ["US", "GB"],
  ...overrides,
});

test("creates a deterministic monthly plan and waits for a manually connected Page", () => {
  const first = buildPageFactoryCyclePlan("2027-02", [candidate("home-gardening")], []);
  const second = buildPageFactoryCyclePlan("2027-02", [candidate("home-gardening")], []);
  assert.deepEqual(first, second);
  assert.equal(first.status, "awaiting_manual_page");
  assert.match(first.proposedPageName, /^home gardening /);
  assert.deepEqual(first.evidenceSources, ["Google Trends RSS", "Meta Page Insights"]);
});

test("does not plan a niche used in the preceding twelve months", () => {
  assert.throws(
    () => buildPageFactoryCyclePlan("2027-02", [candidate("home-gardening")], [
      { nicheKey: "home-gardening", cycleMonth: "2026-03" },
    ]),
    /No eligible new niche/,
  );
});

test("rejects weak evidence instead of inventing a research-backed plan", () => {
  assert.throws(
    () => buildPageFactoryCyclePlan("2027-02", [
      candidate("home-gardening", { evidenceSources: ["Google Trends RSS"] }),
    ], []),
    /No eligible new niche/,
  );
});
