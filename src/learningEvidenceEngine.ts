export type EvidenceDimension = "retrieval" | "causal" | "mechanism" | "quantitative" | "data_interpretation" | "transfer" | "calibration";
export type EvidenceMode = "recall" | "single_choice" | "numeric" | "mechanism_map" | "data_case" | "transfer_case" | "teach_back";
export type EvidenceStatus = "scored" | "unscored" | "invalidated" | "superseded";
export type HumanReviewEvidence = {
  reviewerReference: string;
  reviewedAt: string;
  rubricId: string;
  rubricVersion: string;
  rubricReviewReference: string;
  ratings: { criterionId: string; score: number; maxScore: number; weight: number; feedbackReference?: string }[];
};
export type EvidenceEvent = {
  schemaVersion: 1;
  id: string;
  lessonId: string;
  lessonRevision: string;
  itemId: string;
  itemRevision: string;
  dimension: EvidenceDimension;
  mode: EvidenceMode;
  sessionId: string;
  occurredAt: string;
  status: EvidenceStatus;
  score?: number;
  transfer: boolean;
  sourceIds: string[];
  humanReview?: HumanReviewEvidence;
  /** Learner-authored response, retained locally and never interpreted as a score. */
  responseText?: string;
};
export type EvidenceState = "not_observed" | "emerging" | "provisional" | "strong_evidence" | "needs_recheck";
export type DimensionSummary = {
  dimension: EvidenceDimension;
  state: EvidenceState;
  validAttempts: number;
  distinctSessions: number;
  distinctItems: number;
  latestAt?: string;
  meanScore?: number;
  hasDelayedRetrieval: boolean;
  hasTransfer: boolean;
};
export type EvidenceRecommendation = {
  action: "collect_evidence" | "review" | "transfer" | "recheck";
  dimension: EvidenceDimension;
  reason: string;
  basedOnEventIds: string[];
};
export const EVIDENCE_DIMENSIONS: EvidenceDimension[] = [
  "retrieval", "causal", "mechanism", "quantitative", "data_interpretation", "transfer", "calibration"
];
const MODES: EvidenceMode[] = ["recall", "single_choice", "numeric", "mechanism_map", "data_case", "transfer_case", "teach_back"];
const STATUSES: EvidenceStatus[] = ["scored", "unscored", "invalidated", "superseded"];
const DAY = 24 * 60 * 60 * 1000;

export function compareEvidenceChronology(left: EvidenceEvent, right: EvidenceEvent): number {
  return Date.parse(left.occurredAt) - Date.parse(right.occurredAt)
    || left.occurredAt.localeCompare(right.occurredAt)
    || left.id.localeCompare(right.id);
}

function latestScoredEventIds(events: EvidenceEvent[], dimension: EvidenceDimension | undefined, now: Date): string[] {
  return events.filter(event => event.status === "scored"
      && (dimension === undefined || event.dimension === dimension)
      && Date.parse(event.occurredAt) <= now.getTime())
    .slice().sort(compareEvidenceChronology).slice(-5).map(event => event.id);
}

export function isEvidenceEvent(value: unknown): value is EvidenceEvent {
  if (!value || typeof value !== "object") return false;
  const e = value as Record<string, unknown>;
  return e.schemaVersion === 1
    && typeof e.id === "string" && e.id.trim().length > 0
    && typeof e.lessonId === "string" && e.lessonId.trim().length > 0
    && typeof e.lessonRevision === "string" && e.lessonRevision.trim().length > 0
    && typeof e.itemId === "string" && e.itemId.trim().length > 0
    && typeof e.itemRevision === "string" && e.itemRevision.trim().length > 0
    && EVIDENCE_DIMENSIONS.includes(e.dimension as EvidenceDimension)
    && MODES.includes(e.mode as EvidenceMode)
    && typeof e.sessionId === "string" && e.sessionId.trim().length > 0
    && typeof e.occurredAt === "string" && Number.isFinite(Date.parse(e.occurredAt))
    && STATUSES.includes(e.status as EvidenceStatus)
    && (e.status !== "scored" || (typeof e.score === "number" && Number.isFinite(e.score) && e.score >= 0 && e.score <= 1))
    && (e.score === undefined || (typeof e.score === "number" && Number.isFinite(e.score) && e.score >= 0 && e.score <= 1))
    && (e.responseText === undefined || (typeof e.responseText === "string" && e.responseText.trim().length > 0 && e.responseText.length <= 20000))
    && typeof e.transfer === "boolean"
    && Array.isArray(e.sourceIds) && e.sourceIds.length <= 30
    && e.sourceIds.every(x => typeof x === "string" && x.trim().length > 0)
    && (e.mode !== "teach_back" || e.status !== "scored" || e.humanReview !== undefined)
    && (e.humanReview === undefined || (isHumanReviewEvidence(e.humanReview, e.status, e.mode) && hasHumanReviewProvenance(e.sourceIds, e.humanReview)));
}


function hasHumanReviewProvenance(sourceIds: unknown, value: unknown): boolean {
  if (!Array.isArray(sourceIds) || !value || typeof value !== "object") return false;
  const review = value as HumanReviewEvidence;
  return sourceIds.includes("human-review:" + review.reviewerReference)
    && sourceIds.includes("human-reviewed-at:" + review.reviewedAt)
    && sourceIds.includes("rubric:" + review.rubricId + "@" + review.rubricVersion)
    && sourceIds.includes("rubric-review:" + review.rubricReviewReference)
    && sourceIds.some(source => typeof source === "string" && source.startsWith("rubric-rating:") && source.length > "rubric-rating:".length);
}

function isHumanReviewEvidence(value: unknown, status: unknown, mode: unknown): value is HumanReviewEvidence {
  if (status !== "scored" || mode !== "teach_back" || !value || typeof value !== "object") return false;
  const review = value as Record<string, unknown>;
  if (typeof review.reviewerReference !== "string" || !review.reviewerReference.trim()
    || typeof review.reviewedAt !== "string" || !Number.isFinite(Date.parse(review.reviewedAt))
    || typeof review.rubricId !== "string" || !review.rubricId.trim()
    || typeof review.rubricVersion !== "string" || !review.rubricVersion.trim()
    || typeof review.rubricReviewReference !== "string" || !review.rubricReviewReference.trim()
    || !Array.isArray(review.ratings) || review.ratings.length === 0) return false;
  const seen = new Set<string>();
  for (const candidate of review.ratings) {
    if (!candidate || typeof candidate !== "object") return false;
    const rating = candidate as Record<string, unknown>;
    if (typeof rating.criterionId !== "string" || !rating.criterionId.trim() || seen.has(rating.criterionId)
      || typeof rating.score !== "number" || !Number.isFinite(rating.score) || rating.score < 0
      || typeof rating.maxScore !== "number" || !Number.isFinite(rating.maxScore) || rating.maxScore <= 0 || rating.score > rating.maxScore
      || typeof rating.weight !== "number" || !Number.isFinite(rating.weight) || rating.weight <= 0
      || (rating.feedbackReference !== undefined && (typeof rating.feedbackReference !== "string" || !rating.feedbackReference.trim()))) return false;
    seen.add(rating.criterionId);
  }
  return true;
}

export function validateEvidenceBatch(events: unknown[]): { valid: EvidenceEvent[]; rejected: number; duplicateIds: string[] } {
  const candidates: EvidenceEvent[] = [];
  let rejected = 0;
  for (const candidate of events) {
    if (!isEvidenceEvent(candidate)) { rejected++; continue; }
    candidates.push(candidate);
  }

  const counts = new Map<string, number>();
  for (const event of candidates) counts.set(event.id, (counts.get(event.id) ?? 0) + 1);
  const duplicateIds = [...counts.entries()].filter(([, count]) => count > 1)
    .map(([id]) => id).sort((left, right) => left.localeCompare(right));
  const duplicated = new Set(duplicateIds);
  const valid = candidates.filter(event => !duplicated.has(event.id));
  rejected += candidates.length - valid.length;
  return { valid, rejected, duplicateIds };
}

/** Evidence tied to older learning-objective/item revisions is excluded, not silently re-scored. */
export function activeEvidenceForRevision(events: EvidenceEvent[], lessonId: string, lessonRevision: string, itemRevisions: Record<string, string>): EvidenceEvent[] {
  return events.filter(event =>
    event.lessonId === lessonId
    && event.lessonRevision === lessonRevision
    && itemRevisions[event.itemId] === event.itemRevision
    && event.status === "scored"
    && typeof event.score === "number"
  );
}

export function summarizeDimension(events: EvidenceEvent[], dimension: EvidenceDimension, delayedAfterMs = DAY, now = new Date()): DimensionSummary {
  if (!Number.isFinite(delayedAfterMs) || delayedAfterMs < 0 || !Number.isFinite(now.getTime())) throw new Error("Delayed interval and evaluation clock must be valid.");
  const valid = events.filter(e => e.dimension === dimension && e.status === "scored"
      && typeof e.score === "number" && Date.parse(e.occurredAt) <= now.getTime())
    .slice().sort(compareEvidenceChronology);
  const sessions = new Set(valid.map(e => e.sessionId));
  const items = new Set(valid.map(e => JSON.stringify([e.itemId, e.itemRevision])));
  const times = valid.map(e => Date.parse(e.occurredAt));
  const hasDelayedRetrieval = valid.some((later, i) => times[i] !== undefined && valid.slice(0, i).some((earlier, j) => earlier.sessionId !== later.sessionId && times[i] - times[j] >= delayedAfterMs));
  const hasTransfer = valid.some(e => e.transfer || e.mode === "transfer_case");
  const meanScore = valid.length ? valid.reduce((sum, e) => sum + (e.score ?? 0), 0) / valid.length : undefined;
  let state: EvidenceState = "not_observed";
  if (valid.length) state = "emerging";
  if (valid.length >= 2 && sessions.size >= 2) state = "provisional";
  const transferRequirementMet = dimension !== "transfer" || hasTransfer;
  if (valid.length >= 3 && sessions.size >= 3 && items.size >= 2 && hasDelayedRetrieval && transferRequirementMet && (meanScore ?? 0) >= 0.8) state = "strong_evidence";
  const latestAt = valid.at(-1)?.occurredAt;
  if (latestAt && now.getTime() - Date.parse(latestAt) > 180 * DAY) state = "needs_recheck";
  return {
    dimension, state, validAttempts: valid.length, distinctSessions: sessions.size, distinctItems: items.size,
    latestAt: valid.at(-1)?.occurredAt, meanScore, hasDelayedRetrieval, hasTransfer
  };
}

export function summarizeAllDimensions(events: EvidenceEvent[], delayedAfterMs = DAY, now = new Date()): DimensionSummary[] {
  return EVIDENCE_DIMENSIONS.map(dimension => summarizeDimension(events, dimension, delayedAfterMs, now));
}

/** A deterministic, explainable next-step policy. It never grades free text or invents a misconception. */
export function recommendNextEvidence(events: EvidenceEvent[], delayedAfterMs = DAY, now = new Date()): EvidenceRecommendation {
  const summaries = summarizeAllDimensions(events, delayedAfterMs, now);
  const priority: EvidenceDimension[] = ["retrieval", "causal", "mechanism", "quantitative", "data_interpretation", "transfer", "calibration"];
  const needs = summaries.filter(s => s.state === "not_observed" || s.state === "emerging" || s.state === "needs_recheck" || s.state === "provisional");
  const chosen = needs.sort((a, b) => {
    const rank = (s: DimensionSummary) => s.state === "needs_recheck" ? 0 : s.state === "emerging" ? 1 : s.state === "provisional" ? 2 : 3;
    return rank(a) - rank(b) || priority.indexOf(a.dimension) - priority.indexOf(b.dimension);
  })[0];
  if (!chosen) return { action: "transfer", dimension: "transfer", reason: "All tracked dimensions have strong evidence; collect a new transfer task to test generalization.", basedOnEventIds: latestScoredEventIds(events, undefined, now) };
  const ids = latestScoredEventIds(events, chosen.dimension, now);
  if (chosen.state === "needs_recheck") return { action: "recheck", dimension: chosen.dimension, reason: "The latest usable evidence is older than the recheck window; retrieve this dimension again.", basedOnEventIds: ids };
  if (chosen.state === "provisional") return { action: chosen.meanScore !== undefined && chosen.meanScore < 0.8 ? "review" : "transfer", dimension: chosen.dimension, reason: chosen.meanScore !== undefined && chosen.meanScore < 0.8 ? "The mean scored performance is below the 0.8 evidence threshold; review the underlying concept before collecting more mastery evidence." : "Two-session evidence exists; test delayed retrieval or transfer before treating the evidence as strong.", basedOnEventIds: ids };
  if (chosen.state === "not_observed") return { action: "collect_evidence", dimension: chosen.dimension, reason: "No scored evidence exists for this dimension; use an authored task that directly elicits it.", basedOnEventIds: ids };
  return { action: "review", dimension: chosen.dimension, reason: "Evidence is emerging but does not yet span two independent sessions; schedule another non-identical retrieval.", basedOnEventIds: ids };
}
