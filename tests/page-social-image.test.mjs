import test from "node:test";
import assert from "node:assert/strict";
import { createPageSocialImageSvg } from "../src/page-social-image-layout.ts";

const png = new Uint8Array(2048);
png.set([0x89, 0x50, 0x4e, 0x47], 0);

test("Page Factory renderer embeds the supplied Page logo, not the TrendSpark logo", () => {
  const logo = new Uint8Array(512);
  logo.set([0x89, 0x50, 0x4e, 0x47], 0);
  const svg = createPageSocialImageSvg(
    png, logo, "Urban Garden Journal", ["#123B32", "#E6B85C"],
    "Grow herbs in small spaces", "Start with sunlight and suitable containers",
    "Simple gardening ideas for everyday homes.",
  );
  assert.match(svg, /Urban Garden Journal/);
  assert.match(svg, /data:image\/png;base64,/);
  assert.match(svg, /#123B32/);
  assert.match(svg, /#E6B85C/);
  assert.doesNotMatch(svg, /THE WORLD, IN A MOMENT/);
});

test("Page Factory renderer escapes user copy and rejects invalid images", () => {
  const logo = new Uint8Array(512);
  logo.set([0x89, 0x50, 0x4e, 0x47], 0);
  const svg = createPageSocialImageSvg(png, logo, "<script>brand</script>", [],
    "Safe headline text", "A meaningful takeaway", "A short caption for readers.");
  assert.doesNotMatch(svg, /<script>/);
  assert.match(svg, /&lt;script&gt;brand&lt;\/script&gt;/);
  assert.throws(() => createPageSocialImageSvg(new Uint8Array(8), logo, "Brand", [], "Headline", "Takeaway", "Caption"));
});
