const SIZE = 1024;

export function wrapHeadline(value: string, maxChars = 30, maxLines = 2): string[] {
  const words = String(value || "").replace(/[\u0000-\u001f]/g, " ").trim().split(/\s+/).filter(Boolean).slice(0, 8);
  return wrapWords(words, maxChars, maxLines);
}

export function wrapTakeaway(value: string, maxChars = 42, maxLines = 2): string[] {
  const words = String(value || "").replace(/[\u0000-\u001f]/g, " ").trim().split(/\s+/).filter(Boolean).slice(0, 12);
  return wrapWords(words, maxChars, maxLines);
}

export function wrapCaption(value: string, maxChars = 58, maxLines = 2): string[] {
  const words = String(value || "").replace(/[\u0000-\u001f]/g, " ").trim().split(/\s+/).filter(Boolean).slice(0, 16);
  return wrapWords(words, maxChars, maxLines);
}

function wrapWords(words: string[], maxChars: number, maxLines: number): string[] {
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

export function deriveImageCopy(caption: string, topic = "A useful idea"): { headline: string; takeaway: string } {
  const clean = (value: string) => String(value || "").replace(/https?:\/\/\S+/g, "").replace(/#[A-Za-z0-9_-]+/g, "").replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
  const sentences = clean(caption).split(/(?<=[.!?])\s+/).filter(Boolean);
  const first = (sentences[0] || clean(topic)).replace(/[.!?]+$/g, "").trim();
  let headlineWords = first.split(/\s+/).filter(Boolean);
  if (headlineWords.length < 4) headlineWords = clean(topic).split(/\s+/).filter(Boolean).concat(headlineWords);
  const headline = headlineWords.slice(0, 8).join(" ").replace(/^[a-z]/, c => c.toUpperCase());
  let takeawayWords = (sentences.slice(1).join(" ") || clean(caption).split(/\s+/).slice(5).join(" ")).replace(/[.!?]+$/g, "").split(/\s+/).filter(Boolean);
  if (takeawayWords.length < 5) takeawayWords = "A useful point worth remembering and sharing".split(/\s+/);
  return { headline: headline || "A useful idea worth sharing", takeaway: takeawayWords.slice(0, 10).join(" ") };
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

export function createSocialImageSvg(baseImage: Uint8Array, headline: string, takeaway = "A simple idea worth understanding and sharing", caption = "A quick look at the idea behind this trend."): string {
  const mime = imageMime(baseImage);
  const dataUri = "data:" + mime + ";base64," + toBase64(baseImage);
  const lines = wrapHeadline(headline);
  const takeawayLines = wrapTakeaway(takeaway);
  const captionLines = wrapCaption(caption);
  if (!lines.length) throw new Error("A non-empty headline is required");
  if (!takeawayLines.length) throw new Error("A non-empty takeaway is required");
  const headlineSvg = lines.map((line, index) => '<text x="68" y="' + (720 + index * 68) + '" font-family="Inter, sans-serif" font-size="61" font-weight="800" fill="#ffffff" letter-spacing="-1.2">' + escapeXml(line) + "</text>").join("");
  const takeawaySvg = takeawayLines.map((line, index) => '<text x="94" y="' + (902 + index * 38) + '" font-family="Inter, sans-serif" font-size="29" font-weight="700" fill="#ffffff">' + escapeXml(line) + "</text>").join("");
  const captionSvg = captionLines.map((line, index) => '<text x="68" y="' + (196 + index * 34) + '" font-family="Inter, sans-serif" font-size="27" font-weight="700" fill="#ffffff">' + escapeXml(line) + "</text>").join("");
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + SIZE + '" height="' + SIZE + '" viewBox="0 0 ' + SIZE + " " + SIZE + '">' +
    '<image x="0" y="0" width="' + SIZE + '" height="' + SIZE + '" preserveAspectRatio="xMidYMid slice" href="' + dataUri + '" xlink:href="' + dataUri + '"/>' +
    '<rect x="0" y="0" width="' + SIZE + '" height="270" fill="#081226" opacity=".62"/>' +
    '<circle cx="82" cy="78" r="37" fill="#0b1b3b" stroke="#e8b84a" stroke-width="3"/>' +
    '<circle cx="82" cy="78" r="29" fill="none" stroke="#d8a93c" stroke-width="1.5" opacity=".85"/>' +
    '<path d="M54 78 H110 M82 50 C68 61 68 95 82 106 M82 50 C96 61 96 95 82 106 M59 64 Q82 78 105 64 M59 92 Q82 78 105 92" fill="none" stroke="#d8a93c" stroke-width="1.4" opacity=".7"/>' +
    '<circle cx="59" cy="64" r="2.5" fill="#f4c75e"/><circle cx="105" cy="64" r="2.5" fill="#f4c75e"/><circle cx="59" cy="92" r="2.5" fill="#f4c75e"/><circle cx="105" cy="92" r="2.5" fill="#f4c75e"/>' +
    '<text x="60" y="87" font-family="Inter, sans-serif" font-size="23" font-weight="900" letter-spacing="-1" fill="#ffffff">TS</text>' +
    '<path d="M91 53 L83 72 L92 72 L86 94 L104 67 L94 67 L100 53 Z" fill="#f6c453" stroke="#0b1b3b" stroke-width="1"/>' +
    '<text x="132" y="78" font-family="Inter, sans-serif" font-size="29" font-weight="900" letter-spacing="-.7" fill="#ffffff">Trend</text>' +
    '<path d="M218 53 L209 76 L220 76 L214 98 L235 67 L223 67 L229 53 Z" fill="#f6c453" stroke="#0b1b3b" stroke-width="1"/>' +
    '<text x="239" y="78" font-family="Inter, sans-serif" font-size="29" font-weight="900" letter-spacing="-.7" fill="#ffffff">Spark</text>' +
    '<text x="134" y="105" font-family="Inter, sans-serif" font-size="11.5" font-weight="800" letter-spacing="1.05" fill="#f6c453">WHAT’S TRENDING. WHAT MATTERS.</text>' +
    '<text x="134" y="127" font-family="Inter, sans-serif" font-size="10.5" font-weight="800" letter-spacing=".8" fill="#ffffff">VIRAL • DISCOVER • EXPLORE</text>' +
    '<text x="68" y="157" font-family="Inter, sans-serif" font-size="18" font-weight="800" letter-spacing="2.2" fill="#fcd34d">THE QUICK TAKE</text>' + captionSvg +
    '<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071326" stop-opacity="0"/><stop offset=".18" stop-color="#071326" stop-opacity=".62"/><stop offset="1" stop-color="#071326" stop-opacity=".97"/></linearGradient></defs>' +
    '<rect x="0" y="570" width="' + SIZE + '" height="454" fill="url(#shade)"/>' +
    '<rect x="68" y="632" width="10" height="10" rx="5" fill="#fbbf24"/>' +
    '<text x="94" y="644" font-family="Inter, sans-serif" font-size="23" font-weight="700" letter-spacing="2.5" fill="#fcd34d">QUICK EXPLAINER</text>' +
    headlineSvg +
    '<rect x="68" y="838" width="888" height="112" rx="22" fill="#ffffff" opacity=".16" stroke="#ffffff" stroke-opacity=".42"/>' +
    '<text x="94" y="875" font-family="Inter, sans-serif" font-size="17" font-weight="800" letter-spacing="2.2" fill="#fcd34d">WHY IT MATTERS</text>' +
    takeawaySvg +
    '<text x="68" y="990" font-family="Inter, sans-serif" font-size="17" font-weight="600" letter-spacing="2.2" fill="#e2e8f0" opacity=".9">THE WORLD, IN A MOMENT</text>' +
    "</svg>";
}
