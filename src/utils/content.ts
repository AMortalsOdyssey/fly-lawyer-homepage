import type { CollectionEntry } from "astro:content";

export const CASES_PER_PAGE = 10;
export const INSIGHTS_PER_PAGE = 10;
export const NEWS_PER_PAGE = 10;

export const NEWS_CATEGORIES = [
  "专业建设",
  "公益普法",
  "行业交流",
  "荣誉与认可",
  "人文活动"
] as const;

export const PRACTICE_RELATIONS: Record<string, { cases: string[]; insights: string[] }> = {
  "marriage-litigation": {
    cases: ["divorce-dissipation-unequal-split-2024", "divorce-mediation-banner-2025"],
    insights: [
      "long-separation-divorce-evidence-property-risk-guide",
      "guangzhou-homestead-redevelopment-parents-signed-divorce-guide",
      "guangzhou-divorce-property-check-suihaoban-guide",
      "guangzhou-women-divorce-10-questions",
      "guangzhou-divorce-bank-transactions-marital-property",
      "family-law-judicial-interpretation-2025"
    ]
  },
  "marriage-nonlitigation": {
    cases: ["divorce-mediation-banner-2025"],
    insights: [
      "guangzhou-women-divorce-10-questions",
      "family-law-judicial-interpretation-2025",
      "civil-code-public-lecture-2025"
    ]
  },
  inheritance: {
    cases: [],
    insights: [
      "civil-code-public-lecture-2025",
      "family-law-judicial-interpretation-2025"
    ]
  },
  "cross-border-family": {
    cases: [],
    insights: [
      "guangzhou-divorce-bank-transactions-marital-property",
      "guangzhou-women-divorce-10-questions"
    ]
  },
  "private-wealth": {
    cases: ["divorce-dissipation-unequal-split-2024", "divorce-mediation-banner-2025", "contract-penalty-adjustment"],
    insights: [
      "guangzhou-divorce-bank-transactions-marital-property",
      "guangzhou-divorce-property-check-suihaoban-guide",
      "guangzhou-women-divorce-10-questions"
    ]
  },
  "corporate-counsel": {
    cases: ["contract-penalty-adjustment", "rural-homestead-cooperation-contract"],
    insights: [
      "retirement-age-position-recognition-alb-2024",
      "legal-service-productization-practice"
    ]
  }
};

export function getPracticeRelated(
  practiceId: string,
  allCases: CollectionEntry<"cases">[],
  allInsights: CollectionEntry<"insights">[]
) {
  const rel = PRACTICE_RELATIONS[practiceId] ?? { cases: [], insights: [] };
  const caseMap = new Map(allCases.map((item) => [item.id, item]));
  const insightMap = new Map(allInsights.map((item) => [item.id, item]));
  const relatedCases = rel.cases
    .map((id) => caseMap.get(id))
    .filter((item): item is CollectionEntry<"cases"> => Boolean(item));
  const relatedInsights = rel.insights
    .map((id) => insightMap.get(id))
    .filter((item): item is CollectionEntry<"insights"> => Boolean(item));
  return { relatedCases, relatedInsights };
}

export function getInsightPracticeSlugs(
  insightId: string,
  allPractice: CollectionEntry<"practice">[]
) {
  return allPractice
    .filter((p) => (PRACTICE_RELATIONS[p.id]?.insights ?? []).includes(insightId))
    .slice(0, 2);
}

export function getCasePracticeSlugs(
  caseId: string,
  allPractice: CollectionEntry<"practice">[]
) {
  return allPractice
    .filter((p) => (PRACTICE_RELATIONS[p.id]?.cases ?? []).includes(caseId))
    .slice(0, 2);
}

export function sortCases(items: CollectionEntry<"cases">[]) {
  return [...items].sort((a, b) => a.data.order - b.data.order);
}

export function sortInsights(items: CollectionEntry<"insights">[]) {
  return [...items].sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime()
  );
}

export function sortNews(items: CollectionEntry<"news">[]) {
  return [...items].sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime()
  );
}

export function sortPractice(items: CollectionEntry<"practice">[]) {
  return [...items].sort((a, b) => a.data.order - b.data.order);
}

export function paginate<T>(items: T[], perPage: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  return Array.from({ length: totalPages }, (_, index) => {
    const page = index + 1;
    return {
      page,
      totalPages,
      items: items.slice(index * perPage, page * perPage)
    };
  });
}

export function unique<T>(items: T[]) {
  return Array.from(new Set(items));
}
