import { describe, expect, it } from "vitest";
import {
  appendLearningEvidence, appendLearningEvidenceBatch, invalidateLearningEvidence, LEARNING_EVIDENCE_KEY,
  loadLearningEvidence, replaceUnscoredReasoningEvidence
} from "./learningEvidenceStore";
import type { EvidenceEvent } from "./learningEvidenceEngine";

const makeEvent = (id: string): EvidenceEvent => ({
  schemaVersion: 1, id, lessonId: "bio-1", lessonRevision: "r1",
  itemId: "item-1", itemRevision: "v1", dimension: "mechanism",
  mode: "mechanism_map", sessionId: "session-1",
  occurredAt: "2026-12-30T10:00:00.000Z", status: "scored",
  score: 0.8, transfer: false, sourceIds: ["lesson:bio-1#mechanism"]
});
function memoryStore(initial?: Record<string, string>) {
  const values = new Map(Object.entries(initial ?? {}));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    values
  };
}

describe("local learning evidence store", () => {
  it("loads an empty store without creating browser globals", () => {
    expect(loadLearningEvidence(memoryStore())).toMatchObject({ events: [], corrupt: false, rejected: 0 });
  });
  it("persists an unscored learner response without treating it as mastery", () => {\n    const store = memoryStore();\n    const pending: EvidenceEvent = { ...makeEvent("draft"), status: "unscored", score: undefined, responseText: "My own explanation" };\n    const result = appendLearningEvidence(store, pending);\n    expect(result.events[0].responseText).toBe("My own explanation");\n    expect(result.events[0].status).toBe("unscored");\n  });\n  it("appends valid events and preserves them as JSON", () => {
    const store = memoryStore();
    const result = appendLearningEvidence(store, makeEvent("e1"));
    expect(result.events.map(e => e.id)).toEqual(["e1"]);
    expect(JSON.parse(store.values.get(LEARNING_EVIDENCE_KEY) ?? "[]")).toHaveLength(1);
  });
  it("appends a complete assessment batch in one storage write", () => {
    const store = memoryStore();
    const result = appendLearningEvidenceBatch(store, [makeEvent("e1"), { ...makeEvent("e2"), itemId: "item-2" }]);
    expect(result.events.map(event => event.id)).toEqual(["e1", "e2"]);
    expect(JSON.parse(store.values.get(LEARNING_EVIDENCE_KEY) ?? "[]")).toHaveLength(2);
  });
  it("rejects a batch with duplicate IDs without partially writing", () => {
    const store = memoryStore();
    expect(() => appendLearningEvidenceBatch(store, [makeEvent("same"), { ...makeEvent("same"), itemId: "item-2" }])).toThrow(/duplicate/i);
    expect(store.values.has(LEARNING_EVIDENCE_KEY)).toBe(false);
  });
  it("rejects duplicate event IDs", () => {
    const store = memoryStore();
    appendLearningEvidence(store, makeEvent("e1"));
    expect(() => appendLearningEvidence(store, makeEvent("e1"))).toThrow(/already exists/i);
  });
  it("does not overwrite corrupt JSON during append", () => {
    const store = memoryStore({ [LEARNING_EVIDENCE_KEY]: "not-json" });
    expect(loadLearningEvidence(store).corrupt).toBe(true);
    expect(() => appendLearningEvidence(store, makeEvent("e1"))).toThrow(/recovery/i);
    expect(store.values.get(LEARNING_EVIDENCE_KEY)).toBe("not-json");
  });
  it("does not silently discard malformed events during append", () => {
    const store = memoryStore({ [LEARNING_EVIDENCE_KEY]: JSON.stringify([{ id: "bad" }]) });
    expect(loadLearningEvidence(store).rejected).toBe(1);
    expect(() => appendLearningEvidence(store, makeEvent("e1"))).toThrow(/recovery/i);
  });
  it("invalidates an event while preserving its historical record", () => {
    const store = memoryStore();
    appendLearningEvidence(store, makeEvent("e1"));
    const result = invalidateLearningEvidence(store, "e1");
    expect(result.events).toHaveLength(1);
    expect(result.events[0].status).toBe("invalidated");
  });
  it("rejects attempts to invalidate unknown IDs", () => {
    expect(() => invalidateLearningEvidence(memoryStore(), "missing")).toThrow(/not found/i);
  });
  it("rejects invalid event data before writing", () => {
    const store = memoryStore();
    expect(() => appendLearningEvidence(store, { ...makeEvent("bad"), score: 2 })).toThrow(/invalid/i);
    expect(store.values.has(LEARNING_EVIDENCE_KEY)).toBe(false);
  });
  it("replaces only a matching unscored teach-back event while preserving its identity", () => {
    const store = memoryStore();
    const pending: EvidenceEvent = { ...makeEvent("reasoning-1"), mode: "teach_back", status: "unscored", score: undefined, sourceIds: ["prompt:enzyme", "rubric:rubric@1", "rubric-review:review-ref"] };
    appendLearningEvidence(store, pending);
    const reviewed: EvidenceEvent = { ...pending, status: "scored", score: 0.75, humanReview: { reviewerReference: "reviewer-1", reviewedAt: "2026-12-31T11:00:00.000Z", rubricId: "rubric", rubricVersion: "1", rubricReviewReference: "review-ref", ratings: [{ criterionId: "mechanism", score: 3, maxScore: 4, weight: 1 }] }, sourceIds: [...pending.sourceIds, "human-review:reviewer-1", "human-reviewed-at:2026-12-31T11:00:00.000Z", "rubric-rating:fnv1a-12345678"] };
    const result = replaceUnscoredReasoningEvidence(store, reviewed);
    expect(result.events).toHaveLength(1);
    expect(result.events[0]).toEqual(reviewed);
  });
  it("rejects a second review and refuses to change original provenance", () => {
    const store = memoryStore();
    const pending: EvidenceEvent = { ...makeEvent("reasoning-1"), mode: "teach_back", status: "unscored", score: undefined, sourceIds: ["prompt:enzyme", "rubric:rubric@1", "rubric-review:review-ref"] };
    appendLearningEvidence(store, pending);
    const reviewed: EvidenceEvent = { ...pending, status: "scored", score: 0.75, humanReview: { reviewerReference: "r", reviewedAt: "2026-12-31T11:00:00.000Z", rubricId: "rubric", rubricVersion: "1", rubricReviewReference: "review-ref", ratings: [{ criterionId: "mechanism", score: 3, maxScore: 4, weight: 1 }] }, sourceIds: [...pending.sourceIds, "human-review:r", "human-reviewed-at:2026-12-31T11:00:00.000Z", "rubric-rating:fnv1a-12345678"] };
    replaceUnscoredReasoningEvidence(store, reviewed);
    expect(() => replaceUnscoredReasoningEvidence(store, reviewed)).toThrow(/Only an unscored/);
    const altered = memoryStore();
    appendLearningEvidence(altered, pending);
    expect(() => replaceUnscoredReasoningEvidence(altered, { ...reviewed, lessonRevision: "r2" })).toThrow(/provenance/);
    expect(loadLearningEvidence(altered).events[0].status).toBe("unscored");
  });
  it("rejects a review transition without human reviewer and rating provenance", () => {
    const store = memoryStore();
    const pending: EvidenceEvent = { ...makeEvent("reasoning-1"), mode: "teach_back", status: "unscored", score: undefined, sourceIds: ["prompt:enzyme"] };
    appendLearningEvidence(store, pending);
    const forged: EvidenceEvent = { ...pending, status: "scored", score: 1, sourceIds: ["prompt:enzyme"] };
    expect(() => replaceUnscoredReasoningEvidence(store, forged)).toThrow(/human-scored teach-back/);
    expect(loadLearningEvidence(store).events[0].status).toBe("unscored");
  });
  it("does not modify corrupt storage during a review transition", () => {
    const store = memoryStore({ [LEARNING_EVIDENCE_KEY]: "not-json" });
    const reviewed: EvidenceEvent = { ...makeEvent("e"), mode: "teach_back", humanReview: { reviewerReference: "r", reviewedAt: "2026-12-31T11:00:00.000Z", rubricId: "rubric", rubricVersion: "1", rubricReviewReference: "review-ref", ratings: [{ criterionId: "mechanism", score: 3, maxScore: 4, weight: 1 }] }, sourceIds: ["rubric:rubric@1", "rubric-review:review-ref", "human-review:r", "human-reviewed-at:2026-12-31T11:00:00.000Z", "rubric-rating:fnv1a-12345678"] };
    expect(() => replaceUnscoredReasoningEvidence(store, reviewed)).toThrow(/recovery/);
    expect(store.values.get(LEARNING_EVIDENCE_KEY)).toBe("not-json");
  });
});
