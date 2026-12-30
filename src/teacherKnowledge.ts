import { lipidLesson } from "./content/lipidLesson";
import { foundationalLessons } from "./lessons/foundations";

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

const sources: LessonSource[] = [
  {
    chapterId: lipidLesson.id,
    titleFa: lipidLesson.titleFa,
    titleEn: lipidLesson.titleEn,
    sections: lipidLesson.sections,
    references: lipidLesson.references,
  },
  ...foundationalLessons.map((lesson) => ({
    chapterId: lesson.chapterId,
    titleFa: lesson.titleFa,
    titleEn: lesson.titleEn,
    sections: lesson.sections,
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

  return buildEvidence(language)
    .map((item) => {
      const passageTokens = tokens(`${item.title} ${item.text}`);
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
  const cited = [...new Set(Array.from(reply.matchAll(/\\[(E\\d+)\\]/g), (match) => match[1]))];
  const allowed = new Set(evidence.map((_item, index) => `E${index + 1}`));
  return {
    cited: cited.filter((id) => allowed.has(id)),
    unknown: cited.filter((id) => !allowed.has(id)),
    missing: cited.length === 0,
  };
}
