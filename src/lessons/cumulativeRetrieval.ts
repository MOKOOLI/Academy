import {metabolicLessons,type MetabolicLesson,type MetabolicQuestion} from "./metabolicFoundations";
import {macromoleculeLessons} from "./macromoleculeFoundations";
import {integratedMetabolismLessons} from "./integratedMetabolism";
import {advancedMetabolismLessons} from "./advancedMetabolism";
import {synthesisAndIntegrationLessons} from "./synthesisAndIntegration";
import {molecularInformationLessons} from "./molecularInformation";
import {biochemicalSignalingLesson} from "./biochemicalSignaling";
import {foundationalLessons} from "./foundations";
export type InterleavedItem={id:string;chapterId:string;chapterTitleFa:string;chapterTitleEn:string;question:MetabolicQuestion;sourceIndex:number};
const packs:MetabolicLesson[]=[...foundationalLessons,...metabolicLessons,...macromoleculeLessons,...integratedMetabolismLessons,...advancedMetabolismLessons,...synthesisAndIntegrationLessons,...molecularInformationLessons,biochemicalSignalingLesson];
export type AdaptiveSetOptions={seed?:number;perChapter?:number;focusChapterIds?:string[];extraFocusedQuestions?:number};
export function buildAdaptiveInterleavedSet({seed=0,perChapter=2,focusChapterIds=[],extraFocusedQuestions=1}:AdaptiveSetOptions={}):InterleavedItem[]{
 if(!Number.isInteger(seed)||seed<0||!Number.isInteger(perChapter)||perChapter<1||perChapter>4||!Number.isInteger(extraFocusedQuestions)||extraFocusedQuestions<0||extraFocusedQuestions>2)throw new Error("Invalid adaptive-set parameters.");
 const focus=new Set(focusChapterIds);
 return packs.flatMap(pack=>{
  const count=Math.min(pack.questions.length,perChapter+(focus.has(pack.chapterId)?extraFocusedQuestions:0));
  const offset=seed%pack.questions.length;
  return Array.from({length:count},(_,i)=>{const sourceIndex=(offset+i)%pack.questions.length;const question=pack.questions[sourceIndex];return {id:pack.chapterId+":"+question.id,chapterId:pack.chapterId,chapterTitleFa:pack.titleFa,chapterTitleEn:pack.titleEn,question,sourceIndex};});
 });
}
export function buildInterleavedSet(seed=0,perChapter=2):InterleavedItem[]{return buildAdaptiveInterleavedSet({seed,perChapter});}
export type InterleavedResult={total:number;correct:number;percent:number;byChapter:{chapterId:string;chapterTitleFa:string;chapterTitleEn:string;correct:number;total:number;percent:number}[];missed:string[]};
export function gradeInterleavedSet(items:InterleavedItem[],answers:Record<string,number>):InterleavedResult{
 if(!items.length||new Set(items.map(x=>x.id)).size!==items.length)throw new Error("Question set is empty or contains duplicate identifiers.");
 const validIds=new Set(items.map(x=>x.id));if(Object.keys(answers).some(id=>!validIds.has(id)))throw new Error("Answers contain an unknown question identifier.");
 const chapters=new Map<string,{chapterTitleFa:string;chapterTitleEn:string;correct:number;total:number}>();let correct=0;const missed:string[]=[];
 for(const item of items){const selected=answers[item.id];if(!Number.isInteger(selected)||selected<0||selected>=item.question.optionsFa.length)throw new Error("Every question must have one valid selected option.");const hit=selected===item.question.answer;if(hit)correct++;else missed.push(item.chapterId);const c=chapters.get(item.chapterId)||{chapterTitleFa:item.chapterTitleFa,chapterTitleEn:item.chapterTitleEn,correct:0,total:0};c.total++;if(hit)c.correct++;chapters.set(item.chapterId,c);}
 const byChapter=[...chapters.entries()].map(([chapterId,c])=>({chapterId,...c,percent:Math.round(c.correct/c.total*100)}));
 return {total:items.length,correct,percent:Math.round(correct/items.length*100),byChapter,missed:[...new Set(missed)]};
}
