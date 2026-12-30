import { describe, expect, it } from "vitest";
import { cellularDeepExtensions } from "./cellularDeepExtensions";

describe("deep lipid, membrane, and signaling lesson extensions", () => {
  it("provides bilingual content for chapters 10–12", () => {
    expect(Object.keys(cellularDeepExtensions).sort()).toEqual(["lehninger-10", "lehninger-11", "lehninger-12"]);
    for (const [chapterId, lesson] of Object.entries(cellularDeepExtensions)) {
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

  it("makes energy-yield and membrane-potential assumptions explicit", () => {
    expect(cellularDeepExtensions["lehninger-10"].equations[2].formula).toContain("106");
    expect(cellularDeepExtensions["lehninger-10"].equations[2].assumptionsEn).toContain("P/O");
    expect(cellularDeepExtensions["lehninger-11"].equations[0].formula).toContain("RT/zF");
    expect(cellularDeepExtensions["lehninger-11"].equations[1].assumptionsEn).toContain("outside-to-inside");
  });

  it("distinguishes signal generation, relay, and termination", () => {
    const signaling = cellularDeepExtensions["lehninger-12"];
    expect(signaling.equations.map((equation) => equation.formula)).toContain("ATP → cAMP + PPᵢ");
    expect(signaling.mechanisms.some((mechanism) => mechanism.titleEn.includes("GPCR"))).toBe(true);
    expect(signaling.mechanisms.some((mechanism) => mechanism.titleEn.includes("termination"))).toBe(true);
    expect(signaling.misconceptions.some((item) => item.claimEn.includes("Every phosphorylation"))).toBe(true);
  });
});
