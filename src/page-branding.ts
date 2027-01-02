export type PageBrandProfile = {
  pageId: string;
  nicheKey: string;
  nicheName: string;
  brandName: string;
  logoObjectKey: string | null;
  coverObjectKey: string | null;
  visualStyle: string;
  brandColors: string[];
};

const SAFE_KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SAFE_OBJECT_KEY = /^[a-zA-Z0-9/_-]+\.(?:png|jpg|jpeg|webp)$/i;

/** Stable, Page-scoped storage paths prevent one niche's logo leaking to another. */
export function pageBrandAssetKey(pageId: string, asset: "logo" | "cover", extension = "png"): string {
  const id = String(pageId || "").trim();
  if (!id || id.length > 128 || /[^a-zA-Z0-9_-]/.test(id)) throw new Error("Invalid Facebook Page ID");
  if (asset !== "logo" && asset !== "cover") throw new Error("Unsupported brand asset");
  const ext = extension.toLowerCase();
  if (!["png", "jpg", "jpeg", "webp"].includes(ext)) throw new Error("Unsupported brand asset format");
  return "page-brands/" + id + "/" + asset + "." + ext;
}

export function validatePageBrandProfile(profile: PageBrandProfile): PageBrandProfile {
  const pageId = String(profile.pageId || "").trim();
  const nicheKey = String(profile.nicheKey || "").trim().toLowerCase();
  const nicheName = String(profile.nicheName || "").trim();
  const brandName = String(profile.brandName || "").trim();
  if (!pageId || pageId.length > 128 || /[^a-zA-Z0-9_-]/.test(pageId)) throw new Error("Invalid Facebook Page ID");
  if (!SAFE_KEY.test(nicheKey)) throw new Error("Niche key must be a lowercase hyphenated identifier");
  if (!nicheName || nicheName.length > 80) throw new Error("Niche name must be 1–80 characters");
  if (!brandName || brandName.length > 80) throw new Error("Brand name must be 1–80 characters");
  for (const key of [profile.logoObjectKey, profile.coverObjectKey]) {
    if (key !== null && (!SAFE_OBJECT_KEY.test(key) || key.includes(".."))) throw new Error("Invalid brand asset storage key");
    if (key !== null && !key.startsWith("page-brands/" + pageId + "/")) throw new Error("Brand assets must belong to the same Facebook Page");
  }
  const colors = Array.isArray(profile.brandColors) ? profile.brandColors : [];
  if (colors.length > 6 || colors.some(color => !/^#[0-9a-f]{6}$/i.test(color))) throw new Error("Brand colors must be up to six hex colors");
  return {
    pageId, nicheKey, nicheName, brandName,
    logoObjectKey: profile.logoObjectKey,
    coverObjectKey: profile.coverObjectKey,
    visualStyle: String(profile.visualStyle || "editorial-cartoon").slice(0, 60),
    brandColors: [...colors],
  };
}
