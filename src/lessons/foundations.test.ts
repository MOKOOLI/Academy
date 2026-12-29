import {describe,it,expect} from "vitest";
import {foundationalLessons,validateFoundationalLesson} from "./foundations";

describe("Batch 21 foundational biochemistry lessons",()=>{
 it("adds original bilingual drafts for Lehninger chapters 1 and 2",()=>{
  expect(foundationalLessons.map(x=>x.chapterId)).toEqual(["lehninger-01","lehninger-02"]);
  for(const lesson of foundationalLessons)expect(validateFoundationalLesson(lesson)).toBe(true);
 });
 it("provides four substantial aligned sections and objectives in both languages",()=>{
  for(const lesson of foundationalLessons){
   expect(lesson.objectivesFa).toHaveLength(4);expect(lesson.objectivesEn).toHaveLength(4);
   expect(lesson.sections).toHaveLength(4);
   for(const section of lesson.sections){expect(section.bodyFa.length).toBeGreaterThan(250);expect(section.bodyEn.length).toBeGreaterThan(250);expect(section.takeawayFa.length).toBeGreaterThan(0);expect(section.takeawayEn.length).toBeGreaterThan(0);}
  }
 });
 it("keeps question IDs unique and bilingual answer keys valid",()=>{
  for(const lesson of foundationalLessons){
   expect(new Set(lesson.questions.map(q=>q.id)).size).toBe(lesson.questions.length);
   for(const q of lesson.questions){expect(q.optionsFa).toHaveLength(4);expect(q.optionsEn).toHaveLength(4);expect(q.answer).toBeGreaterThanOrEqual(0);expect(q.answer).toBeLessThan(4);expect(q.feedbackFa.length).toBeGreaterThan(0);expect(q.feedbackEn.length).toBeGreaterThan(0);}
  }
 });
 it("tests distinct core principles rather than translation-only recall",()=>{
  const first=foundationalLessons[0],water=foundationalLessons[1];
  expect(first.questions.map(q=>q.id)).toContain("enzyme-equilibrium");
  expect(first.questions.map(q=>q.id)).toContain("causal-evidence");
  expect(water.questions.map(q=>q.id)).toContain("buffer-pka");
  expect(water.questions.map(q=>q.id)).toContain("tonicity");
 });
 it("rejects incomplete content and invalid answer keys",()=>{
  expect(validateFoundationalLesson({...foundationalLessons[0],sections:[]})).toBe(false);
  expect(validateFoundationalLesson({...foundationalLessons[1],questions:[{...foundationalLessons[1].questions[0],answer:9}]})).toBe(false);
 });
});
