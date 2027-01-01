import { isEvidenceEvent, type EvidenceEvent, type HumanReviewEvidence } from "./learningEvidenceEngine";
import type { ReasoningRubric, ReasoningReview } from "./structuredReasoningEvidence";

export const MULTI_RATER_REVIEW_KEY = "bioacademy.multi-rater-reviews.v1";
export const MAX_MULTI_RATER_REVIEWS = 10000;

export type IndependentReasoningReview = {
  schemaVersion: 1;
  reviewId: string;
  eventId: string;
  reviewerReference: string;
  reviewedAt: string;
  rubricId: string;
  rubricVersion: string;
  rubricReviewReference: string;
  ratings: HumanReviewEvidence["ratings"];
  blindnessAttestation: "self_declared";
};

export type AgreementSummary = {
  state: "insufficient_raters" | "descriptive_only";
  reviewerCount: number;
  criterionCount: number;
  pairwiseComparisons: number;
  exactAgreementRate: number | null;
  withinQuarterScaleRate: number | null;
  meanAbsoluteNormalizedDifference: number | null;
  note: string;
};

export interface MultiRaterStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function reviewerKey(value: string): string {
  return value.trim().toLocaleLowerCase("en-US");
}

export function isValidIndependentReasoningReviewBatch(value: unknown): value is IndependentReasoningReview[] {
  if (!Array.isArray(value) || value.length > MAX_MULTI_RATER_REVIEWS || !value.every(isIndependentReasoningReview)) return false;
  const ids = new Set<string>();
  const reviewerPairs = new Set<string>();
  const eventRubrics = new Map<string, string>();
  for (const review of value) {
    const pair = JSON.stringify([review.eventId, reviewerKey(review.reviewerReference)]);
    const rubric = JSON.stringify([review.rubricId, review.rubricVersion, review.rubricReviewReference]);
    if (ids.has(review.reviewId) || reviewerPairs.has(pair) || (eventRubrics.has(review.eventId) && eventRubrics.get(review.eventId) !== rubric)) return false;
    ids.add(review.reviewId);
    reviewerPairs.add(pair);
    eventRubrics.set(review.eventId, rubric);
  }
  return true;
}

function parseReviews(storage: MultiRaterStorage): IndependentReasoningReview[] {
  const raw = storage.getItem(MULTI_RATER_REVIEW_KEY);
  if (raw === null) return [];
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { throw new Error("Multi-rater review storage is corrupt; writes are blocked."); }
  if (!isValidIndependentReasoningReviewBatch(parsed)) throw new Error("Multi-rater review storage is invalid; writes are blocked.");
  return parsed;
}

export function isIndependentReasoningReview(value: unknown): value is IndependentReasoningReview {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  if (r.schemaVersion !== 1 || typeof r.reviewId !== "string" || !r.reviewId.trim()
    || typeof r.eventId !== "string" || !r.eventId.trim()
    || typeof r.reviewerReference !== "string" || !r.reviewerReference.trim()
    || typeof r.reviewedAt !== "string" || !Number.isFinite(Date.parse(r.reviewedAt))
    || typeof r.rubricId !== "string" || !r.rubricId.trim()
    || typeof r.rubricVersion !== "string" || !r.rubricVersion.trim()
    || typeof r.rubricReviewReference !== "string" || !r.rubricReviewReference.trim()
    || r.blindnessAttestation !== "self_declared" || !Array.isArray(r.ratings) || r.ratings.length === 0) return false;
  const ids = new Set<string>();
  for (const candidate of r.ratings) {
    if (!candidate || typeof candidate !== "object") return false;
    const rating = candidate as Record<string, unknown>;
    if (typeof rating.criterionId !== "string" || !rating.criterionId.trim() || ids.has(rating.criterionId)
      || typeof rating.score !== "number" || !Number.isFinite(rating.score) || rating.score < 0
      || typeof rating.maxScore !== "number" || !Number.isFinite(rating.maxScore) || rating.maxScore <= 0 || rating.score > rating.maxScore
      || typeof rating.weight !== "number" || !Number.isFinite(rating.weight) || rating.weight <= 0
      || (rating.feedbackReference !== undefined && (typeof rating.feedbackReference !== "string" || !rating.feedbackReference.trim()))) return false;
    ids.add(rating.criterionId);
  }
  return true;
}

/** Creates a separate review record; it never changes the learner's evidence event or its existing score. */
export function createIndependentReasoningReview(
  event: EvidenceEvent,
  rubric: ReasoningRubric,
  review: ReasoningReview,
  reviewId: string
): IndependentReasoningReview {
  if (!isEvidenceEvent(event) || event.mode !== "teach_back" || !["unscored", "scored"].includes(event.status)) {
    throw new Error("Independent reviews require a valid teach-back evidence event.");
  }
  if (rubric.reviewState !== "reviewed" || !rubric.id.trim() || !rubric.version.trim() || !rubric.reviewReference?.trim()
    || !Array.isArray(rubric.criteria) || !rubric.criteria.length
    || rubric.criteria.some(c => !c.id.trim() || !c.labelFa.trim() || !c.labelEn.trim() || !Number.isFinite(c.weight) || c.weight <= 0 || !Number.isFinite(c.maxScore) || c.maxScore <= 0)
    || new Set(rubric.criteria.map(c => c.id)).size !== rubric.criteria.length) {
    throw new Error("A versioned, reviewed rubric with unique bilingual criteria is required.");
  }
  if (event.sourceIds.includes("rubric:" + rubric.id + "@" + rubric.version) === false
    || !event.sourceIds.includes("rubric-review:" + (rubric.reviewReference ?? ""))) {
    throw new Error("The independent review rubric does not match the artifact's recorded rubric version.");
  }
  if (!reviewId.trim() || !review.reviewerReference.trim() || !Number.isFinite(Date.parse(review.reviewedAt))) {
    throw new Error("A review ID, reviewer reference, and valid timestamp are required.");
  }
  if (Date.parse(review.reviewedAt) < Date.parse(event.occurredAt)) throw new Error("A review cannot predate the reasoning attempt.");
  if (event.humanReview && reviewerKey(event.humanReview.reviewerReference) === reviewerKey(review.reviewerReference)) {
    throw new Error("The original reviewer cannot submit a second independent review of the same artifact.");
  }
  const expected = new Map(rubric.criteria.map(c => [c.id, c]));
  if (!expected.size || review.ratings.length !== expected.size) throw new Error("Every rubric criterion must receive exactly one rating.");
  const seen = new Set<string>();
  const ratings = review.ratings.map(rating => {
    const criterion = expected.get(rating.criterionId);
    if (!criterion || seen.has(rating.criterionId) || !Number.isFinite(rating.score)
      || rating.score < 0 || rating.score > criterion.maxScore
      || (rating.feedbackReference !== undefined && !rating.feedbackReference.trim())) {
      throw new Error("Independent ratings contain an unknown, duplicate, or out-of-range criterion score.");
    }
    seen.add(rating.criterionId);
    return {
      criterionId: rating.criterionId, score: rating.score, maxScore: criterion.maxScore, weight: criterion.weight,
      ...(rating.feedbackReference ? { feedbackReference: rating.feedbackReference } : {})
    };
  });
  return {
    schemaVersion: 1, reviewId, eventId: event.id, reviewerReference: review.reviewerReference.trim(),
    reviewedAt: review.reviewedAt, rubricId: rubric.id, rubricVersion: rubric.version,
    rubricReviewReference: rubric.reviewReference!, ratings, blindnessAttestation: "self_declared"
  };
}

/** Append-only local sidecar ledger. Duplicate reviewer identities per artifact are rejected. */
export function appendIndependentReasoningReview(
  storage: MultiRaterStorage,
  review: IndependentReasoningReview
): IndependentReasoningReview[] {
  if (!isIndependentReasoningReview(review)) throw new Error("Independent review record is invalid.");
  const current = parseReviews(storage);
  if (current.length >= MAX_MULTI_RATER_REVIEWS) throw new Error("Multi-rater review storage has reached its safety limit.");
  if (current.some(r => r.reviewId === review.reviewId)) throw new Error("This review ID already exists.");
  if (current.some(r => r.eventId === review.eventId && reviewerKey(r.reviewerReference) === reviewerKey(review.reviewerReference))) {
    throw new Error("This reviewer has already reviewed this artifact.");
  }
  if (current.some(r => r.eventId === review.eventId && (r.rubricId !== review.rubricId || r.rubricVersion !== review.rubricVersion))) {
    throw new Error("Reviews for one artifact cannot mix rubric versions.");
  }
  const next = [...current, review];
  storage.setItem(MULTI_RATER_REVIEW_KEY, JSON.stringify(next));
  return next;
}

export function listIndependentReasoningReviews(storage: MultiRaterStorage, eventId: string): IndependentReasoningReview[] {
  return parseReviews(storage).filter(review => review.eventId === eventId);
}

/** Descriptive agreement only; deliberately not kappa, ICC, reliability, consensus, or adjudication. */
export function summarizeReviewAgreement(
  event: EvidenceEvent,
  independentReviews: IndependentReasoningReview[]
): AgreementSummary {
  const records: HumanReviewEvidence[] = [
    ...(event.humanReview ? [event.humanReview] : []),
    ...independentReviews.filter(r => r.eventId === event.id).map(r => ({
      reviewerReference: r.reviewerReference, reviewedAt: r.reviewedAt, rubricId: r.rubricId,
      rubricVersion: r.rubricVersion, rubricReviewReference: r.rubricReviewReference, ratings: r.ratings
    }))
  ];
  const unique = new Map<string, HumanReviewEvidence>();
  for (const record of records) { const key = reviewerKey(record.reviewerReference); if (!unique.has(key)) unique.set(key, record); }
  const reviewers = [...unique.values()];
  const criterionIds = reviewers.length ? reviewers[0].ratings.map(r => r.criterionId) : [];
  const consistent = reviewers.every(r => r.rubricId === reviewers[0]?.rubricId
    && r.rubricVersion === reviewers[0]?.rubricVersion
    && r.rubricReviewReference === reviewers[0]?.rubricReviewReference
    && r.ratings.length === criterionIds.length
    && criterionIds.every(id => {
      const candidate = r.ratings.find(x => x.criterionId === id);
      const baseline = reviewers[0].ratings.find(x => x.criterionId === id);
      return !!candidate && !!baseline && candidate.maxScore === baseline.maxScore && candidate.weight === baseline.weight;
    }));
  if (reviewers.length < 3 || !consistent || criterionIds.length < 2) {
    return {
      state: "insufficient_raters", reviewerCount: reviewers.length, criterionCount: criterionIds.length,
      pairwiseComparisons: 0, exactAgreementRate: null, withinQuarterScaleRate: null,
      meanAbsoluteNormalizedDifference: null,
      note: "At least three distinct reviewers using the same rubric version and two shared criteria are required even for descriptive comparison."
    };
  }
  let exact = 0, within = 0, absolute = 0, comparisons = 0;
  for (let i = 0; i < reviewers.length; i++) {
    for (let j = i + 1; j < reviewers.length; j++) {
      for (const criterionId of criterionIds) {
        const a = reviewers[i].ratings.find(r => r.criterionId === criterionId)!;
        const b = reviewers[j].ratings.find(r => r.criterionId === criterionId)!;
        const difference = Math.abs(a.score / a.maxScore - b.score / b.maxScore);
        if (difference === 0) exact++;
        if (difference <= 0.25) within++;
        absolute += difference;
        comparisons++;
      }
    }
  }
  return {
    state: "descriptive_only", reviewerCount: reviewers.length, criterionCount: criterionIds.length,
    pairwiseComparisons: comparisons, exactAgreementRate: exact / comparisons,
    withinQuarterScaleRate: within / comparisons, meanAbsoluteNormalizedDifference: absolute / comparisons,
    note: "Exploratory descriptive agreement only. This small-sample summary is not a validated reliability coefficient, consensus score, or proof of reviewer qualification."
  };
}
