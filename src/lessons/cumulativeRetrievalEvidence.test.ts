import { describe, expect, it } from "vitest";
import {
  buildAdaptiveInterleavedSet,
  cumulativeAssessmentEvidenceMappings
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

  it("changes item revision when the authored question changes", () => {
    const item = buildAdaptiveInterleavedSet({ seed: 0, perChapter: 4 })
      .find(candidate => candidate.id === "lehninger-07:anomer")!;
    const original = cumulativeAssessmentEvidenceMappings([item])[item.id];
    const changed = cumulativeAssessmentEvidenceMappings([{
      ...item,
      question: { ...item.question, promptEn: item.question.promptEn + " (revised)" }
    }])[item.id];
    expect(changed.itemRevision).not.toBe(original.itemRevision);
    expect(changed.lessonRevision).toBe(original.lessonRevision);
  });
});
