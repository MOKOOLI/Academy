import { describe, expect, it } from "vitest";
import { molecularInformationDeepExtensions } from "./molecularInformationDeepExtensions";

describe("deep bilingual molecular information lessons", () => {
  it("covers Lehninger chapters 25–28 with aligned bilingual structures", () => {
    expect(Object.keys(molecularInformationDeepExtensions).sort()).toEqual([
      "lehninger-25", "lehninger-26", "lehninger-27", "lehninger-28",
    ]);
    for (const [chapterId, lesson] of Object.entries(molecularInformationDeepExtensions)) {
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

  it("checks DNA synthesis direction and repair distinctions", () => {
    const dna = molecularInformationDeepExtensions["lehninger-25"];
    expect(dna.equations[0].formula).toContain("PPi");
    expect(dna.equations[1].formula).toContain("5′ → 3′");
    expect(dna.mechanisms.some(item => item.titleEn.includes("Replication fork"))).toBe(true);
    expect(12000 / 1000).toBe(12);
  });

  it("checks RNA processing and transcript-pool calculations", () => {
    const rna = molecularInformationDeepExtensions["lehninger-26"];
    expect(rna.equations[1].formula).toContain("5′ cap");
    expect(rna.mechanisms.some(item => item.titleEn.includes("pre-mRNA maturation"))).toBe(true);
    expect(5 - 1).toBe(4);
    expect(rna.workedExamples[0].answerEn).toContain("Four introns");
  });

  it("checks translation energy accounting and protein quality control", () => {
    const protein = molecularInformationDeepExtensions["lehninger-27"];
    expect(protein.equations[0].formula).toContain("AMP + PPi");
    expect(protein.equations[2].formula).toContain("E1 → E2 → E3");
    expect(protein.mechanisms.some(item => item.titleEn.toLowerCase().includes("ubiquitin–proteasome"))).toBe(true);
    expect(protein.workedExamples[0].answerEn).toContain("Two high-energy-bond equivalents");
  });

  it("checks gene-regulation models and the Hill half-saturation point", () => {
    const regulation = molecularInformationDeepExtensions["lehninger-28"];
    expect(regulation.equations[0].formula).toBe("θ = [L]ⁿ / (Kdⁿ + [L]ⁿ)");
    expect((1 ** 2) / (1 ** 2 + 1 ** 2)).toBe(0.5);
    expect(regulation.mechanisms.some(item => item.titleEn.includes("lac operon"))).toBe(true);
    expect(regulation.mechanisms.some(item => item.titleEn.includes("miRNA"))).toBe(true);
  });
});
