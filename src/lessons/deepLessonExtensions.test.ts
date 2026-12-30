import { describe, expect, it } from "vitest";
import { deepLessonExtensions } from "./deepLessonExtensions";

describe("deep bilingual lesson extensions", () => {
  it("provides two complete, chapter-matched extensions for the first Lehninger chapters", () => {
    expect(Object.keys(deepLessonExtensions).sort()).toEqual(["lehninger-01", "lehninger-02"]);
    for (const [chapterId, lesson] of Object.entries(deepLessonExtensions)) {
      expect(lesson.chapterId).toBe(chapterId);
      expect(lesson.glossary.length, chapterId).toBeGreaterThanOrEqual(5);
      expect(lesson.equations.length, chapterId).toBeGreaterThanOrEqual(3);
      expect(lesson.mechanisms.length, chapterId).toBeGreaterThanOrEqual(3);
      expect(lesson.workedExamples.length, chapterId).toBeGreaterThanOrEqual(2);
      expect(lesson.misconceptions.length, chapterId).toBeGreaterThanOrEqual(4);
      expect(lesson.conceptMap.nodesFa.length).toBe(lesson.conceptMap.nodesEn.length);
      expect(lesson.conceptMap.linksFa.length).toBe(lesson.conceptMap.linksEn.length);
      expect(lesson.conceptMap.summaryFa.trim().length).toBeGreaterThan(80);
      expect(lesson.conceptMap.summaryEn.trim().length).toBeGreaterThan(80);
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
      for (const misconception of lesson.misconceptions) {
        expect(misconception.claimFa.trim().length).toBeGreaterThan(10);
        expect(misconception.claimEn.trim().length).toBeGreaterThan(10);
        expect(misconception.correctionFa.trim().length).toBeGreaterThan(30);
        expect(misconception.correctionEn.trim().length).toBeGreaterThan(30);
      }
    }
  });

  it("keeps chapter-specific quantitative relationships grounded and dimensionally stated", () => {
    const foundations = deepLessonExtensions["lehninger-01"];
    expect(foundations.equations.map((equation) => equation.formula)).toContain("ΔG = ΔG°′ + RT ln Q");
    expect(foundations.workedExamples[0].solutionEn.join(" ")).toContain("kJ·mol");
    const water = deepLessonExtensions["lehninger-02"];
    expect(water.equations.map((equation) => equation.formula)).toContain("pH = pKa + log₁₀([A⁻]/[HA])");
    expect(water.equations.map((equation) => equation.formula)).toContain("Π = iCRT");
    expect(water.workedExamples[1].solutionEn.join(" ")).toContain("atm");
  });
});
