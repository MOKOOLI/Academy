import { describe, expect, it } from "vitest";
import { authoredLessonInventory, buildLessonProvenanceCoverage } from "./authoredLessonInventory";

describe("authored lesson provenance inventory", () => {
  it("indexes exactly the authored bilingual lesson packs without inventing claim records", () => {
    expect(authoredLessonInventory).toHaveLength(28);
    expect(new Set(authoredLessonInventory.map((lesson) => lesson.lessonId)).size).toBe(28);
    expect(authoredLessonInventory.every((lesson) => lesson.titleFa.trim() && lesson.titleEn.trim())).toBe(true);
    expect(authoredLessonInventory.every((lesson) => Number.isInteger(lesson.sectionCount) && lesson.sectionCount >= 0)).toBe(true);
    expect(authoredLessonInventory.every((lesson) => Number.isInteger(lesson.bibliographyEntryCount) && lesson.bibliographyEntryCount >= 0)).toBe(true);
  });

  it("reports bibliography inventory separately from verified claim-level evidence", () => {
    const coverage = buildLessonProvenanceCoverage([
      { lessonId: authoredLessonInventory[0].lessonId, assessment: "pending", links: [] },
      { lessonId: authoredLessonInventory[0].lessonId, assessment: "supported", links: [{ sourceId: "s1" }] },
      { lessonId: authoredLessonInventory[1].lessonId, assessment: "stale", links: [{ sourceId: "s2" }] },
      { lessonId: "not-in-catalog", assessment: "supported", links: [{ sourceId: "s3" }] },
    ]);
    expect(coverage).toHaveLength(28);
    expect(coverage[0].claimCount).toBe(2);
    expect(coverage[0].linkedClaimCount).toBe(1);
    expect(coverage[0].pendingClaimCount).toBe(1);
    expect(coverage[0].supportedClaimCount).toBe(1);
    expect(coverage[1].staleClaimCount).toBe(1);
    expect(coverage.reduce((sum, item) => sum + item.claimCount, 0)).toBe(3);
  });
});
