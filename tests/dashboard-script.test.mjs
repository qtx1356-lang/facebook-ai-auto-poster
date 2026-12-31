import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("embedded dashboard JavaScript parses without syntax errors", async () => {
  const source = await readFile(new URL("../src/index.ts", import.meta.url), "utf8");
  const startTag = "<script>\n";
  const endTag = "\n</script>";
  const start = source.indexOf(startTag);
  const end = source.indexOf(endTag, start + startTag.length);
  assert.notEqual(start, -1, "dashboard script opening tag exists");
  assert.notEqual(end, -1, "dashboard script closing tag exists");
  const script = source.slice(start + startTag.length, end);
  assert.doesNotThrow(() => new Function(script));
  assert.equal(script.includes("\\\\n"), false, "dashboard must not contain literal escaped line separators");
});
