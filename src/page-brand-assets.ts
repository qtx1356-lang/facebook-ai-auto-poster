import { Resvg } from "@cf-wasm/resvg/workerd";

export type BrandImageAI = {
  run(model: string, input: Record<string, unknown>): Promise<{ image?: string }>;
};

function decodeImage(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  if (bytes.byteLength < 1024 || bytes.byteLength > 10 * 1024 * 1024) {
    throw new Error("Generated brand image size is outside the accepted 1 KB–10 MB range");
  }
  if (!(bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47)) {
    throw new Error("Brand image model must return a PNG image");
  }
  return bytes;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 0x8000, bytes.length)));
  }
  return btoa(binary);
}

/** Generates an original niche-specific logo with Workers AI; no shared logo is used. */
export async function generatePageLogo(ai: BrandImageAI, prompt: string): Promise<Uint8Array> {
  const result = await ai.run("@cf/black-forest-labs/flux-1-schnell", {
    prompt: "Create an original square brand logo icon for a Facebook Page. " + prompt +
      " Make it a clean, distinctive vector-like symbol with a strong silhouette, centered composition, " +
      "high contrast, and legibility at small sizes. No text, letters, initials, words, trademarks, " +
      "watermarks, copied logos, mockups, or border. Output only the artwork.",
    steps: 4,
  });
  if (!result.image) throw new Error("Workers AI returned no logo image");
  return decodeImage(result.image);
}

/** Turns a generated niche artwork into a wide cover without using the TrendSpark logo. */
export async function createPageCover(squareImage: Uint8Array, colors: string[]): Promise<Uint8Array> {
  if (squareImage.byteLength < 1024 || squareImage.byteLength > 10 * 1024 * 1024) {
    throw new Error("Invalid source artwork for Page cover");
  }
  const safeColors = colors.filter(color => /^#[0-9a-f]{6}$/i.test(color)).slice(0, 2);
  const first = safeColors[0] || "#183153";
  const second = safeColors[1] || "#F2A65A";
  const data = "data:image/png;base64," + toBase64(squareImage);
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1640" height="624" viewBox="0 0 1640 624">' +
    '<defs><linearGradient id="wash" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + first + '" stop-opacity=".35"/><stop offset="1" stop-color="' + second + '" stop-opacity=".12"/></linearGradient></defs>' +
    '<image href="' + data + '" x="0" y="0" width="1640" height="624" preserveAspectRatio="xMidYMid slice"/>' +
    '<rect width="1640" height="624" fill="url(#wash)"/>' +
    '</svg>';
  const renderer = await Resvg.async(svg, { fitTo: { mode: "width", value: 1640 } });
  try {
    const rendered = renderer.render();
    try { return new Uint8Array(rendered.asPng()); }
    finally { rendered.free(); }
  } finally { renderer.free(); }
}
