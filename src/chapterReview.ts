export type RecallGrade=0|1|2|3|4;
export type ChapterReviewRecord={chapterId:string;repetitions:number;intervalDays:number;dueAt:string;lastReviewedAt:string;lastGrade:RecallGrade;confidence:number;lapses:number};
export function isChapterReviewRecord(value:unknown):value is ChapterReviewRecord{
 if(!value||typeof value!=="object")return false;
 const r=value as Record<string,unknown>;
 return typeof r.chapterId==="string"&&r.chapterId.trim().length>0
  &&Number.isInteger(r.repetitions)&&Number(r.repetitions)>=0
  &&Number.isFinite(r.intervalDays)&&Number(r.intervalDays)>=0
  &&typeof r.dueAt==="string"&&Number.isFinite(Date.parse(r.dueAt))
  &&typeof r.lastReviewedAt==="string"&&(r.lastReviewedAt===""||Number.isFinite(Date.parse(r.lastReviewedAt)))
  &&Number.isInteger(r.lastGrade)&&Number(r.lastGrade)>=0&&Number(r.lastGrade)<=4
  &&Number.isInteger(r.confidence)&&Number(r.confidence)>=1&&Number(r.confidence)<=5
  &&Number.isInteger(r.lapses)&&Number(r.lapses)>=0;
}
export function scheduleChapterReview(previous:ChapterReviewRecord|undefined,chapterId:string,grade:RecallGrade,confidence:number,hintUsed:boolean,now=new Date()):ChapterReviewRecord{
 if(!chapterId.trim())throw new Error("Chapter ID is required.");
 if(!Number.isInteger(grade)||grade<0||grade>4)throw new Error("Recall grade must be an integer from 0 to 4.");
 if(!Number.isInteger(confidence)||confidence<1||confidence>5)throw new Error("Confidence must be an integer from 1 to 5.");
 if(Number.isNaN(now.getTime()))throw new Error("Review date must be valid.");
 if(previous&&(!isChapterReviewRecord(previous)||previous.chapterId!==chapterId))throw new Error("Previous review record is invalid or belongs to another chapter.");
 const old=previous??{chapterId,repetitions:0,intervalDays:0,dueAt:now.toISOString(),lastReviewedAt:"",lastGrade:0 as RecallGrade,confidence:3,lapses:0};
 let repetitions=old.repetitions,intervalDays:number,lapses=old.lapses;
 if(grade<=1){repetitions=0;intervalDays=1;lapses+=1;}
 else if(grade===2){repetitions=Math.max(0,repetitions);intervalDays=Math.max(1,Math.min(3,old.intervalDays||1));}
 else {repetitions+=1;const base=old.intervalDays||1;const multiplier=grade===4?(confidence>=4?2.5:2):(confidence>=4?1.8:1.4);intervalDays=Math.min(90,Math.max(2,Math.ceil(base*multiplier)));if(hintUsed)intervalDays=Math.min(intervalDays,3);}
 const due=new Date(now);due.setUTCDate(due.getUTCDate()+intervalDays);
 return {chapterId,repetitions,intervalDays,dueAt:due.toISOString(),lastReviewedAt:now.toISOString(),lastGrade:grade,confidence,lapses};
}
export function dueChapterReviews(records:ChapterReviewRecord[],now=new Date()):ChapterReviewRecord[]{return records.filter(isChapterReviewRecord).filter(r=>Date.parse(r.dueAt)<=now.getTime()).sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt));}
export function chapterReviewReadiness(r:ChapterReviewRecord){return {stable:r.repetitions>=3&&r.lastGrade>=3&&r.intervalDays>=14,needsRepair:r.lastGrade<=1||r.lapses>=2};}
