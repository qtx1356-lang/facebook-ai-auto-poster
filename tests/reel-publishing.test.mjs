import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/index.ts", import.meta.url), "utf8");

test("Paid Reel generation and publishing remain excluded from the free image-posting product", () => {
  assert.doesNotMatch(source, /path===\"\/api\/reels\/(?:generate|publish)\"/);
  assert.doesNotMatch(source, /pruna\/p-video|\/video_reels|upload_phase/);
});

test("The existing image-post scheduler does not depend on Reel state", () => {
  assert.match(source, /posts_per_day/);
  assert.match(source, /generateDraftQueue/);
  assert.match(source, /publishDuePosts/);
});
