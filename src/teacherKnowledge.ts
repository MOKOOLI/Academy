import { lipidLesson } from "./content/lipidLesson";
import { cumulativeLessonPacks } from "./lessons/cumulativeRetrieval";
import { deepLessonExtensions } from "./lessons/deepLessonExtensions";

export type TeacherEvidenceReference = { label: string; uri?: string };
export type TeacherEvidence = {
  id: string;
  title: string;
  text: string;
  references: TeacherEvidenceReference[];
  contentStatus: "lesson-draft";
  language: "fa" | "en";
};

type LessonSection = {
  id: string;
  titleFa: string;
  titleEn: string;
  body?: string;
  bodyFa?: string;
  bodyEn?: string;
  takeaways?: readonly string[];
  takeawayFa?: string;
  takeawayEn?: string;
};
type LessonSource = {
  chapterId: string;
  titleFa: string;
  titleEn: string;
  sections: readonly LessonSection[];
  references: readonly (string | { readonly label: string; readonly url?: string })[];
};

function deepSectionsFor(chapterId: string): LessonSection[] {
  const extension = deepLessonExtensions[chapterId];
  if (!extension) return [];
  const sections: LessonSection[] = [];
  extension.glossary.forEach((term, index) => sections.push({
    id: `deep-glossary-${index + 1}`, titleFa: term.termFa, titleEn: term.termEn,
    bodyFa: term.definitionFa, bodyEn: term.definitionEn,
  }));
  extension.equations.forEach((equation, index) => sections.push({
    id: `deep-equation-${index + 1}`, titleFa: equation.labelFa, titleEn: equation.labelEn,
    bodyFa: [equation.formula, equation.interpretationFa, equation.assumptionsFa].join("\\n"),
    bodyEn: [equation.formula, equation.interpretationEn, equation.assumptionsEn].join("\\n"),
  }));
  extension.mechanisms.forEach((mechanism, index) => sections.push({
    id: `deep-mechanism-${index + 1}`, titleFa: mechanism.titleFa, titleEn: mechanism.titleEn,
    bodyFa: mechanism.stepsFa.join(" "), bodyEn: mechanism.stepsEn.join(" "),
  }));
  extension.workedExamples.forEach((example, index) => sections.push({
    id: `deep-example-${index + 1}`, titleFa: example.titleFa, titleEn: example.titleEn,
    bodyFa: [example.promptFa, ...example.solutionFa, example.answerFa].join("\\n"),
    bodyEn: [example.promptEn, ...example.solutionEn, example.answerEn].join("\\n"),
  }));
  extension.misconceptions.forEach((item, index) => sections.push({
    id: `deep-misconception-${index + 1}`, titleFa: item.claimFa, titleEn: item.claimEn,
    bodyFa: item.correctionFa, bodyEn: item.correctionEn,
  }));
  sections.push({
    id: "deep-concept-map", titleFa: "نقشه مفهومی و پیوندها", titleEn: "Concept map and relationships",
    bodyFa: [extension.conceptMap.summaryFa, ...extension.conceptMap.linksFa].join(" "),
    bodyEn: [extension.conceptMap.summaryEn, ...extension.conceptMap.linksEn].join(" "),
  });
  return sections;
}

const sources: LessonSource[] = [
  {
    chapterId: lipidLesson.id,
    titleFa: lipidLesson.titleFa,
    titleEn: lipidLesson.titleEn,
    sections: lipidLesson.sections,
    references: lipidLesson.references,
  },
  ...cumulativeLessonPacks.map((lesson) => ({
    chapterId: lesson.chapterId,
    titleFa: lesson.titleFa,
    titleEn: lesson.titleEn,
    sections: [...lesson.sections, ...deepSectionsFor(lesson.chapterId)],
    references: lesson.references,
  })),
];

const stopWords = new Set([
  "the", "and", "for", "with", "from", "that", "this", "what", "when", "does", "how", "why",
  "are", "was", "were", "into", "your", "about", "explain", "describe", "concept",
  "و", "در", "از", "به", "با", "برای", "که", "را", "این", "آن", "چه", "چرا", "چگونه",
  "است", "هست", "شود", "کن", "کنید", "توضیح", "درباره", "مفهوم",
]);

function tokens(value: string): Set<string> {
  return new Set(
    (value.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
      .filter((token) => token.length > 1 && !stopWords.has(token)),
  );
}

function referencesFor(source: LessonSource): TeacherEvidenceReference[] {
  return source.references.slice(0, 4).map((reference) =>
    typeof reference === "string"
      ? { label: reference }
      : { label: reference.label, ...(reference.url ? { uri: reference.url } : {}) },
  );
}

function buildEvidence(language: "fa" | "en"): TeacherEvidence[] {
  return sources.flatMap((source) => source.sections.map((section) => {
    const title = language === "fa" ? section.titleFa : section.titleEn;
    const body = language === "fa"
      ? (section.bodyFa ?? section.body ?? "")
      : (section.bodyEn ?? section.body ?? "");
    const takeaway = language === "fa"
      ? (section.takeawayFa ?? section.takeaways?.join(" ") ?? "")
      : (section.takeawayEn ?? section.takeaways?.join(" ") ?? "");
    return {
      id: `${source.chapterId}:${section.id}`,
      title: `${title} · ${language === "fa" ? source.titleFa : source.titleEn}`,
      text: [body, takeaway].filter(Boolean).join("\n"),
      references: referencesFor(source),
      contentStatus: "lesson-draft" as const,
      language,
    };
  })).filter((item) => item.text.trim().length > 0);
}

/** Returns corpus coverage without exposing or sending lesson text anywhere. */
export function getTeacherEvidenceCoverage(language: "fa" | "en"): { chapterIds: string[]; passageCount: number; deepPassageCount: number } {
  const evidence = buildEvidence(language);
  return {
    chapterIds: [...new Set(evidence.map((item) => item.id.split(":")[0]))].sort(),
    passageCount: evidence.length,
    deepPassageCount: evidence.filter((item) => item.id.includes(":deep-")).length,
  };
}

/** Retrieves only passages already bundled in the app; it performs no network access. */
export function retrieveTeacherEvidence(
  query: string,
  language: "fa" | "en",
  options: { limit?: number; minOverlap?: number } = {},
): TeacherEvidence[] {
  const queryTokens = tokens(query);
  if (!queryTokens.size) return [];
  const limit = options.limit ?? 4;
  const minOverlap = options.minOverlap ?? 2;
  if (!Number.isInteger(limit) || limit < 1 || limit > 8) throw new Error("Evidence limit must be between 1 and 8.");
  if (!Number.isInteger(minOverlap) || minOverlap < 1) throw new Error("Minimum evidence overlap must be a positive integer.");

  // Search both language variants so scientific terms may be entered in English
  // while the interface remains Persian (or vice versa). Return only the chosen UI language.
  const alternateLanguage = language === "fa" ? "en" : "fa";
  const alternateById = new Map(buildEvidence(alternateLanguage).map((item) => [item.id, item] as const));
  return buildEvidence(language)
    .map((item) => {
      const alternate = alternateById.get(item.id);
      const searchableText = [item.title, item.text, alternate?.title, alternate?.text].filter(Boolean).join(" ");
      const passageTokens = tokens(searchableText);
      const overlap = [...queryTokens].filter((token) => passageTokens.has(token)).length;
      return { item, overlap };
    })
    .filter((match) => match.overlap >= minOverlap)
    .sort((a, b) => b.overlap - a.overlap || a.item.id.localeCompare(b.item.id))
    .slice(0, limit)
    .map(({ item }) => item);
}

/** Stable labels let the local model cite only evidence IDs supplied in this prompt. */
export function formatTeacherEvidenceContext(evidence: TeacherEvidence[]): string {
  return evidence.map((item, index) => {
    const refs = item.references.map((reference) => reference.label).join("; ");
    return [
      `[E${index + 1}] ${item.title}`,
      `Content status: ${item.contentStatus}`,
      item.text,
      refs ? `Bibliographic leads (not passage-level verification): ${refs}` : "No bibliographic metadata attached.",
    ].join("\n");
  }).join("\n\n");
}

export function validateTeacherEvidence(value: unknown): value is TeacherEvidence {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<TeacherEvidence>;
  return typeof item.id === "string" && item.id.trim().length > 0
    && typeof item.title === "string" && item.title.trim().length > 0
    && typeof item.text === "string" && item.text.trim().length > 0
    && item.contentStatus === "lesson-draft"
    && (item.language === "fa" || item.language === "en")
    && Array.isArray(item.references)
    && item.references.every((reference) => reference && typeof reference.label === "string"
      && reference.label.trim().length > 0
      && (reference.uri === undefined || /^https:\/\//i.test(reference.uri)));
}

export type TeacherCitationAudit = {
  cited: string[];
  unknown: string[];
  missing: boolean;
};

/** Checks model-generated evidence markers against the exact list supplied to that request. */
export function auditTeacherCitations(reply: string, evidence: TeacherEvidence[]): TeacherCitationAudit {
  const cited = [...new Set(Array.from(reply.matchAll(/\[(E\d+)\]/g), (match) => match[1]))];
  const allowed = new Set(evidence.map((_item, index) => `E${index + 1}`));
  return {
    cited: cited.filter((id) => allowed.has(id)),
    unknown: cited.filter((id) => !allowed.has(id)),
    missing: cited.length === 0,
  };
}
