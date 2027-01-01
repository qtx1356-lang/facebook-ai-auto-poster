import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/index.ts", import.meta.url), "utf8");
const migration = await readFile(new URL("../migrations/0008_reel_publish_state.sql", import.meta.url), "utf8");

test("Reel publishing uses the dedicated Meta Page Reels upload flow", () => {
  assert.match(source, /path==="\/api\/reels\/publish"/);
  assert.match(source, /\/video_reels/);
  assert.match(source, /upload_phase:"start"/);
  assert.match(source, /authorization":"OAuth "\+token/);
  assert.match(source, /file_size":String\(bytes\.byteLength\)/);
  assert.match(source, /upload_phase:"finish"/);
  assert.match(source, /video_state:"PUBLISHED"/);
  assert.match(source, /is_ai_generated:"true"/);
});

test("Reel publishing is idempotent and never retries uncertain uploads", () => {
  assert.match(source, /status='publishing'.*status='draft'/);
  assert.match(source, /Verify the Page before any retry/);
  assert.match(source, /processReelStatuses\(env\)/);
});

test("Reel publishing state is stored separately from image posts", () => {
  assert.match(migration, /ALTER TABLE reel_posts ADD COLUMN attempts/);
  assert.match(migration, /ALTER TABLE reel_posts ADD COLUMN scheduled_at/);
  assert.doesNotMatch(migration, /ALTER TABLE posts|UPDATE posts|CREATE TRIGGER/i);
});
