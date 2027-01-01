import { describe, expect, it } from "vitest";
import { LEARNING_EVIDENCE_KEY } from "./learningEvidenceStore";
import { readEvidenceDashboard } from "./learningEvidenceDashboard";
import type { EvidenceEvent } from "./learningEvidenceEngine";

const event = (overrides: Partial<EvidenceEvent> = {}): EvidenceEvent => ({
  schemaVersion: 1, id: "event-1", lessonId: "enzyme-kinetics", lessonRevision: "r3",
  itemId: "case-1", itemRevision: "case-r2", dimension: "quantitative", mode: "numeric",
  sessionId: "session-1", occurredAt: "2026-12-30T10:00:00.000Z",
  status: "scored", score: 0.85, transfer: false, sourceIds: ["lesson:enzyme-kinetics"], ...overrides
});
function store(raw: string | null) {
  const values = new Map<string,string>();
  if (raw !== null) values.set(LEARNING_EVIDENCE_KEY, raw);
  return {getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>values.set(key,value),values};
}

describe("read-only evidence dashboard adapter", () => {
  it("builds revision-aware tasks from local scored evidence", () => {
    const snapshot=readEvidenceDashboard(store(JSON.stringify([event()])),new Date("2026-12-31T10:00:00.000Z"));
    expect(snapshot.corrupt).toBe(false);
    expect(snapshot.plan.observedEvents).toBe(1);
    expect(snapshot.plan.tasks.some(task=>task.lessonRevision==="r3"&&task.dimension==="causal")).toBe(true);
  });
  it("reports malformed and duplicate records without allowing them into recommendations", () => {
    const malformed={...event({id:"bad"}),score:1.4};
    const duplicate=event({id:"event-1",dimension:"causal"});
    const snapshot=readEvidenceDashboard(store(JSON.stringify([event(),duplicate,malformed])));
    expect(snapshot.plan.observedEvents).toBe(1);
    expect(snapshot.rejected).toBe(2);
    expect(snapshot.duplicateIds).toEqual(["event-1"]);
  });
  it("fails closed on corrupt JSON and leaves stored bytes unchanged", () => {
    const source=store("{not-json");
    const snapshot=readEvidenceDashboard(source);
    expect(snapshot.corrupt).toBe(true);
    expect(snapshot.plan.tasks).toEqual([]);
    expect(source.values.get(LEARNING_EVIDENCE_KEY)).toBe("{not-json");
  });
  it("does not write to local storage during dashboard reads", () => {
    const source=store(JSON.stringify([event()]));
    const before=[...source.values.entries()];
    readEvidenceDashboard(source);
    expect([...source.values.entries()]).toEqual(before);
  });

  it("exposes a revision-scoped review schedule from the same local evidence ledger", () => {
    const snapshot=readEvidenceDashboard(store(JSON.stringify([event()])),new Date("2026-12-30T10:00:00.000Z"));
    expect(snapshot.schedule.observedEvents).toBe(1);
    expect(snapshot.schedule.tasks).toHaveLength(1);
    expect(snapshot.schedule.tasks[0]).toMatchObject({lessonId:"enzyme-kinetics",lessonRevision:"r3",dimension:"quantitative",urgency:"upcoming"});
  });
  it("does not schedule future-dated, malformed, or duplicate events", () => {
    const malformed={...event({id:"bad"}),score:1.2};
    const duplicate=event({id:"event-1",dimension:"causal",mode:"mechanism_map"});
    const future=event({id:"future",dimension:"transfer",mode:"transfer_case",occurredAt:"2027-01-02T00:00:00.000Z"});
    const snapshot=readEvidenceDashboard(store(JSON.stringify([event(),duplicate,malformed,future])),new Date("2026-12-31T10:00:00.000Z"));
    expect(snapshot.schedule.tasks).toHaveLength(0);
    expect(snapshot.schedule.futureEvents).toBe(1);
    expect(snapshot.rejected).toBe(3);
    expect(snapshot.schedule.rejectedEvents).toBe(0);
  });
  it("fails closed for both practice planning and review scheduling on corrupt storage", () => {
    const snapshot=readEvidenceDashboard(store("{broken"));
    expect(snapshot.corrupt).toBe(true);
    expect(snapshot.plan.tasks).toEqual([]);
    expect(snapshot.schedule.tasks).toEqual([]);
  });

  it("uses an empty plan when no evidence has been recorded", () => {
    const snapshot=readEvidenceDashboard(store(null));
    expect(snapshot.plan.observedEvents).toBe(0);
    expect(snapshot.plan.tasks).toEqual([]);
  });
});
