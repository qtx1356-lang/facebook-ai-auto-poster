import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/index.ts", import.meta.url), "utf8");
const migration = await readFile(new URL("../migrations/0007_reel_posts.sql", import.meta.url), "utf8");

test("Reels use a separate table and private storage prefix", () => {
  assert.match(migration, /CREATE TABLE IF NOT EXISTS reel_posts/);
  assert.match(migration, /video_key TEXT NOT NULL UNIQUE/);
  assert.match(source, /INSERT INTO reel_posts/);
  assert.match(source, /"reels\/"\+id\+"\.mp4"/);
});

test("Reel generation is explicit and isolated from image schedule tables", () => {
  assert.match(source, /path==="\/api\/reels\/generate"/);
  assert.match(source, /env\.AI\.run\("pruna\/p-video"/);
  assert.match(source, /draft:false/);\n  assert.match(source, /save_audio:true/);
  assert.match(source, /Reels are stored separately and do not use or change the six-image-post schedule/);
  assert.doesNotMatch(migration, /ALTER TABLE posts|UPDATE posts|CREATE TRIGGER/i);
});

test("Reel previews are served only from the reels object prefix", () => {
  assert.match(source, /key\.startsWith\("reels\/"\)/);
  assert.match(source, /content-type":"video\/mp4"/);
});
