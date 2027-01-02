const MARKET_HASHTAGS: Record<string, string> = {
  US: "#USA",
  GB: "#UK",
  CA: "#Canada",
  AU: "#Australia",
  NZ: "#NewZealand",
  DE: "#Deutschland",
  FR: "#France",
  JP: "#日本",
  KR: "#대한민국",
  SG: "#Singapore",
  BR: "#Brasil",
  ZA: "#SouthAfrica"
};

const GENERIC_HASHTAGS = new Set(["#trendingnow", "#viral", "#fyp", "#trending", "#explore"]);

export function addMarketHashtags(caption: string, marketCode: string): string {
  const countryTag = MARKET_HASHTAGS[marketCode.toUpperCase()];
  if (!countryTag) throw new Error("Unsupported TrendSpark target market: " + marketCode);

  const existingTags = [...String(caption || "").matchAll(/#[\\p{L}\\p{N}_]+/gu)].map(match => match[0]);
  const topicTag = existingTags.find(tag =>
    tag.toLowerCase() !== countryTag.toLowerCase() &&
    !GENERIC_HASHTAGS.has(tag.toLowerCase())
  );
  const cleanCaption = String(caption || "")
    .replace(/#[\\p{L}\\p{N}_]+/gu, " ")
    .replace(/\\s+([,.;!?])/g, "$1")
    .replace(/\\s+/g, " ")
    .trim();
  return [cleanCaption, topicTag, countryTag].filter(Boolean).join(" ");
}
