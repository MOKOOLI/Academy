import type { EvidenceEvent, HumanReviewEvidence } from "./learningEvidenceEngine";

export type HumanReviewInput = {
  reviewerReference: string;
  reviewedAt: string;
  rubricId: string;
  rubricVersion: string;
  rubricReviewReference: string;
  ratings: HumanReviewEvidence["ratings"];
};

/**
 * Converts a saved, unscored teach-back response into a scored evidence event.
 * The score is a weighted mean of criterion-level normalized ratings; it is
 * never inferred from learner prose. Reviewer and rubric provenance are required.
 */
export function createHumanReviewedTeachBackEvent(
  original: EvidenceEvent,
  input: HumanReviewInput
): EvidenceEvent {
  if (!original || original.status !== "unscored" || original.mode !== "teach_back"
    || !original.responseText?.trim()) {
    throw new Error("Only a saved, unscored teach-back response can receive human review.");
  }
  const required = [input?.reviewerReference, input?.rubricId, input?.rubricVersion, input?.rubricReviewReference];
  if (required.some(value => typeof value !== "string" || !value.trim())
    || typeof input.reviewedAt !== "string" || !Number.isFinite(Date.parse(input.reviewedAt))
    || Date.parse(input.reviewedAt) < Date.parse(original.occurredAt)) {
    throw new Error("Reviewer, rubric, review reference, and a valid non-earlier review date are required.");
  }
  if (!Array.isArray(input.ratings) || input.ratings.length < 1 || input.ratings.length > 20) {
    throw new Error("A human review must contain between 1 and 20 rubric criteria.");
  }

  const seen = new Set<string>();
  let weightedScore = 0;
  let totalWeight = 0;
  for (const rating of input.ratings) {
    if (!rating || typeof rating.criterionId !== "string" || !rating.criterionId.trim()
      || seen.has(rating.criterionId)
      || typeof rating.score !== "number" || !Number.isFinite(rating.score) || rating.score < 0
      || typeof rating.maxScore !== "number" || !Number.isFinite(rating.maxScore) || rating.maxScore <= 0 || rating.score > rating.maxScore
      || typeof rating.weight !== "number" || !Number.isFinite(rating.weight) || rating.weight <= 0
      || (rating.feedbackReference !== undefined && (typeof rating.feedbackReference !== "string" || !rating.feedbackReference.trim()))) {
      throw new Error("Each rubric criterion must have a unique ID and valid score, maximum, positive weight, and optional feedback reference.");
    }
    seen.add(rating.criterionId);
    weightedScore += (rating.score / rating.maxScore) * rating.weight;
    totalWeight += rating.weight;
  }

  const humanReview: HumanReviewEvidence = {
    reviewerReference: input.reviewerReference.trim(),
    reviewedAt: new Date(input.reviewedAt).toISOString(),
    rubricId: input.rubricId.trim(),
    rubricVersion: input.rubricVersion.trim(),
    rubricReviewReference: input.rubricReviewReference.trim(),
    ratings: input.ratings.map(rating => ({ ...rating, criterionId: rating.criterionId.trim() }))
  };
  const sourceIds = [...new Set([
    ...original.sourceIds,
    "human-review:" + humanReview.reviewerReference,
    "human-reviewed-at:" + humanReview.reviewedAt,
    "rubric:" + humanReview.rubricId + "@" + humanReview.rubricVersion,
    "rubric-review:" + humanReview.rubricReviewReference,
    ...humanReview.ratings.map(rating => "rubric-rating:" + rating.criterionId + ":" + rating.score + "/" + rating.maxScore)
  ])];
  if (sourceIds.length > 30) {
    throw new Error("The reviewed event would exceed the 30-reference provenance limit; reduce the original references or rubric criteria.");
  }
  const reviewed: EvidenceEvent = {
    ...original,
    status: "scored",
    score: weightedScore / totalWeight,
    sourceIds,
    humanReview
  };
  return reviewed;
}
