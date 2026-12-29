import {describe,it,expect} from "vitest";
import {metabolicLessons,carbohydrateLesson,nucleotideLesson,glycolysisLesson,validateMetabolicLesson,glycolysisEnergyBalance,phosphodiesterBondCount} from "./metabolicFoundations";
describe("bilingual metabolic lesson packs",()=>{
 it("validates all three original lesson packs",()=>{for(const lesson of metabolicLessons)expect(validateMetabolicLesson(lesson)).toBe(true);});
 it("keeps learning objectives and question options aligned in both languages",()=>{
  for(const lesson of metabolicLessons){expect(lesson.objectivesFa).toHaveLength(lesson.objectivesEn.length);expect(new Set(lesson.sections.map(s=>s.id)).size).toBe(lesson.sections.length);for(const q of lesson.questions){expect(q.optionsFa).toHaveLength(q.optionsEn.length);expect(q.answer).toBeGreaterThanOrEqual(0);expect(q.answer).toBeLessThan(q.optionsEn.length);expect(q.feedbackFa.length).toBeGreaterThan(10);expect(q.feedbackEn.length).toBeGreaterThan(10);}}
 });
 it("uses stable chapter IDs and four retrieval questions per lesson",()=>{expect(metabolicLessons.map(x=>x.chapterId)).toEqual(["lehninger-07","lehninger-08","lehninger-14"]);expect(metabolicLessons.every(x=>x.questions.length===4)).toBe(true);});
 it("explains carbohydrate linkage distinctions and nucleotide backbone concepts",()=>{expect(carbohydrateLesson.sections.find(s=>s.id==="polymers")?.bodyEn).toContain("β(1→4)");expect(nucleotideLesson.sections.find(s=>s.id==="backbone")?.bodyEn).toContain("3′-OH");});
 it("keeps glycolytic direct yield separate from shuttle-dependent estimates",()=>{expect(glycolysisEnergyBalance("malate-aspartate")).toMatchObject({netSubstrateLevelATP:2,cytosolicNadh:2,estimatedOxidativeATP:5,totalATPFromGlycolysisProducts:7});expect(glycolysisEnergyBalance("glycerol-phosphate")).toMatchObject({netSubstrateLevelATP:2,cytosolicNadh:2,estimatedOxidativeATP:3,totalATPFromGlycolysisProducts:5});});
 it("counts internucleotide phosphodiester links for a linear strand",()=>{expect(phosphodiesterBondCount(1)).toBe(0);expect(phosphodiesterBondCount(12)).toBe(11);expect(()=>phosphodiesterBondCount(0)).toThrow();expect(()=>phosphodiesterBondCount(1.5)).toThrow();});
 it("rejects incomplete bilingual lesson packs",()=>{expect(validateMetabolicLesson({...glycolysisLesson,objectivesEn:[]})).toBe(false);});
});
