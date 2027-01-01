import{describe,it,expect}from"vitest";import{enzymeKineticsCase,oxidativePhosphorylationCase}from"./assessmentCases";
describe("bilingual synthetic life-science case studies",()=>{for(const c of [enzymeKineticsCase,oxidativePhosphorylationCase]){it(c.id+" has transparent synthetic-data and bilingual question contracts",()=>{expect(c.noticeFa).toMatch(/ساختگی/);expect(c.noticeEn).toMatch(/synthetic/);expect(c.rows.length).toBeGreaterThanOrEqual(3);for(const row of c.rows)expect(row.length).toBe(c.columnsEn.length);for(const q of c.questions){expect(q.promptFa.length).toBeGreaterThan(10);expect(q.promptEn.length).toBeGreaterThan(10);expect(q.choicesFa).toHaveLength(4);expect(q.choicesEn).toHaveLength(4);expect(q.answer).toBeGreaterThanOrEqual(0);expect(q.answer).toBeLessThan(4);expect(q.whyFa.length).toBeGreaterThan(10);expect(q.whyEn.length).toBeGreaterThan(10);}});}});
import { integratedFastingRefeedingCase } from "./assessmentCases";
import { auditTeachingCase } from "./caseIntegrity";

describe("teaching-case integrity audit", () => {
  it("accepts all authored bilingual synthetic cases", () => {
    for (const item of [enzymeKineticsCase, oxidativePhosphorylationCase, integratedFastingRefeedingCase]) {
      expect(auditTeachingCase(item), item.id).toEqual([]);
    }
  });

  it("rejects missing synthetic disclosure, mismatched data widths, and non-finite measurements", () => {
    const broken = {
      ...integratedFastingRefeedingCase,
      noticeEn: "Teaching values.",
      rows: [...integratedFastingRefeedingCase.rows, ["bad", 1, 2]]
    };
    const issues = auditTeachingCase(broken);
    expect(issues.map(issue => issue.code)).toContain("synthetic-disclosure");
    expect(issues.map(issue => issue.code)).toContain("row-width");
  });

  it("rejects duplicate question IDs, unpaired choices, and invalid answer indexes", () => {
    const first = integratedFastingRefeedingCase.questions[0];
    const broken = {
      ...integratedFastingRefeedingCase,
      questions: [
        first,
        { ...integratedFastingRefeedingCase.questions[1], id: first.id, choicesEn: ["one"], answer: 4 },
        ...integratedFastingRefeedingCase.questions.slice(2)
      ]
    };
    const issues = auditTeachingCase(broken);
    expect(issues.map(issue => issue.code)).toContain("unique-id");
    expect(issues.map(issue => issue.code)).toContain("choice-parity");
    expect(issues.map(issue => issue.code)).toContain("answer-index");
  });

  it("requires every question to map to a valid evidence dimension and elicitation mode", () => {
    const first = integratedFastingRefeedingCase.questions[0];
    const broken = {
      ...integratedFastingRefeedingCase,
      questions: [
        { ...first, evidenceDimension: "unknown", evidenceMode: "recall" },
        { ...integratedFastingRefeedingCase.questions[1], evidenceMode: "single_choice" },
        ...integratedFastingRefeedingCase.questions.slice(2)
      ]
    };
    const issues = auditTeachingCase(broken);
    expect(issues.map(issue => issue.code)).toContain("evidence-dimension");
    expect(issues.map(issue => issue.code)).toContain("evidence-mode");
  });
});
