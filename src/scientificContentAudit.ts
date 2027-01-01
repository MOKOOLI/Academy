import { authoredLessonContent, authoredLessonInventory, buildLessonProvenanceCoverage } from "./lessons/authoredLessonInventory";
import { createScientificSourceVersionEntityId, createScientificSourceVersionKey } from "./scientificProvenance";
import type { ScientificProvenanceLedger } from "./scientificProvenance";

export type AuditCandidateKind = "section" | "objective" | "question" | "explanation" | "misconception" | "case" | "other";
export type AuditDimension = "factual_accuracy" | "source_support" | "scope_qualification" | "mechanistic_accuracy" | "quantitative_precision" | "bilingual_equivalence" | "pedagogical_simplification";
export type AuditStatus = "pending" | "reviewed" | "needs_revision" | "not_a_claim";
export type AuditTriageFlag = "quantitative" | "causal_language" | "absolute_scope" | "mechanistic_language" | "compound_passage";
export interface ScientificAuditCandidate {
  candidateId: string;
  lessonId: string;
  lessonRevision: string;
  sourcePath: string;
  kind: AuditCandidateKind;
  textFa: string;
  textEn: string;
  status: "pending";
  dimensions: readonly AuditDimension[];
  triageFlags: readonly AuditTriageFlag[];
  extractionNote: string;
}
export interface ScientificAuditLanguageGap {
  lessonId: string;
  lessonRevision: string;
  sourcePath: string;
  missingLanguage: "fa" | "en" | "array_length";
  availableText: string;
  note: string;
}
export interface ScientificAuditLessonReport {
  lessonId: string;
  titleFa: string;
  titleEn: string;
  revision: string;
  candidateCount: number;
  byKind: Record<AuditCandidateKind, number>;
  pendingCount: number;
  possibleBilingualGapCount: number;
  flaggedCandidateCount: number;
  flagCounts: Record<AuditTriageFlag, number>;
  notice: string;
}
type RecordValue = Record<string, unknown>;
const dimensions: readonly AuditDimension[] = [
  "factual_accuracy", "source_support", "scope_qualification", "mechanistic_accuracy",
  "quantitative_precision", "bilingual_equivalence", "pedagogical_simplification",
];
const kindForPath = (path: string): AuditCandidateKind => {
  if (/sections?\[|\.sections\./i.test(path)) return "section";
  if (/objectives?/i.test(path)) return "objective";
  if (/questions?|items?\[/i.test(path)) return "question";
  if (/misconception/i.test(path)) return "misconception";
  if (/case|context|dataset/i.test(path)) return "case";
  if (/why|feedback|explanation|rationale|correction|takeaway/i.test(path)) return "explanation";
  return "other";
};
const asRecord = (value: unknown): RecordValue | null =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as RecordValue : null;
const isText = (value: unknown): value is string => typeof value === "string" && value.trim().length >= 45;
/** Lexical triage only: flags language patterns for review and never decides whether a statement is true. */
export function identifyAuditTriageFlags(textFa: string, textEn: string): AuditTriageFlag[] {
  const fa = textFa.toLocaleLowerCase();
  const en = textEn.toLocaleLowerCase();
  const flags: AuditTriageFlag[] = [];
  if (/(?:\d+(?:[.,]\d+)?\s*(?:%|درصد|mmol|mol|µm|um|nm|°c|kcal|kj|mg|µg|ug)|\b(?:pH|pKa)\s*(?:=|:|برابر)?\s*\d|δg°?|km|vmax)/i.test(textFa + " " + textEn)) flags.push("quantitative");
  if (/(باعث|سبب|منجر|در نتیجه|بنابراین|مهار می‌کند|فعال می‌کند|منجر به)/.test(fa)
    || /\b(cause|causes|caused|lead to|leads to|result in|results in|therefore|because|inhibits?|activates?)\b/.test(en)) flags.push("causal_language");
  if (/(همه|همیشه|هرگز|تنها|فقط|کاملاً|قطعاً|الزاماً|بدون استثنا)/.test(fa)
    || /\b(all|always|never|only|completely|certainly|necessarily|without exception)\b/.test(en)) flags.push("absolute_scope");
  if (/(مکانیسم|سازوکار|مسیر|زنجیره|کمپلکس|انتقال الکترون|فسفریلاسیون)/.test(fa)
    || /\b(mechanism|pathway|chain|complex|electron transport|phosphorylation)\b/.test(en)) flags.push("mechanistic_language");
  const faSentences = textFa.split(/[.!?؟۔]+/).filter((part) => part.trim().length > 0).length;
  const enSentences = textEn.split(/[.!?]+/).filter((part) => part.trim().length > 0).length;
  if (faSentences >= 3 || enSentences >= 3 || textFa.length + textEn.length > 900) flags.push("compound_passage");
  return flags;
}
const stableId = (value: string): string => {
  let first = 0x811c9dc5;
  let second = 0x9e3779b9;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    first = Math.imul(first ^ code, 0x01000193);
    second = Math.imul(second ^ code, 0x85ebca6b);
  }
  const hex = (number: number) => (number >>> 0).toString(16).padStart(8, "0");
  return "audit-candidate-" + hex(first) + hex(second);
};

/** Stable candidate identity uses a structured tuple so delimiter characters cannot alias fields. */
export function createScientificAuditCandidateId(
  lessonId: string, lessonRevision: string, sourcePath: string, textFa: string, textEn: string,
): string {
  return stableId(JSON.stringify([lessonId, lessonRevision, sourcePath, textFa, textEn]));
}

/** Detects possible missing or misaligned language pairs; this is a warning, not a translation-quality judgment. */
export function extractScientificAuditLanguageGaps(
  content: unknown,
  lessonId: string,
  lessonRevision: string,
): ScientificAuditLanguageGap[] {
  const gaps: ScientificAuditLanguageGap[] = [];
  const visit = (value: unknown, path: string): void => {
    if (Array.isArray(value)) {
      value.forEach((entry, index) => visit(entry, path + "[" + index + "]"));
      return;
    }
    const record = asRecord(value);
    if (!record) return;
    for (const key of Object.keys(record)) {
      const isFa = key.endsWith("Fa");
      const isEn = key.endsWith("En");
      if (!isFa && !isEn) continue;
      const base = key.slice(0, -2);
      const counterpart = record[base + (isFa ? "En" : "Fa")];
      const current = record[key];
      const sourcePath = (path ? path + "." : "") + base;
      const missingLanguage = isFa ? "en" as const : "fa" as const;
      if (typeof current === "string" && current.trim().length >= 45
        && !(typeof counterpart === "string" && counterpart.trim().length >= 45)) {
        gaps.push({ lessonId, lessonRevision, sourcePath, missingLanguage, availableText: current.trim(),
          note: "Possible missing or too-short paired language text; human confirmation required." });
      } else if (Array.isArray(current)) {
        if (!Array.isArray(counterpart)) {
          const availableText = current.find((item) => isText(item));
          if (typeof availableText === "string") gaps.push({
            lessonId, lessonRevision, sourcePath, missingLanguage, availableText: availableText.trim(),
            note: "A bilingual text array has no matching array in the other language; human review required.",
          });
        } else if (isFa && current.length !== counterpart.length) {
          gaps.push({
            lessonId, lessonRevision, sourcePath, missingLanguage: "array_length",
            availableText: "Persian items: " + current.length + "; English items: " + counterpart.length,
            note: "Paired language arrays have different lengths; item alignment needs human review.",
          });
        } else if (Array.isArray(counterpart)) {
          for (let index = 0; index < Math.max(current.length, counterpart.length); index += 1) {
            const currentText = current[index];
            const pairedText = counterpart[index];
            if (isText(currentText) && !isText(pairedText)) gaps.push({
              lessonId, lessonRevision, sourcePath: sourcePath + "[" + index + "]", missingLanguage,
              availableText: currentText.trim(), note: "A text item has no sufficiently long paired translation at the same index.",
            });
          }
        }
      }
    }
    for (const [key, child] of Object.entries(record)) {
      if (key.endsWith("Fa") || key.endsWith("En")) continue;
      visit(child, path ? path + "." + key : key);
    }
  };
  visit(content, "");
  return gaps;
}

/**
 * Extracts bilingual review candidates from authored lesson data.
 * These are not certified scientific claims: extraction only identifies paired
 * instructional text that merits human triage.
 */
export function extractScientificAuditCandidates(): ScientificAuditCandidate[] {
  const output: ScientificAuditCandidate[] = [];
  for (const lesson of authoredLessonContent) {
    const visit = (value: unknown, path: string): void => {
      if (Array.isArray(value)) {
        value.forEach((entry, index) => visit(entry, path + "[" + index + "]"));
        return;
      }
      const record = asRecord(value);
      if (!record) return;
      const keys = Object.keys(record);
      for (const key of keys) {
        if (!key.endsWith("Fa")) continue;
        const base = key.slice(0, -2);
        const faArray = record[key];
        const enArray = record[base + "En"];
        if (Array.isArray(faArray) && Array.isArray(enArray)) {
          for (let index = 0; index < Math.min(faArray.length, enArray.length); index += 1) {
            const fa = faArray[index];
            const en = enArray[index];
            if (!isText(fa) || !isText(en)) continue;
            const sourcePath = (path ? path + "." : "") + base + "[" + index + "]";
            const textFa = fa.trim();
            const textEn = en.trim();
            output.push({ candidateId: createScientificAuditCandidateId(lesson.lessonId, lesson.contentRevision, sourcePath, textFa, textEn), lessonId: lesson.lessonId, lessonRevision: lesson.contentRevision, sourcePath, kind: kindForPath(sourcePath), textFa, textEn, status: "pending", dimensions, triageFlags: identifyAuditTriageFlags(textFa, textEn), extractionNote: "Paired bilingual array item extracted for human triage; not yet classified as an independently testable scientific claim." });
          }
        }
      }
      for (const key of keys) {
        if (!key.endsWith("Fa")) continue;
        const base = key.slice(0, -2);
        const englishKey = base + "En";
        const fa = record[key];
        const en = record[englishKey];
        if (isText(fa) && isText(en)) {
          const sourcePath = path ? path + "." + base : base;
          const textFa = fa.trim();
          const textEn = en.trim();
          output.push({
            candidateId: createScientificAuditCandidateId(lesson.lessonId, lesson.contentRevision, sourcePath, textFa, textEn),
            lessonId: lesson.lessonId,
            lessonRevision: lesson.contentRevision,
            sourcePath,
            kind: kindForPath(sourcePath),
            textFa,
            textEn,
            status: "pending",
            dimensions,
            triageFlags: identifyAuditTriageFlags(textFa, textEn),
            extractionNote: "Paired Persian/English instructional text extracted for human triage; not yet classified as an independently testable scientific claim.",
          });
        }
      }
      for (const [key, child] of Object.entries(record)) {
        if (key.endsWith("Fa") || key.endsWith("En")) continue;
        visit(child, path ? path + "." + key : key);
      }
    };
    visit(lesson.content, "");
  }
  const seen = new Set<string>();
  return output.filter((candidate) => {
    if (seen.has(candidate.candidateId)) return false;
    seen.add(candidate.candidateId);
    return true;
  }).sort((a, b) => a.lessonId.localeCompare(b.lessonId) || a.sourcePath.localeCompare(b.sourcePath));
}

export function buildScientificAuditReports(
  candidates: readonly ScientificAuditCandidate[] = extractScientificAuditCandidates(),
): ScientificAuditLessonReport[] {
  return authoredLessonInventory.map((lesson) => {
    const rows = candidates.filter((candidate) => candidate.lessonId === lesson.lessonId
      && candidate.lessonRevision === lesson.contentRevision);
    const byKind: Record<AuditCandidateKind, number> = {
      section: 0, objective: 0, question: 0, explanation: 0, misconception: 0, case: 0, other: 0,
    };
    rows.forEach((row) => { byKind[row.kind] += 1; });
    return {
      lessonId: lesson.lessonId,
      titleFa: lesson.titleFa,
      titleEn: lesson.titleEn,
      revision: lesson.contentRevision,
      candidateCount: rows.length,
      byKind,
      pendingCount: rows.length,
      possibleBilingualGapCount: extractScientificAuditLanguageGaps(authoredLessonContent.find((item) => item.lessonId === lesson.lessonId)?.content, lesson.lessonId, lesson.contentRevision).length,
      flaggedCandidateCount: rows.filter((row) => row.triageFlags.length > 0).length,
      flagCounts: {
        quantitative: rows.filter((row) => row.triageFlags.includes("quantitative")).length,
        causal_language: rows.filter((row) => row.triageFlags.includes("causal_language")).length,
        absolute_scope: rows.filter((row) => row.triageFlags.includes("absolute_scope")).length,
        mechanistic_language: rows.filter((row) => row.triageFlags.includes("mechanistic_language")).length,
        compound_passage: rows.filter((row) => row.triageFlags.includes("compound_passage")).length,
      },
      notice: "Automated extraction only. No scientific correctness, citation support, or bilingual equivalence has been established.",
    };
  });
}

export interface ScientificAuditLessonExport {
  schemaVersion: 1;
  generatedAt: string;
  lesson: { lessonId: string; titleFa: string; titleEn: string; revision: string; sectionCount: number; assessmentItemCount: number; bibliographyEntries: readonly string[] };
  candidateCount: number;
  candidates: ScientificAuditCandidate[];
  possibleBilingualGaps: ScientificAuditLanguageGap[];
  provenance: {
    claims: ScientificProvenanceLedger["claims"];
    sources: ScientificProvenanceLedger["sources"];
    contradictions: ScientificProvenanceLedger["contradictions"];
    events: ScientificProvenanceLedger["events"];
  };
  provenanceCoverage: {
    claimCount: number; linkedClaimCount: number; pendingClaimCount: number; supportedClaimCount: number;
    staleClaimCount: number; revisionMismatchCount: number;
    revisionMismatches: { claimId: string; previousRevision: string; claimFa: string; claimEn: string; domain: string; assessment: string }[];
  };
  reviewEvents: {
    reviewId: string; candidateId: string; lessonId: string; lessonRevision: string;
    status: string; reviewer: string; reviewedAt: string; rationale: string;
    reviewedDimensions: readonly AuditDimension[]; linkedClaimId?: string | null;
  }[];
  limitations: readonly string[];
}
export function buildScientificAuditLessonExport(
  lessonId: string,
  candidates: readonly ScientificAuditCandidate[] = extractScientificAuditCandidates(),
  reviews: readonly ScientificAuditLessonExport["reviewEvents"][number][] = [],
  generatedAt = new Date().toISOString(),
  provenanceLedger?: Pick<ScientificProvenanceLedger, "claims" | "sources" | "contradictions" | "events">,
): ScientificAuditLessonExport {
  const lesson = authoredLessonInventory.find((item) => item.lessonId === lessonId);
  if (!lesson) throw new Error("The requested authored lesson does not exist in the current inventory.");
  if (!Number.isFinite(Date.parse(generatedAt))) throw new Error("The audit export timestamp is invalid.");
  const currentCandidates = candidates.filter((candidate) => candidate.lessonId === lessonId
    && candidate.lessonRevision === lesson.contentRevision)
    .slice().sort((a, b) => a.sourcePath.localeCompare(b.sourcePath) || a.candidateId.localeCompare(b.candidateId));
  const candidateIds = new Set(currentCandidates.map((candidate) => candidate.candidateId));
  const lessonReviews = reviews.filter((review) => review.lessonId === lessonId
    && review.lessonRevision === lesson.contentRevision && candidateIds.has(review.candidateId))
    .slice().sort((a, b) => Date.parse(a.reviewedAt) - Date.parse(b.reviewedAt)
      || a.reviewedAt.localeCompare(b.reviewedAt) || a.reviewId.localeCompare(b.reviewId));
  const content = authoredLessonContent.find((item) => item.lessonId === lessonId)?.content;
  const allClaims = (provenanceLedger?.claims ?? []).slice().sort((a, b) => a.claimId.localeCompare(b.claimId));
  const lessonClaims = allClaims.filter((claim) => claim.lessonId === lessonId);
  const claimIds = new Set(lessonClaims.map((claim) => claim.claimId));
  const sourceRefs = new Set(lessonClaims.flatMap((claim) => claim.links.map((link) => createScientificSourceVersionKey(link.sourceId, link.sourceVersion))));
  const allSources = provenanceLedger?.sources ?? [];
  const lessonSources = allSources.filter((source) => sourceRefs.has(createScientificSourceVersionKey(source.sourceId, source.version)))
    .slice().sort((a, b) => a.sourceId.localeCompare(b.sourceId) || a.version.localeCompare(b.version));
  const lessonContradictions = (provenanceLedger?.contradictions ?? []).filter((item) => claimIds.has(item.claimId))
    .slice().sort((a, b) => a.contradictionId.localeCompare(b.contradictionId));
  const contradictionIds = new Set(lessonContradictions.map((item) => item.contradictionId));
  const sourceEntityIds = new Set(lessonSources.map((source) => createScientificSourceVersionEntityId(source.sourceId, source.version)));
  // Legacy sourceId@version events are retained only when that flattened key
  // identifies exactly one source pair in the ledger. Ambiguous history is not
  // attributed to either source because doing so could corrupt the audit trail.
  const legacyKeyCounts = new Map<string, number>();
  for (const source of allSources) {
    const key = source.sourceId + "@" + source.version;
    legacyKeyCounts.set(key, (legacyKeyCounts.get(key) ?? 0) + 1);
  }
  for (const source of lessonSources) {
    const legacyKey = source.sourceId + "@" + source.version;
    if (legacyKeyCounts.get(legacyKey) === 1) sourceEntityIds.add(legacyKey);
  }
  const relatedEntities = new Set([...claimIds, ...sourceEntityIds, ...contradictionIds]);
  const lessonEvents = (provenanceLedger?.events ?? []).filter((event) => relatedEntities.has(event.entityId))
    .slice().sort((a, b) => Date.parse(a.at) - Date.parse(b.at)
      || a.at.localeCompare(b.at) || a.eventId.localeCompare(b.eventId));
  const provenanceCoverage = buildLessonProvenanceCoverage(allClaims).find((item) => item.lessonId === lessonId);
  return {
    schemaVersion: 1,
    generatedAt,
    lesson: { lessonId, titleFa: lesson.titleFa, titleEn: lesson.titleEn, revision: lesson.contentRevision, sectionCount: lesson.sectionCount, assessmentItemCount: lesson.assessmentItemCount, bibliographyEntries: lesson.bibliographyEntries },
    candidateCount: currentCandidates.length,
    candidates: currentCandidates,
    possibleBilingualGaps: extractScientificAuditLanguageGaps(content, lessonId, lesson.contentRevision),
    provenance: { claims: lessonClaims, sources: lessonSources, contradictions: lessonContradictions, events: lessonEvents },
    provenanceCoverage: {
      claimCount: provenanceCoverage?.claimCount ?? 0,
      linkedClaimCount: provenanceCoverage?.linkedClaimCount ?? 0,
      pendingClaimCount: provenanceCoverage?.pendingClaimCount ?? 0,
      supportedClaimCount: provenanceCoverage?.supportedClaimCount ?? 0,
      staleClaimCount: provenanceCoverage?.staleClaimCount ?? 0,
      revisionMismatchCount: provenanceCoverage?.revisionMismatchCount ?? 0,
      revisionMismatches: (provenanceCoverage?.revisionMismatches ?? []).slice().sort((a, b) => a.claimId.localeCompare(b.claimId)
        || a.previousRevision.localeCompare(b.previousRevision)),
    },
    reviewEvents: lessonReviews,
    limitations: [
      "Automated extraction and lexical flags are triage aids, not scientific validation.",
      "Review records document self-declared human actions; reviewer identity and qualifications are not authenticated.",
      "A reviewed outcome or unanimous descriptive status does not prove scientific correctness or source support.",
      "This export includes only candidates for the exact current lesson revision; historical review events for older revisions remain in the local ledger.",
    ],
  };
}

export function validateScientificAuditCandidate(value: unknown): value is ScientificAuditCandidate {
  const row = asRecord(value);
  if (!row) return false;
  const candidateDimensions = row.dimensions;
  return typeof row.candidateId === "string" && row.candidateId.length > 0
    && typeof row.lessonId === "string" && row.lessonId.length > 0
    && typeof row.lessonRevision === "string" && row.lessonRevision.length > 0
    && typeof row.sourcePath === "string" && row.sourcePath.length > 0
    && typeof row.textFa === "string" && row.textFa.trim().length >= 45
    && typeof row.textEn === "string" && row.textEn.trim().length >= 45
    && ["section", "objective", "question", "explanation", "misconception", "case", "other"].includes(String(row.kind))
    && row.status === "pending" && Array.isArray(candidateDimensions) && candidateDimensions.length === dimensions.length
    && dimensions.every((dimension) => candidateDimensions.includes(dimension))
    && Array.isArray(row.triageFlags) && row.triageFlags.every((flag) => ["quantitative", "causal_language", "absolute_scope", "mechanistic_language", "compound_passage"].includes(String(flag)));
}
