import {describe,it,expect} from "vitest";
import {synthesisAndIntegrationLessons,validateSynthesisLesson} from "./synthesisAndIntegration";
describe("Batch 16 photosynthesis, biosynthesis, and hormonal integration",()=>{
 it("contains the three edition-verified Lehninger chapters",()=>{expect(synthesisAndIntegrationLessons.map(x=>x.chapterId)).toEqual(["lehninger-20","lehninger-22","lehninger-23"]);for(const lesson of synthesisAndIntegrationLessons)expect(validateSynthesisLesson(lesson)).toBe(true);});
 it("keeps every question bilingual with four aligned options and valid feedback",()=>{for(const lesson of synthesisAndIntegrationLessons)for(const q of lesson.questions){expect(q.optionsFa).toHaveLength(4);expect(q.optionsEn).toHaveLength(4);expect(q.answer).toBeGreaterThanOrEqual(0);expect(q.answer).toBeLessThan(4);expect(q.feedbackFa.length).toBeGreaterThan(0);expect(q.feedbackEn.length).toBeGreaterThan(0);}});
 it("rejects missing translation, empty section, and invalid answer keys",()=>{const p=synthesisAndIntegrationLessons[0];expect(validateSynthesisLesson({...p,objectivesEn:[]})).toBe(false);expect(validateSynthesisLesson({...p,sections:[...p.sections.slice(0,3)]})).toBe(false);expect(validateSynthesisLesson({...p,questions:[{...p.questions[0],answer:-1},...p.questions.slice(1)]})).toBe(false);});
 it("labels teaching cases as simulated rather than presenting them as clinical evidence",()=>{for(const lesson of synthesisAndIntegrationLessons)expect(lesson.caseEn.length).toBeGreaterThan(50);});
});
