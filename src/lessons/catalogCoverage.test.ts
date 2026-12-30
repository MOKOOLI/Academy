import { describe, expect, it } from "vitest";
import registry from "../../data/book_chapters.json";
import { foundationalLessons } from "./foundations";
import { aminoAcidLesson, proteinStructureLesson, proteinFunctionLesson } from "./proteinFoundations";
import { enzymeLesson } from "./enzymeLesson";
import { macromoleculeLessons } from "./macromoleculeFoundations";
import { metabolicLessons } from "./metabolicFoundations";
import { integratedMetabolismLessons } from "./integratedMetabolism";
import { advancedMetabolismLessons } from "./advancedMetabolism";
import { synthesisAndIntegrationLessons } from "./synthesisAndIntegration";
import { molecularInformationLessons } from "./molecularInformation";
import { biochemicalSignalingLesson } from "./biochemicalSignaling";

const authoredLessons = [
  ...foundationalLessons,
  aminoAcidLesson,
  proteinStructureLesson,
  proteinFunctionLesson,
  enzymeLesson,
  ...macromoleculeLessons,
  ...metabolicLessons,
  ...integratedMetabolismLessons,
  ...advancedMetabolismLessons,
  ...synthesisAndIntegrationLessons,
  ...molecularInformationLessons,
  biochemicalSignalingLesson,
];

describe("textbook catalogue and authored lesson coverage", () => {
  const books = registry.books;
  const chapters = books.flatMap((book) => book.chapters);
  const lessonIds = authoredLessons.map((lesson) => lesson.chapterId);
  const draftIds = chapters.filter((chapter) => chapter.learningStatus === "lesson-draft").map((chapter) => chapter.id);
  const notAuthoredIds = chapters.filter((chapter) => chapter.learningStatus === "not-yet-authored").map((chapter) => chapter.id);

  it("keeps book counts, indexed chapter records, and identifiers internally consistent", () => {
    expect(new Set(books.map((book) => book.id)).size).toBe(books.length);
    expect(new Set(chapters.map((chapter) => chapter.id)).size).toBe(chapters.length);
    for (const book of books) {
      expect(book.chapterCount, book.id).toBe(book.chapters.length);
      expect(new Set(book.chapters.map((chapter) => chapter.number)).size, book.id).toBe(book.chapters.length);
      expect(book.chapters.every((chapter) => chapter.id.startsWith(book.id + "-")), book.id).toBe(true);
      if (book.status === "chapter-list-verified" || book.status === "partial-chapter-list-verified") {
        expect(book.sourceType).not.toBe("pending-official-toc");
        expect(book.tocEdition.trim().length, book.id).toBeGreaterThan(0);
        if (book.source !== null) expect(book.source).toMatch(/^https:\/\//);
      }
      if (book.status === "toc-pending-verification") {
        expect(book.chapterCount, book.id).toBe(0);
        expect(book.chapters, book.id).toHaveLength(0);
      }
    }
  });

  it("maps every lesson-draft chapter to exactly one real bilingual lesson pack", () => {
    expect(new Set(lessonIds).size).toBe(lessonIds.length);
    expect(new Set(draftIds)).toEqual(new Set(lessonIds));
    expect(lessonIds).toHaveLength(28);
    expect(draftIds).toHaveLength(28);
  });

  it("does not present not-yet-authored chapters as authored lesson packs", () => {
    expect(notAuthoredIds).toHaveLength(385);
    for (const id of notAuthoredIds) {
      expect(lessonIds, id).not.toContain(id);
    }
  });

  it("keeps every indexed chapter attached to a valid learning state and blueprint", () => {
    const allowed = new Set(["lesson-draft", "not-yet-authored"]);
    for (const chapter of chapters) {
      expect(allowed.has(chapter.learningStatus), chapter.id).toBe(true);
      expect(chapter.blueprint).toBe("chapterLearningBlueprint");
    }
  });
});
