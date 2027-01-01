import { describe, expect, it } from "vitest";
import { buildEvidenceReviewSchedule } from "./evidenceReviewSchedule";
import type { EvidenceEvent } from "./learningEvidenceEngine";

const event = (overrides: Partial<EvidenceEvent> = {}): EvidenceEvent => ({
  schemaVersion: 1, id: "e1", lessonId: "enzyme-kinetics", lessonRevision: "r3",
  itemId: "case-1", itemRevision: "case-r2", dimension: "retrieval", mode: "recall",
  sessionId: "s1", occurredAt: "2026-12-30T10:00:00.000Z",
  status: "scored", score: 0.9, transfer: false, sourceIds: ["lesson:enzyme-kinetics"], ...overrides
});

describe("revision-aware evidence review schedule", () => {
  it("schedules emerging evidence using the transparent one-day default", () => {
    const schedule = buildEvidenceReviewSchedule([event()], { now: new Date("2026-12-30T10:00:00.000Z") });
    expect(schedule.tasks).toHaveLength(1);
    expect(schedule.eligibleDimensions).toBe(1);
    expect(schedule.tasks[0]).toMatchObject({ state: "emerging", intervalDays: 1, urgency: "upcoming", mode: "recall" });
    expect(schedule.tasks[0].dueAt).toBe("2026-12-31T10:00:00.000Z");
  });

  it("marks tasks due and overdue using an explicit grace period", () => {
    const due = buildEvidenceReviewSchedule([event()], { now: new Date("2026-12-31T10:00:00.000Z") });
    const overdue = buildEvidenceReviewSchedule([event()], { now: new Date("2027-01-02T10:00:00.000Z") });
    expect(due.tasks[0].urgency).toBe("due");
    expect(overdue.tasks[0].urgency).toBe("overdue");
  });

  it("uses the latest event in a dimension rather than the oldest attempt", () => {
    const schedule = buildEvidenceReviewSchedule([
      event({ id: "old", occurredAt: "2026-12-01T10:00:00.000Z" }),
      event({ id: "new", sessionId: "s2", occurredAt: "2026-12-30T10:00:00.000Z" })
    ], { now: new Date("2026-12-30T10:00:00.000Z") });
    expect(schedule.tasks[0].lastEvidenceAt).toBe("2026-12-30T10:00:00.000Z");
    expect(schedule.tasks[0].basedOnEventIds).toEqual(["old", "new"]);
  });

  it("orders equal-instant evidence deterministically and uses collision-safe task IDs", () => {
    const equalInstant = [
      event({ id: "utc", occurredAt: "2026-12-30T10:00:00.000Z", sessionId: "s-utc" }),
      event({ id: "offset", occurredAt: "2026-12-30T12:00:00.000+02:00", sessionId: "s-offset" })
    ];
    const forward = buildEvidenceReviewSchedule(equalInstant, { now: new Date("2026-12-31T00:00:00.000Z") });
    const reversed = buildEvidenceReviewSchedule([...equalInstant].reverse(), { now: new Date("2026-12-31T00:00:00.000Z") });
    expect(forward.tasks[0].basedOnEventIds).toEqual(["offset", "utc"]);
    expect(reversed.tasks[0].basedOnEventIds).toEqual(forward.tasks[0].basedOnEventIds);

    const collision = buildEvidenceReviewSchedule([
      event({ lessonId: "path:a", lessonRevision: "b:c" }),
      event({ id: "second", lessonId: "path", lessonRevision: "a:b:c" })
    ], { now: new Date("2026-12-31T00:00:00.000Z") });
    expect(new Set(collision.tasks.map(task => task.id)).size).toBe(2);
  });

  it("keeps lesson revisions isolated and emits one task per observed dimension", () => {
    const schedule = buildEvidenceReviewSchedule([
      event(),
      event({ id: "old-rev", lessonRevision: "r2", dimension: "causal", mode: "mechanism_map" }),
      event({ id: "quant", dimension: "quantitative", mode: "numeric" })
    ]);
    expect(schedule.tasks).toHaveLength(3);
    expect(new Set(schedule.tasks.map(task => task.id)).size).toBe(3);
    expect(schedule.tasks.some(task => task.lessonRevision === "r2" && task.dimension === "causal")).toBe(true);
  });

  it("maps every dimension to a task mode appropriate for the elicited evidence", () => {
    const dimensions = [
      ["retrieval", "recall"], ["causal", "mechanism_map"], ["mechanism", "mechanism_map"],
      ["quantitative", "numeric"], ["data_interpretation", "data_case"],
      ["transfer", "transfer_case"], ["calibration", "teach_back"]
    ] as const;
    const schedule = buildEvidenceReviewSchedule(dimensions.map(([dimension, mode], index) => {
      if (dimension !== "calibration") return event({ id: "e" + index, dimension, mode });
      const reviewedAt = "2026-12-31T10:00:00.000Z";
      return event({
        id: "e" + index, dimension, mode,
        humanReview: {
          reviewerReference: "reviewer-1", reviewedAt, rubricId: "calibration-rubric",
          rubricVersion: "v1", rubricReviewReference: "review-1",
          ratings: [{ criterionId: "confidence-match", score: 3, maxScore: 4, weight: 1 }]
        },
        sourceIds: ["lesson:enzyme-kinetics", "human-review:reviewer-1", "human-reviewed-at:" + reviewedAt,
          "rubric:calibration-rubric@v1", "rubric-review:review-1", "rubric-rating:rating-1"]
      });
    }));
    for (const [dimension, mode] of dimensions) {
      expect(schedule.tasks.find(task => task.dimension === dimension)?.mode).toBe(mode);
    }
  });

  it("excludes malformed, duplicate, unscored, invalidated, and future events", () => {
    const schedule = buildEvidenceReviewSchedule([
      event(),
      event({ id: "e1", dimension: "causal", mode: "mechanism_map" }),
      event({ id: "unscored", status: "unscored", score: undefined }),
      event({ id: "invalid", status: "invalidated" }),
      event({ id: "future", occurredAt: "2027-01-02T00:00:00.000Z", dimension: "transfer", mode: "transfer_case" }),
      { ...event({ id: "bad" }), score: 2 } as EvidenceEvent
    ], { now: new Date("2027-01-01T00:00:00.000Z") });
    expect(schedule.observedEvents).toBe(0);
    expect(schedule.futureEvents).toBe(1);
    expect(schedule.rejectedEvents).toBe(3);
    expect(schedule.duplicateEventIds).toEqual(["e1"]);
    expect(schedule.tasks).toHaveLength(0);
  });

  it("does not create schedules for dimensions with no observed evidence", () => {
    expect(buildEvidenceReviewSchedule([]).tasks).toEqual([]);
  });

  it("supports explicit policy overrides without mutating the supplied policy", () => {
    const intervals = { emerging: 2, provisional: 5, strong_evidence: 10 };
    const schedule = buildEvidenceReviewSchedule([event()], { intervals });
    expect(schedule.tasks[0].intervalDays).toBe(2);
    expect(intervals).toEqual({ emerging: 2, provisional: 5, strong_evidence: 10 });
  });

  it("validates interval, grace, limit, and clock inputs", () => {
    expect(() => buildEvidenceReviewSchedule([], { intervals: { emerging: 0 } })).toThrow();
    expect(() => buildEvidenceReviewSchedule([], { intervals: { provisional: 366 } })).toThrow();
    expect(() => buildEvidenceReviewSchedule([], { overdueGraceDays: -1 })).toThrow();
    expect(() => buildEvidenceReviewSchedule([], { maxTasks: 0 })).toThrow();
    expect(() => buildEvidenceReviewSchedule([], { now: new Date("invalid") })).toThrow();
    expect(() => buildEvidenceReviewSchedule(undefined as unknown as EvidenceEvent[])).toThrow();
  });

  it("is deterministic and does not mutate source events", () => {
    const events = [event({ id: "b" }), event({ id: "a", dimension: "causal", mode: "mechanism_map" })];
    const before = JSON.stringify(events);
    const first = buildEvidenceReviewSchedule(events, { now: new Date("2026-12-31T10:00:00.000Z") });
    const second = buildEvidenceReviewSchedule(events, { now: new Date("2026-12-31T10:00:00.000Z") });
    expect(first).toEqual(second);
    expect(JSON.stringify(events)).toBe(before);
  });

  it("bounds schedule output and reports excluded events honestly", () => {
    const events = Array.from({ length: 20 }, (_, i) =>
      event({ id: "event-" + i, lessonId: "lesson-" + i })
    );
    const schedule = buildEvidenceReviewSchedule(events, { maxTasks: 3 });
    expect(schedule.tasks).toHaveLength(3);
    expect(schedule.observedEvents).toBe(20);
    expect(schedule.excludedEvents).toBe(0);
  });
});
