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
});
