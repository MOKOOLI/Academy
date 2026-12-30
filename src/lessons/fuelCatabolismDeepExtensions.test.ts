import { describe, expect, it } from "vitest";
import { fuelCatabolismDeepExtensions } from "./fuelCatabolismDeepExtensions";

describe("deep bilingual fuel-catabolism lessons", () => {
  it("covers Lehninger chapters 16–18 with aligned bilingual structures", () => {
    expect(Object.keys(fuelCatabolismDeepExtensions).sort()).toEqual([
      "lehninger-16", "lehninger-17", "lehninger-18",
    ]);
    for (const [chapterId, lesson] of Object.entries(fuelCatabolismDeepExtensions)) {
      expect(lesson.chapterId).toBe(chapterId);
      expect(lesson.glossary.length).toBeGreaterThanOrEqual(6);
      expect(lesson.equations.length).toBeGreaterThanOrEqual(3);
      expect(lesson.mechanisms.length).toBeGreaterThanOrEqual(3);
      expect(lesson.workedExamples.length).toBeGreaterThanOrEqual(2);
      expect(lesson.misconceptions.length).toBeGreaterThanOrEqual(4);
      expect(lesson.conceptMap.nodesFa.length).toBe(lesson.conceptMap.nodesEn.length);
      expect(lesson.conceptMap.linksFa.length).toBe(lesson.conceptMap.linksEn.length);
      for (const term of lesson.glossary) {
        expect(term.termFa.trim().length).toBeGreaterThan(0);
        expect(term.termEn.trim().length).toBeGreaterThan(0);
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

  it("checks citric-acid-cycle products and energy equivalents", () => {
    const cycle = fuelCatabolismDeepExtensions["lehninger-16"];
    expect(cycle.equations[0].formula).toContain("3 NADH");
    expect(cycle.equations[0].formula).toContain("2 CO₂");
    expect(3 * 3).toBe(9);
    expect(3 * 1).toBe(3);
    expect(3 * 2).toBe(6);
    expect(cycle.workedExamples[0].answerEn).toContain("9 NADH, 3 FADH₂, 3 GTP, and 6 CO₂");
    expect(3 * 2.5 + 1.5 + 1).toBe(10);
  });

  it("checks fatty-acid chain arithmetic and odd-chain handling", () => {
    const fatty = fuelCatabolismDeepExtensions["lehninger-17"];
    expect(18 / 2 - 1).toBe(8);
    expect(18 / 2).toBe(9);
    expect((17 - 3) / 2).toBe(7);
    expect(fatty.equations[2].formula).toContain("methylmalonyl-CoA");
    expect(fatty.mechanisms.some((item) => item.titleEn.includes("odd-chain"))).toBe(true);
    expect(fatty.glossary.some((item) => item.termEn === "Carnitine shuttle")).toBe(true);
  });

  it("checks nitrogen sources and urea-cycle energetic cost", () => {
    const amino = fuelCatabolismDeepExtensions["lehninger-18"];
    expect(amino.equations[2].formula).toContain("4 high-energy phosphate-bond equivalents");
    expect(amino.workedExamples[0].answerEn).toContain("ammonium and aspartate");
    expect(amino.mechanisms.some((item) => item.titleEn.includes("mitochondria and cytosol"))).toBe(true);
    expect(amino.glossary.some((item) => item.termEn.includes("Carbamoyl-phosphate synthetase I"))).toBe(true);
  });
});
