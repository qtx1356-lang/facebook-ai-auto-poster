import { Resvg } from "@cf-wasm/resvg/workerd";

const SIZE = 1024;

export function wrapHeadline(value: string, maxChars = 27, maxLines = 3): string[] {
  const words = String(value || "").replace(/[\\u0000-\\u001f]/g, " ").trim().split(/\\s+/).filter(Boolean).slice(0, 10);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? line + " " + word : word;
    if (candidate.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/[.!?…]*$/, "") + "…";
    return kept;
  }
  return lines;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length)));
  }
  return btoa(binary);
}

function imageMime(bytes: Uint8Array): string {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  throw new Error("AI image output is not a supported PNG or JPEG image");
}

export function createSocialImageSvg(baseImage: Uint8Array, headline: string): string {
  const mime = imageMime(baseImage);
  const dataUri = "data:" + mime + ";base64," + toBase64(baseImage);
  const lines = wrapHeadline(headline);
  if (!lines.length) throw new Error("A non-empty image headline is required");
  const headlineSvg = lines.map((line, index) => '<text x="68" y="' + (746 + index * 78) + '" font-family="sans-serif" font-size="68" font-weight="800" fill="#ffffff" letter-spacing="-1.4">' + escapeXml(line) + "</text>").join("");
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + SIZE + '" height="' + SIZE + '" viewBox="0 0 ' + SIZE + " " + SIZE + '">' +
    '<image x="0" y="0" width="' + SIZE + '" height="' + SIZE + '" preserveAspectRatio="xMidYMid slice" href="' + dataUri + '" xlink:href="' + dataUri + '"/>' +
    '<rect x="0" y="0" width="' + SIZE + '" height="132" fill="#081226" opacity=".30"/>' +
    '<rect x="48" y="42" width="250" height="62" rx="31" fill="#ffffff" opacity=".94"/>' +
    '<path d="M82 58 L91 76 L109 81 L91 87 L82 105 L74 87 L56 81 L74 76 Z" fill="#f59e0b"/>' +
    '<text x="126" y="83" font-family="sans-serif" font-size="27" font-weight="800" letter-spacing="1.2" fill="#10213d">TRENDSPARK</text>' +
    '<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071326" stop-opacity="0"/><stop offset=".18" stop-color="#071326" stop-opacity=".62"/><stop offset="1" stop-color="#071326" stop-opacity=".97"/></linearGradient></defs>' +
    '<rect x="0" y="520" width="' + SIZE + '" height="504" fill="url(#shade)"/>' +
    '<rect x="68" y="650" width="112" height="7" rx="3.5" fill="#fbbf24"/>' +
    '<text x="68" y="704" font-family="sans-serif" font-size="24" font-weight="700" letter-spacing="3" fill="#fcd34d">WHAT\'S TRENDING</text>' +
    headlineSvg +
    '<text x="68" y="978" font-family="sans-serif" font-size="19" font-weight="600" letter-spacing="2.5" fill="#e2e8f0" opacity=".9">THE WORLD, IN A MOMENT</text>' +
    "</svg>";
}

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
