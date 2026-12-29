import {describe,it,expect} from "vitest";
import {advancedMetabolismLessons,validateAdvancedMetabolismLesson} from "./advancedMetabolism";
describe("Batch 15 advanced metabolism lesson quality",()=>{
 it("provides three aligned bilingual lesson drafts for verified Lehninger chapters",()=>{expect(advancedMetabolismLessons.map(x=>x.chapterId)).toEqual(["lehninger-18","lehninger-19","lehninger-21"]);for(const p of advancedMetabolismLessons)expect(validateAdvancedMetabolismLesson(p)).toBe(true);});
 it("keeps all questions bilingual, four-option, and answer-key aligned",()=>{for(const p of advancedMetabolismLessons)for(const q of p.questions){expect(q.optionsFa).toHaveLength(4);expect(q.optionsEn).toHaveLength(4);expect(q.answer).toBeGreaterThanOrEqual(0);expect(q.answer).toBeLessThan(4);expect(q.feedbackFa.length).toBeGreaterThan(0);expect(q.feedbackEn.length).toBeGreaterThan(0);}});
 it("rejects incomplete translations and invalid answer keys",()=>{const p=advancedMetabolismLessons[0];expect(validateAdvancedMetabolismLesson({...p,objectivesEn:[]})).toBe(false);expect(validateAdvancedMetabolismLesson({...p,questions:[{...p.questions[0],answer:8},...p.questions.slice(1)]})).toBe(false);});
});
