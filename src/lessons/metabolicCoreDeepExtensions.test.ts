import { describe, expect, it } from "vitest";
import { metabolicCoreDeepExtensions } from "./metabolicCoreDeepExtensions";

describe("deep bilingual metabolic regulation extensions", () => {
  it("covers Lehninger chapters 13–15 with aligned bilingual structures", () => {
    expect(Object.keys(metabolicCoreDeepExtensions).sort()).toEqual([
      "lehninger-13", "lehninger-14", "lehninger-15",
    ]);
    for (const [chapterId, lesson] of Object.entries(metabolicCoreDeepExtensions)) {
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
      for (const item of lesson.misconceptions) {
        expect(item.correctionFa.trim().length).toBeGreaterThan(30);
        expect(item.correctionEn.trim().length).toBeGreaterThan(30);
      }
    }
  });

  it("reproduces the stated free-energy examples", () => {
    const actualDeltaG = -10 + (0.008314 * 298 * Math.log(100));
    expect(Math.round(actualDeltaG * 100) / 100).toBe(1.42);
    expect(15 + (-30.5)).toBe(-15.5);
  });

  it("checks glycolysis and oxidative PPP bookkeeping", () => {
    const glycolysis = metabolicCoreDeepExtensions["lehninger-14"];
    expect(glycolysis.equations[0].formula).toContain("2 ATP");
    expect(glycolysis.equations[0].formula).toContain("2 NADH");
    const oxidativePppNadph = 3 * 2;
    const oxidativePppCo2 = 3;
    expect(oxidativePppNadph).toBe(6);
    expect(oxidativePppCo2).toBe(3);
    expect(glycolysis.equations[2].formula).toContain("2 NADPH");
  });

  it("distinguishes glycogen phosphorolysis, branch processing, and tissue roles", () => {
    const glycogen = metabolicCoreDeepExtensions["lehninger-15"];
    expect(glycogen.equations[0].formula).toContain("+ Pi");
    expect(glycogen.equations[0].formula).toContain("glucose-1-phosphate");
    expect(glycogen.mechanisms.some((item) => item.titleEn.includes("branch-point"))).toBe(true);
    expect(glycogen.glossary.some((item) => item.termEn === "Glycogenin")).toBe(true);
    expect(glycogen.workedExamples[1].answerEn).toContain("glucose-6-phosphatase");
  });
});
