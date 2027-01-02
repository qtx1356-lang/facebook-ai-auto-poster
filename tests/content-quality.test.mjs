import test from "node:test";
import assert from "node:assert/strict";
import { isNearDuplicateCaption } from "../src/content-quality.ts";

test("detects repeated captions even when country and topic hashtags differ", () => {
  const original = "A practical guide to saving energy at home. Small changes can lower everyday electricity use. #EnergyTips #USA";
  const repeated = "A practical guide to saving energy at home. Small changes can lower everyday electricity use. #HomeLiving #UK";
  assert.equal(isNearDuplicateCaption(repeated, [original]), true);
});

test("does not reject a genuinely different caption about a related topic", () => {
  const original = "A practical guide to saving energy at home. Small changes can lower everyday electricity use.";
  const different = "Solar panels convert sunlight into electricity and can reduce reliance on the grid over time.";
  assert.equal(isNearDuplicateCaption(different, [original]), false);
});

test("handles empty input and multilingual text safely", () => {
  assert.equal(isNearDuplicateCaption("", [""]), false);
  assert.equal(isNearDuplicateCaption("Les gestes simples réduisent la consommation d'énergie à la maison.", ["Les gestes simples réduisent la consommation d'énergie à la maison."]), true);
});
