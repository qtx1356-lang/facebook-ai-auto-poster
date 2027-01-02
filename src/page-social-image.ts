import { Resvg } from "@cf-wasm/resvg/workerd";
import interBold from "@fontsource/inter/files/inter-latin-700-normal.woff2";
import { createPageSocialImageSvg } from "./page-social-image-layout.js";

export { createPageSocialImageSvg } from "./page-social-image-layout.js";

export async function composePageSocialImage(
  background: Uint8Array, logo: Uint8Array, brandName: string, palette: string[],
  headline: string, takeaway: string, caption: string,
): Promise<Uint8Array> {
  const svg = createPageSocialImageSvg(background, logo, brandName, palette, headline, takeaway, caption);
  const renderer = await Resvg.async(svg, {
    fitTo: { mode: "width", value: 1024 },
    font: { fontBuffers: [new Uint8Array(interBold)], defaultFontFamily: "Inter", sansSerifFamily: "Inter" },
  });
  try {
    const rendered = renderer.render();
    try { return new Uint8Array(rendered.asPng()); }
    finally { rendered.free(); }
  } finally { renderer.free(); }
}
