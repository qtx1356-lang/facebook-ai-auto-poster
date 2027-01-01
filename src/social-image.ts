import { Resvg } from "@cf-wasm/resvg/workerd";
import { createSocialImageSvg } from "./social-image-layout.js";

const SIZE = 1024;

export { createSocialImageSvg, wrapHeadline } from "./social-image-layout.js";

export async function composeSocialImage(baseImage: Uint8Array, headline: string): Promise<Uint8Array> {
  const svg = createSocialImageSvg(baseImage, headline);
  const resvg = await Resvg.async(svg, { fitTo: { mode: "width", value: SIZE } });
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
