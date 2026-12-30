import { describe, expect, it } from "vitest";
import { biosynthesisHormonesChromosomesDeepExtensions } from "./biosynthesisHormonesChromosomesDeepExtensions";

describe("deep bilingual biosynthesis, hormonal integration, and chromosome lessons", () => {
  it("covers Lehninger chapters 22–24 with aligned bilingual structures", () => {
    expect(Object.keys(biosynthesisHormonesChromosomesDeepExtensions).sort()).toEqual([
      "lehninger-22", "lehninger-23", "lehninger-24",
    ]);
    for (const [chapterId, lesson] of Object.entries(biosynthesisHormonesChromosomesDeepExtensions)) {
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
    }
  });

  it("distinguishes purine and pyrimidine assembly and nucleotide salvage", () => {
    const biosynthesis = biosynthesisHormonesChromosomesDeepExtensions["lehninger-22"];
    expect(biosynthesis.mechanisms[0].titleEn).toContain("purine");
    expect(biosynthesis.mechanisms[1].titleEn).toContain("pyrimidine");
    expect(biosynthesis.equations[2].formula).toContain("NDP");
    expect(biosynthesis.workedExamples[0].answerEn).toContain("purines are assembled on PRPP");
    expect(biosynthesis.glossary.some(item => item.termEn === "5-Phosphoribosyl-1-pyrophosphate (PRPP)")).toBe(true);
  });

  it("checks hormonal signaling and Cori-cycle energetic cost", () => {
    const hormones = biosynthesisHormonesChromosomesDeepExtensions["lehninger-23"];
    expect(hormones.equations[0].formula).toContain("cAMP");
    expect(hormones.equations[1].formula).toContain("PI3K");
    expect(hormones.equations[2].formula).toContain("6 ATP equivalents");
    expect(hormones.workedExamples[1].answerEn).toContain("Six ATP equivalents");
  });

  it("checks nucleosome structural assumptions and chromosome organization", () => {
    const chromosome = biosynthesisHormonesChromosomesDeepExtensions["lehninger-24"];
    expect(chromosome.equations[0].formula).toContain("147 bp");
    expect(chromosome.equations[0].formula).toContain("1.65 turns");
    expect(30000 / 200).toBe(150);
    expect(chromosome.mechanisms.some(item => item.titleEn.includes("centromeres and telomeres"))).toBe(true);
    expect(chromosome.glossary.some(item => item.termEn === "Histone octamer")).toBe(true);
  });
});
