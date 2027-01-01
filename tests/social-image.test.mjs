import test from "node:test";
import assert from "node:assert/strict";
import { createSocialImageSvg, wrapHeadline } from "../src/social-image-layout.ts";
import { readFile } from "node:fs/promises";
import { Resvg } from "@cf-wasm/resvg/workerd";

test("wraps image headlines into readable lines and caps at three", () => {
  assert.deepEqual(wrapHeadline("The World Is Watching This Major Technology Breakthrough"), [
    "The World Is Watching This",
    "Major Technology",
    "Breakthrough"
  ]);
  assert.equal(wrapHeadline("International technological breakthroughs create exciting opportunities for communities across continents today").length, 3);
});

test("renders a branded SVG overlay and escapes headline markup", () => {
  const pngHeader = new Uint8Array([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0x00]);
  const svg = createSocialImageSvg(pngHeader, "New AI <Tools> & Big Ideas");
  assert.match(svg, /TRENDSPARK/);
  assert.match(svg, /WHAT'S TRENDING/);
  assert.match(svg, /New AI &lt;Tools&gt; &amp; Big Ideas/);
  assert.match(svg, /data:image\/png;base64,/);
});

test("rejects empty headlines and unsupported source image formats", () => {
  assert.throws(() => createSocialImageSvg(new Uint8Array([1,2,3]), "A valid headline here"));
  assert.throws(() => createSocialImageSvg(new Uint8Array([0x89,0x50,0x4e,0x47]), ""));
});

test("bundled Inter WOFF2 font produces visible headline glyphs in the Worker renderer", async () => {
  const imageBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lZsAAAAASUVORK5CYII=";
  const image = Uint8Array.from(Buffer.from(imageBase64, "base64"));
  const font = new Uint8Array(await readFile(new URL("../node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2", import.meta.url)));
  const svg = createSocialImageSvg(image, "Global Story Headline Is Here");
  const resvg = await Resvg.async(svg, {
    fitTo: { mode: "width", value: 1024 },
    font: { fontBuffers: [font], defaultFontFamily: "Inter", sansSerifFamily: "Inter" }
  });
  try {
    const rendered = resvg.render();
    try {
      let visibleWhitePixels = 0;
      const pixels = rendered.pixels;
      for (let y = 720; y < 950; y++) {
        for (let x = 50; x < 970; x++) {
          const offset = (y * rendered.width + x) * 4;
          if (pixels[offset] > 230 && pixels[offset + 1] > 230 && pixels[offset + 2] > 230 && pixels[offset + 3] > 240) visibleWhitePixels++;
        }
      }
      assert.ok(visibleWhitePixels > 100, "headline text should be rasterized, not silently omitted");
    } finally {
      rendered.free();
    }
  } finally {
    resvg.free();
  }
});
