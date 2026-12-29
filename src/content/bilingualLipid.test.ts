import {describe,it,expect} from "vitest";
import {lipidLessonEnglish} from "./lipidLesson.en";
import {lipidLesson} from "./lipidLesson";
import {questions,questionsEn} from "../engine";
import {practiceCards} from "./learningPractice";
import {practiceCardsEnglish} from "./learningPractice.en";
describe("bilingual lipid learning unit",()=>{
 it("provides an English counterpart for every lesson objective and section",()=>{expect(lipidLessonEnglish.objectives).toHaveLength(lipidLesson.objectives.length);expect(lipidLessonEnglish.sections).toHaveLength(lipidLesson.sections.length);expect(lipidLessonEnglish.sections.map(s=>s.id)).toEqual(lipidLesson.sections.map(s=>s.id));});
 it("preserves question identity and answer keys across languages",()=>{expect(questionsEn.map(q=>q.id)).toEqual(questions.map(q=>q.id));expect(questionsEn.map(q=>q.answer)).toEqual(questions.map(q=>q.answer));expect(questionsEn.every(q=>q.why.length>20)).toBe(true);});
 it("provides English retrieval and transfer content for all practice cards",()=>{expect(Object.keys(practiceCardsEnglish).sort()).toEqual(practiceCards.map(c=>c.id).sort());for(const card of practiceCards){const en=practiceCardsEnglish[card.id];expect(en.recallPrompt.length).toBeGreaterThan(30);expect(en.modelAnswer.length).toBeGreaterThan(50);expect(en.keyPoints.length).toBe(card.keyPoints.length);expect(en.transferAnswer.length).toBeGreaterThan(30);}});
});
