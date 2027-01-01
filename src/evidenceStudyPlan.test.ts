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
    expect(plan.tasks.find(task => task.dimension === "retrieval")?.mode).toBe("recall");
    expect(plan.tasks.find(task => task.dimension === "causal")?.mode).toBe("mechanism_map");
    expect(plan.tasks.find(task => task.dimension === "transfer")?.mode).toBe("transfer_case");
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

  it("rejects malformed and duplicate events without letting them affect recommendations", () => {
    const malformed = { ...event({ id: "bad" }), score: 1.5 } as EvidenceEvent;
    const duplicate = event({ id: "e1", dimension: "causal" });
    const plan = buildEvidenceStudyPlan([event(), duplicate, malformed], { now: new Date("2026-12-02T10:00:00.000Z") });
    expect(plan.observedEvents).toBe(0);
    expect(plan.rejectedEvents).toBe(3);
    expect(plan.duplicateEventIds).toEqual(["e1"]);
    expect(plan.excludedEvents).toBe(3);
    expect(plan.tasks.some(task => task.dimension === "causal")).toBe(false);
  });

  it("excludes future-dated scored events and reports clock-skew evidence", () => {
    const plan = buildEvidenceStudyPlan([
      event(),
      event({ id: "future", occurredAt: "2026-12-03T10:00:00.000Z", dimension: "causal" })
    ], { now: new Date("2026-12-02T10:00:00.000Z") });
    expect(plan.observedEvents).toBe(1);
    expect(plan.futureEvents).toBe(1);
    expect(plan.excludedEvents).toBe(1);
    expect(plan.tasks.some(task => task.dimension === "causal" && task.state === "not_observed")).toBe(true);
  });

  it("does not mutate input events and orders ties deterministically across revisions", () => {
    const input = [
      event({ id: "e2", lessonRevision: "rev-b" }),
      event({ id: "e1", lessonRevision: "rev-a" })
    ];
    const before = JSON.stringify(input);
    const plan = buildEvidenceStudyPlan(input, { now: new Date("2026-12-02T10:00:00.000Z") });
    expect(JSON.stringify(input)).toBe(before);
    expect([...new Set(plan.tasks.map(task => task.lessonRevision))]).toEqual(["rev-a", "rev-b"]);
  });

  it("selects the latest five evidence IDs chronologically regardless of ledger order", () => {
    const events = Array.from({ length: 6 }, (_, index) => event({
      id: "chron-" + index,
      dimension: "causal",
      mode: "mechanism_map",
      sessionId: "session-" + index,
      occurredAt: new Date(Date.parse("2026-12-01T10:00:00.000Z") + index * 60_000).toISOString()
    }));
    const now = new Date("2026-12-02T10:00:00.000Z");
    const forward = buildEvidenceStudyPlan(events, { now });
    const reversed = buildEvidenceStudyPlan([...events].reverse(), { now });
    const forwardTask = forward.tasks.find(task => task.dimension === "causal")!;
    const reversedTask = reversed.tasks.find(task => task.dimension === "causal")!;
    expect(forwardTask.basedOnEventIds).toEqual(["chron-1", "chron-2", "chron-3", "chron-4", "chron-5"]);
    expect(reversedTask.basedOnEventIds).toEqual(forwardTask.basedOnEventIds);
  });

  it("uses collision-safe identities when lesson IDs and revisions contain delimiters", () => {
    const plan = buildEvidenceStudyPlan([
      event({ lessonId: "path:a", lessonRevision: "b:c" }),
      event({ id: "second", lessonId: "path", lessonRevision: "a:b:c" })
    ], { now: new Date("2026-12-02T10:00:00.000Z") });
    const retrievalTasks = plan.tasks.filter(task => task.dimension === "retrieval");
    expect(retrievalTasks).toHaveLength(2);
    expect(new Set(retrievalTasks.map(task => task.id)).size).toBe(2);
  });

  it("limits output and rejects invalid limits or clocks", () => {
    expect(buildEvidenceStudyPlan([event()], { maxTasks: 2 }).tasks).toHaveLength(2);
    expect(() => buildEvidenceStudyPlan([], { maxTasks: 0 })).toThrow();
    expect(() => buildEvidenceStudyPlan([], { now: new Date("invalid") })).toThrow();
    expect(() => buildEvidenceStudyPlan(undefined as unknown as EvidenceEvent[])).toThrow();
  });
});
