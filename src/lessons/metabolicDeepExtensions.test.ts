import { describe, expect, it } from "vitest";
import { metabolicDeepExtensions } from "./metabolicDeepExtensions";

describe("deep carbohydrate and nucleic-acid lesson extensions", () => {
  it("provides complete bilingual content for chapters 7, 8, and 9", () => {
    expect(Object.keys(metabolicDeepExtensions).sort()).toEqual(["lehninger-07", "lehninger-08", "lehninger-09"]);
    for (const [chapterId, lesson] of Object.entries(metabolicDeepExtensions)) {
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

  it("preserves chapter-specific scientific caveats", () => {
    expect(metabolicDeepExtensions["lehninger-07"].equations[1].assumptionsEn).toContain("simplified");
    expect(metabolicDeepExtensions["lehninger-08"].equations[1].assumptionsEn).toContain("first-pass");
    expect(metabolicDeepExtensions["lehninger-09"].equations[0].assumptionsEn).toContain("100%");
    expect(metabolicDeepExtensions["lehninger-09"].misconceptions[2].correctionEn).toContain("sequencing");
  });
});
