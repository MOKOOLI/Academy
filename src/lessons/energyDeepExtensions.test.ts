import { describe, expect, it } from "vitest";
import { energyDeepExtensions } from "./energyDeepExtensions";

describe("deep metabolism, glycolysis, and glycogen lesson extensions", () => {
  it("provides bilingual content for chapters 13–15", () => {
    expect(Object.keys(energyDeepExtensions).sort()).toEqual(["lehninger-13", "lehninger-14", "lehninger-15"]);
    for (const [chapterId, lesson] of Object.entries(energyDeepExtensions)) {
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
      }
      for (const misconception of lesson.misconceptions) {
        expect(misconception.correctionFa.trim().length).toBeGreaterThan(30);
        expect(misconception.correctionEn.trim().length).toBeGreaterThan(30);
      }
    }
  });

  it("keeps pathway balances and energy costs explicit", () => {
    expect(energyDeepExtensions["lehninger-14"].equations[0].formula).toContain("2 ATP");
    expect(energyDeepExtensions["lehninger-14"].equations[1].formula).toContain("4 ATP + 2 GTP");
    expect(energyDeepExtensions["lehninger-14"].equations[2].formula).toContain("2 NADPH");
    expect(energyDeepExtensions["lehninger-15"].equations[1].formula).toContain("glucose-1-phosphate");
  });

  it("distinguishes metabolic flux from pool size and real coupling from arithmetic", () => {
    expect(energyDeepExtensions["lehninger-13"].misconceptions[0].correctionEn).toContain("flux");
    expect(energyDeepExtensions["lehninger-13"].equations[0].assumptionsEn).toContain("mechanistic");
  });
});
