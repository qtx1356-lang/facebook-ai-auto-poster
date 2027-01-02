function wrapWords(value: string, maxChars: number, maxLines: number, maxWords: number): string[] {
  const words = String(value || "").replace(/[\\u0000-\\u001f]/g, " ").trim().split(/\\s+/).filter(Boolean).slice(0, maxWords);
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
const wrapHeadline = (value: string) => wrapWords(value, 30, 2, 8);
const wrapTakeaway = (value: string) => wrapWords(value, 42, 2, 12);
const wrapCaption = (value: string) => wrapWords(value, 58, 2, 16);

const SIZE = 1024;
function base64(bytes: Uint8Array): string {
  let result = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    result += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 0x8000, bytes.length)));
  }
  return btoa(result);
}
function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function mime(bytes: Uint8Array): string {
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  throw new Error("Unsupported image format");
}
function safeColor(value: string, fallback: string): string {
  return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}
export function createPageSocialImageSvg(
  background: Uint8Array, logo: Uint8Array, brandName: string, palette: string[],
  headline: string, takeaway: string, caption: string,
): string {
  if (background.length < 1024 || logo.length < 256) throw new Error("Page image and logo are required");
  const primary = safeColor(palette[0] || "", "#183153");
  const accent = safeColor(palette[1] || "", "#F2A65A");
  const backgroundUri = "data:" + mime(background) + ";base64," + base64(background);
  const logoUri = "data:" + mime(logo) + ";base64," + base64(logo);
  const titleLines = wrapHeadline(headline);
  const takeawayLines = wrapTakeaway(takeaway);
  const captionLines = wrapCaption(caption);
  const titleSvg = titleLines.map((line, i) => '<text x="68" y="' + (720 + i * 68) + '" font-family="Inter,sans-serif" font-size="61" font-weight="800" fill="#fff">' + escapeXml(line) + "</text>").join("");
  const takeawaySvg = takeawayLines.map((line, i) => '<text x="94" y="' + (902 + i * 38) + '" font-family="Inter,sans-serif" font-size="29" font-weight="700" fill="#fff">' + escapeXml(line) + "</text>").join("");
  const captionSvg = captionLines.map((line, i) => '<text x="220" y="' + (151 + i * 35) + '" font-family="Inter,sans-serif" font-size="27" font-weight="700" fill="#fff">' + escapeXml(line) + "</text>").join("");
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="1024" viewBox="0 0 1024 1024">' +
    '<image x="0" y="0" width="1024" height="1024" preserveAspectRatio="xMidYMid slice" href="' + backgroundUri + '" xlink:href="' + backgroundUri + '"/>' +
    '<rect x="0" y="0" width="1024" height="270" fill="' + primary + '" opacity=".88"/>' +
    '<image x="38" y="18" width="158" height="158" preserveAspectRatio="xMidYMid meet" href="' + logoUri + '" xlink:href="' + logoUri + '"/>' +
    '<text x="220" y="74" font-family="Inter,sans-serif" font-size="27" font-weight="900" fill="#fff">' + escapeXml(brandName.slice(0, 42)) + '</text>' +
    '<text x="220" y="112" font-family="Inter,sans-serif" font-size="18" font-weight="900" letter-spacing="2.2" fill="' + accent + '">THE QUICK TAKE</text>' + captionSvg +
    '<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + primary + '" stop-opacity="0"/><stop offset=".18" stop-color="' + primary + '" stop-opacity=".62"/><stop offset="1" stop-color="' + primary + '" stop-opacity=".97"/></linearGradient></defs>' +
    '<rect x="0" y="570" width="1024" height="454" fill="url(#shade)"/>' +
    '<rect x="68" y="632" width="10" height="10" rx="5" fill="' + accent + '"/>' +
    '<text x="94" y="644" font-family="Inter,sans-serif" font-size="23" font-weight="700" letter-spacing="2.5" fill="' + accent + '">QUICK EXPLAINER</text>' + titleSvg +
    '<rect x="68" y="838" width="888" height="112" rx="22" fill="#fff" opacity=".16" stroke="#fff" stroke-opacity=".42"/>' +
    '<text x="94" y="875" font-family="Inter,sans-serif" font-size="17" font-weight="800" letter-spacing="2.2" fill="' + accent + '">WHY IT MATTERS</text>' + takeawaySvg +
    '<text x="68" y="990" font-family="Inter,sans-serif" font-size="17" font-weight="600" letter-spacing="2.2" fill="#fff" opacity=".9">' + escapeXml(brandName.toUpperCase().slice(0, 48)) + '</text></svg>';
}
