import { describe, expect, it } from "vitest";
import {
  REVIEW_DIMENSIONS,
  addReviewEvidence,
  approveScientificReview,
  beginNewScientificRevision,
  createScientificReview,
  isReviewReady,
  loadScientificReviews,
  raiseReviewIssue,
  requestScientificRevision,
  resolveReviewIssue,
  saveScientificReviews,
  startScientificReview,
  submitForReview,
  updateReviewDimension,
  validateScientificReview,
  type ScientificReviewRecord,
} from "./scientificReview";

const at = "2026-12-30T12:00:00.000Z";
const memoryStorage = () => {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
};
function activeReview(): ScientificReviewRecord {
  let review = createScientificReview("lehninger-01");
  review = addReviewEvidence(review, { id: "ref-1", label: "Primary textbook reference" });
  review = submitForReview(review, "editor", at, "event-1");
  review = startScientificReview(review, "Dr Reviewer", at, "event-2");
  return review;
}
function completeDimensions(review: ScientificReviewRecord): ScientificReviewRecord {
  let next = review;
  REVIEW_DIMENSIONS.forEach((dimension, index) => {
    next = updateReviewDimension(next, dimension, "pass", "Dr Reviewer", at, `dimension-${index}`);
  });
  return next;
}

describe("scientific review workflow", () => {
  it("starts as an unsigned draft and requires traceable evidence before submission", () => {
    const draft = createScientificReview("lehninger-01");
    expect(draft.status).toBe("draft");
    expect(draft.reviewer).toBeNull();
    expect(() => submitForReview(draft, "editor", at, "submit")).toThrow(/evidence/i);
    expect(validateScientificReview(draft)).toBe(true);
  });

  it("enforces reviewer assignment and all eight review dimensions before approval", () => {
    const active = activeReview();
    expect(() => updateReviewDimension(active, "coreClaims", "pass", "someone else", at, "bad")).toThrow(/assigned reviewer/i);
    expect(() => approveScientificReview(active, "Dr Reviewer", at, "approve-early", "Looks good")).toThrow(/all dimensions/i);
    const completed = completeDimensions(active);
    expect(isReviewReady(completed)).toBe(true);
    const approved = approveScientificReview(completed, "Dr Reviewer", at, "approve", "Independent review completed.");
    expect(approved.status).toBe("approved");
    expect(approved.approvedRevision).toBe(1);
    expect(validateScientificReview(approved)).toBe(true);
  });

  it("keeps unresolved issues as a hard approval gate", () => {
    let review = activeReview();
    review = raiseReviewIssue(review, { id: "issue-1", dimension: "mechanisticReasoning", severity: "major", description: "Clarify the causal mechanism." }, "Dr Reviewer", at, "issue");
    review = completeDimensions(review);
    expect(isReviewReady(review)).toBe(false);
    expect(() => approveScientificReview(review, "Dr Reviewer", at, "approve", "Signed")).toThrow(/all dimensions/i);
    review = resolveReviewIssue(review, "issue-1", "editor", at, "resolved", "Revised explanation added in revision 2.");
    expect(isReviewReady(review)).toBe(true);
  });

  it("requires a reason for revision and preserves prior audit events", () => {
    const review = completeDimensions(activeReview());
    const requested = requestScientificRevision(review, "Dr Reviewer", at, "revise", "Correct the terminology.");
    expect(requested.status).toBe("revision-requested");
    expect(() => submitForReview(requested, "editor", at, "resubmit")).not.toThrow();
    expect(requested.events.map((entry) => entry.type)).toContain("revision-requested");
  });

  it("creates a fresh revision after approval without carrying forward sign-off", () => {
    const completed = completeDimensions(activeReview());
    const approved = approveScientificReview(completed, "Dr Reviewer", at, "approve", "Reviewed.");
    const next = beginNewScientificRevision(approved, "editor", at, "revision-2", "Updated quantitative example.");
    expect(next.revision).toBe(2);
    expect(next.status).toBe("draft");
    expect(next.approvedAt).toBeNull();
    expect(next.approvedRevision).toBeNull();
    expect(next.dimensions.coreClaims).toBe("pending");
    expect(next.events.map((entry) => entry.type)).toContain("approved");
    expect(next.events[next.events.length - 1].revision).toBe(2);
    expect(validateScientificReview(next)).toBe(true);
  });

  it("round-trips valid records and rejects malformed or tampered approvals", () => {
    const storage = memoryStorage();
    const approved = approveScientificReview(completeDimensions(activeReview()), "Dr Reviewer", at, "approve", "Reviewed.");
    expect(saveScientificReviews([approved], storage)).toBe(true);
    expect(loadScientificReviews(storage)).toHaveLength(1);
    const forged = { ...approved, dimensions: { ...approved.dimensions, coreClaims: "pending" } };
    expect(validateScientificReview(forged)).toBe(false);
    expect(saveScientificReviews([forged as unknown as ScientificReviewRecord], storage)).toBe(false);
  });

  it("prevents evidence changes after submission so sign-off cannot be mutated", () => {
    const active = activeReview();
    expect(() => addReviewEvidence(active, { id: "late", label: "Late evidence" })).toThrow(/before submission/i);
    const approved = approveScientificReview(completeDimensions(active), "Dr Reviewer", at, "approved", "Reviewed.");
    expect(() => addReviewEvidence(approved, { id: "late", label: "Late evidence" })).toThrow(/before submission/i);
  });

  it("rejects forged states, duplicate audit IDs, and inconsistent reviewer metadata", () => {
    const active = activeReview();
    expect(validateScientificReview({ ...active, reviewer: null })).toBe(false);
    const duplicateEvents = { ...active, events: [...active.events, { ...active.events[0] }] };
    expect(validateScientificReview(duplicateEvents)).toBe(false);
    const invalidTimestamp = { ...active, reviewedAt: "not-a-date" };
    expect(validateScientificReview(invalidTimestamp)).toBe(false);
    expect(() => startScientificReview(
      { ...active, status: "ready-for-review" },
      "Dr Reviewer",
      at,
      "event-1",
    )).toThrow(/unique/i);
  });

  it("rejects duplicate lesson-revision identities in one storage write", () => {
    const storage = memoryStorage();
    const draft = createScientificReview("lehninger-01");
    expect(saveScientificReviews([draft, { ...draft }], storage)).toBe(false);
    expect(loadScientificReviews(storage)).toHaveLength(0);
  });

  it("rejects non-HTTPS evidence links and duplicate evidence IDs", () => {
    let draft = createScientificReview("lehninger-02");
    draft = addReviewEvidence(draft, { id: "e1", label: "Reference" });
    expect(() => addReviewEvidence(draft, { id: "e1", label: "Duplicate" })).toThrow(/unique/i);
    expect(() => addReviewEvidence(draft, { id: "e2", label: "Unsafe", uri: "http://example.org" })).toThrow(/HTTPS/i);
  });
});
