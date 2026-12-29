import {describe,expect,it} from "vitest";
import {chapterStepEnglish,masteryDimensionEnglish,recallGradeEnglish,remediationEnglish,masteryPriorityEnglish} from "./bilingualLearning";

describe("bilingual learning content",()=>{
  it("provides an English version for all eight chapter-learning activities",()=>{
    expect(Object.keys(chapterStepEnglish).sort()).toEqual(["explain","interleave","mechanism","retrieval","teachback","transfer","visual","worked"]);
    for(const step of Object.values(chapterStepEnglish)){
      expect(step.title.length).toBeGreaterThan(8);
      expect(step.purpose.length).toBeGreaterThan(15);
      expect(step.prompt("protein folding")).toContain("protein folding");
      expect(step.evidence.length).toBeGreaterThan(8);
    }
  });
  it("covers every mastery dimension and remediation path",()=>{
    expect(Object.keys(masteryDimensionEnglish).sort()).toEqual(["accuracy","causal","explanation","mechanism","transfer"]);
    expect(Object.keys(remediationEnglish).sort()).toEqual(["accuracy","causal","confidence","explanation","mechanism","transfer"]);
    expect(Object.keys(masteryPriorityEnglish).sort()).toEqual(["developing","provisional","repair"]);
  });
  it("provides all five retrieval-grade labels",()=>expect(recallGradeEnglish).toHaveLength(5));
});
