import {describe,it,expect} from "vitest";
import {aminoAcidLesson,proteinStructureLesson,countIonizableResidues,estimateProteinNetCharge,gradeProteinQuiz,validateProteinLesson} from "./proteinFoundations";

describe("bilingual original protein learning units",()=>{
  it("validates both authored lesson packs",()=>{
    expect(validateProteinLesson(aminoAcidLesson)).toBe(true);
    expect(validateProteinLesson(proteinStructureLesson)).toBe(true);
  });
  it("keeps objectives, section identifiers, and quiz answer keys aligned across languages",()=>{
    for(const pack of [aminoAcidLesson,proteinStructureLesson]){
      expect(pack.objectivesEn).toHaveLength(pack.objectivesFa.length);
      expect(pack.sections.map(x=>x.id)).toEqual(["scaffold","classes","ionization","peptide","sequence"].filter(id=>pack.sections.some(x=>x.id===id)));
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
