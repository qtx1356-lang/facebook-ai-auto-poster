const STOP_WORDS = new Set([
  "about","after","again","also","because","before","being","could","from","have","into",
  "just","more","most","only","other","over","same","some","such","than","that","their",
  "them","then","there","these","they","this","those","through","under","very","what",
  "when","where","which","while","with","would","your","you","the","and","for","are",
  "but","not","our","out","can","how","its","it's","was","were","will","who","why"
]);

function tokens(value: string): Set<string> {
  return new Set(
    String(value || "")
      .normalize("NFKC")
      .toLocaleLowerCase()
      .replace(/https?:\/\/\S+/gu, " ")
      .replace(/#[\p{L}\p{N}_]+/gu, " ")
      .match(/[\p{L}\p{N}]{2,}/gu)
      ?.filter(token => !STOP_WORDS.has(token)) || []
  );
}

/**
 * Conservative copy-similarity guard. It ignores hashtags and common English
 * words so localization tags do not hide repeated captions. This is a feed
 * quality heuristic, not a semantic plagiarism detector.
 */
export function isNearDuplicateCaption(candidate: string, recent: string[], threshold = 0.78): boolean {
  const current = tokens(candidate);
  if (!current.size) return false;

  for (const previous of recent) {
    const other = tokens(previous);
    if (!other.size) continue;
    let intersection = 0;
    for (const token of current) if (other.has(token)) intersection++;
    const union = current.size + other.size - intersection;
    const jaccard = union ? intersection / union : 0;
    const containment = intersection / Math.min(current.size, other.size);
    if (jaccard >= threshold || (Math.min(current.size, other.size) >= 8 && containment >= 0.92)) return true;
  }
  return false;
}
