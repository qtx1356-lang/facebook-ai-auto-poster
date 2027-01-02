import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/index.ts", import.meta.url), "utf8");

test("dedicated TrendSpark Facebook connection route is isolated and uncached", () => {
  const route = source.match(/if\(path===\"\/trendspark-fb-connect\"[\s\S]*?\n  if\(/)?.[0] || "";
  assert.ok(route, "dedicated connection route exists");
  assert.match(route, /connectionPage\(!!session\)/);
  assert.match(route, /cache-control/);
  assert.match(route, /no-store, max-age=0, must-revalidate/);
  assert.match(route, /pragma/);
  assert.match(route, /x-trendspark-page/);
  assert.match(source, /<title>TrendSpark · Facebook connection<\/title>/);
  assert.match(source, /action=\"\/api\/auth\/request-link\"/);
  assert.match(source, /href=\"\/auth\/facebook\/start\"/);
  assert.doesNotMatch(route, /dashboard|app\.js|iframe/i);
});

test("legacy connection aliases route to the standalone connection page", () => {
  assert.match(source, /path===\"\/connect\"\|\|path===\"\/connect\/\"\|\|path===\"\/facebook-connect\"\|\|path===\"\/\\"/);
  assert.match(source, /return connectionPage\(!!session\)/);
});
