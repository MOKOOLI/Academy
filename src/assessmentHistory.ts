import type {InterleavedItem,InterleavedResult} from "./lessons/cumulativeRetrieval";
export const CUMULATIVE_ASSESSMENT_KEY="bioacademy.cumulative-assessments.v1";
export const MAX_CUMULATIVE_ATTEMPTS=50;
export type CumulativeQuestionOutcome = { questionId: string; chapterId: string; correct: boolean };
export type CumulativeAssessmentAttempt={
 id:string;createdAt:string;seed:number;total:number;correct:number;percent:number;
 byChapter:InterleavedResult["byChapter"];missedQuestionIds:string[];weakChapterIds:string[];
 /** Optional for backward compatibility with assessment records saved before question-level analytics. */
 questionOutcomes?: CumulativeQuestionOutcome[];
};
export interface AssessmentStorage{getItem(key:string):string|null;setItem(key:string,value:string):void;}
export function isCumulativeAssessmentAttempt(value:unknown):value is CumulativeAssessmentAttempt{
 if(!value||typeof value!=="object")return false;
 const a=value as Record<string,unknown>;
 if(typeof a.id!=="string"||!a.id.trim()||typeof a.createdAt!=="string"||!Number.isFinite(Date.parse(a.createdAt))||!Number.isInteger(a.seed)||Number(a.seed)<0)return false;
 if(!Number.isInteger(a.total)||Number(a.total)<=0||!Number.isInteger(a.correct)||Number(a.correct)<0||Number(a.correct)>Number(a.total)||!Number.isInteger(a.percent)||Number(a.percent)<0||Number(a.percent)>100)return false;
 if(!Array.isArray(a.byChapter)||!Array.isArray(a.missedQuestionIds)||!Array.isArray(a.weakChapterIds))return false;
 if(!a.byChapter.every(raw=>{if(!raw||typeof raw!=="object")return false;const c=raw as Record<string,unknown>;return typeof c.chapterId==="string"&&typeof c.chapterTitleFa==="string"&&typeof c.chapterTitleEn==="string"&&Number.isInteger(c.correct)&&Number(c.correct)>=0&&Number.isInteger(c.total)&&Number(c.total)>0&&Number(c.correct)<=Number(c.total)&&Number.isInteger(c.percent)&&Number(c.percent)===Math.round(Number(c.correct)/Number(c.total)*100);}))return false;
 if(a.questionOutcomes!==undefined){
  if(!Array.isArray(a.questionOutcomes)||a.questionOutcomes.length!==Number(a.total))return false;
  if(!a.questionOutcomes.every(raw=>{if(!raw||typeof raw!=="object")return false;const q=raw as Record<string,unknown>;return typeof q.questionId==="string"&&q.questionId.trim().length>0&&typeof q.chapterId==="string"&&q.chapterId.trim().length>0&&typeof q.correct==="boolean";}))return false;
  const outcomes=a.questionOutcomes as CumulativeQuestionOutcome[];
  if(new Set(outcomes.map(q=>q.questionId)).size!==outcomes.length)return false;
  if(outcomes.some(q=>!((a.byChapter as InterleavedResult["byChapter"]).some(c=>c.chapterId===q.chapterId))||!q.questionId.startsWith(q.chapterId+":")))return false;
  const chapters=a.byChapter as InterleavedResult["byChapter"];
  if(chapters.some(chapter=>{const chapterOutcomes=outcomes.filter(q=>q.chapterId===chapter.chapterId);return chapterOutcomes.length!==chapter.total||chapterOutcomes.filter(q=>q.correct).length!==chapter.correct;}))return false;
  const missed=outcomes.filter(q=>!q.correct).map(q=>q.questionId).sort();
  if(JSON.stringify(missed)!==JSON.stringify([...(a.missedQuestionIds as string[])].sort()))return false;
  if(outcomes.filter(q=>q.correct).length!==Number(a.correct))return false;
 }
 const chapters=a.byChapter as InterleavedResult["byChapter"],chapterIds=chapters.map(x=>x.chapterId);
 if(new Set(chapterIds).size!==chapterIds.length||chapters.reduce((n,x)=>n+x.total,0)!==a.total||chapters.reduce((n,x)=>n+x.correct,0)!==a.correct||Number(a.percent)!==Math.round(Number(a.correct)/Number(a.total)*100))return false;
 if(a.missedQuestionIds.length!==Number(a.total)-Number(a.correct)||!a.missedQuestionIds.every(x=>typeof x==="string")||new Set(a.missedQuestionIds).size!==a.missedQuestionIds.length)return false;
 return a.weakChapterIds.every(x=>typeof x==="string"&&chapterIds.includes(x))&&new Set(a.weakChapterIds).size===a.weakChapterIds.length;
}
export function readCumulativeAssessmentHistory(store:Pick<AssessmentStorage,"getItem">):CumulativeAssessmentAttempt[]{
 try{const raw=store.getItem(CUMULATIVE_ASSESSMENT_KEY);if(!raw)return [];const parsed:unknown=JSON.parse(raw);return Array.isArray(parsed)?parsed.filter(isCumulativeAssessmentAttempt).slice(-MAX_CUMULATIVE_ATTEMPTS):[];}catch{return [];}
}
export function createCumulativeAssessmentAttempt(items:InterleavedItem[],result:InterleavedResult,seed:number,answers:Record<string,number>,now=new Date()):CumulativeAssessmentAttempt{
 if(!Number.isInteger(seed)||seed<0||!Number.isFinite(now.getTime())||!items.length||result.total!==items.length||Object.keys(answers).length!==items.length||items.some(item=>!Number.isInteger(answers[item.id])||answers[item.id]<0||answers[item.id]>=item.question.optionsFa.length))throw new Error("Assessment attempt metadata is invalid.");
 const missedQuestionIds=items.filter(item=>answers[item.id]!==item.question.answer).map(item=>item.id);
 if(missedQuestionIds.length!==result.total-result.correct||result.percent!==Math.round(result.correct/result.total*100))throw new Error("Assessment result does not match its answers.");
 const missed=new Set(result.missed);
 return {id:now.getTime().toString(36)+"-"+seed.toString(36),createdAt:now.toISOString(),seed,total:result.total,correct:result.correct,percent:result.percent,byChapter:result.byChapter.map(x=>({...x})),missedQuestionIds,weakChapterIds:result.byChapter.filter(x=>x.percent<80||missed.has(x.chapterId)).map(x=>x.chapterId),questionOutcomes:items.map(item=>({questionId:item.id,chapterId:item.chapterId,correct:answers[item.id]===item.question.answer}))};
}
export function saveCumulativeAssessmentAttempt(store:AssessmentStorage,attempt:CumulativeAssessmentAttempt):boolean{
 if(!isCumulativeAssessmentAttempt(attempt))return false;
 const history=readCumulativeAssessmentHistory(store);
 if(history.some(x=>x.id===attempt.id))return true;
 try{store.setItem(CUMULATIVE_ASSESSMENT_KEY,JSON.stringify([...history,attempt].slice(-MAX_CUMULATIVE_ATTEMPTS)));return true;}catch{return false;}
}
export function adaptiveFocusChapters(history:CumulativeAssessmentAttempt[],windowSize=5):string[]{
 if(!Number.isInteger(windowSize)||windowSize<1||windowSize>MAX_CUMULATIVE_ATTEMPTS)throw new Error("Invalid adaptive history window.");
 const recent=history.slice(-windowSize),weights=new Map<string,number>();
 recent.forEach((attempt,index)=>{const recency=index+1;for(const chapter of attempt.weakChapterIds)weights.set(chapter,(weights.get(chapter)||0)+recency);});
 return [...weights.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([id])=>id);
}
export function assessmentTrend(history:CumulativeAssessmentAttempt[]):"insufficient-data"|"improving"|"declining"|"stable"{
 if(history.length<2)return "insufficient-data";
 const delta=history[history.length-1].percent-history[history.length-2].percent;
 return delta>=5?"improving":delta<=-5?"declining":"stable";
}

/** Selects recurring missed authored questions using a recency-weighted local history window. */
export function adaptiveFocusQuestions(history:CumulativeAssessmentAttempt[],windowSize=5,limit=8):string[]{
 if(!Number.isInteger(windowSize)||windowSize<1||windowSize>MAX_CUMULATIVE_ATTEMPTS)throw new Error("Invalid question-focus history window.");
 if(!Number.isInteger(limit)||limit<1||limit>16)throw new Error("Question-focus limit must be between 1 and 16.");
 const recent=history.slice(-windowSize),scores=new Map<string,{weighted:number;misses:number;attempts:number}>();
 recent.forEach((attempt,index)=>{
  const recency=index+1;
  for(const outcome of attempt.questionOutcomes??[]){
   const score=scores.get(outcome.questionId)||{weighted:0,misses:0,attempts:0};
   score.attempts++;
   if(outcome.correct)score.weighted-=recency*0.5;
   else{score.weighted+=recency;score.misses++;}
   scores.set(outcome.questionId,score);
  }
 });
 return [...scores.entries()].filter(([,score])=>score.weighted>0&&score.misses>0)
  .sort((a,b)=>b[1].weighted-a[1].weighted||b[1].misses-a[1].misses||a[0].localeCompare(b[0]))
  .slice(0,limit).map(([questionId])=>questionId);
}
