import type {DueChapter,WeakChapter} from "./learningDashboard";
export const STUDY_BUDGET_PRESETS=[15,25,45,60] as const;
export const STUDY_BUDGET_STORAGE_KEY="bioacademy.study-budget.v1";
export function readStudyBudgetPreference(store:{getItem(key:string):string|null},fallback=25):number{
 try{const value=Number(store.getItem(STUDY_BUDGET_STORAGE_KEY));return STUDY_BUDGET_PRESETS.includes(value as typeof STUDY_BUDGET_PRESETS[number])?value:fallback;}catch{return fallback;}
}
export function writeStudyBudgetPreference(store:{setItem(key:string,value:string):void},minutes:number):boolean{
 if(!STUDY_BUDGET_PRESETS.includes(minutes as typeof STUDY_BUDGET_PRESETS[number]))return false;
 try{store.setItem(STUDY_BUDGET_STORAGE_KEY,String(minutes));return true;}catch{return false;}
}
export type StudyPlanTaskType="review"|"remediation";
export type StudyPlanRationale="overdue-review"|"scheduled-review"|"repair-status"|"declining-trend"|"weak-dimensions";
export type StudyPlanTask={id:string;chapterId:string;chapterTitle:string;bookTitle:string;type:StudyPlanTaskType;minutes:number;reason:"overdue"|"due"|"low-mastery";rationale:StudyPlanRationale;focusDimensions:string[];assessmentStatus?:string;trend?:string;dueAt?:string;score?:number};
export type DailyStudyPlan={availableMinutes:number;plannedMinutes:number;remainingMinutes:number;tasks:StudyPlanTask[];reviewCount:number;remediationCount:number};
const REVIEW_MINUTES=4;
const REMEDIATION_MINUTES=8;
/** Interleaves spaced retrieval and remediation so a large review backlog cannot starve weak concepts. */
export function buildDailyStudyPlan(input:{due:DueChapter[];needsWork:WeakChapter[];availableMinutes?:number;now?:Date}):DailyStudyPlan{
 const budget=input.availableMinutes??25;
 if(!Number.isInteger(budget)||budget<5||budget>180)throw new Error("Study time must be an integer between 5 and 180 minutes.");
 const now=input.now??new Date();
 if(!Number.isFinite(now.getTime()))throw new Error("A valid planning date is required.");
 const dueByChapter=new Map<string,DueChapter>();
 for(const item of input.due){if(!item.chapterId?.trim()||!item.chapterTitle?.trim()||!item.bookTitle?.trim()||!Number.isFinite(Date.parse(item.dueAt)))continue;const old=dueByChapter.get(item.chapterId);if(!old||Date.parse(item.dueAt)<Date.parse(old.dueAt))dueByChapter.set(item.chapterId,item);}
 const due=[...dueByChapter.values()].sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt)||a.chapterId.localeCompare(b.chapterId));
 const weakByChapter=new Map<string,WeakChapter>();
 for(const item of input.needsWork){if(!item.chapterId?.trim()||!item.chapterTitle?.trim()||!item.bookTitle?.trim()||!Number.isFinite(item.score)||item.score<0||item.score>100)continue;const old=weakByChapter.get(item.chapterId);if(!old||item.score<old.score)weakByChapter.set(item.chapterId,item);}
 const weak=[...weakByChapter.values()].sort((a,b)=>(a.status==="repair"?0:1)-(b.status==="repair"?0:1)||b.weakDimensions.length-a.weakDimensions.length||(a.trend==="declining"?0:1)-(b.trend==="declining"?0:1)||a.score-b.score||a.chapterId.localeCompare(b.chapterId));
 const tasks:StudyPlanTask[]=[];let reviewIndex=0,repairIndex=0,remaining=budget;
 let preferred:StudyPlanTaskType=due.length?"review":"remediation";
 while(reviewIndex<due.length||repairIndex<weak.length){
  const reviewFits=reviewIndex<due.length&&remaining>=REVIEW_MINUTES;
  const repairFits=repairIndex<weak.length&&remaining>=REMEDIATION_MINUTES;
  if(!reviewFits&&!repairFits)break;
  const selected:StudyPlanTaskType=preferred==="review"?(reviewFits?"review":"remediation"):(repairFits?"remediation":"review");
  if(selected==="review"){const item=due[reviewIndex++];const overdue=Date.parse(item.dueAt)<now.getTime();tasks.push({id:"review:"+item.chapterId,chapterId:item.chapterId,chapterTitle:item.chapterTitle,bookTitle:item.bookTitle,type:"review",minutes:REVIEW_MINUTES,reason:overdue?"overdue":"due",rationale:overdue?"overdue-review":"scheduled-review",focusDimensions:[],dueAt:item.dueAt});remaining-=REVIEW_MINUTES;}
  else{const item=weak[repairIndex++];const rationale=item.status==="repair"?"repair-status":item.trend==="declining"?"declining-trend":"weak-dimensions";
   tasks.push({id:"repair:"+item.chapterId,chapterId:item.chapterId,chapterTitle:item.chapterTitle,bookTitle:item.bookTitle,type:"remediation",minutes:REMEDIATION_MINUTES,reason:"low-mastery",rationale,focusDimensions:[...item.weakDimensions],assessmentStatus:item.status,trend:item.trend,score:item.score});remaining-=REMEDIATION_MINUTES;}
  preferred=selected==="review"?"remediation":"review";
 }
 return {availableMinutes:budget,plannedMinutes:budget-remaining,remainingMinutes:remaining,tasks,reviewCount:tasks.filter(x=>x.type==="review").length,remediationCount:tasks.filter(x=>x.type==="remediation").length};
}