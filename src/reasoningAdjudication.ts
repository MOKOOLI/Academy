import { isEvidenceEvent, type EvidenceEvent } from "./learningEvidenceEngine";
import type { IndependentReasoningReview, MultiRaterStorage } from "./multiRaterReasoningReview";
import { isIndependentReasoningReview } from "./multiRaterReasoningReview";

export const REASONING_ADJUDICATION_KEY = "bioacademy.reasoning-adjudications.v1";
export const MAX_REASONING_ADJUDICATIONS = 5000;

export type AdjudicationDecision = {
  criterionId: string;
  score: number;
  maxScore: number;
  rationaleReference: string;
};

export type ReasoningAdjudication = {
  schemaVersion: 1;
  adjudicationId: string;
  eventId: string;
  adjudicatorReference: string;
  adjudicatedAt: string;
  rubricId: string;
  rubricVersion: string;
  rubricReviewReference: string;
  comparedReviewRefs: string[];
  outcome: "resolved" | "unresolved";
  rationaleReference: string;
  decisions: AdjudicationDecision[];
};

export type AdjudicationInput = {
  adjudicationId: string;
  adjudicatorReference: string;
  adjudicatedAt: string;
  outcome: "resolved" | "unresolved";
  rationaleReference: string;
  decisions: AdjudicationDecision[];
};

function identity(value: string): string {
  return value.trim().toLocaleLowerCase("en-US");
}

export function isReasoningAdjudication(value: unknown): value is ReasoningAdjudication {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  if (r.schemaVersion !== 1 || typeof r.adjudicationId !== "string" || !r.adjudicationId.trim()
    || typeof r.eventId !== "string" || !r.eventId.trim()
    || typeof r.adjudicatorReference !== "string" || !r.adjudicatorReference.trim()
    || typeof r.adjudicatedAt !== "string" || !Number.isFinite(Date.parse(r.adjudicatedAt))
    || typeof r.rubricId !== "string" || !r.rubricId.trim()
    || typeof r.rubricVersion !== "string" || !r.rubricVersion.trim()
    || typeof r.rubricReviewReference !== "string" || !r.rubricReviewReference.trim()
    || !Array.isArray(r.comparedReviewRefs) || r.comparedReviewRefs.length < 2
    || r.comparedReviewRefs.some(x => typeof x !== "string" || !x.trim())
    || new Set(r.comparedReviewRefs).size !== r.comparedReviewRefs.length
    || typeof r.rationaleReference !== "string" || !r.rationaleReference.trim()
    || !Array.isArray(r.decisions)) return false;
  if (r.outcome === "unresolved") return r.decisions.length === 0;
  if (r.outcome !== "resolved" || r.decisions.length === 0) return false;
  const ids = new Set<string>();
  for (const candidate of r.decisions) {
    if (!candidate || typeof candidate !== "object") return false;
    const d = candidate as Record<string, unknown>;
    if (typeof d.criterionId !== "string" || !d.criterionId.trim() || ids.has(d.criterionId)
      || typeof d.score !== "number" || !Number.isFinite(d.score) || d.score < 0
      || typeof d.maxScore !== "number" || !Number.isFinite(d.maxScore) || d.maxScore <= 0 || d.score > d.maxScore
      || typeof d.rationaleReference !== "string" || !d.rationaleReference.trim()) return false;
    ids.add(d.criterionId);
  }
  return true;
}

export function isValidReasoningAdjudicationBatch(value: unknown): value is ReasoningAdjudication[] {
  if (!Array.isArray(value) || value.length > MAX_REASONING_ADJUDICATIONS || !value.every(isReasoningAdjudication)) return false;
  const ids = new Set<string>();
  const adjudicators = new Set<string>();
  const eventRubrics = new Map<string, string>();
  for (const record of value) {
    const pair = JSON.stringify([record.eventId, identity(record.adjudicatorReference)]);
    const rubric = JSON.stringify([record.rubricId, record.rubricVersion, record.rubricReviewReference]);
    if (ids.has(record.adjudicationId) || adjudicators.has(pair)
      || (eventRubrics.has(record.eventId) && eventRubrics.get(record.eventId) !== rubric)) return false;
    ids.add(record.adjudicationId);
    adjudicators.add(pair);
    eventRubrics.set(record.eventId, rubric);
  }
  return true;
}

function parseAdjudications(storage: MultiRaterStorage): ReasoningAdjudication[] {
  const raw = storage.getItem(REASONING_ADJUDICATION_KEY);
  if (raw === null) return [];
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { throw new Error("Adjudication storage is corrupt; writes are blocked."); }
  if (!isValidReasoningAdjudicationBatch(parsed)) throw new Error("Adjudication storage is invalid; writes are blocked.");
  return parsed;
}

/** Creates an append-only decision record. It never modifies learner evidence or reviewer records. */
export function createReasoningAdjudication(
  event: EvidenceEvent,
  reviews: IndependentReasoningReview[],
  input: AdjudicationInput
): ReasoningAdjudication {
  if (!isEvidenceEvent(event) || event.mode !== "teach_back" || event.status !== "scored" || !event.humanReview) {
    throw new Error("Adjudication requires an existing human-reviewed teach-back artifact.");
  }
  const first = event.humanReview;
  const all = reviews.filter(review => review.eventId === event.id);
  if (all.length < 1 || all.some(review => !isIndependentReasoningReview(review))) {
    throw new Error("At least one valid independent follow-up review is required in addition to the first review.");
  }
  const rubricId = first.rubricId;
  const rubricVersion = first.rubricVersion;
  const rubricReviewReference = first.rubricReviewReference;
  const matching = all.every(review => review.rubricId === rubricId && review.rubricVersion === rubricVersion
    && review.rubricReviewReference === rubricReviewReference
    && review.ratings.length === first.ratings.length
    && first.ratings.every(base => {
      const candidate = review.ratings.find(rating => rating.criterionId === base.criterionId);
      return !!candidate && candidate.maxScore === base.maxScore && candidate.weight === base.weight;
    }));
  if (!matching) throw new Error("All compared reviews must use the exact same rubric version and criteria.");
  const reviewers = [first.reviewerReference, ...all.map(review => review.reviewerReference)];
  if (new Set(reviewers.map(identity)).size !== reviewers.length) throw new Error("Compared reviews must belong to distinct reviewers.");
  if (reviewers.length < 2) throw new Error("At least two distinct reviews are required.");
  if (!input.adjudicationId.trim() || !input.adjudicatorReference.trim()
    || !Number.isFinite(Date.parse(input.adjudicatedAt)) || !input.rationaleReference.trim()) {
    throw new Error("Adjudication ID, distinct adjudicator reference, valid timestamp, and rationale reference are required.");
  }
  if (reviewers.some(reviewer => identity(reviewer) === identity(input.adjudicatorReference))) {
    throw new Error("The adjudicator must be distinct from every compared reviewer.");
  }
  const latestReview = Math.max(Date.parse(first.reviewedAt), ...all.map(review => Date.parse(review.reviewedAt)));
  if (Date.parse(input.adjudicatedAt) < latestReview) throw new Error("Adjudication cannot predate any compared review.");
  const decisions = input.decisions;
  if (input.outcome === "unresolved") {
    if (decisions.length !== 0) throw new Error("Unresolved adjudication must not contain criterion scores.");
  } else if (input.outcome === "resolved") {
    if (decisions.length !== first.ratings.length) throw new Error("Resolved adjudication must address every rubric criterion.");
    const seen = new Set<string>();
    for (const decision of decisions) {
      const criterion = first.ratings.find(rating => rating.criterionId === decision.criterionId);
      if (!criterion || seen.has(decision.criterionId) || decision.maxScore !== criterion.maxScore
        || !Number.isFinite(decision.score) || decision.score < 0 || decision.score > criterion.maxScore
        || !decision.rationaleReference.trim()) throw new Error("Adjudication decisions must cover each criterion with valid scores and rationale references.");
      seen.add(decision.criterionId);
    }
  } else {
    throw new Error("Adjudication outcome is invalid.");
  }
  return {
    schemaVersion: 1, adjudicationId: input.adjudicationId.trim(), eventId: event.id,
    adjudicatorReference: input.adjudicatorReference.trim(), adjudicatedAt: input.adjudicatedAt,
    rubricId, rubricVersion, rubricReviewReference,
    comparedReviewRefs: ["original:" + first.reviewerReference, ...all.map(review => "sidecar:" + review.reviewId)].sort(),
    outcome: input.outcome, rationaleReference: input.rationaleReference.trim(),
    decisions: decisions.map(decision => ({ ...decision, criterionId: decision.criterionId.trim(), rationaleReference: decision.rationaleReference.trim() }))
  };
}

export function appendReasoningAdjudication(
  storage: MultiRaterStorage,
  adjudication: ReasoningAdjudication
): ReasoningAdjudication[] {
  if (!isReasoningAdjudication(adjudication)) throw new Error("Adjudication record is invalid.");
  const current = parseAdjudications(storage);
  if (current.length >= MAX_REASONING_ADJUDICATIONS) throw new Error("Adjudication storage has reached its safety limit.");
  if (current.some(record => record.adjudicationId === adjudication.adjudicationId)) throw new Error("This adjudication ID already exists.");
  if (current.some(record => record.eventId === adjudication.eventId && identity(record.adjudicatorReference) === identity(adjudication.adjudicatorReference))) {
    throw new Error("This adjudicator has already adjudicated this artifact.");
  }
  if (current.some(record => record.eventId === adjudication.eventId
    && (record.rubricId !== adjudication.rubricId || record.rubricVersion !== adjudication.rubricVersion
      || record.rubricReviewReference !== adjudication.rubricReviewReference))) {
    throw new Error("Adjudications for one artifact cannot mix rubric versions.");
  }
  const next = [...current, adjudication];
  storage.setItem(REASONING_ADJUDICATION_KEY, JSON.stringify(next));
  return next;
}

export function listReasoningAdjudications(storage: MultiRaterStorage, eventId: string): ReasoningAdjudication[] {
  return parseAdjudications(storage).filter(record => record.eventId === eventId);
}
