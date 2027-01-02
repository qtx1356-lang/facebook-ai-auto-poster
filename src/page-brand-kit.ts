export type PageBrandKit = {
  nicheKey: string;
  nicheName: string;
  brandName: string;
  tagline: string;
  visualStyle: string;
  brandColors: string[];
  logoObjectKey: string;
  coverObjectKey: string;
  logoPrompt: string;
  coverPrompt: string;
};

const SAFE_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PALETTES = [
  ["#123B32", "#E6B85C", "#F4F0E6", "#263238"],
  ["#183153", "#F2A65A", "#F7F3EA", "#34495E"],
  ["#512D38", "#D9A441", "#F6EEE8", "#29212A"],
  ["#2E4057", "#66A182", "#F1F5F2", "#18212B"],
  ["#3C2F5B", "#E07A5F", "#F5F0E8", "#282238"],
  ["#344E41", "#A3B18A", "#DAD7CD", "#1B263B"],
] as const;
const STYLE_DIRECTIONS = [
  "modern editorial illustration with clean geometric forms",
  "warm handcrafted illustration with subtle paper texture",
  "bold minimal vector design with strong silhouette",
  "premium magazine-inspired illustration with restrained detail",
  "friendly contemporary flat illustration with rounded forms",
] as const;
const TAGLINES = [
  "Fresh ideas for everyday inspiration",
  "Practical ideas, thoughtfully shared",
  "A brighter perspective on what matters",
  "Useful knowledge for curious minds",
  "Discover more. Make it meaningful.",
] as const;

function hash(value: string): number {
  let result = 2166136261;
  for (let i = 0; i < value.length; i++) {
    result ^= value.charCodeAt(i);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}
function titleCase(value: string): string {
  return value.split(/\s+/).filter(Boolean).map(word => word[0].toUpperCase() + word.slice(1)).join(" ");
}
function clean(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

/**
 * Produces a deterministic, niche-specific creative brief. Asset paths are
 * scoped to the eventual Facebook Page ID; prompts explicitly forbid copying
 * existing brands, logos, watermarks, or embedded text.
 */
export function createPageBrandKit(nicheKey: string, nicheName: string, pageId: string): PageBrandKit {
  const key = clean(nicheKey).toLowerCase();
  const niche = clean(nicheName);
  const id = clean(pageId);
  if (!SAFE_KEY.test(key)) throw new Error("Niche key must be a lowercase hyphenated identifier");
  if (!niche || niche.length > 80) throw new Error("Niche name must be 1–80 characters");
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) throw new Error("Invalid Facebook Page ID");
  const seed = hash(key);
  const palette = PALETTES[seed % PALETTES.length];
  const style = STYLE_DIRECTIONS[(seed >>> 3) % STYLE_DIRECTIONS.length];
  const tagline = TAGLINES[(seed >>> 6) % TAGLINES.length];
  const brandName = titleCase(niche) + " " + ["Collective", "Journal", "Studio", "Compass", "Daily"][(seed >>> 9) % 5];
  const colors = [...palette];
  const identity = "Brand identity for " + brandName + ", a Facebook Page about " + niche + ".";
  const logoPrompt = identity + " Create a distinctive, simple, legible-at-small-size icon mark. Use " + style + ". Color palette: " + colors.join(", ") + ". Use one central visual metaphor relevant to the niche. No words, letters, initials, existing trademarks, copied logos, watermarks, mockup scenes, or borders. Square composition, centered, high contrast, clean silhouette.";
  const coverPrompt = identity + " Create a wide Facebook cover illustration that visually communicates " + niche + ". Use " + style + " and the same palette: " + colors.join(", ") + ". Leave calm negative space near the center for Facebook interface overlays. No words, letters, logos, watermarks, people resembling public figures, or copied copyrighted characters. Wide 16:9 composition.";
  return {
    nicheKey: key, nicheName: niche, brandName, tagline,
    visualStyle: style, brandColors: colors,
    logoObjectKey: "page-brands/" + id + "/logo.png",
    coverObjectKey: "page-brands/" + id + "/cover.png",
    logoPrompt, coverPrompt,
  };
}
