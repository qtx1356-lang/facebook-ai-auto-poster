import test from "node:test";
import assert from "node:assert/strict";
import { pageBrandAssetKey, validatePageBrandProfile } from "../src/page-branding.ts";

test("brand asset keys are isolated by Facebook Page ID", () => {
  assert.equal(pageBrandAssetKey("page_123", "logo"), "page-brands/page_123/logo.png");
  assert.equal(pageBrandAssetKey("page_456", "cover", "webp"), "page-brands/page_456/cover.webp");
  assert.throws(() => pageBrandAssetKey("../other", "logo"), /Invalid Facebook Page ID/);
});

test("validates a niche Page brand profile", () => {
  const profile = validatePageBrandProfile({
    pageId: "page_123", nicheKey: "home-gardening", nicheName: "Home Gardening",
    brandName: "Green Corner", logoObjectKey: "page-brands/page_123/logo.png",
    coverObjectKey: "page-brands/page_123/cover.webp", visualStyle: "editorial-cartoon",
    brandColors: ["#135724", "#f0c040"],
  });
  assert.equal(profile.brandName, "Green Corner");
  assert.deepEqual(profile.brandColors, ["#135724", "#f0c040"]);
});

test("rejects cross-Page logo reuse and unsafe niche identifiers", () => {
  const base = {
    pageId: "page_123", nicheKey: "home-gardening", nicheName: "Home Gardening",
    brandName: "Green Corner", logoObjectKey: "page-brands/page_456/logo.png",
    coverObjectKey: null, visualStyle: "editorial-cartoon", brandColors: [],
  };
  assert.throws(() => validatePageBrandProfile(base), /same Facebook Page/);
  assert.throws(() => validatePageBrandProfile({ ...base, logoObjectKey: null, nicheKey: "../other" }), /lowercase hyphenated/);
});
