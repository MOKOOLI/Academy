import { describe, expect, it } from "vitest";
import { buildEvidenceStudyPlan } from "./evidenceStudyPlan";
import type { EvidenceEvent } from "./learningEvidenceEngine";

const event = (overrides: Partial<EvidenceEvent> = {}): EvidenceEvent => ({
  schemaVersion: 1, id: "e1", lessonId: "lesson-a", lessonRevision: "rev-2",
  itemId: "item-a", itemRevision: "item-r1", dimension: "retrieval", mode: "recall",
  sessionId: "session-1", occurredAt: "2026-12-01T10:00:00.000Z",
  status: "scored", score: 0.9, transfer: false, sourceIds: ["lesson:lesson-a"], ...overrides
});

describe("revision-scoped evidence study plan", () => {
  it("creates transparent tasks for unobserved dimensions without calling them mastery failures", () => {
    const plan = buildEvidenceStudyPlan([event()], { now: new Date("2026-12-02T10:00:00.000Z") });
    expect(plan.lessonRevisions).toBe(1);
    expect(plan.observedEvents).toBe(1);
    expect(plan.tasks.some(task => task.dimension === "causal" && task.action === "collect_evidence")).toBe(true);
    expect(plan.tasks.every(task => task.reason.length > 0)).toBe(true);
  });

  it("keeps different lesson revisions in separate planning groups", () => {
    const plan = buildEvidenceStudyPlan([
      event(),
      event({ id: "e2", lessonRevision: "rev-1", dimension: "transfer", transfer: true })
    ]);
    expect(plan.lessonRevisions).toBe(2);
    expect(new Set(plan.tasks.map(task => task.lessonRevision))).toEqual(new Set(["rev-1", "rev-2"]));
  });

  it("excludes unscored and invalidated records from scored planning", () => {
    const plan = buildEvidenceStudyPlan([
      event(),
      event({ id: "e2", status: "unscored", score: undefined }),
      event({ id: "e3", status: "invalidated" })
    ]);
    expect(plan.observedEvents).toBe(1);
    expect(plan.excludedEvents).toBe(2);
  });

  it("limits output and rejects invalid limits or clocks", () => {
    expect(buildEvidenceStudyPlan([event()], { maxTasks: 2 }).tasks).toHaveLength(2);
    expect(() => buildEvidenceStudyPlan([], { maxTasks: 0 })).toThrow();
    expect(() => buildEvidenceStudyPlan([], { now: new Date("invalid") })).toThrow();
  });
});
