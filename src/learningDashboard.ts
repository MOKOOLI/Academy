import {dueChapterReviews,isChapterReviewRecord,type ChapterReviewRecord,chapterReviewReadiness} from "./chapterReview";
import {isMasteryAttempt,masteryHistoryKey,masteryTrend,type MasteryAttempt} from "./chapterMastery";
export type DashboardChapter={id:string;title:string;bookId:string;bookTitle:string;steps:string[]};
export type DashboardInput={chapters:DashboardChapter[];completed:string[];reviews:ChapterReviewRecord[];attempts:Record<string,MasteryAttempt[]>;now?:Date};
export type DueChapter={chapterId:string;chapterTitle:string;bookTitle:string;dueAt:string;intervalDays:number};
export type WeakChapter={chapterId:string;chapterTitle:string;bookTitle:string;score:number;status:string;weakDimensions:string[];trend:string};
export type LearningDashboard={totalChapters:number;totalActivities:number;completedActivities:number;activityPercent:number;reviewedChapters:number;dueCount:number;atRiskCount:number;due:DueChapter[];needsWork:WeakChapter[];averageLatestScore:number|null;};
export function buildLearningDashboard(input:DashboardInput):LearningDashboard{
 const chapterById=new Map(input.chapters.map(c=>[c.id,c]));
 const completedActivities=input.completed.filter(id=>input.chapters.some(c=>c.steps.some(step=>id===c.id+":"+step))).length;
 const due=dueChapterReviews(input.reviews,input.now).flatMap(r=>{const c=chapterById.get(r.chapterId);return c?[{chapterId:c.id,chapterTitle:c.title,bookTitle:c.bookTitle,dueAt:r.dueAt,intervalDays:r.intervalDays}]:[];});
 const latest=input.chapters.flatMap(c=>{const history=(input.attempts[c.id]||[]).filter(x=>isMasteryAttempt(x,c.id));const a=history[history.length-1];return a?[{chapterId:c.id,chapterTitle:c.title,bookTitle:c.bookTitle,score:a.score,status:a.status,weakDimensions:Object.entries(a.scores).filter(([,v])=>v<=2).map(([k])=>k),trend:masteryTrend(history)}]:[];});
 const needsWork=latest.filter(x=>x.status!=="provisional"||x.weakDimensions.length>0).sort((a,b)=>a.score-b.score).slice(0,8);
 const atRiskCount=input.chapters.filter(c=>{const a=(input.attempts[c.id]||[]).slice(-1)[0];const r=input.reviews.find(x=>x.chapterId===c.id);return a?.status==="repair"||(r&&chapterReviewReadiness(r).needsRepair);}).length;
 return {totalChapters:input.chapters.length,totalActivities:input.chapters.reduce((n,c)=>n+c.steps.length,0),completedActivities,activityPercent:input.chapters.length?Math.round(completedActivities/(input.chapters.reduce((n,c)=>n+c.steps.length,0)||1)*100):0,reviewedChapters:input.reviews.length,dueCount:due.length,atRiskCount, due:due.sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt)).slice(0,12),needsWork,averageLatestScore:latest.length?Math.round(latest.reduce((n,x)=>n+x.score,0)/latest.length):null};
}
export function readDashboardStorage(store:{getItem(key:string):string|null},chapters:DashboardChapter[]){
 let completed:string[]=[];let reviews:ChapterReviewRecord[]=[];const attempts:Record<string,MasteryAttempt[]>={};
 try{const p=JSON.parse(store.getItem("bioacademy.chapter-learning.v1")||"{}");if(Array.isArray(p.completed))completed=p.completed.filter((x:unknown)=>typeof x==="string");}catch{}
 try{const p=JSON.parse(store.getItem("bioacademy.chapter-reviews.v1")||"[]");if(Array.isArray(p))reviews=p.filter(isChapterReviewRecord);}catch{}
 for(const c of chapters){try{const p=JSON.parse(store.getItem(masteryHistoryKey(c.id))||"[]");if(Array.isArray(p))attempts[c.id]=p.filter(x=>isMasteryAttempt(x,c.id)).slice(-20);}catch{attempts[c.id]=[];}}
 return {completed,reviews,attempts};
}
