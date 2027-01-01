import { describe, expect, it } from "vitest";
import type { EvidenceEvent } from "./learningEvidenceEngine";
import type { IndependentReasoningReview } from "./multiRaterReasoningReview";
import {
  appendReasoningAdjudication, createReasoningAdjudication, isValidReasoningAdjudicationBatch,
  listReasoningAdjudications, REASONING_ADJUDICATION_KEY, type AdjudicationInput
} from "./reasoningAdjudication";
import type { ReasoningRubric } from "./structuredReasoningEvidence";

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
  sessionId: "session-1", occurredAt: "2026-12-31T10:00:00.000Z", status: "scored", score: 0.75,
  transfer: false, sourceIds: ["lesson:bio:enzyme#causal", "rubric:causal-chain@1.0", "rubric-review:rubric-review-17",
    "human-review:assessor-a", "human-reviewed-at:2026-12-31T11:00:00.000Z", "rubric-rating:fixture"],
  humanReview: {
    reviewerReference: "assessor-a", reviewedAt: "2026-12-31T11:00:00.000Z",
    rubricId: rubric.id, rubricVersion: rubric.version, rubricReviewReference: rubric.reviewReference!,
    ratings: [{ criterionId: "mechanism", score: 2, maxScore: 4, weight: 2 }, { criterionId: "evidence", score: 1, maxScore: 2, weight: 1 }]
  }
};
const sidecar: IndependentReasoningReview = {
  schemaVersion: 1, reviewId: "review-b", eventId: event.id, reviewerReference: "assessor-b",
  reviewedAt: "2026-12-31T12:00:00.000Z", rubricId: rubric.id, rubricVersion: rubric.version,
  rubricReviewReference: rubric.reviewReference!,
  ratings: [{ criterionId: "mechanism", score: 4, maxScore: 4, weight: 2 }, { criterionId: "evidence", score: 0, maxScore: 2, weight: 1 }],
  blindnessAttestation: "self_declared"
};
const input: AdjudicationInput = {
  adjudicationId: "adjudication-1", adjudicatorReference: "senior-reviewer-c",
  adjudicatedAt: "2026-12-31T13:00:00.000Z", outcome: "resolved",
  rationaleReference: "decision-record-17",
  decisions: [
    { criterionId: "mechanism", score: 3, maxScore: 4, rationaleReference: "decision-record-17#mechanism" },
    { criterionId: "evidence", score: 1, maxScore: 2, rationaleReference: "decision-record-17#evidence" }
  ]
};
function storage() {
  const values = new Map<string, string>();
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, values };
}

describe("append-only reasoning adjudication", () => {
  it("records a criterion-level resolution without changing the learner event or reviewer scores", () => {
    const beforeEvent = JSON.stringify(event);
    const beforeReview = JSON.stringify(sidecar);
    const result = createReasoningAdjudication(event, [sidecar], input);
    expect(result).toMatchObject({
      eventId: event.id, adjudicatorReference: "senior-reviewer-c", outcome: "resolved",
      comparedReviewRefs: ["original:assessor-a", "sidecar:review-b"]
    });
    expect(result.decisions).toHaveLength(2);
    expect(JSON.stringify(event)).toBe(beforeEvent);
    expect(JSON.stringify(sidecar)).toBe(beforeReview);
  });

  it("requires an existing first review and at least one valid independent follow-up review", () => {
    expect(() => createReasoningAdjudication({ ...event, humanReview: undefined }, [sidecar], input)).toThrow(/human-reviewed/);
    expect(() => createReasoningAdjudication(event, [], input)).toThrow(/At least one valid/);
  });

  it("rejects an adjudicator who participated in the reviews and rejects early timestamps", () => {
    expect(() => createReasoningAdjudication(event, [sidecar], { ...input, adjudicatorReference: " ASSESSOR-B " })).toThrow(/distinct/);
    expect(() => createReasoningAdjudication(event, [sidecar], { ...input, adjudicatedAt: "2026-12-31T11:30:00.000Z" })).toThrow(/predate/);
  });

  it("requires exact rubric provenance and complete criterion coverage for resolved outcomes", () => {
    expect(() => createReasoningAdjudication(event, [{ ...sidecar, rubricVersion: "2.0" }], input)).toThrow(/same rubric/);
    expect(() => createReasoningAdjudication(event, [sidecar], { ...input, decisions: input.decisions.slice(0, 1) })).toThrow(/every rubric criterion/);
    expect(() => createReasoningAdjudication(event, [sidecar], { ...input, decisions: [{ ...input.decisions[0], score: 8 }, input.decisions[1]] })).toThrow(/valid scores/);
  });

  it("allows an unresolved decision only without criterion scores", () => {
    const result = createReasoningAdjudication(event, [sidecar], { ...input, outcome: "unresolved", decisions: [] });
    expect(result.outcome).toBe("unresolved");
    expect(result.decisions).toEqual([]);
    expect(() => createReasoningAdjudication(event, [sidecar], { ...input, outcome: "unresolved" })).toThrow(/must not contain/);
  });

  it("appends, lists and rejects duplicate adjudicators and IDs", () => {
    const store = storage();
    const result = createReasoningAdjudication(event, [sidecar], input);
    appendReasoningAdjudication(store, result);
    expect(listReasoningAdjudications(store, event.id)).toEqual([result]);
    expect(() => appendReasoningAdjudication(store, result)).toThrow(/ID already exists/);
    expect(() => appendReasoningAdjudication(store, { ...result, adjudicationId: "another-id", adjudicatorReference: " SENIOR-REVIEWER-C " })).toThrow(/already adjudicated/);
  });

  it("uses collision-safe tuple identities and exact rubric tuples in batch validation", () => {
    const first = { ...createReasoningAdjudication(event, [sidecar], input), eventId: "attempt::one" };
    const second = { ...createReasoningAdjudication(event, [sidecar], { ...input, adjudicationId: "adjudication-2" }), eventId: "attempt" };
    const distinctPair = [
      { ...first, adjudicatorReference: "two" },
      { ...second, adjudicatorReference: "one::two" }
    ];
    expect(isValidReasoningAdjudicationBatch(distinctPair)).toBe(true);

    const rubricCollisionA = { ...first, eventId: "same-event", adjudicationId: "adj-a", rubricId: "rubric@one", rubricVersion: "2", rubricReviewReference: "ref" };
    const rubricCollisionB = { ...second, eventId: "same-event", adjudicationId: "adj-b", rubricId: "rubric", rubricVersion: "one@2", rubricReviewReference: "ref" };
    expect(isValidReasoningAdjudicationBatch([rubricCollisionA, rubricCollisionB])).toBe(false);
  });

  it("fails closed on corrupt storage and validates complete batches", () => {
    const store = storage();
    store.setItem(REASONING_ADJUDICATION_KEY, "{");
    expect(() => appendReasoningAdjudication(store, createReasoningAdjudication(event, [sidecar], input))).toThrow(/corrupt/);
    expect(isValidReasoningAdjudicationBatch([createReasoningAdjudication(event, [sidecar], input)])).toBe(true);
    expect(isValidReasoningAdjudicationBatch([{ ...createReasoningAdjudication(event, [sidecar], input), outcome: "resolved", decisions: [] }])).toBe(false);
  });
});
