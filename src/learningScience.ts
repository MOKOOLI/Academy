import type {MasteryRecord} from "./engine";
export type RetrievalGrade=0|1|2|3|4;
function assertReviewInputs(record:MasteryRecord,grade:number,confidence:number,hintUsed:boolean,now:Date){
 if(!record||typeof record.topic!=="string"||!record.topic.trim())throw new Error("A valid topic is required.");
 if(!Number.isInteger(record.attempts)||record.attempts<0||!Number.isInteger(record.correct)||record.correct<0||record.correct>record.attempts)throw new Error("Mastery record counts are invalid.");
 if(!Number.isInteger(record.confidence)||record.confidence<1||record.confidence>5)throw new Error("Stored confidence must be an integer from 1 to 5.");
 if(!Number.isFinite(record.intervalDays)||record.intervalDays<0)throw new Error("Stored review interval must be a non-negative number.");
 if(typeof record.lastSeen!=="string"||(record.lastSeen!==""&&!Number.isFinite(Date.parse(record.lastSeen))))throw new Error("Stored last-seen date is invalid.");
 if(typeof record.dueAt!=="string"||(record.dueAt!==""&&!Number.isFinite(Date.parse(record.dueAt))))throw new Error("Stored due date is invalid.");
 if(!Number.isInteger(grade)||grade<0||grade>4)throw new Error("Retrieval grade must be an integer from 0 to 4.");
 if(!Number.isInteger(confidence)||confidence<1||confidence>5)throw new Error("Confidence must be an integer from 1 to 5.");
 if(typeof hintUsed!=="boolean")throw new Error("Hint usage must be a boolean.");
 if(!(now instanceof Date)||!Number.isFinite(now.getTime()))throw new Error("Review date must be valid.");
}
export function scheduleLearningReview(record:MasteryRecord,grade:RetrievalGrade,confidence:number,hintUsed:boolean,now=new Date()):MasteryRecord{
 assertReviewInputs(record,grade,confidence,hintUsed,now);
 const ladder=[1,2,4,7,14,30];
 let intervalDays:number;
 if(grade<=1)intervalDays=1;
 else if(grade===2)intervalDays=Math.min(2,Math.max(1,record.intervalDays));
 else if(hintUsed)intervalDays=Math.max(1,Math.min(3,record.intervalDays));
 else {const current=Math.max(0,ladder.findIndex(n=>n>=record.intervalDays));const step=confidence>=4?2:confidence===3?1:0;intervalDays=ladder[Math.min(ladder.length-1,Math.max(1,current+step))];}
 const due=new Date(now);due.setUTCDate(due.getUTCDate()+intervalDays);
 return {...record,attempts:record.attempts+1,correct:record.correct+(grade>=3?1:0),confidence,lastSeen:now.toISOString(),dueAt:due.toISOString(),intervalDays};
}
export function buildInterleavedSequence<T extends {id:string;domain:string}>(items:T[]):T[]{
 const remaining=[...items],out:T[]=[];let previous="";
 while(remaining.length){let index=remaining.findIndex(x=>x.domain!==previous);if(index<0)index=0;const [next]=remaining.splice(index,1);out.push(next);previous=next.domain;}
 return out;
}
export type TeachBackRubric={accuracy:number;causalReasoning:number;mechanismSequence:number;transfer:number};
export function rubricToRetrievalGrade(r:TeachBackRubric):RetrievalGrade{const values=[r.accuracy,r.causalReasoning,r.mechanismSequence,r.transfer];if(values.some(v=>!Number.isInteger(v)||v<0||v>2))throw new Error("Rubric scores must be integers from 0 to 2.");const total=values.reduce((sum,value)=>sum+value,0);if(r.accuracy===0)return 0;if(r.accuracy===1)return Math.min(2,Math.round(total/2)) as RetrievalGrade;return Math.round(total/2) as RetrievalGrade;}
export function scoreTeachBack(r:TeachBackRubric){const values=[r.accuracy,r.causalReasoning,r.mechanismSequence,r.transfer];if(values.some(v=>!Number.isInteger(v)||v<0||v>2))throw new Error("Rubric scores must be integers from 0 to 2.");const total=values.reduce((a,b)=>a+b,0);return {total,max:8,mastery:total>=6&&r.accuracy===2,needsRepair:r.accuracy===0||total<4};}
export function dueReviewRecords(records:MasteryRecord[],now=new Date()){return records.filter(r=>Number.isFinite(Date.parse(r.dueAt))&&Date.parse(r.dueAt)<=now.getTime()).sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt));}
export type ConfidenceResponsePattern="confident-correct"|"low-confidence-correct"|"confident-incorrect"|"low-confidence-incorrect";
export function confidenceCalibration(correct:boolean,confidence:number):ConfidenceResponsePattern{if(typeof correct!=="boolean")throw new Error("Correctness must be a boolean.");if(!Number.isInteger(confidence)||confidence<1||confidence>5)throw new Error("Confidence must be an integer from 1 to 5.");return correct?(confidence>=4?"confident-correct":"low-confidence-correct"):(confidence>=4?"confident-incorrect":"low-confidence-incorrect");}

export function canCompleteLesson(correct:number,total:number,answeredCount:number,revealedCount:number,threshold=0.8):boolean{
 if(!Number.isInteger(total)||total<=0)throw new Error("Assessment total must be a positive integer.");
 for(const [name,value] of [["correct",correct],["answeredCount",answeredCount],["revealedCount",revealedCount]] as const){
  if(!Number.isInteger(value)||value<0||value>total)throw new Error(name+" must be an integer between zero and total.");
 }
 if(typeof threshold!=="number"||!Number.isFinite(threshold)||threshold<=0||threshold>1)throw new Error("Mastery threshold must be greater than zero and at most one.");
 return answeredCount===total&&revealedCount===total&&correct>=Math.ceil(total*threshold);
}

/** Keeps first-exposure practice coherent, then introduces moderate contrast-based interleaving. */
export function buildStagedPracticeSequence<T extends {id:string;domain:string}>(items:T[],foundationCount=2):T[]{
 if(!Array.isArray(items))throw new Error("Practice items must be an array.");
 if(!Number.isInteger(foundationCount)||foundationCount<0||foundationCount>items.length)throw new Error("Foundation count must be between zero and the item count.");
 if(items.some(item=>!item||typeof item.id!=="string"||!item.id.trim()||typeof item.domain!=="string"||!item.domain.trim()))throw new Error("Every practice item needs a non-empty id and domain.");
 const foundation=items.slice(0,foundationCount);
 const remaining=[...items.slice(foundationCount)];
 const sequence:T[]=[];let previous="",run=0;
 while(remaining.length){
  let index=run>=2?remaining.findIndex(item=>item.domain!==previous):0;
  if(index<0)index=0;
  const [next]=remaining.splice(index,1);
  sequence.push(next);
  run=next.domain===previous?run+1:1;
  previous=next.domain;
 }
 return [...foundation,...sequence];
}
