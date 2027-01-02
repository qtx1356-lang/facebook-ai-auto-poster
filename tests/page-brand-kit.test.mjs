import test from "node:test";
import assert from "node:assert/strict";
import { createPageBrandKit } from "../src/page-brand-kit.ts";

test("creates a deterministic niche-specific brand kit", () => {
  const first = createPageBrandKit("home-gardening", "Home Gardening", "page_123");
  const second = createPageBrandKit("home-gardening", "Home Gardening", "page_123");
  assert.deepEqual(first, second);
  assert.match(first.brandName, /Home Gardening/);
  assert.equal(first.logoObjectKey, "page-brands/page_123/logo.png");
  assert.equal(first.coverObjectKey, "page-brands/page_123/cover.png");
  assert.equal(first.brandColors.length, 4);
});

test("keeps each Page's asset paths isolated", () => {
  const first = createPageBrandKit("home-gardening", "Home Gardening", "page_123");
  const second = createPageBrandKit("personal-finance", "Personal Finance", "page_456");
  assert.notEqual(first.logoObjectKey, second.logoObjectKey);
  assert.notDeepEqual(first.brandColors, second.brandColors);
  assert.notEqual(first.brandName, second.brandName);
});

test("prompts prohibit copied brands, embedded text and watermarks", () => {
  const kit = createPageBrandKit("home-gardening", "Home Gardening", "page_123");
  for (const prompt of [kit.logoPrompt, kit.coverPrompt]) {
    assert.match(prompt, /No words/);
    assert.match(prompt, /watermarks/);
    assert.match(prompt, /copied/);
  }
});

test("rejects unsafe Page IDs and niche identifiers", () => {
  assert.throws(() => createPageBrandKit("../other", "Other", "page_1"), /lowercase hyphenated/);
  assert.throws(() => createPageBrandKit("home-gardening", "Home Gardening", "../other"), /Invalid Facebook Page ID/);
});
