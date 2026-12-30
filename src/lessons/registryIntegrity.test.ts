import { describe, expect, it } from "vitest";
import { metabolicLessons, validateMetabolicLesson } from "./metabolicFoundations";
import { foundationalLessons, validateFoundationalLesson } from "./foundations";
import { aminoAcidLesson, proteinStructureLesson, proteinFunctionLesson, validateProteinLesson } from "./proteinFoundations";
import { integratedMetabolismLessons, validateIntegratedLesson } from "./integratedMetabolism";
import { advancedMetabolismLessons, validateAdvancedMetabolismLesson } from "./advancedMetabolism";
import { molecularInformationLessons, validateMolecularInformationLesson } from "./molecularInformation";
import { synthesisAndIntegrationLessons, validateSynthesisLesson } from "./synthesisAndIntegration";
import { biochemicalSignalingLesson, validateBiochemicalSignalingLesson } from "./biochemicalSignaling";

describe("published lesson registry integrity", () => {
  it("keeps the foundational and carbohydrate/metabolism lesson packs bilingual and complete", () => {
    expect(metabolicLessons.length).toBeGreaterThan(0);
    for (const lesson of metabolicLessons) {
      expect(validateMetabolicLesson(lesson), lesson.chapterId).toBe(true);
    }
    expect(foundationalLessons.length).toBeGreaterThan(0);
    for (const lesson of foundationalLessons) {
      expect(validateFoundationalLesson(lesson), lesson.chapterId).toBe(true);
    }
  });

  it("keeps protein chemistry, structure, and function lessons aligned in both languages", () => {
    for (const lesson of [aminoAcidLesson, proteinStructureLesson, proteinFunctionLesson]) {
      expect(validateProteinLesson(lesson), lesson.chapterId).toBe(true);
    }
  });

  it("validates every integrated and advanced metabolism chapter", () => {
    expect(integratedMetabolismLessons.length).toBeGreaterThan(0);
    for (const lesson of integratedMetabolismLessons) {
      expect(validateIntegratedLesson(lesson), lesson.chapterId).toBe(true);
    }
    expect(advancedMetabolismLessons.length).toBeGreaterThan(0);
    for (const lesson of advancedMetabolismLessons) {
      expect(validateAdvancedMetabolismLesson(lesson), lesson.chapterId).toBe(true);
    }
  });

  it("validates molecular-information and synthesis/integration curricula", () => {
    expect(molecularInformationLessons.length).toBeGreaterThan(0);
    for (const lesson of molecularInformationLessons) {
      expect(validateMolecularInformationLesson(lesson), lesson.chapterId).toBe(true);
    }
    expect(synthesisAndIntegrationLessons.length).toBeGreaterThan(0);
    for (const lesson of synthesisAndIntegrationLessons) {
      expect(validateSynthesisLesson(lesson), lesson.chapterId).toBe(true);
    }
  });

  it("keeps biochemical signaling objectives, sections, assessment and references complete", () => {
    expect(validateBiochemicalSignalingLesson(biochemicalSignalingLesson)).toBe(true);
  });

  it("contains a substantial, non-empty bilingual learning catalogue", () => {
    const total =
      metabolicLessons.length +
      foundationalLessons.length +
      3 +
      integratedMetabolismLessons.length +
      advancedMetabolismLessons.length +
      molecularInformationLessons.length +
      synthesisAndIntegrationLessons.length +
      1;
    expect(total).toBeGreaterThanOrEqual(20);
  });

  it("rejects duplicate section/question identifiers and malformed bilingual records across the metabolic curriculum", () => {
    const lessons = [
      ...metabolicLessons,
      ...foundationalLessons,
      ...integratedMetabolismLessons,
      ...advancedMetabolismLessons,
      ...molecularInformationLessons,
      ...synthesisAndIntegrationLessons,
      biochemicalSignalingLesson,
    ];
    for (const lesson of lessons) {
      const sectionIds = lesson.sections.map((section) => section.id);
      const questionIds = lesson.questions.map((question) => question.id);
      expect(new Set(sectionIds).size, `${lesson.chapterId}: duplicate section IDs`).toBe(sectionIds.length);
      expect(new Set(questionIds).size, `${lesson.chapterId}: duplicate question IDs`).toBe(questionIds.length);
      expect(lesson.objectivesFa.every((value) => value.trim().length > 0), lesson.chapterId).toBe(true);
      expect(lesson.objectivesEn.every((value) => value.trim().length > 0), lesson.chapterId).toBe(true);
      expect(lesson.references.every((reference) => reference.trim().length > 12), lesson.chapterId).toBe(true);
      for (const question of lesson.questions) {
        expect(question.optionsFa.every((option) => option.trim().length > 0), question.id).toBe(true);
        expect(question.optionsEn.every((option) => option.trim().length > 0), question.id).toBe(true);
        expect(Number.isInteger(question.answer), question.id).toBe(true);
        expect(question.answer).toBeGreaterThanOrEqual(0);
        expect(question.answer).toBeLessThan(question.optionsFa.length);
      }
    }
  });

  it("keeps protein lesson questions and misconceptions aligned without duplicate identifiers", () => {
    for (const lesson of [aminoAcidLesson, proteinStructureLesson, proteinFunctionLesson]) {
      const faIds = lesson.questionsFa.map((question) => question.id);
      const enIds = lesson.questionsEn.map((question) => question.id);
      expect(new Set(faIds).size, lesson.chapterId).toBe(faIds.length);
      expect(enIds).toEqual(faIds);
      expect(lesson.misconceptions.every((item) => item.claimFa.trim() && item.claimEn.trim() && item.correctionFa.trim() && item.correctionEn.trim()), lesson.chapterId).toBe(true);
      for (let index = 0; index < lesson.questionsFa.length; index += 1) {
        const fa = lesson.questionsFa[index];
        const en = lesson.questionsEn[index];
        expect(fa.options.every((option) => option.trim().length > 0), fa.id).toBe(true);
        expect(en.options.every((option) => option.trim().length > 0), en.id).toBe(true);
        expect(fa.answer).toBe(en.answer);
        expect(fa.answer).toBeGreaterThanOrEqual(0);
        expect(fa.answer).toBeLessThan(fa.options.length);
        expect(en.answer).toBeLessThan(en.options.length);
      }
    }
  });

});
