import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/index.ts", import.meta.url), "utf8");

test("Image publishing uses the image-post pipeline only", () => {
  assert.match(source, /\/photos/);
  assert.match(source, /generateDraftQueue/);
  assert.doesNotMatch(source, /path===\"\/api\/reels\/generate\"/);
  assert.doesNotMatch(source, /pruna\/p-video|\/video_reels/);
});

test("No paid Reel preview endpoint is exposed", () => {
  assert.doesNotMatch(source, /path===\"\/api\/reels\/preview\"/);
  assert.doesNotMatch(source, /key\.startsWith\(\"reels\/\"\)/);
});
