import {metabolicLessons,type MetabolicLesson,type MetabolicQuestion} from "./metabolicFoundations";
import {macromoleculeLessons} from "./macromoleculeFoundations";
import {integratedMetabolismLessons} from "./integratedMetabolism";
import {advancedMetabolismLessons} from "./advancedMetabolism";
import {synthesisAndIntegrationLessons} from "./synthesisAndIntegration";
import {molecularInformationLessons} from "./molecularInformation";
import {biochemicalSignalingLesson} from "./biochemicalSignaling";
export type InterleavedItem={id:string;chapterId:string;chapterTitleFa:string;chapterTitleEn:string;question:MetabolicQuestion;sourceIndex:number};
const packs:MetabolicLesson[]=[...metabolicLessons,...macromoleculeLessons,...integratedMetabolismLessons,...advancedMetabolismLessons,...synthesisAndIntegrationLessons,...molecularInformationLessons,biochemicalSignalingLesson];
export function buildInterleavedSet(seed=0,perChapter=2):InterleavedItem[]{
 if(!Number.isInteger(seed)||seed<0||!Number.isInteger(perChapter)||perChapter<1||perChapter>4)throw new Error("Invalid interleaved-set parameters.");
 return packs.flatMap(pack=>{const offset=seed%pack.questions.length;return Array.from({length:perChapter},(_,i)=>{const sourceIndex=(offset+i)%pack.questions.length;const question=pack.questions[sourceIndex];return {id:pack.chapterId+":"+question.id,chapterId:pack.chapterId,chapterTitleFa:pack.titleFa,chapterTitleEn:pack.titleEn,question,sourceIndex};});});
}
export type InterleavedResult={total:number;correct:number;percent:number;byChapter:{chapterId:string;chapterTitleFa:string;chapterTitleEn:string;correct:number;total:number;percent:number}[];missed:string[]};
export function gradeInterleavedSet(items:InterleavedItem[],answers:Record<string,number>):InterleavedResult{
 if(!items.length||new Set(items.map(x=>x.id)).size!==items.length)throw new Error("Question set is empty or contains duplicate identifiers.");
 const chapters=new Map<string,{chapterTitleFa:string;chapterTitleEn:string;correct:number;total:number}>();let correct=0;const missed:string[]=[];
 for(const item of items){const hit=answers[item.id]===item.question.answer;if(hit)correct++;else missed.push(item.chapterId);const c=chapters.get(item.chapterId)||{chapterTitleFa:item.chapterTitleFa,chapterTitleEn:item.chapterTitleEn,correct:0,total:0};c.total++;if(hit)c.correct++;chapters.set(item.chapterId,c);}
 const byChapter=[...chapters.entries()].map(([chapterId,c])=>({chapterId,...c,percent:Math.round(c.correct/c.total*100)}));
 return {total:items.length,correct,percent:Math.round(correct/items.length*100),byChapter,missed:[...new Set(missed)]};
}
