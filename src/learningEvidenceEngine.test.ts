import { describe, expect, it } from "vitest";
import {
  activeEvidenceForRevision, isEvidenceEvent, recommendNextEvidence,
  summarizeDimension, validateEvidenceBatch, type EvidenceEvent
} from "./learningEvidenceEngine";

const DAY_FOR_TEST = 24 * 60 * 60 * 1000;

const event = (overrides: Partial<EvidenceEvent> = {}): EvidenceEvent => ({
  schemaVersion: 1, id: "e1", lessonId: "bio-1", lessonRevision: "r2",
  itemId: "q1", itemRevision: "q1-r1", dimension: "causal", mode: "recall",
  sessionId: "s1", occurredAt: "2026-12-01T10:00:00.000Z", status: "scored",
  score: 0.9, transfer: false, sourceIds: ["lesson:bio-1#p3"], ...overrides
});

describe("revision-aware learning evidence engine", () => {
  it("accepts a well-formed scored event and rejects invalid score ranges", () => {
    expect(isEvidenceEvent(event())).toBe(true);
    expect(isEvidenceEvent(event({ score: 1.1 }))).toBe(false);
    expect(isEvidenceEvent(event({ score: undefined }))).toBe(false);
  });

  it("validates criterion-level human review details against provenance markers", () => {
    const humanReview = { reviewerReference: "reviewer-1", reviewedAt: "2026-12-02T10:00:00.000Z", rubricId: "rubric-a", rubricVersion: "1", rubricReviewReference: "review-record-1", ratings: [{ criterionId: "mechanism", score: 3, maxScore: 4, weight: 2 }] };
    const reviewed = event({ mode: "teach_back", humanReview, sourceIds: ["prompt:tutor", "rubric:rubric-a@1", "rubric-review:review-record-1", "human-review:reviewer-1", "human-reviewed-at:2026-12-02T10:00:00.000Z", "rubric-rating:mechanism:3/4"] });
    expect(isEvidenceEvent(reviewed)).toBe(true);
    expect(isEvidenceEvent(event({ mode: "teach_back" }))).toBe(false);
    expect(isEvidenceEvent({ ...reviewed, sourceIds: ["prompt:tutor"] })).toBe(false);
    expect(isEvidenceEvent({ ...reviewed, humanReview: { ...humanReview, ratings: [{ criterionId: "mechanism", score: 5, maxScore: 4, weight: 2 }] } })).toBe(false);
    expect(isEvidenceEvent({ ...reviewed, mode: "recall" })).toBe(false);
    expect(isEvidenceEvent({ ...reviewed, sourceIds: reviewed.sourceIds.filter(id => id !== "rubric-rating:mechanism:3/4") })).toBe(false);
  });

  it("deduplicates event IDs and reports rejected records", () => {
    const result = validateEvidenceBatch([event(), event(), { id: "broken" }]);
    expect(result.valid).toHaveLength(0);
    expect(result.rejected).toBe(3);
    expect(result.duplicateIds).toEqual(["e1"]);
  });

  it("excludes stale lesson and item revisions", () => {
    const active = event();
    const staleLesson = event({ id: "e2", lessonRevision: "r1" });
    const staleItem = event({ id: "e3", itemRevision: "q1-old" });
    expect(activeEvidenceForRevision([active, staleLesson, staleItem], "bio-1", "r2", { q1: "q1-r1" })).toEqual([active]);
  });

  it("does not treat unscored reasoning artifacts as scored mastery evidence", () => {
    const unscored = event({ status: "unscored", score: undefined });
    expect(summarizeDimension([unscored], "causal").state).toBe("not_observed");
  });

  it("requires two separate sessions for provisional evidence", () => {
    const one = event();
    expect(summarizeDimension([one], "causal").state).toBe("emerging");
    expect(summarizeDimension([one, event({ id: "e2", sessionId: "s2", occurredAt: "2026-12-03T10:00:00.000Z" })], "causal").state).toBe("provisional");
  });

  it("excludes future-dated scored evidence from summaries and recommendation provenance", () => {
    const past = [
      event({ id: "past-1", sessionId: "s1", occurredAt: "2026-12-01T10:00:00.000Z" }),
      event({ id: "past-2", itemId: "q2", sessionId: "s2", occurredAt: "2026-12-03T10:00:00.000Z" })
    ];
    const future = event({ id: "future", itemId: "q3", sessionId: "s3", occurredAt: "2026-12-08T10:00:00.000Z" });
    const now = new Date("2026-12-06T00:00:00.000Z");
    const summary = summarizeDimension([...past, future], "causal", DAY_FOR_TEST, now);
    expect(summary.state).toBe("provisional");
    expect(summary.validAttempts).toBe(2);
    expect(summary.latestAt).toBe("2026-12-03T10:00:00.000Z");

    const futureOnly = event({ id: "future-only", dimension: "retrieval", occurredAt: "2026-12-08T10:00:00.000Z" });
    const recommendation = recommendNextEvidence([futureOnly], DAY_FOR_TEST, now);
    expect(recommendation.dimension).toBe("retrieval");
    expect(recommendation.action).toBe("collect_evidence");
    expect(recommendation.basedOnEventIds).toEqual([]);
  });

  it("allows strong dimension-specific evidence after delayed success without conflating transfer", () => {
    const events = [
      event({ id: "e1", sessionId: "s1", occurredAt: "2026-12-01T10:00:00.000Z" }),
      event({ id: "e2", itemId: "q2", sessionId: "s2", occurredAt: "2026-12-03T10:00:00.000Z" }),
      event({ id: "e3", itemId: "q3", sessionId: "s3", occurredAt: "2026-12-05T10:00:00.000Z" })
    ];
    const summary = summarizeDimension(events, "causal", DAY_FOR_TEST, new Date("2026-12-06T00:00:00.000Z"));
    expect(summary.state).toBe("strong_evidence");
    expect(summary.hasDelayedRetrieval).toBe(true);
    expect(summary.distinctItems).toBe(3);
    expect(summary.hasTransfer).toBe(false);
  });


  it("does not promote the same item revision repeated across sessions to strong evidence", () => {
    const repeated = [
      event({ id: "same-1", itemId: "same-item", itemRevision: "r1", sessionId: "s1", occurredAt: "2026-12-01T10:00:00.000Z" }),
      event({ id: "same-2", itemId: "same-item", itemRevision: "r1", sessionId: "s2", occurredAt: "2026-12-03T10:00:00.000Z" }),
      event({ id: "same-3", itemId: "same-item", itemRevision: "r1", sessionId: "s3", occurredAt: "2026-12-05T10:00:00.000Z" })
    ];
    const summary = summarizeDimension(repeated, "causal", DAY_FOR_TEST, new Date("2026-12-06T00:00:00.000Z"));
    expect(summary.distinctItems).toBe(1);
    expect(summary.state).toBe("provisional");
  });

  it("requires an actual transfer elicitation for strong transfer-dimension evidence", () => {
    const events = [
      event({ id: "t1", dimension: "transfer", mode: "single_choice", sessionId: "s1", occurredAt: "2026-12-01T10:00:00.000Z" }),
      event({ id: "t2", itemId: "q2", dimension: "transfer", mode: "single_choice", sessionId: "s2", occurredAt: "2026-12-03T10:00:00.000Z" }),
      event({ id: "t3", itemId: "q3", dimension: "transfer", mode: "single_choice", sessionId: "s3", occurredAt: "2026-12-05T10:00:00.000Z" })
    ];
    expect(summarizeDimension(events, "transfer", DAY_FOR_TEST, new Date("2026-12-06T00:00:00.000Z")).state).toBe("provisional");
    const genuineTransfer = events.map((item, index) => ({...item, id:"g"+index, mode:"transfer_case" as const, transfer:true}));
    expect(summarizeDimension(genuineTransfer, "transfer", DAY_FOR_TEST, new Date("2026-12-06T00:00:00.000Z")).state).toBe("strong_evidence");
  });

  it("requires the delay to span distinct sessions, not merely separate attempts in one session", () => {
    const events = [
      event({ id: "same-1", sessionId: "same", occurredAt: "2026-12-01T10:00:00.000Z" }),
      event({ id: "same-2", sessionId: "same", occurredAt: "2026-12-04T10:00:00.000Z" }),
      event({ id: "same-3", sessionId: "same", mode: "transfer_case", transfer: true, occurredAt: "2026-12-05T10:00:00.000Z" })
    ];
    const summary = summarizeDimension(events, "causal", DAY_FOR_TEST, new Date("2026-12-06T00:00:00.000Z"));
    expect(summary.distinctSessions).toBe(1);
    expect(summary.hasDelayedRetrieval).toBe(false);
    expect(summary.state).toBe("emerging");
  });

  it("does not label repeated low-scoring performance as strong evidence", () => {
    const events = [
      event({ id: "low-1", sessionId: "low-s1", score: 0.5, occurredAt: "2026-12-01T10:00:00.000Z" }),
      event({ id: "low-2", sessionId: "low-s2", score: 0.6, occurredAt: "2026-12-03T10:00:00.000Z" }),
      event({ id: "low-3", sessionId: "low-s3", score: 0.7, mode: "transfer_case", transfer: true, occurredAt: "2026-12-05T10:00:00.000Z" })
    ];
    const summary = summarizeDimension(events, "causal", DAY_FOR_TEST, new Date("2026-12-06T00:00:00.000Z"));
    expect(summary.hasDelayedRetrieval).toBe(true);
    expect(summary.hasTransfer).toBe(true);
    expect(summary.meanScore).toBeCloseTo(0.6);
    expect(summary.state).toBe("provisional");
    const recommendation = recommendNextEvidence(events, DAY_FOR_TEST, new Date("2026-12-06T00:00:00.000Z"));
    expect(recommendation.action).toBe("review");
    expect(recommendation.reason).toContain("0.8");
  });

  it("does not confuse a data-interpretation case with cross-context transfer", () => {
    const dataCase = event({ dimension: "data_interpretation", mode: "data_case", transfer: false });
    expect(summarizeDimension([dataCase], "data_interpretation").hasTransfer).toBe(false);
  });

  it("keeps confidence and self-report separate by only accepting scored events", () => {
    const calibration = event({ dimension: "calibration", status: "unscored", score: undefined });
    expect(summarizeDimension([calibration], "calibration").validAttempts).toBe(0);
  });

  it("flags evidence older than the deterministic recheck window", () => {
    const old = event({ occurredAt: "2025-01-01T00:00:00.000Z" });
    expect(summarizeDimension([old], "causal", 86400000, new Date("2026-12-01T00:00:00.000Z")).state).toBe("needs_recheck");
  });

  it("does not force recheck when old evidence is followed by fresh valid evidence", () => {
    const old = event({ id: "old", sessionId: "s-old", occurredAt: "2025-01-01T00:00:00.000Z" });
    const fresh = event({ id: "fresh", sessionId: "s-fresh", occurredAt: "2026-11-30T00:00:00.000Z" });
    const summary = summarizeDimension([old, fresh], "causal", DAY_FOR_TEST, new Date("2026-12-01T00:00:00.000Z"));
    expect(summary.state).toBe("provisional");
    expect(summary.latestAt).toBe(fresh.occurredAt);
  });

  it("requests recheck when the latest valid evidence is stale", () => {
    const old = event({ id: "old", sessionId: "s-old", occurredAt: "2025-01-01T00:00:00.000Z" });
    const freshButStale = event({ id: "fresh-stale", sessionId: "s-new", occurredAt: "2026-01-01T00:00:00.000Z" });
    expect(summarizeDimension([old, freshButStale], "causal", 86400000, new Date("2026-12-01T00:00:00.000Z")).state).toBe("needs_recheck");
  });

  it("recommends collecting evidence for the first unobserved dimension", () => {
    const recommendation = recommendNextEvidence([]);
    expect(recommendation.action).toBe("collect_evidence");
    expect(recommendation.dimension).toBe("retrieval");
  });

  it("explains why provisional evidence needs transfer or delayed retrieval", () => {
    const events = [event(), event({ id: "e2", sessionId: "s2", occurredAt: "2026-12-03T10:00:00.000Z" })];
    const recommendation = recommendNextEvidence(events);
    expect(recommendation.action).toBe("transfer");
    expect(recommendation.dimension).toBe("causal");
    expect(recommendation.basedOnEventIds).toEqual(["e1", "e2"]);
  });

  it("sorts equal-instant evidence deterministically before selecting the latest timestamp", () => {
    const utc = event({ id: "attempt-utc", occurredAt: "2026-12-03T10:00:00.000Z" });
    const offset = event({ id: "attempt-offset", occurredAt: "2026-12-03T13:30:00.000+03:30" });
    const forward = summarizeDimension([utc, offset], "causal");
    const reverse = summarizeDimension([offset, utc], "causal");
    expect(reverse).toEqual(forward);
    expect(forward.latestAt).toBe("2026-12-03T13:30:00.000+03:30");
  });

  it("selects the five most recent scored evidence IDs independent of ledger order", () => {
    const events = [
      event({ id: "e6", sessionId: "s6", occurredAt: "2026-12-06T10:00:00.000Z" }),
      event({ id: "e2", sessionId: "s2", occurredAt: "2026-12-02T10:00:00.000Z" }),
      event({ id: "e5", sessionId: "s5", occurredAt: "2026-12-05T10:00:00.000Z" }),
      event({ id: "e1", sessionId: "s1", occurredAt: "2026-12-01T10:00:00.000Z" }),
      event({ id: "e4", sessionId: "s4", occurredAt: "2026-12-04T10:00:00.000Z" }),
      event({ id: "e3", sessionId: "s3", occurredAt: "2026-12-03T10:00:00.000Z" })
    ];
    const forward = recommendNextEvidence(events, DAY_FOR_TEST, new Date("2026-12-07T00:00:00.000Z"));
    const reverse = recommendNextEvidence([...events].reverse(), DAY_FOR_TEST, new Date("2026-12-07T00:00:00.000Z"));
    expect(forward).toEqual(reverse);
    expect(forward.basedOnEventIds).toEqual(["e2", "e3", "e4", "e5", "e6"]);
  });

  it("rejects negative delay intervals and invalid clocks", () => {
    expect(() => summarizeDimension([], "causal", -1)).toThrow();
    expect(() => summarizeDimension([], "causal", 1000, new Date("invalid"))).toThrow();
  });
});
