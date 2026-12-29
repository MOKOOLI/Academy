import {describe,it,expect} from "vitest";
import {aminoAcidLesson,proteinStructureLesson,proteinFunctionLesson,countIonizableResidues,estimateProteinNetCharge,singleSiteBindingFraction,hillBindingFraction,gradeProteinQuiz,validateProteinLesson,appendProteinQuizAttempt,readProteinQuizHistory,proteinQuizHistoryKey,isProteinQuizAttempt,scheduleProteinQuizReview} from "./proteinFoundations";

describe("bilingual original protein learning units",()=>{
  it("validates all three authored lesson packs",()=>{
    expect(validateProteinLesson(aminoAcidLesson)).toBe(true);
    expect(validateProteinLesson(proteinStructureLesson)).toBe(true);
    expect(validateProteinLesson(proteinFunctionLesson)).toBe(true);
  });
  it("keeps objectives, section identifiers, and quiz answer keys aligned across languages",()=>{
    for(const pack of [aminoAcidLesson,proteinStructureLesson,proteinFunctionLesson]){
      expect(pack.objectivesEn).toHaveLength(pack.objectivesFa.length);
      expect(new Set(pack.sections.map(x=>x.id)).size).toBe(pack.sections.length);
      expect(pack.questionsEn.map(x=>x.id)).toEqual(pack.questionsFa.map(x=>x.id));
      expect(pack.questionsEn.map(x=>x.answer)).toEqual(pack.questionsFa.map(x=>x.answer));
      expect(pack.questionsEn.every(x=>x.explanation.length>30)).toBe(true);
    }
  });
  it("counts ionizable residues from a validated one-letter sequence",()=>{
    expect(countIonizableResidues("ACDEHKRY")).toMatchObject({length:8,asp:1,glu:1,his:1,cys:1,lys:1,arg:1,tyr:1});
    expect(countIonizableResidues(" acd e ")).toMatchObject({length:4,asp:1,glu:1});
    expect(()=>countIonizableResidues("ACDX")).toThrow();
    expect(()=>countIonizableResidues("   ")).toThrow();
  });
  it("estimates charge with the correct direction of pH effects",()=>{
    const low=estimateProteinNetCharge("DEHK",2);
    const high=estimateProteinNetCharge("DEHK",12);
    expect(low.netCharge).toBeGreaterThan(high.netCharge);
    expect(estimateProteinNetCharge("A",7).netCharge).toBeCloseTo(0,0);
    expect(()=>estimateProteinNetCharge("ACD",15)).toThrow();
    expect(()=>estimateProteinNetCharge("ACD",Number.NaN)).toThrow();
  });
  it("returns a transparent model caveat",()=>{
    expect(estimateProteinNetCharge("ACDE",7.4).assumptions).toContain("fixed reference pKa");
  });
  it("grades complete quizzes with shared language-independent identifiers",()=>{
    for(const pack of [aminoAcidLesson,proteinStructureLesson]){
      const answers=Object.fromEntries(pack.questionsEn.map(q=>[q.id,q.answer]));
      expect(gradeProteinQuiz(pack,answers)).toMatchObject({correct:5,total:5,percent:100,passed:true});
      expect(()=>gradeProteinQuiz(pack,{})).toThrow("Answer every question");
    }
  });
  it("rejects lesson packs with missing bilingual blocks or mismatched keys",()=>{
    expect(validateProteinLesson({...aminoAcidLesson,sections:[]})).toBe(false);
    const broken={...proteinStructureLesson,questionsEn:proteinStructureLesson.questionsEn.map((q,i)=>i===0?{...q,answer:4}:q)};
    expect(validateProteinLesson(broken)).toBe(false);
  });
});

describe("protein quiz history",()=>{
  it("persists valid attempts per chapter and keeps only the latest twenty",()=>{
    const data=new Map<string,string>();const store={getItem:(k:string)=>data.get(k)||null,setItem:(k:string,v:string)=>data.set(k,v)};
    const answers=Object.fromEntries(aminoAcidLesson.questionsEn.map(q=>[q.id,q.answer]));
    for(let i=0;i<23;i++)appendProteinQuizAttempt(store,aminoAcidLesson,answers,new Date(2026,0,i+1));
    const history=readProteinQuizHistory(store,aminoAcidLesson);
    expect(history).toHaveLength(20);expect(history[19].percent).toBe(100);
    expect(isProteinQuizAttempt(history[0],proteinStructureLesson)).toBe(false);
    expect(proteinQuizHistoryKey("lehninger-03")).toContain("lehninger-03");
  });
  it("rejects malformed, cross-chapter, and invalid answer records",()=>{
    const valid={chapterId:aminoAcidLesson.chapterId,lessonId:aminoAcidLesson.id,createdAt:"2026-01-01T00:00:00.000Z",correct:5,total:5,percent:100,passed:true,answers:Object.fromEntries(aminoAcidLesson.questionsEn.map(q=>[q.id,q.answer]))};
    expect(isProteinQuizAttempt(valid,aminoAcidLesson)).toBe(true);
    expect(isProteinQuizAttempt({...valid,chapterId:"other"},aminoAcidLesson)).toBe(false);
    expect(isProteinQuizAttempt({...valid,answers:{bad:9}},aminoAcidLesson)).toBe(false);
    expect(readProteinQuizHistory({getItem:()=>"{bad json"},aminoAcidLesson)).toEqual([]);
  });
  it("surfaces browser storage failures instead of claiming persistence",()=>{
    const answers=Object.fromEntries(proteinStructureLesson.questionsEn.map(q=>[q.id,q.answer]));
    expect(()=>appendProteinQuizAttempt({getItem:()=>null,setItem:()=>{throw new Error("quota");}},proteinStructureLesson,answers)).toThrow("could not be saved");
  });
});

describe("protein quiz to spaced-review integration",()=>{
  it("maps quiz performance and confidence to the shared chapter review queue",()=>{
    const data=new Map<string,string>();const store={getItem:(k:string)=>data.get(k)||null,setItem:(k:string,v:string)=>data.set(k,v)};
    const due=scheduleProteinQuizReview(store,aminoAcidLesson,100,5,new Date("2026-01-01T00:00:00.000Z"));
    expect(due).toMatchObject({chapterId:"lehninger-03",lastGrade:4,confidence:5,intervalDays:3});
    expect(JSON.parse(data.get("bioacademy.chapter-reviews.v1")||"[]")).toHaveLength(1);
    const repair=scheduleProteinQuizReview(store,aminoAcidLesson,20,2,new Date("2026-01-02T00:00:00.000Z"));
    expect(repair).toMatchObject({lastGrade:0,intervalDays:1,lapses:1});
  });
  it("rejects invalid score/confidence and reports review-storage failure",()=>{
    const store={getItem:()=>null,setItem:()=>{throw new Error("quota");}};
    expect(()=>scheduleProteinQuizReview(store,proteinStructureLesson,101,3)).toThrow("percentage");
    expect(()=>scheduleProteinQuizReview({getItem:()=>null,setItem:()=>{}},proteinStructureLesson,80,0)).toThrow("Confidence");
    expect(()=>scheduleProteinQuizReview(store,proteinStructureLesson,80,3)).toThrow("spaced-review schedule");
  });
});

describe("protein ligand-binding models",()=>{
  it("calculates single-site fractional saturation",()=>{
    expect(singleSiteBindingFraction(2,2)).toBe(0.5);
    expect(singleSiteBindingFraction(0,2)).toBe(0);
    expect(singleSiteBindingFraction(200,2)).toBeCloseTo(0.9901,3);
    expect(()=>singleSiteBindingFraction(-1,2)).toThrow();
    expect(()=>singleSiteBindingFraction(1,0)).toThrow();
  });
  it("models Hill-curve steepness without claiming a site count",()=>{
    expect(hillBindingFraction(2,2,1)).toBe(0.5);
    expect(hillBindingFraction(0,2,2)).toBe(0);
    expect(hillBindingFraction(1,2,2)).toBeLessThan(singleSiteBindingFraction(1,2));
    expect(hillBindingFraction(4,2,2)).toBeGreaterThan(singleSiteBindingFraction(4,2));
    expect(()=>hillBindingFraction(1,2,0)).toThrow();
  });
});
