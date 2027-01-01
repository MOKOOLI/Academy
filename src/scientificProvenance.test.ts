import { describe, expect, it } from "vitest";
import {
  assessScientificClaim, invalidateClaimForLessonRevision, changeScientificSourceState, createScientificProvenanceLedger, createScientificSourceVersionEntityId,
  linkSourceToClaim, openSourceContradiction, registerScientificClaim, registerScientificSource,
  resolveSourceContradiction, validateScientificProvenanceLedger, verifyScientificSource,
  type ScientificProvenanceLedger, type ScientificSource,
} from "./scientificProvenance";

const at = "2026-12-31T12:00:00.000Z";
const source = (sourceId: string): ScientificSource => ({
  sourceId, version: "v1", kind: "primary", title: "Example paper title",
  authors: "A. Author", publicationYear: 2024, doi: "10.1000/example", pmid: null,
  url: "https://doi.org/10.1000/example", publisher: "Example journal",
  sourceState: "unverified", verifiedBy: null, verifiedAt: null, verificationNote: null,
});
function base(): ScientificProvenanceLedger {
  let ledger = createScientificProvenanceLedger();
  ledger = registerScientificSource(ledger, source("paper-a"), "editor", at, "event-source-a");
  ledger = registerScientificSource(ledger, { ...source("paper-b"), doi: "10.1000/example-b", url: "https://doi.org/10.1000/example-b" }, "editor", at, "event-source-b");
  ledger = verifyScientificSource(ledger, "paper-a", "v1", "reviewer-a", at, "verify-a", "DOI and publisher record checked.");
  ledger = verifyScientificSource(ledger, "paper-b", "v1", "reviewer-a", at, "verify-b", "DOI and publisher record checked.");
  ledger = registerScientificClaim(ledger, { claimId: "claim-1", lessonId: "lehninger-01", lessonRevision: "r1", claimFa: "ادعای نمونه برای آزمون ساختار.", claimEn: "Sample claim for schema testing.", domain: "biochemistry" }, "editor", at, "claim-added");
  ledger = linkSourceToClaim(ledger, "claim-1", { sourceId: "paper-a", sourceVersion: "v1", relation: "direct", locator: "Results, paragraph 2", note: "Directly reports the measured outcome." }, "editor", at, "link-a");
  return linkSourceToClaim(ledger, "claim-1", { sourceId: "paper-b", sourceVersion: "v1", relation: "background", locator: "Table 2", note: "Provides contextual comparison." }, "editor", at, "link-b");
}
describe("lesson revision invalidation", () => {
  it("marks a claim from an older lesson revision stale and appends an audit event", () => {
    const seeded = base();
    const next = invalidateClaimForLessonRevision(seeded, "claim-1", "r2", "reviewer-b", at, "revision-invalidation", "Lesson content changed; reassess against the current revision.");
    expect(next.claims[0].assessment).toBe("stale");
    expect(next.claims[0].reviewedBy).toBe("reviewer-b");
    expect(next.events.at(-1)).toMatchObject({ type: "claim-invalidated", entityId: "claim-1" });
    expect(validateScientificProvenanceLedger(next)).toBe(true);
  });
  it("rejects same-revision, rationale-free, and repeated invalidation", () => {
    const seeded = base();
    expect(() => invalidateClaimForLessonRevision(seeded, "claim-1", "r1", "reviewer", at, "same", "Reason")).toThrow();
    expect(() => invalidateClaimForLessonRevision(seeded, "claim-1", "r2", "reviewer", at, "blank", " ")).toThrow();
    const stale = invalidateClaimForLessonRevision(seeded, "claim-1", "r2", "reviewer", at, "first", "Reason");
    expect(() => invalidateClaimForLessonRevision(stale, "claim-1", "r3", "reviewer", at, "second", "Reason")).toThrow();
  });
});

describe("scientific claim provenance ledger", () => {
  it("keeps new sources and claims unverified and pending", () => {
    const ledger = createScientificProvenanceLedger();
    const next = registerScientificSource(ledger, source("paper-a"), "editor", at, "source-added");
    expect(next.sources[0].sourceState).toBe("unverified");
    expect(() => registerScientificSource(next, { ...source("paper-a"), version: "v2" }, "editor", at, "duplicate-event")).not.toThrow();
    const claim = registerScientificClaim(next, { claimId: "c1", lessonId: "l1", lessonRevision: "r1", claimFa: "ادعای فارسی", claimEn: "English claim", domain: "biochemistry" }, "editor", at, "claim-added");
    expect(claim.claims[0].assessment).toBe("pending");
    expect(validateScientificProvenanceLedger(claim)).toBe(true);
  });
  it("requires exact source version, precise locator and rationale for links", () => {
    const ledger = registerScientificClaim(createScientificProvenanceLedger(), { claimId: "c1", lessonId: "l1", lessonRevision: "r1", claimFa: "ادعای فارسی", claimEn: "English claim", domain: "biochemistry" }, "editor", at, "claim");
    expect(() => linkSourceToClaim(ledger, "c1", { sourceId: "missing", sourceVersion: "v1", relation: "direct", locator: "p. 2", note: "Evidence" }, "editor", at, "link")).toThrow();
    expect(() => assessScientificClaim(ledger, "c1", "supported", "reviewer", at, "assess", "Evidence checked")).toThrow(/source links/i);
  });
  it("requires source verification before a supported claim can be assessed", () => {
    let ledger = createScientificProvenanceLedger();
    ledger = registerScientificSource(ledger, source("paper-a"), "editor", at, "source");
    ledger = registerScientificClaim(ledger, { claimId: "c1", lessonId: "l1", lessonRevision: "r1", claimFa: "ادعای فارسی", claimEn: "English claim", domain: "biochemistry" }, "editor", at, "claim");
    ledger = linkSourceToClaim(ledger, "c1", { sourceId: "paper-a", sourceVersion: "v1", relation: "direct", locator: "Figure 1", note: "Direct result." }, "editor", at, "link");
    expect(() => assessScientificClaim(ledger, "c1", "supported", "reviewer", at, "assess-1", "Checked")).toThrow(/unverified/i);
    ledger = verifyScientificSource(ledger, "paper-a", "v1", "reviewer", at, "verify", "Publisher record checked.");
    ledger = assessScientificClaim(ledger, "c1", "supported", "reviewer", at, "assess-2", "Direct evidence reviewed.");
    expect(ledger.claims[0].assessment).toBe("supported");
    expect(validateScientificProvenanceLedger(ledger)).toBe(true);
  });
  it("prevents new links from silently invalidating an already supported claim", () => {
    let ledger = base();
    ledger = assessScientificClaim(ledger, "claim-1", "supported", "reviewer", at, "assess-before-new-links", "Evidence evaluated.");
    ledger = registerScientificSource(ledger, source("paper-c"), "editor", at, "source-c");
    expect(() => linkSourceToClaim(ledger, "claim-1", {
      sourceId: "paper-c", sourceVersion: "v1", relation: "direct",
      locator: "Figure 4", note: "New unverified direct evidence.",
    }, "editor", at, "link-unverified-direct")).toThrow(/not currently verified/i);
    expect(() => linkSourceToClaim(ledger, "claim-1", {
      sourceId: "paper-b", sourceVersion: "v1", relation: "contradicts",
      locator: "Discussion, paragraph 4", note: "New contradictory evidence.",
    }, "editor", at, "link-new-contradiction")).toThrow(/reassess a supported claim/i);
    expect(validateScientificProvenanceLedger(ledger)).toBe(true);
  });

  it("rejects supported claims that retain any unverified or withdrawn direct evidence link", () => {
    let ledger = base();
    ledger = linkSourceToClaim(ledger, "claim-1", {
      sourceId: "paper-b", sourceVersion: "v1", relation: "direct",
      locator: "Methods, paragraph 3", note: "Independent direct evidence.",
    }, "editor", at, "link-second-direct");
    ledger = assessScientificClaim(ledger, "claim-1", "supported", "reviewer", at, "assess-before-source-change", "Evidence evaluated.");
    const mixedState = {
      ...ledger,
      sources: ledger.sources.map((item) => item.sourceId === "paper-b" ? { ...item, sourceState: "withdrawn" as const } : item),
    };
    expect(validateScientificProvenanceLedger(mixedState)).toBe(false);
    expect(() => assessScientificClaim(
      { ...ledger, sources: mixedState.sources },
      "claim-1", "supported", "reviewer", at, "assess-mixed-source-state", "One source remains verified.",
    )).toThrow(/every direct or indirect evidence link/i);
  });

  it("blocks supported status when any linked source is explicitly marked as contradictory", () => {
    let ledger = base();
    ledger = linkSourceToClaim(ledger, "claim-1", { sourceId: "paper-b", sourceVersion: "v1", relation: "contradicts", locator: "Supplementary Table 1", note: "This source reports an opposing result." }, "editor", at, "link-contradiction");
    expect(() => assessScientificClaim(ledger, "claim-1", "supported", "reviewer", at, "assess-conflicted", "One direct source supports the claim.")).toThrow(/contradictory source link/i);
    const forged = { ...ledger, claims: ledger.claims.map(claim => ({ ...claim, assessment: "supported" as const, reviewedBy: "reviewer", reviewedAt: at, reviewNote: "Forged supported state." })) };
    expect(validateScientificProvenanceLedger(forged)).toBe(false);
    expect(assessScientificClaim(ledger, "claim-1", "contested", "reviewer", at, "assess-contested", "Conflicting source evidence is retained.").claims[0].assessment).toBe("contested");
  });
  it("invalidates prior support when a cited source is retracted without corrupting the ledger", () => {
    let ledger = base();
    ledger = assessScientificClaim(ledger, "claim-1", "supported", "reviewer", at, "assess", "Evidence evaluated.");
    const changed = changeScientificSourceState(ledger, "paper-a", "v1", "retracted", "editor", at, "retract", "Publisher retraction notice.");
    expect(changed.claims[0].assessment).toBe("stale");
    expect(changed.events.some((event) => event.type === "claim-invalidated" && event.entityId === "claim-1")).toBe(true);
    expect(validateScientificProvenanceLedger(changed)).toBe(true);
    expect(() => changeScientificSourceState(changed, "paper-a", "v1", "retracted", "editor", at, "retract-again", "Duplicate call.")).toThrow();
  });
  it("records contradictions explicitly without silently resolving the claim", () => {
    let ledger = base();
    ledger = assessScientificClaim(ledger, "claim-1", "contested", "reviewer", at, "assess", "Results differ across sources.");
    ledger = openSourceContradiction(ledger, { contradictionId: "conflict-1", claimId: "claim-1", sourceRefs: [{ sourceId: "paper-a", sourceVersion: "v1" }, { sourceId: "paper-b", sourceVersion: "v1" }], description: "Different experimental conditions yield divergent results.", openedBy: "reviewer", openedAt: at });
    expect(ledger.contradictions[0].state).toBe("open");
    expect(ledger.claims[0].assessment).toBe("contested");
    expect(ledger.claims[0].assessment).toBe("contested");
    ledger = resolveSourceContradiction(ledger, "conflict-1", "acknowledged", "reviewer", at, "acknowledge", "Differences are retained with context.");
    expect(ledger.contradictions[0].state).toBe("acknowledged");
    expect(validateScientificProvenanceLedger(ledger)).toBe(true);
  });
  it("rejects stale or dangling source versions and malformed bilingual claims", () => {
    const ledger = base();
    expect(validateScientificProvenanceLedger({ ...ledger, claims: [{ ...ledger.claims[0], claimEn: " " }] })).toBe(false);
    expect(validateScientificProvenanceLedger({ ...ledger, claims: [{ ...ledger.claims[0], links: [{ ...ledger.claims[0].links[0], sourceVersion: "v9" }] }] })).toBe(false);
    expect(validateScientificProvenanceLedger({ ...ledger, sources: [{ ...ledger.sources[0], sourceState: "verified", verifiedAt: "bad" }, ledger.sources[1]] })).toBe(false);
  });
  it("requires all source versions in contradictions to exist and be linked to the same claim", () => {
    const ledger = base();
    expect(() => openSourceContradiction(ledger, { contradictionId: "bad", claimId: "claim-1", sourceRefs: [{ sourceId: "paper-a", sourceVersion: "v1" }, { sourceId: "paper-b", sourceVersion: "v9" }], description: "Conflict", openedBy: "reviewer", openedAt: at })).toThrow();
  });
  it("requires contradiction state transitions to match their immutable lifecycle events", () => {
    let opened = openSourceContradiction(base(), {
      contradictionId: "lifecycle-conflict", claimId: "claim-1",
      sourceRefs: [{ sourceId: "paper-a", sourceVersion: "v1" }, { sourceId: "paper-b", sourceVersion: "v1" }],
      description: "Two linked source versions disagree.", openedBy: "reviewer", openedAt: at,
    });
    expect(validateScientificProvenanceLedger(opened)).toBe(true);
    expect(validateScientificProvenanceLedger({
      ...opened, events: opened.events.filter((event) => event.type !== "contradiction-opened"),
    })).toBe(false);
    const resolved = resolveSourceContradiction(opened, "lifecycle-conflict", "resolved", "reviewer", at, "resolve-lifecycle", "Methods explain the discrepancy.");
    expect(validateScientificProvenanceLedger(resolved)).toBe(true);
    expect(validateScientificProvenanceLedger({
      ...resolved, events: resolved.events.filter((event) => event.type !== "contradiction-resolved"),
    })).toBe(false);
    expect(validateScientificProvenanceLedger({
      ...resolved, events: resolved.events.map((event) => event.type === "contradiction-resolved"
        ? { ...event, type: "contradiction-acknowledged" as const } : event),
    })).toBe(false);
    const acknowledged = resolveSourceContradiction(opened, "lifecycle-conflict", "acknowledged", "reviewer", at, "ack-lifecycle", "Disagreement retained.");
    expect(validateScientificProvenanceLedger(acknowledged)).toBe(true);
  });

  it("rejects contradiction resolutions dated before the opening event", () => {
    const opened = openSourceContradiction(base(), {
      contradictionId: "chronology-conflict", claimId: "claim-1",
      sourceRefs: [{ sourceId: "paper-a", sourceVersion: "v1" }, { sourceId: "paper-b", sourceVersion: "v1" }],
      description: "A documented discrepancy.", openedBy: "reviewer", openedAt: "2026-12-31T12:00:00.000Z",
    });
    expect(() => resolveSourceContradiction(
      opened, "chronology-conflict", "resolved", "reviewer", "2026-12-31T11:59:59.000Z",
      "early-resolution", "This timestamp is earlier than the opening.",
    )).toThrow(/non-earlier resolution timestamp/i);
    const resolved = resolveSourceContradiction(
      opened, "chronology-conflict", "resolved", "reviewer", "2026-12-31T12:00:00.000Z",
      "same-time-resolution", "Resolution at the opening boundary.",
    );
    expect(validateScientificProvenanceLedger(resolved)).toBe(true);
    expect(validateScientificProvenanceLedger({
      ...resolved,
      contradictions: resolved.contradictions.map((item) => ({ ...item, resolvedAt: "2026-12-31T11:59:59.000Z" })),
      events: resolved.events.map((event) => event.type === "contradiction-resolved"
        ? { ...event, at: "2026-12-31T11:59:59.000Z" } : event),
    })).toBe(false);
  });

  it("binds contradiction event actor, timestamp, and rationale to the stored record", () => {
    const opened = openSourceContradiction(base(), {
      contradictionId: "event-payload-conflict", claimId: "claim-1",
      sourceRefs: [{ sourceId: "paper-a", sourceVersion: "v1" }, { sourceId: "paper-b", sourceVersion: "v1" }],
      description: "  Conflicting results under different conditions.  ", openedBy: "  reviewer  ", openedAt: at,
    });
    expect(validateScientificProvenanceLedger(opened)).toBe(true);
    expect(validateScientificProvenanceLedger({
      ...opened, contradictions: opened.contradictions.map((item) => ({ ...item, description: "Edited after opening." })),
    })).toBe(false);
    expect(validateScientificProvenanceLedger({
      ...opened, contradictions: opened.contradictions.map((item) => ({ ...item, openedBy: "another-reviewer" })),
    })).toBe(false);
    const resolved = resolveSourceContradiction(opened, "event-payload-conflict", "resolved", "reviewer-b", at, "resolve-payload", "  Experimental context explains the difference.  ");
    expect(validateScientificProvenanceLedger(resolved)).toBe(true);
    expect(validateScientificProvenanceLedger({
      ...resolved, contradictions: resolved.contradictions.map((item) => ({ ...item, resolution: "Edited rationale." })),
    })).toBe(false);
    expect(validateScientificProvenanceLedger({
      ...resolved, contradictions: resolved.contradictions.map((item) => ({ ...item, resolvedBy: "another-reviewer" })),
    })).toBe(false);
    expect(validateScientificProvenanceLedger({
      ...resolved, contradictions: resolved.contradictions.map((item) => ({ ...item, resolvedAt: "2027-01-01T13:00:00.000Z" })),
    })).toBe(false);
  });

  it("uses collision-safe identities for source/version pairs and lifecycle events", () => {
    let ledger = createScientificProvenanceLedger();
    const left = { ...source("alpha@beta"), version: "gamma" };
    const right = { ...source("alpha"), version: "beta@gamma", doi: "10.1000/right", url: "https://doi.org/10.1000/right" };
    ledger = registerScientificSource(ledger, left, "editor", at, "source-left");
    ledger = registerScientificSource(ledger, right, "editor", at, "source-right");
    expect(ledger.events.map((event) => event.entityId)).toEqual([
      "source-version:[\"alpha@beta\",\"gamma\"]",
      "source-version:[\"alpha\",\"beta@gamma\"]",
    ]);
    expect(validateScientificProvenanceLedger(ledger)).toBe(true);
  });
  it("binds terminal source states to the latest exact-version lifecycle event", () => {
    let ledger = base();
    ledger = changeScientificSourceState(ledger, "paper-a", "v1", "superseded", "editor-b", at, "source-superseded", "A newer version replaced this source.");
    expect(validateScientificProvenanceLedger(ledger)).toBe(true);
    expect(validateScientificProvenanceLedger({
      ...ledger, sources: ledger.sources.map((source) => source.sourceId === "paper-a" ? { ...source, sourceState: "retracted" as const } : source),
    })).toBe(false);
    expect(validateScientificProvenanceLedger({
      ...ledger, events: ledger.events.filter((event) => event.type !== "source-state-changed"),
    })).toBe(false);
    expect(validateScientificProvenanceLedger({
      ...ledger, events: ledger.events.map((event) => event.type === "source-state-changed" ? { ...event, note: "withdrawn: forged state" } : event),
    })).toBe(false);
    ledger = changeScientificSourceState(ledger, "paper-a", "v1", "retracted", "editor-c", at, "source-retracted", "Publisher issued a retraction.");
    expect(validateScientificProvenanceLedger(ledger)).toBe(true);
  });

  it("binds the current claim assessment snapshot to its latest lifecycle event", () => {
    let ledger = base();
    ledger = assessScientificClaim(ledger, "claim-1", "supported", "reviewer-a", at, "claim-assessed-a", "Direct evidence reviewed.");
    expect(validateScientificProvenanceLedger(ledger)).toBe(true);
    expect(validateScientificProvenanceLedger({
      ...ledger, claims: ledger.claims.map((claim) => ({ ...claim, reviewedBy: "forged-reviewer" })),
    })).toBe(false);
    expect(validateScientificProvenanceLedger({
      ...ledger, claims: ledger.claims.map((claim) => ({ ...claim, reviewNote: "Forged rationale." })),
    })).toBe(false);
    expect(validateScientificProvenanceLedger({
      ...ledger, events: ledger.events.map((event) => event.eventId === "claim-assessed-a" ? { ...event, at: "2027-01-01T13:00:00.000Z" } : event),
    })).toBe(false);
    const invalidated = invalidateClaimForLessonRevision(ledger, "claim-1", "r2", "reviewer-b", at, "claim-invalidated-b", "Lesson revision changed.");
    expect(validateScientificProvenanceLedger(invalidated)).toBe(true);
    expect(validateScientificProvenanceLedger({
      ...invalidated, claims: invalidated.claims.map((claim) => ({ ...claim, assessment: "supported" as const })),
    })).toBe(false);
  });

  it("records source-triggered claim invalidation reviewer metadata in the same audit event", () => {
    let ledger = base();
    ledger = assessScientificClaim(ledger, "claim-1", "supported", "reviewer-a", at, "support-before-withdrawal", "Evidence reviewed.");
    const changed = changeScientificSourceState(ledger, "paper-a", "v1", "retracted", "editor-b", at, "source-retraction", "Publisher retraction notice.");
    expect(changed.claims[0]).toMatchObject({ assessment: "stale", reviewedBy: "editor-b", reviewNote: expect.stringContaining("Publisher retraction notice.") });
    expect(validateScientificProvenanceLedger(changed)).toBe(true);
  });

  it("binds verified source metadata to its exact verification event", () => {
    let ledger = createScientificProvenanceLedger();
    ledger = registerScientificSource(ledger, source("verified-event-source"), "editor", at, "source-added-event");
    ledger = verifyScientificSource(ledger, "verified-event-source", "v1", "reviewer-a", at, "source-verification-event", "Publisher and DOI record checked.");
    expect(validateScientificProvenanceLedger(ledger)).toBe(true);
    expect(validateScientificProvenanceLedger({
      ...ledger, sources: ledger.sources.map((item) => ({ ...item, verifiedBy: "forged-reviewer" })),
    })).toBe(false);
    expect(validateScientificProvenanceLedger({
      ...ledger, sources: ledger.sources.map((item) => ({ ...item, verificationNote: "Forged verification note." })),
    })).toBe(false);
    expect(validateScientificProvenanceLedger({
      ...ledger, events: ledger.events.map((event) => event.type === "source-verified"
        ? { ...event, at: "2026-12-31T12:01:00.000Z" } : event),
    })).toBe(false);
    expect(validateScientificProvenanceLedger({
      ...ledger, events: ledger.events.map((event) => event.type === "source-verified"
        ? { ...event, actor: "another-reviewer" } : event),
    })).toBe(false);
  });

  it("rejects orphaned or cross-typed provenance event references", () => {
    const ledger = base();
    const sourceEvent = ledger.events.find((event) => event.type === "source-added")!;
    const claimEvent = ledger.events.find((event) => event.type === "claim-added")!;
    expect(validateScientificProvenanceLedger({ ...ledger, events: ledger.events.map((event) =>
      event === sourceEvent ? { ...event, entityId: "missing-source@v1" } : event) })).toBe(false);
    expect(validateScientificProvenanceLedger({ ...ledger, events: ledger.events.map((event) =>
      event === claimEvent ? { ...event, entityId: "missing-claim" } : event) })).toBe(false);
    expect(validateScientificProvenanceLedger({ ...ledger, events: ledger.events.map((event) =>
      event === sourceEvent ? { ...event, entityId: "claim-1" } : event) })).toBe(false);
  });
  it("preserves ambiguous legacy source events without assigning them to either source", () => {
    let ledger = createScientificProvenanceLedger();
    ledger = registerScientificSource(ledger, { ...source("alpha@beta"), version: "gamma" }, "editor", at, "legacy-left");
    ledger = registerScientificSource(ledger, { ...source("alpha"), version: "beta@gamma", doi: "10.1000/right", url: "https://doi.org/10.1000/right" }, "editor", at, "legacy-right");
    const legacyLedger = { ...ledger, events: ledger.events.map((event) => ({ ...event, entityId: "alpha@beta@gamma" })) };
    expect(validateScientificProvenanceLedger(legacyLedger)).toBe(true);
  });
  it("rejects backdated events for an entity while allowing equal timestamps", () => {
    const ledger = base();
    const sourceEntity = createScientificSourceVersionEntityId("paper-a", "v1");
    const next = registerScientificSource(ledger, { ...source("paper-c"), doi: "10.1000/paper-c", url: "https://doi.org/10.1000/paper-c" }, "editor", at, "paper-c-added");
    expect(validateScientificProvenanceLedger(next)).toBe(true);
    const sourceEvents = next.events.filter((event) => event.entityId === sourceEntity);
    expect(sourceEvents).toHaveLength(1);
    expect(() => verifyScientificSource(next, "paper-a", "v1", "reviewer", "2026-12-31T11:59:00.000Z", "backdated-verification", "Checked." )).toThrow();
    const valid = verifyScientificSource(next, "paper-a", "v1", "reviewer", at, "same-time-verification", "Checked.");
    expect(validateScientificProvenanceLedger(valid)).toBe(true);
    expect(validateScientificProvenanceLedger({
      ...valid, events: valid.events.map((event) => event.eventId === "same-time-verification" ? { ...event, at: "2026-12-31T11:59:00.000Z" } : event),
    })).toBe(false);
  });

  it("validates immutable event identity and uniqueness", () => {
    const ledger = base();
    expect(validateScientificProvenanceLedger({ ...ledger, events: [...ledger.events, ledger.events[0]] })).toBe(false);
  });
});

it("loads an empty ledger and round-trips validated local provenance records", async () => {
  const {loadScientificProvenanceLedger,saveScientificProvenanceLedger,SCIENTIFIC_PROVENANCE_STORAGE_KEY}=await import("./scientificProvenance");
  const data=new Map<string,string>();
  const storage={getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>{data.set(key,value);}};
  const empty=loadScientificProvenanceLedger(storage);
  expect(empty).not.toBeNull();
  expect(saveScientificProvenanceLedger(empty!,storage)).toBe(true);
  expect(data.has(SCIENTIFIC_PROVENANCE_STORAGE_KEY)).toBe(true);
  expect(loadScientificProvenanceLedger(storage)).toEqual(empty);
  data.set(SCIENTIFIC_PROVENANCE_STORAGE_KEY,"not-json");
  expect(loadScientificProvenanceLedger(storage)).toBeNull();
});
