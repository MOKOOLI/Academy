import { describe, expect, it } from "vitest";
import {
  auditTeacherCitations,
  formatTeacherEvidenceContext,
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
});
