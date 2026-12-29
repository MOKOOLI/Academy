import {describe,it,expect} from "vitest";
import {enzymeLesson} from "./enzymeLesson";
describe("English and Persian enzyme lesson parity",()=>{
 it("provides an English counterpart for every core lesson block",()=>{
  const en=enzymeLesson.en;
  expect(en).toBeDefined();
  expect(en?.objectives).toHaveLength(enzymeLesson.objectives.length);
  expect(en?.sections).toHaveLength(enzymeLesson.sections.length);
  expect(en?.equations).toHaveLength(enzymeLesson.equations.length);
  expect(en?.mechanism).toHaveLength(enzymeLesson.mechanism.length);
  expect(en?.misconceptions).toHaveLength(enzymeLesson.misconceptions.length);
  expect(en?.questions).toHaveLength(enzymeLesson.questions.length);
  expect(en?.caseStudy.questions).toHaveLength(enzymeLesson.caseStudy.questions.length);
 });
 it("keeps question IDs and correct answers identical across locales",()=>{
  expect(enzymeLesson.en?.questions.map(q=>q.id)).toEqual(enzymeLesson.questions.map(q=>q.id));
  expect(enzymeLesson.en?.questions.map(q=>q.correctIndex)).toEqual(enzymeLesson.questions.map(q=>q.correctIndex));
 });
 it("does not leave English quiz feedback blank",()=>expect(enzymeLesson.en?.questions.every(q=>q.explanation.trim().length>20)).toBe(true));
 it("preserves source references in both languages",()=>expect(enzymeLesson.en?.references).toEqual(enzymeLesson.references));
});
