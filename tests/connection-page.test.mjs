import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.ts";

test("TrendSpark Facebook connection route is standalone and uncached", async () => {
  const response = await worker.fetch(
    new Request("https://facebook-ai-auto-poster.sanjivsinha06.workers.dev/trendspark-fb-connect"),
    {},
  );

  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") || "", /text\/html/i);
  assert.equal(response.headers.get("cache-control"), "no-store, max-age=0, must-revalidate");
  assert.equal(response.headers.get("pragma"), "no-cache");
  assert.equal(response.headers.get("x-trendspark-page"), "facebook-connect-v2");

  const html = await response.text();
  assert.match(html, /TrendSpark · Facebook connection/);
  assert.match(html, /\/api\/auth\/request-link/);
  assert.match(html, /\/auth\/facebook\/start/);
  assert.doesNotMatch(html, /dashboard|app\.js|<iframe/i);
});

test("legacy connection aliases also render the standalone connection page", async () => {
  for (const path of ["/connect", "/connect/", "/facebook-connect", "/"]) {
    const response = await worker.fetch(new Request("https://example.test" + path), {});
    assert.equal(response.status, 200, path);
    assert.match(await response.text(), /TrendSpark · Facebook connection/, path);
  }
});
