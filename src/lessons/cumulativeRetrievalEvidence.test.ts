import { describe, expect, it } from "vitest";
import { assessmentAttemptToEvidence, persistAssessmentEvidenceAttempt } from "../assessmentEvidenceAdapter";
import { createCumulativeAssessmentAttempt } from "../assessmentHistory";
import {
  buildAdaptiveInterleavedSet,
  cumulativeAssessmentEvidenceMappings,
  gradeInterleavedSet
} from "./cumulativeRetrieval";

describe("cumulative assessment evidence provenance", () => {
  it("maps only the four explicitly reviewed carbohydrate questions to exact lesson sections", () => {
    const items = buildAdaptiveInterleavedSet({ seed: 0, perChapter: 4 })
      .filter(item => item.chapterId === "lehninger-07");
    const mappings = cumulativeAssessmentEvidenceMappings(items);
    expect(Object.keys(mappings).sort()).toEqual([
      "lehninger-07:anomer",
      "lehninger-07:cellulose",
      "lehninger-07:glycan",
      "lehninger-07:linkage"
    ]);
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
    expect(items.some(item => item.chapterId !== "lehninger-07" && mapped.has(item.id))).toBe(false);
    expect(items.some(item => item.chapterId !== "lehninger-07" && !mapped.has(item.id))).toBe(true);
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
