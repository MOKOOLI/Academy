import { describe, expect, it } from "vitest";
import type { EvidenceEvent } from "./learningEvidenceEngine";
import type { ReasoningRubric, ReasoningReview } from "./structuredReasoningEvidence";
import {
  appendIndependentReasoningReview, createIndependentReasoningReview, isValidIndependentReasoningReviewBatch, listIndependentReasoningReviews,
  MULTI_RATER_REVIEW_KEY, summarizeReviewAgreement
} from "./multiRaterReasoningReview";

const rubric: ReasoningRubric = {
  id: "causal-chain", version: "1.0", reviewState: "reviewed", reviewReference: "rubric-review-17",
  criteria: [
    { id: "mechanism", weight: 2, maxScore: 4, labelFa: "مکانیسم", labelEn: "Mechanism" },
    { id: "evidence", weight: 1, maxScore: 2, labelFa: "شواهد", labelEn: "Evidence" }
  ]
};
const event: EvidenceEvent = {
  schemaVersion: 1, id: "attempt-1", lessonId: "bio:enzyme", lessonRevision: "r3",
  itemId: "teach-back-1", itemRevision: "q2", dimension: "causal", mode: "teach_back",
  sessionId: "session-1", occurredAt: "2026-12-31T10:00:00.000Z", status: "unscored",
  transfer: false, sourceIds: ["lesson:bio:enzyme#causal", "rubric:causal-chain@1.0", "rubric-review:rubric-review-17"]
};
function review(reviewerReference: string, mechanism: number, evidence: number): ReasoningReview {
  return {
    reviewerReference, reviewedAt: "2026-12-31T11:00:00.000Z",
    ratings: [{ criterionId: "mechanism", score: mechanism }, { criterionId: "evidence", score: evidence }]
  };
}
function storage() {
  const values = new Map<string, string>();
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, values };
}
function record(id: string, reviewer: string, mechanism: number, evidence: number) {
  return createIndependentReasoningReview(event, rubric, review(reviewer, mechanism, evidence), id);
}

describe("independent multi-rater reasoning reviews", () => {
  it("creates a separate criterion-level record without changing the learner evidence event", () => {
    const result = record("review-1", "assessor-a", 3, 1);
    expect(result).toMatchObject({ eventId: event.id, reviewerReference: "assessor-a", rubricId: rubric.id, rubricVersion: rubric.version, blindnessAttestation: "self_declared" });
    expect(result.ratings).toEqual([{ criterionId: "mechanism", score: 3, maxScore: 4, weight: 2 }, { criterionId: "evidence", score: 1, maxScore: 2, weight: 1 }]);
    expect(event.status).toBe("unscored");
    expect(event.humanReview).toBeUndefined();
  });

  it("requires the exact rubric version and a valid review timestamp", () => {
    expect(() => createIndependentReasoningReview(event, { ...rubric, version: "2.0" }, review("a", 3, 1), "r")).toThrow(/does not match/);
    expect(() => createIndependentReasoningReview(event, rubric, review("a", 3, 1), "")).toThrow();
    expect(() => createIndependentReasoningReview(event, rubric, { ...review("a", 3, 1), reviewedAt: "2026-12-31T09:00:00.000Z" }, "r")).toThrow(/predate/);
  });

  it("rejects malformed, duplicate, unknown, missing and out-of-range criterion ratings", () => {
    expect(() => createIndependentReasoningReview(event, rubric, { ...review("a", 3, 1), ratings: [{ criterionId: "mechanism", score: 3 }] }, "r")).toThrow();
    expect(() => createIndependentReasoningReview(event, rubric, { ...review("a", 3, 1), ratings: [{ criterionId: "mechanism", score: 3 }, { criterionId: "mechanism", score: 2 }] }, "r")).toThrow();
    expect(() => createIndependentReasoningReview(event, rubric, { ...review("a", 3, 1), ratings: [{ criterionId: "mechanism", score: 9 }, { criterionId: "evidence", score: 1 }] }, "r")).toThrow();
  });

  it("appends reviews and blocks duplicate review IDs and duplicate reviewers per artifact", () => {
    const store = storage();
    appendIndependentReasoningReview(store, record("review-1", "Assessor-A", 3, 1));
    expect(() => appendIndependentReasoningReview(store, record("review-2", " assessor-a ", 4, 2))).toThrow(/already reviewed/);
    expect(() => appendIndependentReasoningReview(store, record("review-1", "assessor-b", 4, 2))).toThrow(/ID already exists/);
    expect(listIndependentReasoningReviews(store, event.id)).toHaveLength(1);
    expect(JSON.parse(store.values.get(MULTI_RATER_REVIEW_KEY) ?? "[]")).toHaveLength(1);
  });

  it("blocks mixing rubric versions for one artifact", () => {
    const store = storage();
    appendIndependentReasoningReview(store, record("review-1", "a", 3, 1));
    const otherRubric = { ...rubric, version: "2.0" };
    const otherEvent = { ...event, sourceIds: ["lesson:bio:enzyme#causal", "rubric:causal-chain@2.0", "rubric-review:rubric-review-17"] };
    const second = createIndependentReasoningReview(otherEvent, otherRubric, review("b", 3, 1), "review-2");
    expect(() => appendIndependentReasoningReview(store, second)).toThrow(/cannot mix rubric versions/);
  });

  it("uses collision-safe tuple identities and exact rubric tuples in batch validation", () => {
    const first = { ...record("r1", "reviewer", 3, 1), eventId: "attempt::one" };
    const second = { ...record("r2", "reviewer", 3, 1), eventId: "attempt" };
    const distinctPair = [
      { ...first, reviewerReference: "two" },
      { ...second, reviewerReference: "one::two" }
    ];
    expect(isValidIndependentReasoningReviewBatch(distinctPair)).toBe(true);

    const rubricCollisionA = { ...record("r3", "a", 3, 1), rubricId: "rubric@one", rubricVersion: "2", rubricReviewReference: "ref" };
    const rubricCollisionB = { ...record("r4", "b", 3, 1), rubricId: "rubric", rubricVersion: "one@2", rubricReviewReference: "ref" };
    expect(isValidIndependentReasoningReviewBatch([rubricCollisionA, rubricCollisionB])).toBe(false);
  });

  it("blocks writes when the local sidecar is corrupt", () => {
    const store = storage();
    store.setItem(MULTI_RATER_REVIEW_KEY, "{");
    expect(() => appendIndependentReasoningReview(store, record("review-1", "a", 3, 1))).toThrow(/corrupt/);
    expect(store.getItem(MULTI_RATER_REVIEW_KEY)).toBe("{");
  });

  it("does not report agreement with fewer than three independent reviewers", () => {
    const records = [record("r1", "a", 3, 1), record("r2", "b", 3, 1)];
    const summary = summarizeReviewAgreement(event, records);
    expect(summary.state).toBe("insufficient_raters");
    expect(summary.exactAgreementRate).toBeNull();
  });

  it("reports descriptive pairwise agreement only with three distinct reviewers and shared criteria", () => {
    const records = [record("r1", "a", 4, 2), record("r2", "b", 3, 2), record("r3", "c", 4, 1)];
    const summary = summarizeReviewAgreement(event, records);
    expect(summary.state).toBe("descriptive_only");
    expect(summary.reviewerCount).toBe(3);
    expect(summary.criterionCount).toBe(2);
    expect(summary.pairwiseComparisons).toBe(6);
    expect(summary.exactAgreementRate).toBeCloseTo(2 / 6);
    expect(summary.withinQuarterScaleRate).toBeCloseTo(4 / 6);
    expect(summary.note).toMatch(/not a validated reliability coefficient/);
  });

  it("prevents the first reviewer from submitting a second independent review", () => {
    const first: EvidenceEvent = {
      ...event, status: "scored", score: 0.75,
      humanReview: {
        reviewerReference: "assessor-a", reviewedAt: "2026-12-31T11:00:00.000Z",
        rubricId: rubric.id, rubricVersion: rubric.version, rubricReviewReference: rubric.reviewReference!,
        ratings: [{ criterionId: "mechanism", score: 3, maxScore: 4, weight: 2 }, { criterionId: "evidence", score: 1, maxScore: 2, weight: 1 }]
      },
      sourceIds: [...event.sourceIds, "human-review:assessor-a", "human-reviewed-at:2026-12-31T11:00:00.000Z", "rubric-rating:fnv1a-test"]
    };
    expect(() => createIndependentReasoningReview(first, rubric, review(" Assessor-A ", 4, 2), "r2")).toThrow(/original reviewer/);
  });

  it("includes the existing first human review but does not double-count the same reviewer", () => {
    const first = record("r1", "a", 4, 2);
    const scoredEvent: EvidenceEvent = {
      ...event, status: "scored", score: 1,
      humanReview: {
        reviewerReference: "assessor-a", reviewedAt: "2026-12-31T11:00:00.000Z",
        rubricId: rubric.id, rubricVersion: rubric.version, rubricReviewReference: rubric.reviewReference!,
        ratings: first.ratings
      },
      sourceIds: [...event.sourceIds, "human-review:assessor-a", "human-reviewed-at:2026-12-31T11:00:00.000Z", "rubric-rating:fnv1a-test"]
    };
    const additional = [record("r2", "b", 3, 1), record("r3", "c", 4, 2), record("r4", " ASSESSOR-A ", 0, 0)];
    const summary = summarizeReviewAgreement(scoredEvent, additional);
    expect(summary.reviewerCount).toBe(3);
    expect(summary.state).toBe("descriptive_only");
  });
});
