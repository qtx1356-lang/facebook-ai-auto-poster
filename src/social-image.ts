import { Resvg } from "@cf-wasm/resvg/workerd";
import interBold from "@fontsource/inter/files/inter-latin-700-normal.woff2";
import { createSocialImageSvg } from "./social-image-layout.js";

const SIZE = 1024;

export { createSocialImageSvg, wrapHeadline } from "./social-image-layout.js";

export async function composeSocialImage(baseImage: Uint8Array, headline: string, takeaway = "A simple idea worth understanding and sharing", caption = "A quick look at the idea behind this trend."): Promise<Uint8Array> {
  const svg = createSocialImageSvg(baseImage, headline, takeaway, caption);
  const fontBuffer = new Uint8Array(interBold);
  const resvg = await Resvg.async(svg, {
    fitTo: { mode: "width", value: SIZE },
    font: {
      fontBuffers: [fontBuffer],
      defaultFontFamily: "Inter",
      sansSerifFamily: "Inter",
    },
  });
  try {
    const rendered = resvg.render();
    try {
      return new Uint8Array(rendered.asPng());
    } finally {
      rendered.free();
    }
  } finally {
    resvg.free();
  }
}
