import { selectMonthlyNiche, type NicheCandidate, type NicheHistoryEntry } from "./page-factory.ts";

export type PageFactoryCyclePlan = {
  cycleMonth: string;
  nicheKey: string;
  nicheName: string;
  proposedPageName: string;
  score: number;
  evidenceSources: string[];
  marketSignals: string[];
  status: "awaiting_manual_page";
};

export function buildPageFactoryCyclePlan(
  cycleMonth: string,
  candidates: NicheCandidate[],
  history: NicheHistoryEntry[],
): PageFactoryCyclePlan {
  const selected = selectMonthlyNiche(cycleMonth, candidates, history);
  const suffixes = ["Daily", "Journal", "Collective", "Studio"];
  let hash = 2166136261;
  for (const character of selected.nicheKey) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  const proposedPageName = selected.nicheName + " " + suffixes[(hash >>> 0) % suffixes.length];
  if (proposedPageName.length > 100) throw new Error("Proposed Facebook Page name is too long");
  return {
    cycleMonth: selected.cycleMonth,
    nicheKey: selected.nicheKey,
    nicheName: selected.nicheName,
    proposedPageName,
    score: selected.score,
    evidenceSources: selected.evidenceSources,
    marketSignals: selected.marketSignals,
    status: "awaiting_manual_page",
  };
}
