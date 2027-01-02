import test from "node:test";
import assert from "node:assert/strict";
import { scoreNiche, selectMonthlyNiche } from "../src/page-factory.ts";

const candidate = (key, overrides = {}) => ({
  key,
  name: key.replace(/-/g, " "),
  demandScore: 80,
  competitionScore: 35,
  monetizationScore: 75,
  contentDepthScore: 90,
  evidenceSources: ["Google Trends", "Meta Page Insights"],
  marketSignals: ["US", "GB"],
  ...overrides,
});

test("scores lower competition more favourably", () => {
  const low = scoreNiche(candidate("home-gardening", { competitionScore: 20 }));
  const high = scoreNiche(candidate("home-gardening", { competitionScore: 80 }));
  assert.ok(low > high);
});

test("selects the highest-scoring eligible niche deterministically", () => {
  const selected = selectMonthlyNiche("2027-02", [
    candidate("home-gardening"),
    candidate("personal-finance", { demandScore: 95, monetizationScore: 90 }),
  ], []);
  assert.equal(selected.nicheKey, "personal-finance");
  assert.equal(selected.cycleMonth, "2027-02");
});

test("excludes niches used during the previous twelve months", () => {
  const selected = selectMonthlyNiche("2027-02", [
    candidate("home-gardening"),
    candidate("personal-finance"),
  ], [{ nicheKey: "personal-finance", cycleMonth: "2026-08" }]);
  assert.equal(selected.nicheKey, "home-gardening");
});

test("requires independent research and at least two market signals", () => {
  assert.throws(() => selectMonthlyNiche("2027-02", [
    candidate("home-gardening", { evidenceSources: ["Google Trends"] }),
  ], []), /No eligible new niche/);
  assert.throws(() => selectMonthlyNiche("2027-02", [
    candidate("home-gardening", { marketSignals: ["US", "US"] }),
  ], []), /No eligible new niche/);
});

test("rejects invalid months and scores", () => {
  assert.throws(() => selectMonthlyNiche("2027-13", [candidate("home-gardening")], []), /YYYY-MM/);
  assert.throws(() => scoreNiche(candidate("home-gardening", { demandScore: 101 })), /between 0 and 100/);
});
