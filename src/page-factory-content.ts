export type PageFactorySource = { title: string; url: string; source: string; publisherUrl: string; publishedAt: string };

const BLOCKED = /\b(suicide|self[- ]?harm|rape|murder|mass shooting|terror(?:ism|ist)?|bombing|explosion|fatal|killed|death toll|earthquake|flood|cyclone|tornado|hurricane|wildfire|tsunami|war crime|hostage|child abuse)\b/i;

function decodeXml(value: string): string {
  return value.replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)));
}

function field(xml: string, tag: string): string {
  const match = xml.match(new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/" + tag + ">", "i"));
  return match ? decodeXml(match[1].trim()) : "";
}

export function parsePageFactorySources(xml: string, now = new Date()): PageFactorySource[] {
  if (typeof xml !== "string" || xml.length > 2_000_000) throw new Error("Research feed is empty or exceeds the size limit");
  const output: PageFactorySource[] = [];
  const seen = new Set<string>();
  for (const match of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)) {
    const title = field(match[1], "title").replace(/\s+/g, " ").trim();
    const url = field(match[1], "link").trim();
    const sourceTag = match[1].match(/<source\s+[^>]*url=["']([^"']+)["'][^>]*>([\s\S]*?)<\/source>/i);
    const source = (sourceTag ? decodeXml(sourceTag[2]) : field(match[1], "source")).replace(/\s+/g, " ").trim().slice(0, 100);
    const publisherUrl = sourceTag ? decodeXml(sourceTag[1]).trim() : url;
    const publishedAt = field(match[1], "pubDate").trim();
    const timestamp = Date.parse(publishedAt);
    if (!title || title.length > 240 || !url || !publishedAt || !Number.isFinite(timestamp)) continue;
    if (timestamp > now.getTime() + 60 * 60 * 1000 || now.getTime() - timestamp > 14 * 86400000) continue;
    if (BLOCKED.test(title)) continue;
    let parsed: URL;
    try { parsed = new URL(url); } catch { continue; }
    if (parsed.protocol !== "https:" || !parsed.hostname || parsed.username || parsed.password) continue;
    let publisher: URL;
    try { publisher = new URL(publisherUrl); } catch { publisher = parsed; }
    if (publisher.protocol !== "https:" || !publisher.hostname || publisher.username || publisher.password) publisher = parsed;
    const key = title.toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (seen.has(key)) continue;
    seen.add(key);
    output.push({ title, url: parsed.toString(), source, publisherUrl: publisher.origin, publishedAt: new Date(timestamp).toISOString() });
  }
  return output.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, 20);
}

export function selectPageFactorySources(sources: PageFactorySource[], recentTitles: string[] = [], limit = 4): PageFactorySource[] {
  const recent = new Set(recentTitles.map(value => value.toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim()));
  const selected: PageFactorySource[] = [];
  const domains = new Set<string>();
  for (const source of sources) {
    const key = source.title.toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const domain = new URL(source.publisherUrl || source.url).hostname.replace(/^www\./, "");
    if (recent.has(key) || domains.has(domain)) continue;
    selected.push(source);
    domains.add(domain);
    if (selected.length >= Math.max(1, Math.min(6, limit))) break;
  }
  return selected;
}

export type GeneratedPageFactoryPost = {
  caption: string;
  headline: string;
  takeaway: string;
  imagePrompt: string;
};

export function validateGeneratedPageFactoryPost(value: unknown): GeneratedPageFactoryPost {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Content model did not return a JSON object");
  const item = value as Record<string, unknown>;
  const caption = String(item.caption || "").trim();
  const headline = String(item.image_headline || "").trim();
  const takeaway = String(item.image_takeaway || "").trim();
  const imagePrompt = String(item.image_prompt || "").trim();
  const headlineWords = headline.split(/\s+/).filter(Boolean).length;
  const takeawayWords = takeaway.split(/\s+/).filter(Boolean).length;
  if (caption.length < 140 || caption.length > 600) throw new Error("Generated caption must be 140–600 characters");
  if (headline.length < 8 || headline.length > 65 || headlineWords < 4 || headlineWords > 8) throw new Error("Image headline must contain 4–8 words and fit within 65 characters");
  if (takeaway.length < 18 || takeaway.length > 75 || takeawayWords < 5 || takeawayWords > 11) throw new Error("Image takeaway must contain 5–11 words and fit within 75 characters");
  if (imagePrompt.length < 30 || imagePrompt.length > 650) throw new Error("Image prompt must be 30–650 characters");
  if (/\b(fake statistic|guaranteed profit|cure|diagnos(?:e|is)|vote for|breaking:|confirmed dead)\b/i.test(caption)) throw new Error("Generated caption contains a disallowed high-risk claim");
  return { caption, headline, takeaway, imagePrompt };
}

export async function researchPageFactorySources(nicheName: string, fetcher: typeof fetch = fetch, now = new Date(), recentTitles: string[] = []) {
  const query = '"' + nicheName.trim().slice(0, 100) + '"';
  const url = new URL("https://news.google.com/rss/search");
  url.searchParams.set("q", query);
  url.searchParams.set("hl", "en-US");
  url.searchParams.set("gl", "US");
  url.searchParams.set("ceid", "US:en");
  const response = await fetcher(url.toString(), {
    headers: { "accept": "application/rss+xml, application/xml, text/xml", "user-agent": "Mozilla/5.0 (compatible; PageFactory/1.0)" },
  });
  if (!response.ok) throw new Error("Niche research feed returned HTTP " + response.status);
  const xml = await response.text();
  return selectPageFactorySources(parsePageFactorySources(xml, now), recentTitles);
}
