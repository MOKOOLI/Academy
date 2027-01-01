import { describe, expect, it } from "vitest";
import { auditLearningEvidenceIntegrity } from "./evidenceIntegrityAudit";
import type { EvidenceEvent } from "./learningEvidenceEngine";
import type { IndependentReasoningReview } from "./multiRaterReasoningReview";
import type { ReasoningAdjudication } from "./reasoningAdjudication";

const event: EvidenceEvent = {
  schemaVersion: 1, id: "attempt-1", lessonId: "enzyme", lessonRevision: "r2",
  itemId: "teach-back-1", itemRevision: "v1", dimension: "mechanism", mode: "teach_back",
  sessionId: "session-1", occurredAt: "2027-01-01T10:00:00.000Z", status: "scored",
  score: 2 / 3, transfer: false,
  sourceIds: ["rubric:science@2", "rubric-review:rubric-review-1",
    "human-review:reviewer-a", "human-reviewed-at:2027-01-01T11:00:00.000Z",
    "rubric-rating:mechanism:3/4", "rubric-rating:evidence:1/2"],
  humanReview: {
    reviewerReference: "reviewer-a", reviewedAt: "2027-01-01T11:00:00.000Z",
    rubricId: "science", rubricVersion: "2", rubricReviewReference: "rubric-review-1",
    ratings: [
      { criterionId: "mechanism", score: 3, maxScore: 4, weight: 2 },
      { criterionId: "evidence", score: 1, maxScore: 2, weight: 1 }
    ]
  }
};
const sidecar: IndependentReasoningReview = {
  schemaVersion: 1, reviewId: "sidecar-1", eventId: event.id, reviewerReference: "reviewer-b",
  reviewedAt: "2027-01-01T12:00:00.000Z", rubricId: "science", rubricVersion: "2",
  rubricReviewReference: "rubric-review-1", blindnessAttestation: "self_declared",
  ratings: [
    { criterionId: "mechanism", score: 4, maxScore: 4, weight: 2 },
    { criterionId: "evidence", score: 1, maxScore: 2, weight: 1 }
  ]
};
const adjudication: ReasoningAdjudication = {
  schemaVersion: 1, adjudicationId: "adj-1", eventId: event.id,
  adjudicatorReference: "reviewer-c", adjudicatedAt: "2027-01-01T13:00:00.000Z",
  rubricId: "science", rubricVersion: "2", rubricReviewReference: "rubric-review-1",
  comparedReviewRefs: ["original:reviewer-a", "sidecar:sidecar-1"],
  outcome: "resolved", rationaleReference: "decision-1",
  decisions: [
    { criterionId: "mechanism", score: 3, maxScore: 4, rationaleReference: "decision-1#mechanism" },
    { criterionId: "evidence", score: 1, maxScore: 2, rationaleReference: "decision-1#evidence" }
  ]
};

describe("read-only evidence integrity audit", () => {
  it("recognizes a consistent event, independent review, and adjudication chain", () => {
    const report = auditLearningEvidenceIntegrity([event], [sidecar], [adjudication]);
    expect(report).toMatchObject({
      eventCount: 1, validEventCount: 1, rejectedEventCount: 0,
      independentReviewCount: 1, rejectedIndependentReviewCount: 0,
      adjudicationCount: 1, rejectedAdjudicationCount: 0,
      structurallyClean: true, bySeverity: { error: 0, warning: 0, info: 0 }
    });
    expect(report.findings).toEqual([]);
  });

  it("flags missing criterion provenance and weighted-score tampering without rewriting data", () => {
    const altered = { ...event, score: 1,
      sourceIds: event.sourceIds.filter(id => id !== "rubric-rating:evidence:1/2") };
    const before = JSON.stringify(altered);
    const report = auditLearningEvidenceIntegrity([altered]);
    expect(report.findings.map(f => f.code)).toEqual(["REVIEW_SCORE_MISMATCH", "MISSING_CRITERION_PROVENANCE"]);
    expect(report.structurallyClean).toBe(false);
    expect(JSON.stringify(altered)).toBe(before);
  });

  it("detects orphan independent reviews and adjudications", () => {
    const orphanReview = { ...sidecar, eventId: "missing-event" };
    const orphanAdjudication = { ...adjudication, eventId: "missing-event" };
    const report = auditLearningEvidenceIntegrity([event], [orphanReview], [orphanAdjudication]);
    expect(report.findings.map(f => f.code)).toContain("ORPHAN_INDEPENDENT_REVIEW");
    expect(report.findings.map(f => f.code)).toContain("ORPHAN_ADJUDICATION");
  });

  it("detects missing review references and adjudicator identity collisions", () => {
    const broken = { ...adjudication, adjudicatorReference: "reviewer-a",
      comparedReviewRefs: ["original:reviewer-a", "sidecar:unknown-review"] };
    const report = auditLearningEvidenceIntegrity([event], [sidecar], [broken]);
    expect(report.findings.map(f => f.code)).toContain("ADJUDICATION_REVIEW_REFERENCE_MISSING");
    expect(report.findings.map(f => f.code)).toContain("ADJUDICATOR_IDENTITY_COLLISION");
  });

  it("detects adjudication rubric drift and criterion scale changes", () => {
    const altered = {
      ...adjudication, rubricVersion: "3",
      decisions: [{ ...adjudication.decisions[0], maxScore: 10 }, adjudication.decisions[1]]
    };
    const report = auditLearningEvidenceIntegrity([event], [sidecar], [altered]);
    expect(report.findings.map(f => f.code)).toContain("ADJUDICATION_RUBRIC_MISMATCH");
    expect(report.findings.map(f => f.code)).toContain("ADJUDICATION_CRITERIA_SCALE_MISMATCH");
  });

  it("requires adjudication references to include every available independent review", () => {
    const secondReview: IndependentReasoningReview = {
      ...sidecar, reviewId: "sidecar-2", reviewerReference: "reviewer-d",
      reviewedAt: "2027-01-01T12:30:00.000Z"
    };
    const report = auditLearningEvidenceIntegrity([event], [sidecar, secondReview], [adjudication]);
    expect(report.findings.map(f => f.code)).toContain("ADJUDICATION_REVIEW_REFERENCE_MISSING");
    expect(report.structurallyClean).toBe(false);
  });

  it("counts malformed events, duplicate IDs, malformed sidecars and malformed adjudications", () => {
    const report = auditLearningEvidenceIntegrity(
      [event, { ...event, id: "attempt-1" }, { broken: true }],
      [{ nope: true }],
      [{ nope: true }]
    );
    expect(report.rejectedEventCount).toBe(3);
    expect(report.duplicateEventIds).toEqual(["attempt-1"]);
    expect(report.rejectedIndependentReviewCount).toBe(1);
    expect(report.rejectedAdjudicationCount).toBe(1);
  });

  it("keeps attempts separated by exact lesson content revision in historical lineage", () => {
    const older = { ...event, id: "attempt-old", lessonRevision: "r1",
      itemId: "teach-back-old", occurredAt: "2026-01-01T10:00:00.000Z" };
    const newer = { ...event, id: "attempt-new", lessonRevision: "r2",
      itemId: "teach-back-new", itemRevision: "v2", occurredAt: "2026-01-02T10:00:00.000Z" };
    const report = auditLearningEvidenceIntegrity([older, newer]);
    expect(report.revisionLineage).toEqual([
      { lessonId: "enzyme", lessonRevision: "r1", eventCount: 1, itemRevisionCount: 1,
        firstAttemptAt: "2026-01-01T10:00:00.000Z", lastAttemptAt: "2026-01-01T10:00:00.000Z" },
      { lessonId: "enzyme", lessonRevision: "r2", eventCount: 1, itemRevisionCount: 1,
        firstAttemptAt: "2026-01-02T10:00:00.000Z", lastAttemptAt: "2026-01-02T10:00:00.000Z" }
    ]);
    expect(report.structurallyClean).toBe(true);
  });

  it("aggregates attempts within one exact lesson revision without mixing item revisions", () => {
    const second = { ...event, id: "attempt-2", itemId: "teach-back-2",
      itemRevision: "v2", occurredAt: "2027-01-01T14:00:00.000Z" };
    const report = auditLearningEvidenceIntegrity([event, second]);
    expect(report.revisionLineage).toEqual([{
      lessonId: "enzyme", lessonRevision: "r2", eventCount: 2, itemRevisionCount: 2,
      firstAttemptAt: "2027-01-01T10:00:00.000Z", lastAttemptAt: "2027-01-01T14:00:00.000Z"
    }]);
  });

  it("groups lesson revision history without pooling scores or mastery across revisions", () => {
    const older = { ...event, id: "attempt-old", lessonRevision: "r1",
      itemId: "teach-back-old", occurredAt: "2026-01-01T10:00:00.000Z" };
    const newer = { ...event, id: "attempt-new", lessonRevision: "r2",
      itemId: "teach-back-new", itemRevision: "v2", occurredAt: "2026-01-02T10:00:00.000Z" };
    const report = auditLearningEvidenceIntegrity([older, newer]);
    expect(report.lessonRevisionGroups).toEqual([{
      lessonId: "enzyme",
      revisionCount: 2,
      totalEventCount: 2,
      revisions: report.revisionLineage,
      comparisonScope: "within_revision_only"
    }]);
    expect(report.lessonRevisionGroups[0].revisions.map(revision => revision.eventCount)).toEqual([1, 1]);
    expect(report.lessonRevisionGroups[0].revisions.map(revision => revision.lessonRevision)).toEqual(["r1", "r2"]);
  });

  it("keeps one-revision lesson history grouped without inventing cross-revision comparisons", () => {
    const second = { ...event, id: "attempt-2", itemId: "teach-back-2",
      itemRevision: "v2", occurredAt: "2027-01-01T14:00:00.000Z" };
    const report = auditLearningEvidenceIntegrity([event, second]);
    expect(report.lessonRevisionGroups).toMatchObject([{
      lessonId: "enzyme", revisionCount: 1, totalEventCount: 2,
      comparisonScope: "within_revision_only"
    }]);
  });

  it("builds score-free cohort profiles within each exact lesson revision", () => {
    const laterSession = {
      ...event, id: "attempt-later-session", sessionId: "session-2",
      itemId: "teach-back-2", itemRevision: "v2",
      dimension: "transfer" as const, mode: "transfer_case" as const,
      transfer: true, status: "unscored" as const, score: undefined,
      humanReview: undefined,
      sourceIds: ["authored-task:transfer-2"],
      occurredAt: "2027-01-02T10:00:00.000Z"
    };
    const olderRevision = {
      ...event, id: "attempt-r1", lessonRevision: "r1",
      occurredAt: "2026-12-01T10:00:00.000Z"
    };
    const report = auditLearningEvidenceIntegrity([event, laterSession, olderRevision]);
    expect(report.revisionCohorts).toEqual([
      {
        lessonId: "enzyme", lessonRevision: "r1", eventCount: 1,
        scoredEventCount: 1, unscoredEventCount: 0, invalidatedEventCount: 0,
        supersededEventCount: 0, distinctSessions: 1, distinctItems: 1,
        distinctDimensions: 1, distinctModes: 1, transferEventCount: 0,
        firstAttemptAt: "2026-12-01T10:00:00.000Z",
        lastAttemptAt: "2026-12-01T10:00:00.000Z"
      },
      {
        lessonId: "enzyme", lessonRevision: "r2", eventCount: 2,
        scoredEventCount: 1, unscoredEventCount: 1, invalidatedEventCount: 0,
        supersededEventCount: 0, distinctSessions: 2, distinctItems: 2,
        distinctDimensions: 2, distinctModes: 2, transferEventCount: 1,
        firstAttemptAt: "2027-01-01T10:00:00.000Z",
        lastAttemptAt: "2027-01-02T10:00:00.000Z"
      }
    ]);
    expect(report.revisionCohorts.every(cohort => !("meanScore" in cohort))).toBe(true);
  });

  it("returns deterministic duplicate-ID diagnostics regardless of ledger order", () => {
    const duplicateZ = { ...event, id: "attempt-z" };
    const duplicateA = { ...event, id: "attempt-a" };
    const firstOrder = auditLearningEvidenceIntegrity([
      duplicateZ, { ...duplicateZ }, duplicateA, { ...duplicateA }
    ]);
    const reverseOrder = auditLearningEvidenceIntegrity([
      { ...duplicateA }, duplicateA, { ...duplicateZ }, duplicateZ
    ]);
    expect(firstOrder.duplicateEventIds).toEqual(["attempt-a", "attempt-z"]);
    expect(reverseOrder.duplicateEventIds).toEqual(firstOrder.duplicateEventIds);
    expect(reverseOrder.findings.map(f => [f.code, f.eventId, f.recordId]))
      .toEqual(firstOrder.findings.map(f => [f.code, f.eventId, f.recordId]));
  });

  it("excludes every event sharing a duplicate ID, independent of input order", () => {
    const first = { ...event, id: "collision", lessonRevision: "r1" };
    const second = { ...event, id: "collision", lessonRevision: "r9" };
    const forward = auditLearningEvidenceIntegrity([first, second]);
    const reverse = auditLearningEvidenceIntegrity([second, first]);
    expect(forward.validEventCount).toBe(0);
    expect(forward.rejectedEventCount).toBe(2);
    expect(forward.duplicateEventIds).toEqual(["collision"]);
    expect(reverse).toEqual(forward);
  });

  it("excludes every colliding independent-review ID or reviewer pair", () => {
    const duplicateId = { ...sidecar, reviewId: "same-review" };
    const duplicatePair = { ...sidecar, reviewId: "other-id" };
    const forward = auditLearningEvidenceIntegrity([event], [duplicateId, duplicatePair]);
    const reverse = auditLearningEvidenceIntegrity([event], [duplicatePair, duplicateId]);
    expect(forward.independentReviewCount).toBe(0);
    expect(forward.rejectedIndependentReviewCount).toBe(2);
    expect(reverse).toEqual(forward);
  });

  it("excludes every adjudication sharing a duplicate ID", () => {
    const first = { ...adjudication, adjudicationId: "same-adjudication", adjudicatorReference: "judge-a" };
    const second = { ...adjudication, adjudicationId: "same-adjudication", adjudicatorReference: "judge-b" };
    const forward = auditLearningEvidenceIntegrity([event], [sidecar], [first, second]);
    const reverse = auditLearningEvidenceIntegrity([event], [sidecar], [second, first]);
    expect(forward.adjudicationCount).toBe(0);
    expect(forward.rejectedAdjudicationCount).toBe(2);
    expect(reverse).toEqual(forward);
  });

  it("rejects every adjudication that reuses the same normalized adjudicator for one event", () => {
    const first = { ...adjudication, adjudicationId: "adj-a", adjudicatorReference: "Judge-X" };
    const second = { ...adjudication, adjudicationId: "adj-b", adjudicatorReference: " judge-x " };
    const forward = auditLearningEvidenceIntegrity([event], [sidecar], [first, second]);
    const reverse = auditLearningEvidenceIntegrity([event], [sidecar], [second, first]);
    expect(forward.adjudicationCount).toBe(0);
    expect(forward.rejectedAdjudicationCount).toBe(2);
    expect(forward.findings.map(f => f.code)).toContain("DUPLICATE_ADJUDICATOR_IDENTITY");
    expect(reverse).toEqual(forward);
  });

  it("keeps equal-instant timestamp representations stable across input order", () => {
    const utc = { ...event, id: "attempt-utc", occurredAt: "2027-01-01T10:00:00.000Z" };
    const offset = { ...event, id: "attempt-offset", occurredAt: "2027-01-01T13:30:00.000+03:30" };
    const forward = auditLearningEvidenceIntegrity([utc, offset]);
    const reverse = auditLearningEvidenceIntegrity([offset, utc]);
    expect(forward).toEqual(reverse);
    expect(forward.revisionLineage[0].firstAttemptAt).toBe("2027-01-01T10:00:00.000Z");
    expect(forward.revisionLineage[0].lastAttemptAt).toBe("2027-01-01T13:30:00.000+03:30");
  });

  it("orders otherwise identical review-collision findings by their references", () => {
    const first = { ...sidecar, reviewId: "same-id", reviewerReference: "reviewer-b" };
    const second = { ...sidecar, reviewId: "same-id", reviewerReference: " REVIEWER-B " };
    const forward = auditLearningEvidenceIntegrity([event], [first, second]);
    const reverse = auditLearningEvidenceIntegrity([event], [second, first]);
    expect(reverse).toEqual(forward);
    expect(forward.findings.filter(f => f.code === "DUPLICATE_INDEPENDENT_REVIEW").map(f => f.references))
      .toEqual([["same-id", " REVIEWER-B "], ["same-id", "reviewer-b"]]);
  });

  it("rejects non-array input rather than returning a misleading clean report", () => {
    expect(() => auditLearningEvidenceIntegrity(null as unknown as unknown[])).toThrow(/arrays/);
  });
});
