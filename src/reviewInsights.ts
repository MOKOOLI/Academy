import type {ReviewQueueSnapshot,ReviewQueueItem} from "./reviewQueue";

export type ReviewPriority="overdue-high"|"overdue"|"due"|"upcoming"|"stable";
export type ReviewQueueInsights={
 total:number;due:number;overdue:number;dueToday:number;nextSevenDays:number;
 atRisk:number;stable:number;averageIntervalDays:number;estimatedMinutes:number;
 oldestOverdueDays:number;recommendedDailyTarget:number;
 priorities:Record<ReviewPriority,number>;
};
const DAY=24*60*60*1000;
function validDate(value:string):number{const n=Date.parse(value);return Number.isFinite(n)?n:NaN;}
export function reviewPriority(item:ReviewQueueItem,now=new Date()):ReviewPriority{
 const due=validDate(item.dueAt),age=Math.floor((now.getTime()-due)/DAY);
 if(age>=7)return "overdue-high";
 if(age>0)return "overdue";
 if(due<=now.getTime())return "due";
 if(item.lastGrade<=1||item.lapses>=2)return "upcoming";
 if(item.repetitions>=3&&item.lastGrade>=3&&item.intervalDays>=14)return "stable";
 return "upcoming";
}
export function buildReviewQueueInsights(snapshot:ReviewQueueSnapshot,now=new Date()):ReviewQueueInsights{
 if(!Number.isFinite(now.getTime()))throw new Error("A valid reference date is required.");
 const all=[...snapshot.due,...snapshot.upcoming];
 const unique=new Map<string,ReviewQueueItem>();
 for(const item of all){const old=unique.get(item.chapterId);if(!old||validDate(item.lastReviewedAt||item.dueAt)>=validDate(old.lastReviewedAt||old.dueAt))unique.set(item.chapterId,item);}
 const records=[...unique.values()];
 const priorities:Record<ReviewPriority,number>={"overdue-high":0,overdue:0,due:0,upcoming:0,stable:0};
 let overdue=0,dueToday=0,nextSevenDays=0,atRisk=0,stable=0,oldestOverdueDays=0;
 let intervalTotal=0,intervalCount=0;
 for(const item of records){
  const due=validDate(item.dueAt),daysLate=Math.max(0,Math.floor((now.getTime()-due)/DAY));
  const priority=reviewPriority(item,now);priorities[priority]+=1;
  if(daysLate>0){overdue+=1;oldestOverdueDays=Math.max(oldestOverdueDays,daysLate);}
  if(due<=now.getTime()&&daysLate===0)dueToday+=1;
  if(due>now.getTime()&&due<=now.getTime()+7*DAY)nextSevenDays+=1;
  if(item.lastGrade<=1||item.lapses>=2||(item.confidence>=4&&item.lastGrade<=2))atRisk+=1;
  if(priority==="stable")stable+=1;
  if(Number.isFinite(item.intervalDays)&&item.intervalDays>0){intervalTotal+=item.intervalDays;intervalCount+=1;}
 }
 const dueCount=records.filter(x=>validDate(x.dueAt)<=now.getTime()).length;
 const recommendedDailyTarget=Math.min(12,Math.max(3,Math.ceil((dueCount+nextSevenDays/3)/5)));
 return {total:records.length,due:dueCount,overdue,dueToday,nextSevenDays,atRisk,stable,averageIntervalDays:intervalCount?Math.round(intervalTotal/intervalCount):0,estimatedMinutes:dueCount*4,oldestOverdueDays,recommendedDailyTarget,priorities};
}
