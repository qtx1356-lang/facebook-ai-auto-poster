import test from "node:test";
import assert from "node:assert/strict";
import { createSocialImageSvg, wrapHeadline, wrapTakeaway, wrapCaption, deriveImageCopy } from "../src/social-image-layout.ts";

test("wraps image headlines and useful takeaways into readable two-line blocks", () => {
  assert.deepEqual(wrapHeadline("The World Is Watching This Major Technology Breakthrough"), ["The World Is Watching This", "Major Technology Breakthrough"]);
  assert.equal(wrapHeadline("International technological breakthroughs create exciting opportunities for communities across continents today").length, 2);
  assert.deepEqual(wrapTakeaway("A small daily habit can improve focus and learning"), ["A small daily habit can improve focus and", "learning"]);
  assert.deepEqual(wrapCaption("A small change can make this idea easier to understand and use"), ["A small change can make this idea easier to understand and", "use"]);
});

test("renders the original TrendSpark logo and escapes headline markup", () => {
  const pngHeader = new Uint8Array([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0x00]);
  const svg = createSocialImageSvg(pngHeader, "New AI <Tools> & Big Ideas", "One clear idea can change how you work", "A short caption explains why this new idea matters to you.");
  assert.ok(svg.includes("data:image/jpeg;base64,"));
  assert.ok(svg.includes('<image x="38" y="18" width="158" height="158"'));
  assert.ok(svg.includes("QUICK EXPLAINER"));
  assert.ok(svg.includes("WHY IT MATTERS"));
  assert.ok(svg.includes("THE QUICK TAKE"));
  assert.ok(svg.includes("A short caption explains why this new idea matters to you."));
  assert.ok(svg.includes("One clear idea can change how you work"));
  assert.ok(svg.includes("New AI &lt;Tools&gt; &amp; Big Ideas"));
  assert.ok(svg.includes("data:image/png;base64,"));
});

test("rejects empty headlines and unsupported source image formats", () => {
  assert.throws(() => createSocialImageSvg(new Uint8Array([1,2,3]), "A valid headline here"));
  assert.throws(() => createSocialImageSvg(new Uint8Array([0x89,0x50,0x4e,0x47]), ""));
});

test("derives visible headline and takeaway copy for legacy posts", () => {
  const copy = deriveImageCopy("A simple habit can improve your focus. Small changes are easier to maintain every day.", "Daily habits");
  assert.ok(copy.headline.includes("A simple habit can improve your focus"));
  assert.ok(copy.takeaway.includes("Small changes are easier to maintain"));
  assert.ok(copy.headline.split(" ").length <= 8);
  assert.ok(copy.takeaway.split(" ").length >= 5 && copy.takeaway.split(" ").length <= 10);
});
