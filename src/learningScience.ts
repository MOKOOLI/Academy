import type {MasteryRecord} from "./engine";
export type RetrievalGrade=0|1|2|3|4;
export function scheduleLearningReview(record:MasteryRecord,grade:RetrievalGrade,confidence:number,hintUsed:boolean,now=new Date()):MasteryRecord{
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
export function rubricToRetrievalGrade(r:TeachBackRubric):RetrievalGrade{const total=r.accuracy+r.causalReasoning+r.mechanismSequence+r.transfer;if(r.accuracy===0)return 0;if(r.accuracy===1)return Math.min(2,Math.round(total/2)) as RetrievalGrade;return Math.round(total/2) as RetrievalGrade;}
export function scoreTeachBack(r:TeachBackRubric){const values=[r.accuracy,r.causalReasoning,r.mechanismSequence,r.transfer];if(values.some(v=>!Number.isInteger(v)||v<0||v>2))throw new Error("Rubric scores must be integers from 0 to 2.");const total=values.reduce((a,b)=>a+b,0);return {total,max:8,mastery:total>=6&&r.accuracy===2,needsRepair:r.accuracy===0||total<4};}
export function dueReviewRecords(records:MasteryRecord[],now=new Date()){return records.filter(r=>Number.isFinite(Date.parse(r.dueAt))&&Date.parse(r.dueAt)<=now.getTime()).sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt));}
export function confidenceCalibration(correct:boolean,confidence:number){if(!Number.isInteger(confidence)||confidence<1||confidence>5)throw new Error("Confidence must be from 1 to 5.");return correct?(confidence>=4?"well-calibrated":"underconfident"):(confidence>=4?"overconfident":"appropriately-cautious");}
