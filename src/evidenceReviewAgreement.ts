import type { EvidenceEvent, HumanReviewEvidence } from "./learningEvidenceEngine";

export type ReviewDisagreement = {
  eventId: string;
  dimension: EvidenceEvent["dimension"];
  reviewerCount: number;
  criterionDifferences: { criterionId: string; min: number; max: number; spread: number }[];
  needsAdjudication: boolean;
};

/**
 * Compares independent human reviews of the same attempt and rubric version.
 * Ratings are normalized to each criterion's declared maximum before comparison.
 * This is a transparent flagging heuristic, not an inter-rater reliability statistic.
 */
export function compareHumanReviews(
  reviews: EvidenceEvent[],
  options: { minimumSpread?: number; minimumReviewers?: number } = {}
): ReviewDisagreement[] {
  if (!Array.isArray(reviews)) throw new Error("A list of reviewed evidence events is required.");
  const minimumSpread = options.minimumSpread ?? 0.25;
  const minimumReviewers = options.minimumReviewers ?? 2;
  if (!Number.isFinite(minimumSpread) || minimumSpread < 0 || minimumSpread > 1
    || !Number.isInteger(minimumReviewers) || minimumReviewers < 2 || minimumReviewers > 10) {
    throw new Error("Disagreement thresholds must be within supported bounds.");
  }

  const groups = new Map<string, EvidenceEvent[]>();
  for (const event of reviews) {
    if (!event || event.status !== "scored" || event.mode !== "teach_back" || !event.humanReview) continue;
    const key = JSON.stringify([event.id, event.humanReview.rubricId, event.humanReview.rubricVersion]);
    const group = groups.get(key) ?? [];
    group.push(event);
    groups.set(key, group);
  }

  const results: ReviewDisagreement[] = [];
  for (const group of groups.values()) {
    const reviewers = new Set(group.map(event => event.humanReview!.reviewerReference));
    if (reviewers.size < minimumReviewers) continue;
    const first = group[0];
    const criteria = new Set(group.flatMap(event => event.humanReview!.ratings.map(rating => rating.criterionId)));
    const criterionDifferences = [...criteria].sort().flatMap(criterionId => {
      const normalized = group.flatMap(event => {
        const rating = event.humanReview!.ratings.find(item => item.criterionId === criterionId);
        return rating ? [rating.score / rating.maxScore] : [];
      });
      if (normalized.length !== group.length) return [{ criterionId, min: 0, max: 1, spread: 1 }];
      const min = Math.min(...normalized);
      const max = Math.max(...normalized);
      return max - min >= minimumSpread ? [{ criterionId, min, max, spread: max - min }] : [];
    });
    results.push({
      eventId: first.id,
      dimension: first.dimension,
      reviewerCount: reviewers.size,
      criterionDifferences,
      needsAdjudication: criterionDifferences.length > 0
    });
  }
  return results.sort((a, b) => a.eventId.localeCompare(b.eventId));
}
