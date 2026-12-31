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

  it("deduplicates event IDs and reports rejected records", () => {
    const result = validateEvidenceBatch([event(), event(), { id: "broken" }]);
    expect(result.valid).toHaveLength(1);
    expect(result.rejected).toBe(2);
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

  it("requires delayed retrieval and transfer for strong evidence", () => {
    const events = [
      event({ id: "e1", sessionId: "s1", occurredAt: "2026-12-01T10:00:00.000Z" }),
      event({ id: "e2", sessionId: "s2", occurredAt: "2026-12-03T10:00:00.000Z" }),
      event({ id: "e3", sessionId: "s3", mode: "transfer_case", transfer: true, occurredAt: "2026-12-05T10:00:00.000Z" })
    ];
    expect(summarizeDimension(events, "causal", 24 * 60 * 60 * 1000, new Date("2026-12-06T00:00:00.000Z")).state).toBe("strong_evidence");
  });

  it("does not confuse a data-interpretation case with cross-context transfer", () => {\n    const dataCase = event({ dimension: "data_interpretation", mode: "data_case", transfer: false });\n    expect(summarizeDimension([dataCase], "data_interpretation").hasTransfer).toBe(false);\n  });\n\n  it("keeps confidence and self-report separate by only accepting scored events", () => {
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

  it("rejects negative delay intervals and invalid clocks", () => {
    expect(() => summarizeDimension([], "causal", -1)).toThrow();
    expect(() => summarizeDimension([], "causal", 1000, new Date("invalid"))).toThrow();
  });
});
