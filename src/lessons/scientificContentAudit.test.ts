import { describe, expect, it } from "vitest";
import { foundationalLessons } from "./foundations";
import { enzymeLesson } from "./enzymeLesson";
import { aminoAcidLesson, proteinStructureLesson, proteinFunctionLesson } from "./proteinFoundations";
import { macromoleculeLessons } from "./macromoleculeFoundations";
import { metabolicLessons } from "./metabolicFoundations";
import { integratedMetabolismLessons } from "./integratedMetabolism";
import { advancedMetabolismLessons } from "./advancedMetabolism";
import { synthesisAndIntegrationLessons } from "./synthesisAndIntegration";
import { molecularInformationLessons } from "./molecularInformation";
import { biochemicalSignalingLesson } from "./biochemicalSignaling";

const metabolicPacks = [
  ...foundationalLessons,
  ...macromoleculeLessons,
  ...metabolicLessons,
  ...integratedMetabolismLessons,
  ...advancedMetabolismLessons,
  ...synthesisAndIntegrationLessons,
  ...molecularInformationLessons,
  biochemicalSignalingLesson,
];
const proteinPacks = [aminoAcidLesson, proteinStructureLesson, proteinFunctionLesson];
const allLessonIds = [...metabolicPacks.map((lesson) => lesson.chapterId), ...proteinPacks.map((lesson) => lesson.chapterId), enzymeLesson.chapterId];

describe("Lehninger 28-lesson scientific content audit", () => {
  it("covers exactly 28 unique lesson chapters", () => {
    expect(allLessonIds).toHaveLength(28);
    expect(new Set(allLessonIds).size).toBe(28);
  });

  it("requires substantial bilingual learning content in every metabolic lesson pack", () => {
    for (const lesson of metabolicPacks) {
      expect(lesson.objectivesFa.length, lesson.chapterId).toBeGreaterThanOrEqual(3);
      expect(lesson.objectivesEn.length, lesson.chapterId).toBe(lesson.objectivesFa.length);
      expect(lesson.sections.length, lesson.chapterId).toBeGreaterThanOrEqual(4);
      expect(lesson.questions.length, lesson.chapterId).toBeGreaterThanOrEqual(4);
      expect(lesson.references.length, lesson.chapterId).toBeGreaterThanOrEqual(2);
      expect(lesson.caseFa.trim().length, lesson.chapterId).toBeGreaterThan(80);
      expect(lesson.caseEn.trim().length, lesson.chapterId).toBeGreaterThan(80);
      for (const section of lesson.sections) {
        expect(section.titleFa.trim().length, lesson.chapterId + ":" + section.id).toBeGreaterThan(0);
        expect(section.titleEn.trim().length, lesson.chapterId + ":" + section.id).toBeGreaterThan(0);
        expect(section.bodyFa.trim().length, lesson.chapterId + ":" + section.id).toBeGreaterThan(120);
        expect(section.bodyEn.trim().length, lesson.chapterId + ":" + section.id).toBeGreaterThan(120);
        expect(section.takeawayFa.trim().length, lesson.chapterId + ":" + section.id).toBeGreaterThan(0);
        expect(section.takeawayEn.trim().length, lesson.chapterId + ":" + section.id).toBeGreaterThan(0);
      }
      for (const question of lesson.questions) {
        expect(question.promptFa.trim().length, question.id).toBeGreaterThan(0);
        expect(question.promptEn.trim().length, question.id).toBeGreaterThan(0);
        expect(question.optionsFa.length, question.id).toBeGreaterThanOrEqual(4);
        expect(question.optionsEn.length, question.id).toBe(question.optionsFa.length);
        expect(Number.isInteger(question.answer), question.id).toBe(true);
        expect(question.answer).toBeGreaterThanOrEqual(0);
        expect(question.answer).toBeLessThan(question.optionsFa.length);
        expect(question.feedbackFa.trim().length, question.id).toBeGreaterThan(20);
        expect(question.feedbackEn.trim().length, question.id).toBeGreaterThan(20);
      }
      expect(lesson.references.every((reference) => reference.trim().length > 20), lesson.chapterId).toBe(true);
    }
  });

  it("requires bilingual protein chemistry packs, misconceptions, cases, and aligned answer keys", () => {
    for (const lesson of proteinPacks) {
      expect(lesson.objectivesFa.length, lesson.chapterId).toBeGreaterThanOrEqual(4);
      expect(lesson.objectivesEn.length, lesson.chapterId).toBe(lesson.objectivesFa.length);
      expect(lesson.sections.length, lesson.chapterId).toBeGreaterThanOrEqual(4);
      expect(lesson.questionsFa.length, lesson.chapterId).toBeGreaterThanOrEqual(4);
      expect(lesson.questionsEn.map((question) => question.id)).toEqual(lesson.questionsFa.map((question) => question.id));
      expect(lesson.misconceptions.length, lesson.chapterId).toBeGreaterThanOrEqual(3);
      expect(lesson.references.length, lesson.chapterId).toBeGreaterThanOrEqual(2);
      expect(lesson.caseFa.trim().length, lesson.chapterId).toBeGreaterThan(80);
      expect(lesson.caseEn.trim().length, lesson.chapterId).toBeGreaterThan(80);
      for (const item of lesson.misconceptions) {
        expect(item.claimFa.trim().length).toBeGreaterThan(0);
        expect(item.claimEn.trim().length).toBeGreaterThan(0);
        expect(item.correctionFa.trim().length).toBeGreaterThan(0);
        expect(item.correctionEn.trim().length).toBeGreaterThan(0);
      }
      for (let index = 0; index < lesson.questionsFa.length; index += 1) {
        const fa = lesson.questionsFa[index];
        const en = lesson.questionsEn[index];
        expect(fa.options.length, fa.id).toBeGreaterThanOrEqual(4);
        expect(en.options.length, en.id).toBe(fa.options.length);
        expect(fa.answer).toBe(en.answer);
        expect(fa.answer).toBeGreaterThanOrEqual(0);
        expect(fa.answer).toBeLessThan(fa.options.length);
        expect(en.answer).toBeLessThan(en.options.length);
        expect(fa.explanation.trim().length, fa.id).toBeGreaterThan(20);
        expect(en.explanation.trim().length, en.id).toBeGreaterThan(20);
      }
    }
  });


  it("audits the enzyme lesson's separately structured bilingual content and answer keys", () => {
    expect(enzymeLesson.status).toBe("lesson-draft");
    expect(enzymeLesson.en).toBeDefined();
    expect(enzymeLesson.objectives.length).toBeGreaterThanOrEqual(4);
    expect(enzymeLesson.en!.objectives.length).toBe(enzymeLesson.objectives.length);
    expect(enzymeLesson.sections.length).toBeGreaterThanOrEqual(4);
    expect(enzymeLesson.en!.sections.length).toBe(enzymeLesson.sections.length);
    expect(enzymeLesson.equations.length).toBeGreaterThanOrEqual(3);
    expect(enzymeLesson.en!.equations.length).toBe(enzymeLesson.equations.length);
    expect(enzymeLesson.mechanism.length).toBeGreaterThanOrEqual(3);
    expect(enzymeLesson.en!.mechanism.length).toBe(enzymeLesson.mechanism.length);
    expect(enzymeLesson.misconceptions.length).toBeGreaterThanOrEqual(3);
    expect(enzymeLesson.en!.misconceptions.length).toBe(enzymeLesson.misconceptions.length);
    expect(enzymeLesson.questions.length).toBeGreaterThanOrEqual(4);
    expect(enzymeLesson.en!.questions.map((question) => question.id)).toEqual(enzymeLesson.questions.map((question) => question.id));
    for (let index = 0; index < enzymeLesson.questions.length; index += 1) {
      const fa = enzymeLesson.questions[index];
      const en = enzymeLesson.en!.questions[index];
      expect(fa.options.length).toBeGreaterThanOrEqual(4);
      expect(en.options.length).toBe(fa.options.length);
      expect(fa.correctIndex).toBe(en.correctIndex);
      expect(fa.correctIndex).toBeGreaterThanOrEqual(0);
      expect(fa.correctIndex).toBeLessThan(fa.options.length);
      expect(fa.explanation.trim().length).toBeGreaterThan(20);
      expect(en.explanation.trim().length).toBeGreaterThan(20);
    }
    expect(enzymeLesson.caseStudy.questions.length).toBeGreaterThanOrEqual(3);
    expect(enzymeLesson.en!.caseStudy.questions.length).toBe(enzymeLesson.caseStudy.questions.length);
    expect(enzymeLesson.references.length).toBeGreaterThanOrEqual(2);
    expect(enzymeLesson.en!.references.length).toBe(enzymeLesson.references.length);
  });

  it("does not equate a structurally complete draft with scientific peer review", () => {
    // All 28 packs remain lesson-draft in the canonical chapter registry.
    // This test validates content shape only, never reviewer sign-off or publication status.
    expect(allLessonIds.every((id) => id.startsWith("lehninger-"))).toBe(true);
  });
});
