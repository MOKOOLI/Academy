import { describe, expect, it } from "vitest";
import { energyStoragePhotosynthesisDeepExtensions } from "./energyStoragePhotosynthesisDeepExtensions";

describe("deep bilingual oxidative phosphorylation, photosynthesis, and lipid synthesis", () => {
  it("covers Lehninger chapters 19–21 with aligned bilingual structures", () => {
    expect(Object.keys(energyStoragePhotosynthesisDeepExtensions).sort()).toEqual([
      "lehninger-19", "lehninger-20", "lehninger-21",
    ]);
    for (const [chapterId, lesson] of Object.entries(energyStoragePhotosynthesisDeepExtensions)) {
      expect(lesson.chapterId).toBe(chapterId);
      expect(lesson.glossary.length).toBeGreaterThanOrEqual(6);
      expect(lesson.equations.length).toBeGreaterThanOrEqual(3);
      expect(lesson.mechanisms.length).toBeGreaterThanOrEqual(3);
      expect(lesson.workedExamples.length).toBeGreaterThanOrEqual(2);
      expect(lesson.misconceptions.length).toBeGreaterThanOrEqual(4);
      expect(lesson.conceptMap.nodesFa.length).toBe(lesson.conceptMap.nodesEn.length);
      expect(lesson.conceptMap.linksFa.length).toBe(lesson.conceptMap.linksEn.length);
      expect(lesson.conceptMap.summaryFa.trim().length).toBeGreaterThan(40);
      expect(lesson.conceptMap.summaryEn.trim().length).toBeGreaterThan(40);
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
    }
  });

  it("checks oxidative phosphorylation entry-point and coupling distinctions", () => {
    const oxidative = energyStoragePhotosynthesisDeepExtensions["lehninger-19"];
    expect(oxidative.equations[2].formula).toContain("NADH ≈ 2.5 ATP");
    expect(oxidative.equations[2].formula).toContain("FADH₂ ≈ 1.5 ATP");
    expect(oxidative.mechanisms[0].stepsEn.some(step => step.includes("complex II does not pump protons"))).toBe(true);
    expect(oxidative.misconceptions.some(item => item.claimEn.includes("oxygen consumption"))).toBe(true);
  });

  it("checks photosynthetic carbon and energy bookkeeping", () => {
    const photosynthesis = energyStoragePhotosynthesisDeepExtensions["lehninger-20"];
    expect(photosynthesis.equations[0].formula).toContain("2 H₂O → O₂ + 4 H⁺ + 4 e⁻");
    expect(photosynthesis.equations[1].formula).toContain("requires 9 ATP + 6 NADPH");
    expect(3 * 3).toBe(9);
    expect(3 * 2).toBe(6);
    expect(photosynthesis.mechanisms.some(item => item.titleEn.includes("cyclic PSI"))).toBe(true);
  });

  it("checks fatty-acid synthesis building blocks and reciprocal regulation", () => {
    const synthesis = energyStoragePhotosynthesisDeepExtensions["lehninger-21"];
    expect(synthesis.equations[1].formula).toContain("7 malonyl-CoA");
    expect(synthesis.equations[1].formula).toContain("14 NADPH");
    expect(synthesis.equations[2].formula).toContain("7 ATP");
    expect(synthesis.mechanisms.some(item => item.titleEn.includes("Reciprocal regulation"))).toBe(true);
    expect(synthesis.glossary.some(item => item.termEn === "Acetyl-CoA carboxylase (ACC)")).toBe(true);
  });
});
