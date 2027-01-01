import { describe, expect, it } from "vitest";
import { extractScientificAuditCandidates } from "./scientificContentAudit";
import {
  appendScientificAuditReview, buildScientificAuditReviewConsensus, isValidScientificAuditReviewBatch, loadScientificAuditReviews,
  saveScientificAuditReviews, SCIENTIFIC_AUDIT_REVIEW_STORAGE_KEY, type ScientificAuditReviewEvent,
} from "./scientificAuditReview";

const candidate = extractScientificAuditCandidates()[0];
const at = "2026-12-31T12:30:00.000Z";
const allDimensions = [
  "factual_accuracy", "source_support", "scope_qualification", "mechanistic_accuracy",
  "quantitative_precision", "bilingual_equivalence", "pedagogical_simplification",
] as const;
const review = (reviewId: string): Omit<ScientificAuditReviewEvent, "candidateId" | "lessonId" | "lessonRevision"> => ({
  reviewId, status: "reviewed", reviewer: "reviewer-a", reviewedAt: at,
  rationale: "Reviewed the complete paired passage and exact lesson context.",
  reviewedDimensions: [...allDimensions], linkedClaimId: null,
});

describe("descriptive audit review agreement", () => {
  it("compares the latest event per distinct self-declared reviewer", () => {
    const first = appendScientificAuditReview([], candidate, review("review-a"));
    const second = appendScientificAuditReview(first, candidate, {
      ...review("review-b"), reviewer: "Reviewer B",
    });
    const revised = appendScientificAuditReview(second, candidate, {
      ...review("review-a2"), reviewer: "REVIEWER-A", status: "needs_revision",
      reviewedDimensions: ["source_support"], rationale: "Latest review requests source clarification.",
    });
    const summary = buildScientificAuditReviewConsensus(revised)[0];
    expect(summary.distinctReviewers).toBe(2);
    expect(summary.latestReviewCount).toBe(2);
    expect(summary.outcome).toBe("divergent");
    expect(summary.statusCounts).toEqual({ reviewed: 1, needs_revision: 1, not_a_claim: 0 });
  });

  it("does not claim consensus from one reviewer and reports unanimous status descriptively", () => {
    const one = appendScientificAuditReview([], candidate, review("one-review"));
    expect(buildScientificAuditReviewConsensus(one)[0].outcome).toBe("single_reviewer");
    const two = appendScientificAuditReview(one, candidate, {
      ...review("second-review"), reviewer: "Reviewer B",
    });
    expect(buildScientificAuditReviewConsensus(two)[0].outcome).toBe("unanimous");
  });

  it("rejects malformed ledgers instead of computing agreement", () => {
    expect(() => buildScientificAuditReviewConsensus([{ ...review("bad"), candidateId: "c", lessonId: "l", lessonRevision: "r", reviewedAt: "bad" } as ScientificAuditReviewEvent])).toThrow();
  });
});

describe("append-only scientific audit review ledger", () => {
  it("records review against the exact candidate revision and all seven dimensions", () => {
    const events = appendScientificAuditReview([], candidate, review("review-1"));
    expect(events[0]).toMatchObject({
      reviewId: "review-1", candidateId: candidate.candidateId,
      lessonId: candidate.lessonId, lessonRevision: candidate.lessonRevision, status: "reviewed",
    });
    expect(events[0].reviewedDimensions).toHaveLength(7);
    expect(isValidScientificAuditReviewBatch(events)).toBe(true);
  });

  it("rejects candidates that do not match the current bilingual candidate schema", () => {
    expect(() => appendScientificAuditReview([], { ...candidate, lessonRevision: "" }, review("bad-candidate"))).toThrow(/candidate is invalid/i);
  });

  it("requires complete dimensions for review and at least one dimension for revision requests", () => {
    expect(() => appendScientificAuditReview([], candidate, {
      ...review("incomplete"), reviewedDimensions: ["factual_accuracy"],
    })).toThrow(/all seven/i);
    expect(() => appendScientificAuditReview([], candidate, {
      ...review("empty-revision"), status: "needs_revision", reviewedDimensions: [],
    })).toThrow(/at least one/i);
    expect(appendScientificAuditReview([], candidate, {
      ...review("revise"), status: "needs_revision", reviewedDimensions: ["source_support"],
    })).toHaveLength(1);
  });

  it("preserves append-only history and rejects duplicate event IDs", () => {
    const first = appendScientificAuditReview([], candidate, review("review-1"));
    const second = appendScientificAuditReview(first, candidate, {
      ...review("review-2"), reviewer: "reviewer-b", status: "needs_revision",
      reviewedDimensions: ["mechanistic_accuracy"], rationale: "Mechanistic wording needs a narrower qualification.",
    });
    expect(second).toHaveLength(2);
    expect(second[0]).toEqual(first[0]);
    expect(() => appendScientificAuditReview(second, candidate, review("review-2"))).toThrow();
  });

  it("accepts pre-linking review events as unlinked historical records", () => {
    const events = appendScientificAuditReview([], candidate, review("legacy-source"));
    const legacy = { ...events[0] } as Partial<ScientificAuditReviewEvent>;
    delete legacy.linkedClaimId;
    expect(isValidScientificAuditReviewBatch([legacy])).toBe(true);
  });

  it("rejects malformed, duplicate, and incomplete backup records", () => {
    const events = appendScientificAuditReview([], candidate, review("review-1"));
    expect(isValidScientificAuditReviewBatch(events)).toBe(true);
    expect(isValidScientificAuditReviewBatch([...events, events[0]])).toBe(false);
    expect(isValidScientificAuditReviewBatch([{ ...events[0], lessonRevision: "" }])).toBe(false);
    expect(isValidScientificAuditReviewBatch([{ ...events[0], reviewedDimensions: [] }])).toBe(false);
  });

  it("loads corruption-safely and round-trips through local storage", () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, value); },
    };
    const events = appendScientificAuditReview([], candidate, review("review-1"));
    expect(loadScientificAuditReviews(storage)).toEqual([]);
    expect(saveScientificAuditReviews(storage, events)).toBe(true);
    expect(values.has(SCIENTIFIC_AUDIT_REVIEW_STORAGE_KEY)).toBe(true);
    expect(loadScientificAuditReviews(storage)).toEqual(events);
    values.set(SCIENTIFIC_AUDIT_REVIEW_STORAGE_KEY, "{broken");
    expect(loadScientificAuditReviews(storage)).toBeNull();
    expect(saveScientificAuditReviews(storage, [{ ...events[0], reviewedAt: "bad" }])).toBe(false);
  });
});
