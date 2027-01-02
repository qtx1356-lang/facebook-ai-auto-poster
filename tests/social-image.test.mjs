import test from "node:test";
import assert from "node:assert/strict";
import { createSocialImageSvg, wrapHeadline, wrapTakeaway, wrapCaption, deriveImageCopy } from "../src/social-image-layout.ts";

test("wraps image headlines and useful takeaways into readable two-line blocks", () => {
  assert.deepEqual(wrapHeadline("The World Is Watching This Major Technology Breakthrough"), [
    "The World Is Watching This",
    "Major Technology Breakthrough"
  ]);
  assert.equal(wrapHeadline("International technological breakthroughs create exciting opportunities for communities across continents today").length, 2);
  assert.deepEqual(wrapTakeaway("A small daily habit can improve focus and learning"), ["A small daily habit can improve focus and", "learning"]);
  assert.deepEqual(wrapCaption("A small change can make this idea easier to understand and use"), ["A small change can make this idea easier to understand and", "use"]);
});

test("renders a branded SVG overlay and escapes headline markup", () => {
  const pngHeader = new Uint8Array([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0x00]);
  const svg = createSocialImageSvg(pngHeader, "New AI <Tools> & Big Ideas", "One clear idea can change how you work", "A short caption explains why this new idea matters to you.");
  assert.match(svg, />Trend<\/text>/);
  assert.match(svg, />Spark<\/text>/);
  assert.match(svg, /VIRAL • DISCOVER • EXPLORE/);
  assert.match(svg, /WHAT’S TRENDING\. WHAT MATTERS\./);
  assert.match(svg, /<text x="60" y="87"[^>]*>TS<\/text>/);
  assert.match(svg, /fill="#f6c453"/);
  assert.match(svg, /<circle cx="82" cy="78" r="37"/);
  assert.match(svg, /QUICK EXPLAINER/);
  assert.match(svg, /WHY IT MATTERS/);
  assert.match(svg, /THE QUICK TAKE/);
  assert.match(svg, /A short caption explains why this new idea matters to you\./);
  assert.match(svg, /One clear idea can change how you work/);
  assert.match(svg, /New AI &lt;Tools&gt; &amp; Big Ideas/);
  assert.match(svg, /data:image\/png;base64,/);
});

test("rejects empty headlines and unsupported source image formats", () => {
  assert.throws(() => createSocialImageSvg(new Uint8Array([1,2,3]), "A valid headline here"));
  assert.throws(() => createSocialImageSvg(new Uint8Array([0x89,0x50,0x4e,0x47]), ""));
});


test("derives visible headline and takeaway copy for legacy posts", () => {
  const copy = deriveImageCopy("A simple habit can improve your focus. Small changes are easier to maintain every day.", "Daily habits");
  assert.match(copy.headline, /A simple habit can improve your focus/);
  assert.match(copy.takeaway, /Small changes are easier to maintain/);
  assert.ok(copy.headline.split(/\s+/).length <= 8);
  assert.ok(copy.takeaway.split(/\s+/).length >= 5 && copy.takeaway.split(/\s+/).length <= 10);
});
