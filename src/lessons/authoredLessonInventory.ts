import { foundationalLessons } from "./foundations";
import { aminoAcidLesson, proteinStructureLesson, proteinFunctionLesson } from "./proteinFoundations";
import { enzymeLesson } from "./enzymeLesson";
import { macromoleculeLessons } from "./macromoleculeFoundations";
import { metabolicLessons } from "./metabolicFoundations";
import { integratedMetabolismLessons } from "./integratedMetabolism";
import { advancedMetabolismLessons } from "./advancedMetabolism";
import { synthesisAndIntegrationLessons } from "./synthesisAndIntegration";
import { molecularInformationLessons } from "./molecularInformation";
import { biochemicalSignalingLesson } from "./biochemicalSignaling";

export interface AuthoredLessonInventoryItem {
  lessonId: string;
  contentRevision: string;
  titleFa: string;
  titleEn: string;
  sectionCount: number;
  bibliographyEntryCount: number;
  bibliographyEntries: readonly string[];
  assessmentItemCount: number;
}
export interface LessonProvenanceCoverage extends AuthoredLessonInventoryItem {
  revisionMismatchCount: number;
  revisionMismatches: Array<{ claimId: string; previousRevision: string; claimFa: string; claimEn: string; domain: string; assessment: string }>;
  claimCount: number;
  linkedClaimCount: number;
  pendingClaimCount: number;
  supportedClaimCount: number;
  staleClaimCount: number;
}
type ClaimCoverageInput = { claimId?: string; lessonId: string; lessonRevision?: string; claimFa?: string; claimEn?: string; domain?: string; assessment: string; links: readonly unknown[] };

const authored: unknown[] = [
  ...foundationalLessons, aminoAcidLesson, proteinStructureLesson, proteinFunctionLesson,
  enzymeLesson, ...macromoleculeLessons, ...metabolicLessons, ...integratedMetabolismLessons,
  ...advancedMetabolismLessons, ...synthesisAndIntegrationLessons, ...molecularInformationLessons,
  biochemicalSignalingLesson,
];
const record = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const stringValue = (value: unknown): string => typeof value === "string" ? value : "";
const arrayValue = (value: unknown): unknown[] => Array.isArray(value) ? value : [];
const bibliographyEntries = (...values: unknown[]): string[] =>
  [...new Set(values.flatMap((value) => arrayValue(value).filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0)))];
const countQuestions = (item: Record<string, unknown>): number =>
  Math.max(0, arrayValue(item.questionsFa).length, arrayValue(item.questionsEn).length, arrayValue(item.questions).length, arrayValue(item.items).length);

/** Deterministic content identity only; not a cryptographic integrity or authenticity proof. */
export function createLessonContentRevision(value: unknown): string {
  const input = JSON.stringify(value) ?? "null";
  let first = 0x811c9dc5;
  let second = 0x9e3779b9;
  for (let index = 0; index < input.length; index += 1) {
    const code = input.charCodeAt(index);
    first = Math.imul(first ^ code, 0x01000193);
    second = Math.imul(second ^ code, 0x85ebca6b);
  }
  const hex = (number: number) => (number >>> 0).toString(16).padStart(8, "0");
  return "content-fnv1a64-v1-" + hex(first) + hex(second);
}

export const authoredLessonInventory: readonly AuthoredLessonInventoryItem[] = authored.map((value) => {
  const item = record(value);
  const lessonId = stringValue(item.chapterId) || stringValue(item.id);
  const firstSection = record(arrayValue(item.sections)[0]);
  const englishVariant = record(item.en);
  return {
    lessonId,
    contentRevision: createLessonContentRevision(value),
    titleFa: stringValue(item.titleFa) || stringValue(item.title) || stringValue(firstSection.titleFa) || lessonId,
    titleEn: stringValue(item.titleEn) || stringValue(englishVariant.title) || stringValue(firstSection.titleEn) || lessonId,
    sectionCount: arrayValue(item.sections).length,
    bibliographyEntryCount: bibliographyEntries(item.references, item.referencesFa, item.referencesEn).length,
    bibliographyEntries: bibliographyEntries(item.references, item.referencesFa, item.referencesEn),
    assessmentItemCount: countQuestions(item),
  };
}).filter((item) => item.lessonId.length > 0).sort((a, b) => a.lessonId.localeCompare(b.lessonId));

export function buildLessonProvenanceCoverage(
  claims: readonly ClaimCoverageInput[],
): LessonProvenanceCoverage[] {
  return authoredLessonInventory.map((lesson) => {
    const lessonClaims = claims.filter((claim) => claim.lessonId === lesson.lessonId);
    return {
      ...lesson,
      revisionMismatches: lessonClaims.filter((claim) => !!claim.lessonRevision && claim.lessonRevision !== lesson.contentRevision).map((claim) => ({
        claimId: claim.claimId ?? "legacy-claim",
        previousRevision: claim.lessonRevision ?? "",
        claimFa: claim.claimFa ?? "",
        claimEn: claim.claimEn ?? "",
        domain: claim.domain ?? "biochemistry",
        assessment: claim.assessment,
      })),
      revisionMismatchCount: lessonClaims.filter((claim) => !!claim.lessonRevision && claim.lessonRevision !== lesson.contentRevision).length,
      claimCount: lessonClaims.length,
      linkedClaimCount: lessonClaims.filter((claim) => claim.links.length > 0).length,
      pendingClaimCount: lessonClaims.filter((claim) => claim.assessment === "pending").length,
      supportedClaimCount: lessonClaims.filter((claim) => claim.assessment === "supported" && claim.lessonRevision === lesson.contentRevision).length,
      staleClaimCount: lessonClaims.filter((claim) => claim.assessment === "stale" || (!!claim.lessonRevision && claim.lessonRevision !== lesson.contentRevision)).length,
    };
  });
}

export interface LegacyBibliographyCandidate {
  citation: string;
  lessonIds: string[];
  occurrenceCount: number;
}
/** Existing bibliography strings are inventoried verbatim; this function never verifies or imports them. */
export function buildLegacyBibliographyCandidates(
  inventory: readonly AuthoredLessonInventoryItem[] = authoredLessonInventory,
): LegacyBibliographyCandidate[] {
  const grouped = new Map<string, Set<string>>();
  for (const lesson of inventory) {
    for (const citation of lesson.bibliographyEntries) {
      const key = citation.trim().replace(/\s+/g, " ").toLocaleLowerCase();
      if (!key) continue;
      const lessons = grouped.get(key) ?? new Set<string>();
      lessons.add(lesson.lessonId);
      grouped.set(key, lessons);
    }
  }
  return [...grouped.entries()].map(([key, lessonIds]) => ({
    citation: inventory.flatMap((lesson) => lesson.bibliographyEntries).find((item) => item.trim().replace(/\s+/g, " ").toLocaleLowerCase() === key) ?? key,
    lessonIds: [...lessonIds].sort(),
    occurrenceCount: lessonIds.size,
  })).sort((a, b) => b.occurrenceCount - a.occurrenceCount || a.citation.localeCompare(b.citation));
}

/** Raw authored packs are exposed read-only to deterministic audit tooling. */
export const authoredLessonContent = authoredLessonInventory.map((lesson) => ({
  lessonId: lesson.lessonId,
  contentRevision: lesson.contentRevision,
  content: authored.find((value) => {
    const item = record(value);
    return (stringValue(item.chapterId) || stringValue(item.id)) === lesson.lessonId;
  }),
}));
