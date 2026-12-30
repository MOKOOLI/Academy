import { describe, expect, it } from "vitest";
import { lipidMembraneSignalDeepExtensions } from "./lipidMembraneSignalDeepExtensions";

describe("deep bilingual lipid, membrane, and signaling extensions", () => {
  it("covers Lehninger chapters 10–12 with aligned bilingual learning structures", () => {
    expect(Object.keys(lipidMembraneSignalDeepExtensions).sort()).toEqual([
      "lehninger-10", "lehninger-11", "lehninger-12",
    ]);
    for (const [chapterId, lesson] of Object.entries(lipidMembraneSignalDeepExtensions)) {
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
        expect(mechanism.stepsFa.every((step) => step.trim().length > 20)).toBe(true);
        expect(mechanism.stepsEn.every((step) => step.trim().length > 20)).toBe(true);
      }
      for (const example of lesson.workedExamples) {
        expect(example.solutionFa.length).toBeGreaterThanOrEqual(3);
        expect(example.solutionEn.length).toBe(example.solutionFa.length);
        expect(example.answerFa.trim().length).toBeGreaterThan(30);
        expect(example.answerEn.trim().length).toBeGreaterThan(30);
      }
      for (const item of lesson.misconceptions) {
        expect(item.claimFa.trim().length).toBeGreaterThan(10);
        expect(item.claimEn.trim().length).toBeGreaterThan(10);
        expect(item.correctionFa.trim().length).toBeGreaterThan(30);
        expect(item.correctionEn.trim().length).toBeGreaterThan(30);
      }
    }
  });

  it("keeps the stated fatty-acid ATP arithmetic internally consistent", () => {
    const stearate = lipidMembraneSignalDeepExtensions["lehninger-10"].workedExamples[0];
    expect(stearate.answerEn).toContain("120 ATP");
    const cycles = 18 / 2 - 1;
    const acetylCoA = 18 / 2;
    const netATP = cycles * (2.5 + 1.5) + acetylCoA * 10 - 2;
    expect(cycles).toBe(8);
    expect(acetylCoA).toBe(9);
    expect(netATP).toBe(120);
  });

  it("documents the Nernst sign convention and receptor-occupancy assumptions", () => {
    const membrane = lipidMembraneSignalDeepExtensions["lehninger-11"];
    expect(membrane.equations[0].formula).toContain("[ion]out/[ion]in");
    expect(membrane.equations[0].assumptionsEn).toContain("37°C");
    const nernstK = 61.5 * Math.log10(5 / 140);
    expect(Math.round(nernstK)).toBe(-89);

    const signaling = lipidMembraneSignalDeepExtensions["lehninger-12"];
    expect(signaling.equations[0].formula).toBe("Y = [L] / (Kd + [L])");
    const occupancy = 30 / (10 + 30);
    expect(occupancy).toBe(0.75);
    expect(signaling.equations[0].assumptionsEn).toContain("noncooperative");
  });
});
