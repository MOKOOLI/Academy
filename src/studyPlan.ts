import type {DueChapter,WeakChapter} from "./learningDashboard";

export type StudyPlanTaskType="review"|"remediation";
export type StudyPlanTask={
 id:string;chapterId:string;chapterTitle:string;bookTitle:string;
 type:StudyPlanTaskType;minutes:number;reason:"overdue"|"due"|"low-mastery";
 dueAt?:string;score?:number;
};
export type DailyStudyPlan={
 availableMinutes:number;plannedMinutes:number;remainingMinutes:number;
 tasks:StudyPlanTask[];reviewCount:number;remediationCount:number;
};
const REVIEW_MINUTES=4;
const REMEDIATION_MINUTES=8;

/** Builds a bounded, explainable daily plan from local review and self-assessment data. */
export function buildDailyStudyPlan(input:{
 due:DueChapter[];needsWork:WeakChapter[];availableMinutes?:number;now?:Date;
}):DailyStudyPlan{
 const budget=input.availableMinutes??25;
 if(!Number.isInteger(budget)||budget<5||budget>180)throw new Error("Study time must be an integer between 5 and 180 minutes.");
 const now=input.now??new Date();
 if(!Number.isFinite(now.getTime()))throw new Error("A valid planning date is required.");
 const tasks:StudyPlanTask[]=[];
 const dueByChapter=new Map<string,DueChapter>();
 for(const item of input.due){if(!item.chapterId?.trim()||!item.chapterTitle?.trim()||!item.bookTitle?.trim()||!Number.isFinite(Date.parse(item.dueAt)))continue;const previous=dueByChapter.get(item.chapterId);if(!previous||Date.parse(item.dueAt)<Date.parse(previous.dueAt))dueByChapter.set(item.chapterId,item);}
 const due=[...dueByChapter.values()].sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt));
 const weakByChapter=new Map<string,WeakChapter>();
 for(const item of input.needsWork){if(!item.chapterId?.trim()||!item.chapterTitle?.trim()||!item.bookTitle?.trim()||!Number.isFinite(item.score)||item.score<0||item.score>100)continue;const previous=weakByChapter.get(item.chapterId);if(!previous||item.score<previous.score)weakByChapter.set(item.chapterId,item);}
 const weak=[...weakByChapter.values()].sort((a,b)=>a.score-b.score||a.chapterId.localeCompare(b.chapterId));
 let remaining=budget;
 for(const item of due){
  if(remaining<REVIEW_MINUTES)break;
  const overdue=Date.parse(item.dueAt)<now.getTime();
  tasks.push({id:"review:"+item.chapterId,chapterId:item.chapterId,chapterTitle:item.chapterTitle,bookTitle:item.bookTitle,type:"review",minutes:REVIEW_MINUTES,reason:overdue?"overdue":"due",dueAt:item.dueAt});
  remaining-=REVIEW_MINUTES;
 }
 for(const item of weak){
  if(remaining<REMEDIATION_MINUTES)break;
  tasks.push({id:"repair:"+item.chapterId,chapterId:item.chapterId,chapterTitle:item.chapterTitle,bookTitle:item.bookTitle,type:"remediation",minutes:REMEDIATION_MINUTES,reason:"low-mastery",score:item.score});
  remaining-=REMEDIATION_MINUTES;
 }
 return {availableMinutes:budget,plannedMinutes:budget-remaining,remainingMinutes:remaining,tasks,reviewCount:tasks.filter(x=>x.type==="review").length,remediationCount:tasks.filter(x=>x.type==="remediation").length};
}
