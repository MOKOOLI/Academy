import { describe, expect, it } from "vitest";
import { proteinDeepExtensions } from "./proteinDeepExtensions";
import { hillBindingFraction, singleSiteBindingFraction } from "./proteinFoundations";

describe("deep bilingual protein chemistry extensions", () => {
  it("covers amino-acid chemistry, protein structure, and protein function", () => {
    expect(Object.keys(proteinDeepExtensions).sort()).toEqual(["lehninger-03", "lehninger-04", "lehninger-05"]);
    for (const [chapterId, lesson] of Object.entries(proteinDeepExtensions)) {
      expect(lesson.chapterId).toBe(chapterId);
      expect(lesson.glossary.length).toBeGreaterThanOrEqual(6);
      expect(lesson.equations.length).toBeGreaterThanOrEqual(3);
      expect(lesson.mechanisms.length).toBeGreaterThanOrEqual(3);
      expect(lesson.workedExamples.length).toBeGreaterThanOrEqual(2);
      expect(lesson.misconceptions.length).toBeGreaterThanOrEqual(4);
      expect(lesson.conceptMap.nodesFa.length).toBe(lesson.conceptMap.nodesEn.length);
      expect(lesson.conceptMap.linksFa.length).toBe(lesson.conceptMap.linksEn.length);
      for (const term of lesson.glossary) {
        expect(term.definitionFa.trim().length).toBeGreaterThan(30);
        expect(term.definitionEn.trim().length).toBeGreaterThan(30);
      }
      for (const equation of lesson.equations) {
        expect(equation.formula.trim().length).toBeGreaterThan(3);
        expect(equation.interpretationFa.trim().length).toBeGreaterThan(30);
        expect(equation.interpretationEn.trim().length).toBeGreaterThan(30);
        expect(equation.assumptionsFa.trim().length).toBeGreaterThan(20);
        expect(equation.assumptionsEn.trim().length).toBeGreaterThan(20);
      }
      for (const mechanism of lesson.mechanisms) {
        expect(mechanism.stepsFa.length).toBeGreaterThanOrEqual(4);
        expect(mechanism.stepsEn.length).toBe(mechanism.stepsFa.length);
      }
      for (const example of lesson.workedExamples) {
        expect(example.solutionFa.length).toBeGreaterThanOrEqual(3);
        expect(example.solutionEn.length).toBe(example.solutionFa.length);
        expect(example.answerFa.trim().length).toBeGreaterThan(30);
        expect(example.answerEn.trim().length).toBeGreaterThan(30);
      }
      for (const misconception of lesson.misconceptions) {
        expect(misconception.correctionFa.trim().length).toBeGreaterThan(30);
        expect(misconception.correctionEn.trim().length).toBeGreaterThan(30);
      }
    }
  });

  it("uses chapter-specific equations with explicit assumptions", () => {
    expect(proteinDeepExtensions["lehninger-03"].equations.map((x) => x.formula)).toContain("pI ≈ (pKa₁ + pKa₂) / 2");
    expect(proteinDeepExtensions["lehninger-04"].equations.map((x) => x.formula)).toContain("ΔG°fold = −RT ln Kfold");
    expect(proteinDeepExtensions["lehninger-05"].equations.map((x) => x.formula)).toContain("Y = [L] / (Kd + [L])");
  });

  it("keeps worked binding examples consistent with the interactive binding models", () => {
    expect(singleSiteBindingFraction(15, 5)).toBeCloseTo(0.75, 8);
    expect(hillBindingFraction(5, 5, 2)).toBeCloseTo(0.5, 8);
    expect(proteinDeepExtensions["lehninger-05"].workedExamples[0].answerEn).toContain("75%");
    expect(proteinDeepExtensions["lehninger-05"].workedExamples[1].answerEn).toContain("50%");
  });
});
