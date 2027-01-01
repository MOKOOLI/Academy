import { describe, expect, it } from "vitest";
import { authoredLessonInventory, buildLessonProvenanceCoverage, buildLegacyBibliographyCandidates, createLessonContentRevision } from "./authoredLessonInventory";

describe("authored lesson provenance inventory", () => {
  it("indexes exactly the authored bilingual lesson packs without inventing claim records", () => {
    expect(authoredLessonInventory).toHaveLength(28);
    expect(new Set(authoredLessonInventory.map((lesson) => lesson.lessonId)).size).toBe(28);
    expect(authoredLessonInventory.every((lesson) => lesson.titleFa.trim() && lesson.titleEn.trim())).toBe(true);
    expect(authoredLessonInventory.every((lesson) => /^content-fnv1a64-v1-[a-f0-9]{16}$/.test(lesson.contentRevision))).toBe(true);
    expect(authoredLessonInventory.every((lesson) => Number.isInteger(lesson.sectionCount) && lesson.sectionCount >= 0)).toBe(true);
    expect(authoredLessonInventory.every((lesson) => Number.isInteger(lesson.bibliographyEntryCount) && lesson.bibliographyEntryCount >= 0)).toBe(true);
    expect(authoredLessonInventory.every((lesson) => lesson.bibliographyEntryCount === lesson.bibliographyEntries.length)).toBe(true);
  });

  it("does not count a supported claim from an older content revision as current support", () => {
    const coverage = buildLessonProvenanceCoverage([
      { lessonId: authoredLessonInventory[0].lessonId, lessonRevision: "previous-revision", assessment: "supported", links: [{ sourceId: "source-a" }] },
      { lessonId: authoredLessonInventory[0].lessonId, lessonRevision: authoredLessonInventory[0].contentRevision, assessment: "supported", links: [{ sourceId: "source-b" }] },
    ]);
    expect(coverage[0].supportedClaimCount).toBe(1);
    expect(coverage[0].staleClaimCount).toBe(1);
    expect(coverage[0].revisionMismatchCount).toBe(1);
  });

  it("reports bibliography inventory separately from verified claim-level evidence", () => {
    const coverage = buildLessonProvenanceCoverage([
      { claimId: "old-claim", lessonId: authoredLessonInventory[0].lessonId, lessonRevision: "old-content-revision", claimFa: "ادعای قدیمی", claimEn: "Old claim", domain: "biochemistry", assessment: "pending", links: [] },
      { lessonId: authoredLessonInventory[0].lessonId, lessonRevision: authoredLessonInventory[0].contentRevision, assessment: "supported", links: [{ sourceId: "s1" }] },
      { lessonId: authoredLessonInventory[1].lessonId, assessment: "stale", links: [{ sourceId: "s2" }] },
      { lessonId: "not-in-catalog", assessment: "supported", links: [{ sourceId: "s3" }] },
    ]);
    expect(coverage).toHaveLength(28);
    expect(coverage[0].claimCount).toBe(2);
    expect(coverage[0].revisionMismatchCount).toBe(1);
    expect(coverage[0].revisionMismatches[0].claimId).toBe("old-claim");
    expect(coverage[0].linkedClaimCount).toBe(1);
    expect(coverage[0].pendingClaimCount).toBe(1);
    expect(coverage[0].supportedClaimCount).toBe(1);
    expect(coverage[1].staleClaimCount).toBe(1);
    expect(coverage.reduce((sum, item) => sum + item.claimCount, 0)).toBe(3);
  });
});

describe("legacy bibliography migration queue", () => {
  it("groups verbatim bibliography entries by shared lesson use without certifying them", () => {
    const candidates = buildLegacyBibliographyCandidates([
      { lessonId: "lesson-a", contentRevision: "rev-a", titleFa: "الف", titleEn: "A", sectionCount: 1, bibliographyEntryCount: 1, bibliographyEntries: ["  Example Source.  "], assessmentItemCount: 1 },
      { lessonId: "lesson-b", contentRevision: "rev-b", titleFa: "ب", titleEn: "B", sectionCount: 1, bibliographyEntryCount: 1, bibliographyEntries: ["example   source."], assessmentItemCount: 1 },
      { lessonId: "lesson-c", contentRevision: "rev-c", titleFa: "ج", titleEn: "C", sectionCount: 1, bibliographyEntryCount: 1, bibliographyEntries: ["Another Source."], assessmentItemCount: 1 },
    ]);
    expect(candidates).toHaveLength(2);
    expect(candidates[0].occurrenceCount).toBe(2);
    expect(candidates[0].lessonIds).toEqual(["lesson-a", "lesson-b"]);
    expect(candidates[0].citation).toBe("  Example Source.  ");
  });
});

describe("lesson content revision fingerprints", () => {
  it("is deterministic and changes when authored content changes", () => {
    expect(createLessonContentRevision({ title: "A", sections: [1, 2] })).toBe(createLessonContentRevision({ title: "A", sections: [1, 2] }));
    expect(createLessonContentRevision({ title: "A", sections: [1, 2] })).not.toBe(createLessonContentRevision({ title: "A", sections: [1, 3] }));
  });
});
