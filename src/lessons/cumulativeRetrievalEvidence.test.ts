import { describe, expect, it } from "vitest";
import { assessmentAttemptToEvidence, persistAssessmentEvidenceAttempt } from "../assessmentEvidenceAdapter";
import { createCumulativeAssessmentAttempt } from "../assessmentHistory";
import type { EvidenceEvent } from "../learningEvidenceEngine";
import {
  buildAdaptiveInterleavedSet,
  cumulativeAssessmentEvidenceMappings,
  currentCumulativeAssessmentEvidenceMappings,
  filterCurrentCumulativeAssessmentEvidence,
  gradeInterleavedSet
} from "./cumulativeRetrieval";

describe("cumulative assessment evidence provenance", () => {
  it("maps only explicitly reviewed carbohydrate and enzyme questions to exact lesson sections", () => {
    const items = [
      ...buildAdaptiveInterleavedSet({ seed: 0, perChapter: 4 }),
      ...buildAdaptiveInterleavedSet({ seed: 1, perChapter: 4 })
    ].filter(item => ["lehninger-07","lehninger-06"].includes(item.chapterId));
    const mappings = cumulativeAssessmentEvidenceMappings(items);
    expect(Object.keys(mappings).sort()).toEqual([
      "lehninger-07:anomer",
      "lehninger-07:cellulose",
      "lehninger-07:glycan",
      "lehninger-07:linkage",
      "lehninger-06:q1",
      "lehninger-06:q2",
      "lehninger-06:q3",
      "lehninger-06:q4",
      "lehninger-06:q5"
    ].sort());
    expect(mappings["lehninger-07:anomer"].sourceIds).toEqual([
      "lesson:lehninger-07#section:stereochemistry"
    ]);
    expect(mappings["lehninger-07:linkage"].sourceIds).toEqual([
      "lesson:lehninger-07#section:linkages"
    ]);
    expect(mappings["lehninger-07:cellulose"].sourceIds).toEqual([
      "lesson:lehninger-07#section:polymers"
    ]);
    expect(mappings["lehninger-07:glycan"].sourceIds).toEqual([
      "lesson:lehninger-07#section:glycobiology"
    ]);
    expect(mappings["lehninger-06:q1"].sourceIds).toEqual(["lesson:lehninger-06#section:enzyme-0"]);
    expect(mappings["lehninger-06:q2"].sourceIds).toEqual(["lesson:lehninger-06#section:enzyme-1"]);
    expect(mappings["lehninger-06:q3"].sourceIds).toEqual(["lesson:lehninger-06#section:enzyme-3"]);
    expect(mappings["lehninger-06:q4"].sourceIds).toEqual(["lesson:lehninger-06#section:enzyme-3"]);
    expect(mappings["lehninger-06:q5"].sourceIds).toEqual(["lesson:lehninger-06#section:enzyme-2"]);
    expect(Object.values(mappings).every(mapping =>
      mapping.dimension === "retrieval" && mapping.mode === "single_choice"
      && mapping.lessonRevision.startsWith("fnv1a32-")
      && mapping.itemRevision.startsWith("fnv1a32-")
    )).toBe(true);
  });

  it("leaves all questions without an explicit source-section mapping unmapped", () => {
    const items = buildAdaptiveInterleavedSet({ seed: 0, perChapter: 4 });
    const mappings = cumulativeAssessmentEvidenceMappings(items);
    const mapped = new Set(Object.keys(mappings));
    expect(items.some(item => !["lehninger-07","lehninger-06"].includes(item.chapterId) && mapped.has(item.id))).toBe(false);
    expect(items.some(item => !["lehninger-07","lehninger-06"].includes(item.chapterId) && !mapped.has(item.id))).toBe(true);
  });


  it("filters out evidence tied to superseded lesson and item revisions", () => {
    const mapping = currentCumulativeAssessmentEvidenceMappings()["lehninger-07:anomer"];
    const event: EvidenceEvent = {
      schemaVersion: 1, id: "revision-check", lessonId: mapping.lessonId,
      lessonRevision: mapping.lessonRevision, itemId: "lehninger-07:anomer",
      itemRevision: mapping.itemRevision, dimension: "retrieval", mode: "single_choice",
      sessionId: "session-1", occurredAt: "2026-12-31T10:00:00.000Z",
      status: "scored", score: 1, transfer: false, sourceIds: [...mapping.sourceIds]
    };
    const staleLesson = { ...event, id: "stale-lesson", lessonRevision: "old-lesson-revision" };
    const staleItem = { ...event, id: "stale-item", itemRevision: "old-item-revision" };
    expect(filterCurrentCumulativeAssessmentEvidence([event, staleLesson, staleItem])).toEqual([event]);
  });

  it("persists only mapped outcomes from a real cumulative assessment attempt", () => {
    const items = buildAdaptiveInterleavedSet({ seed: 0, perChapter: 2 });
    const answers = Object.fromEntries(items.map(item => [item.id, item.question.answer]));
    const graded = gradeInterleavedSet(items, answers);
    const attempt = createCumulativeAssessmentAttempt(items, graded, 0, answers, new Date("2026-12-31T10:00:00.000Z"));
    const mappings = cumulativeAssessmentEvidenceMappings(items);
    const converted = assessmentAttemptToEvidence(attempt, mappings);
    expect(converted.events.length).toBeGreaterThan(0);
    expect(converted.events.every(event => event.sourceIds.length === 1 && event.dimension === "retrieval")).toBe(true);
    expect(converted.unmappedQuestionIds.length).toBeGreaterThan(0);

    const values = new Map<string, string>();
    const store = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, value); }
    };
    const persisted = persistAssessmentEvidenceAttempt(store, attempt, mappings);
    expect(persisted.events.map(event => event.id)).toEqual(converted.events.map(event => event.id));
    expect(JSON.parse(values.get("bioacademy.learning-evidence.v1") ?? "[]")).toHaveLength(converted.events.length);
  });

  it("refuses to map a question payload that differs from the authored source", () => {
    const item = buildAdaptiveInterleavedSet({ seed: 0, perChapter: 4 })
      .find(candidate => candidate.id === "lehninger-07:anomer")!;
    const original = cumulativeAssessmentEvidenceMappings([item])[item.id];
    const changed = cumulativeAssessmentEvidenceMappings([{
      ...item,
      question: { ...item.question, promptEn: item.question.promptEn + " (revised)" }
    }]);
    expect(original).toBeDefined();
    expect(changed[item.id]).toBeUndefined();
  });
});
