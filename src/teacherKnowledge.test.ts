import { describe, expect, it } from "vitest";
import {
  auditTeacherCitations,
  formatTeacherEvidenceContext,
  getTeacherEvidenceCoverage,
  retrieveTeacherEvidence,
  validateTeacherEvidence,
} from "./teacherKnowledge";

describe("offline evidence retrieval for the local teacher", () => {
  it("retrieves relevant bilingual lipid-metabolism passages from bundled lesson drafts", () => {
    const fa = retrieveTeacherEvidence("بتا اکسیداسیون palmitate و CPT-I", "fa");
    const en = retrieveTeacherEvidence("beta oxidation palmitate and CPT-I", "en");
    expect(fa.length).toBeGreaterThan(0);
    expect(en.length).toBeGreaterThan(0);
    expect(fa.some((item) => item.id.includes(":beta"))).toBe(true);
    expect(en.some((item) => item.id.includes(":beta"))).toBe(true);
    expect(fa.every((item) => item.contentStatus === "lesson-draft")).toBe(true);
  });

  it("matches mixed-language scientific terms while returning the selected interface language", () => {
    const fa = retrieveTeacherEvidence("beta oxidation palmitate CPT-I", "fa");
    const en = retrieveTeacherEvidence("بتا اکسیداسیون پالمیتات", "en");
    expect(fa.length).toBeGreaterThan(0);
    expect(en.length).toBeGreaterThan(0);
    expect(fa.every((item) => item.language === "fa")).toBe(true);
    expect(en.every((item) => item.language === "en")).toBe(true);
    expect(fa.some((item) => item.id.includes("lipid-metabolism-foundations:beta"))).toBe(true);
    expect(en.some((item) => item.id.includes("lipid-metabolism-foundations:beta"))).toBe(true);
  });

  it("returns no evidence for an unrelated or empty query instead of fabricating a match", () => {
    expect(retrieveTeacherEvidence("", "fa")).toEqual([]);
    expect(retrieveTeacherEvidence("xyzqv 918273", "en")).toEqual([]);
  });

  it("formats stable evidence labels and clearly marks draft content", () => {
    const evidence = retrieveTeacherEvidence("fatty acid synthesis NADPH", "en");
    const context = formatTeacherEvidenceContext(evidence);
    expect(context).toContain("[E1]");
    expect(context).toContain("Content status: lesson-draft");
    expect(context).toContain("Bibliographic leads");
    expect(evidence.every(validateTeacherEvidence)).toBe(true);
  });

  it("rejects invalid evidence and unsafe non-HTTPS references", () => {
    expect(validateTeacherEvidence({
      id: "x", title: "x", text: "x", contentStatus: "lesson-draft", language: "en",
      references: [{ label: "bad", uri: "javascript:alert(1)" }],
    })).toBe(false);
  });

  it("enforces bounded result sizes", () => {
    expect(() => retrieveTeacherEvidence("ATP", "en", { limit: 99 })).toThrow("between 1 and 8");
    expect(() => retrieveTeacherEvidence("ATP", "en", { minOverlap: 0 })).toThrow("positive integer");
  });

  it("audits model citations against only the evidence IDs supplied to that request", () => {
    const evidence = [
      { id: "lesson:a", title: "A", text: "First passage", references: [], contentStatus: "lesson-draft" as const, language: "en" as const },
      { id: "lesson:b", title: "B", text: "Second passage", references: [], contentStatus: "lesson-draft" as const, language: "en" as const },
    ];
    expect(auditTeacherCitations("Claim [E1] and another [E2].", evidence)).toEqual({
      cited: ["E1", "E2"], unknown: [], missing: false,
    });
    expect(auditTeacherCitations("Unsupported marker [E9].", evidence)).toEqual({
      cited: [], unknown: ["E9"], missing: false,
    });
    expect(auditTeacherCitations("No source marker here.", evidence).missing).toBe(true);
  });
  it("retrieves across the cumulative course registry, not only the initial two lessons", () => {
    const dna = retrieveTeacherEvidence("PCR primers amplification sequencing", "en");
    const signaling = retrieveTeacherEvidence("GPCR cAMP PKA receptor signaling", "en");
    const urea = retrieveTeacherEvidence("urea cycle nitrogen ammonia", "en");
    const photosynthesis = retrieveTeacherEvidence("photosynthesis Calvin cycle NADPH", "en");

    expect(dna.some((item) => item.id.startsWith("lehninger-09:"))).toBe(true);
    expect(signaling.some((item) => item.id.startsWith("lehninger-12:"))).toBe(true);
    expect(urea.some((item) => item.id.startsWith("lehninger-18:"))).toBe(true);
    expect(photosynthesis.some((item) => item.id.startsWith("lehninger-20:"))).toBe(true);
  });

  it("indexes deep-learning glossaries, mechanisms, examples, and misconceptions", () => {
    const evidence = retrieveTeacherEvidence("Gibbs free energy chemical equilibrium reaction coupling", "en");
    expect(evidence.some((item) => item.id.includes(":deep-glossary-"))).toBe(true);
    expect(evidence.every((item) => item.text.length > 0)).toBe(true);
  });

  it("reports bilingual corpus coverage without exposing lesson text", () => {
    const fa = getTeacherEvidenceCoverage("fa");
    const en = getTeacherEvidenceCoverage("en");
    expect(fa.chapterIds).toEqual(en.chapterIds);
    expect(fa.chapterIds.length).toBeGreaterThan(15);
    expect(fa.passageCount).toBeGreaterThan(100);
    expect(en.passageCount).toBe(fa.passageCount);
    expect(fa.deepPassageCount).toBeGreaterThan(0);
  });

});
