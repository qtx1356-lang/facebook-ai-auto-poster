export type NicheCandidate = {
  key: string;
  name: string;
  demandScore: number;
  competitionScore: number;
  monetizationScore: number;
  contentDepthScore: number;
  evidenceSources: string[];
  marketSignals: string[];
};

export type NicheHistoryEntry = {
  nicheKey: string;
  cycleMonth: string;
};

export type MonthlyNicheSelection = {
  cycleMonth: string;
  nicheKey: string;
  nicheName: string;
  score: number;
  evidenceSources: string[];
  marketSignals: string[];
};

const KEY_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const scoreFields = ["demandScore", "competitionScore", "monetizationScore", "contentDepthScore"] as const;

function monthOrdinal(value: string): number {
  if (!MONTH_PATTERN.test(value)) throw new Error("Cycle month must use YYYY-MM format");
  const [year, month] = value.split("-").map(Number);
  return year * 12 + month - 1;
}

function validScore(value: number): boolean {
  return Number.isFinite(value) && value >= 0 && value <= 100;
}

/** Scores a niche from 0–100; lower competition is better. */
export function scoreNiche(candidate: NicheCandidate): number {
  for (const field of scoreFields) {
    if (!validScore(candidate[field])) throw new Error(field + " must be between 0 and 100");
  }
  const demand = candidate.demandScore * 0.35;
  const competition = (100 - candidate.competitionScore) * 0.2;
  const monetization = candidate.monetizationScore * 0.25;
  const depth = candidate.contentDepthScore * 0.2;
  return Math.round((demand + competition + monetization + depth) * 100) / 100;
}

/**
 * Selects one evidence-backed niche for a monthly cycle. A niche used in the
 * preceding 12 months is excluded so each new Page has a distinct subject.
 */
export function selectMonthlyNiche(
  cycleMonth: string,
  candidates: NicheCandidate[],
  history: NicheHistoryEntry[],
): MonthlyNicheSelection {
  const current = monthOrdinal(cycleMonth);
  const recentKeys = new Set(
    history
      .filter((entry) => {
        const age = current - monthOrdinal(entry.cycleMonth);
        return age >= 0 && age < 12;
      })
      .map((entry) => entry.nicheKey.trim().toLowerCase()),
  );

  const eligible = candidates
    .map((candidate) => {
      const key = String(candidate.key || "").trim().toLowerCase();
      const name = String(candidate.name || "").trim();
      if (!KEY_PATTERN.test(key)) throw new Error("Niche key must be a lowercase hyphenated identifier");
      if (!name || name.length > 80) throw new Error("Niche name must be 1–80 characters");
      if (!Array.isArray(candidate.evidenceSources) || candidate.evidenceSources.length < 2) return null;
      if (!Array.isArray(candidate.marketSignals) || new Set(candidate.marketSignals).size < 2) return null;
      if (recentKeys.has(key)) return null;
      const evidenceSources = [...new Set(candidate.evidenceSources.map((x) => String(x).trim()).filter(Boolean))];
      const marketSignals = [...new Set(candidate.marketSignals.map((x) => String(x).trim()).filter(Boolean))];
      if (evidenceSources.length < 2 || marketSignals.length < 2) return null;
      return {
        cycleMonth,
        nicheKey: key,
        nicheName: name,
        score: scoreNiche(candidate),
        evidenceSources,
        marketSignals,
      };
    })
    .filter((candidate): candidate is MonthlyNicheSelection => candidate !== null)
    .sort((a, b) => b.score - a.score || a.nicheKey.localeCompare(b.nicheKey));

  if (!eligible.length) {
    throw new Error("No eligible new niche has enough independent research evidence");
  }
  return eligible[0];
}
