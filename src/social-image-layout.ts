const SIZE = 1024;
const TRENDSPARK_LOGO_JPEG_BASE64 = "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";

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
    if (candidate.length > maxChars && line) { lines.push(line); line = word; }
    else line = candidate;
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
  for (let offset = 0; offset < bytes.length; offset += chunkSize) binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length)));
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
  const logoUri = "data:image/jpeg;base64," + TRENDSPARK_LOGO_JPEG_BASE64;
  const lines = wrapHeadline(headline);
  const takeawayLines = wrapTakeaway(takeaway);
  const captionLines = wrapCaption(caption);
  if (!lines.length) throw new Error("A non-empty headline is required");
  if (!takeawayLines.length) throw new Error("A non-empty takeaway is required");
  const headlineSvg = lines.map((line, index) => '<text x="68" y="' + (720 + index * 68) + '" font-family="Inter, sans-serif" font-size="61" font-weight="800" fill="#ffffff" letter-spacing="-1.2">' + escapeXml(line) + "</text>").join("");
  const takeawaySvg = takeawayLines.map((line, index) => '<text x="94" y="' + (902 + index * 38) + '" font-family="Inter, sans-serif" font-size="29" font-weight="700" fill="#ffffff">' + escapeXml(line) + "</text>").join("");
  const captionSvg = captionLines.map((line, index) => '<text x="220" y="' + (151 + index * 35) + '" font-family="Inter, sans-serif" font-size="27" font-weight="700" fill="#ffffff">' + escapeXml(line) + "</text>").join("");
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + SIZE + '" height="' + SIZE + '" viewBox="0 0 ' + SIZE + " " + SIZE + '">' +
    '<image x="0" y="0" width="' + SIZE + '" height="' + SIZE + '" preserveAspectRatio="xMidYMid slice" href="' + dataUri + '" xlink:href="' + dataUri + '"/>' +
    '<rect x="0" y="0" width="' + SIZE + '" height="270" fill="#081226" opacity=".72"/>' +
    '<image x="38" y="18" width="158" height="158" preserveAspectRatio="xMidYMid meet" href="' + logoUri + '" xlink:href="' + logoUri + '"/>' +
    '<text x="220" y="88" font-family="Inter, sans-serif" font-size="18" font-weight="900" letter-spacing="2.2" fill="#fcd34d">THE QUICK TAKE</text>' + captionSvg +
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
