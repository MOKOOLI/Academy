import {dueChapterReviews,isChapterReviewRecord,type ChapterReviewRecord,chapterReviewReadiness} from "./chapterReview";
import {isMasteryAttempt,masteryHistoryKey,masteryTrend,type MasteryAttempt} from "./chapterMastery";
export type DashboardChapter={id:string;title:string;bookId:string;bookTitle:string;steps:string[]};
export type DashboardInput={chapters:DashboardChapter[];completed:string[];reviews:ChapterReviewRecord[];attempts:Record<string,MasteryAttempt[]>;now?:Date};
export type DueChapter={chapterId:string;chapterTitle:string;bookTitle:string;dueAt:string;intervalDays:number};
export type WeakChapter={chapterId:string;chapterTitle:string;bookTitle:string;score:number;status:string;weakDimensions:string[];trend:string};
export type BookProgress={bookId:string;bookTitle:string;chapters:number;completedActivities:number;totalActivities:number;percent:number};
export type RecentAssessment={chapterId:string;chapterTitle:string;score:number;confidence:number;status:MasteryAttempt["status"];createdAt:string};
export type DimensionInsight={dimension:"accuracy"|"causal"|"mechanism"|"transfer"|"explanation";average:number|null;observedChapters:number;needsPractice:number};
export type ChapterTrend={chapterId:string;chapterTitle:string;previousScore:number;latestScore:number;delta:number;trend:"improving"|"declining"|"stable";latestAt:string};
export type LearningDashboard={totalChapters:number;totalActivities:number;completedActivities:number;activityPercent:number;reviewedChapters:number;dueCount:number;upcomingCount:number;atRiskCount:number;due:DueChapter[];needsWork:WeakChapter[];averageLatestScore:number|null;bookProgress:BookProgress[];recentAssessments:RecentAssessment[];dimensionInsights:DimensionInsight[];chapterTrends:ChapterTrend[]};
export function buildLearningDashboard(input:DashboardInput):LearningDashboard{
 const chapterById=new Map(input.chapters.map(c=>[c.id,c]));
 const validActivityIds=new Set(input.chapters.flatMap(c=>c.steps.map(step=>c.id+":"+step)));
 const completedSet=new Set(input.completed.filter(id=>validActivityIds.has(id)));
 const completedActivities=completedSet.size,totalActivities=input.chapters.reduce((n,c)=>n+c.steps.length,0);
 const latestReview=new Map<string,ChapterReviewRecord>();
 for(const r of input.reviews.filter(isChapterReviewRecord)){if(!chapterById.has(r.chapterId))continue;const old=latestReview.get(r.chapterId);if(!old||Date.parse(r.lastReviewedAt||r.dueAt)>=Date.parse(old.lastReviewedAt||old.dueAt))latestReview.set(r.chapterId,r);}
 const knownReviews=[...latestReview.values()];
 const due=dueChapterReviews(knownReviews,input.now).flatMap(r=>{const c=chapterById.get(r.chapterId);return c?[{chapterId:c.id,chapterTitle:c.title,bookTitle:c.bookTitle,dueAt:r.dueAt,intervalDays:r.intervalDays}]:[];});
 const now=input.now?.getTime()??Date.now();
 const upcomingCount=knownReviews.filter(r=>Date.parse(r.dueAt)>now).length;
 const latest=input.chapters.flatMap(c=>{const history=(input.attempts[c.id]||[]).filter(x=>isMasteryAttempt(x,c.id)).slice().sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt));const a=history[history.length-1];return a?[{chapterId:c.id,chapterTitle:c.title,bookTitle:c.bookTitle,score:a.score,status:a.status,weakDimensions:Object.entries(a.scores).filter(([,v])=>v<=2).map(([k])=>k),trend:masteryTrend(history)}]:[];});
 const recentAssessments=input.chapters.flatMap(c=>(input.attempts[c.id]||[]).filter(x=>isMasteryAttempt(x,c.id)).map(a=>({chapterId:c.id,chapterTitle:c.title,score:a.score,confidence:a.confidence,status:a.status,createdAt:a.createdAt}))).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)||a.chapterId.localeCompare(b.chapterId)).slice(0,6).reverse();
 const latestAttempts=input.chapters.flatMap(c=>{const history=(input.attempts[c.id]||[]).filter(x=>isMasteryAttempt(x,c.id)).slice().sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt));const latestAttempt=history[history.length-1];return latestAttempt?[latestAttempt]:[];});
 const chapterTrends=input.chapters.flatMap(c=>{const history=(input.attempts[c.id]||[]).filter(x=>isMasteryAttempt(x,c.id)).slice().sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt));if(history.length<2)return [];const previous=history[history.length-2],latestAttempt=history[history.length-1],delta=latestAttempt.score-previous.score;return [{chapterId:c.id,chapterTitle:c.title,previousScore:previous.score,latestScore:latestAttempt.score,delta,trend:delta>=5?"improving" as const:delta<=-5?"declining" as const:"stable" as const,latestAt:latestAttempt.createdAt}];}).sort((a,b)=>Date.parse(b.latestAt)-Date.parse(a.latestAt)||a.chapterId.localeCompare(b.chapterId)).slice(0,6);
 const dimensionKeys:DimensionInsight["dimension"][]=["accuracy","causal","mechanism","transfer","explanation"];
 const dimensionInsights:DimensionInsight[]=dimensionKeys.map(dimension=>{const values=latestAttempts.map(a=>a.scores[dimension]);return {dimension,average:values.length?Math.round(values.reduce((sum,value)=>sum+value,0)/values.length*10)/10:null,observedChapters:values.length,needsPractice:values.filter(value=>value<=2).length};});
 const needsWork=latest.filter(x=>x.status!=="provisional"||x.weakDimensions.length>0).sort((a,b)=>a.score-b.score).slice(0,8);
 const atRiskCount=input.chapters.filter(c=>{const a=latest.find(x=>x.chapterId===c.id);const r=latestReview.get(c.id);return a?.status==="repair"||(r&&chapterReviewReadiness(r).needsRepair);}).length;
 const books=new Map<string,BookProgress>();
 for(const c of input.chapters){let b=books.get(c.bookId);if(!b){b={bookId:c.bookId,bookTitle:c.bookTitle,chapters:0,completedActivities:0,totalActivities:0,percent:0};books.set(c.bookId,b);}b.chapters++;b.totalActivities+=c.steps.length;b.completedActivities+=c.steps.filter(step=>completedSet.has(c.id+":"+step)).length;}
 const bookProgress=[...books.values()].map(b=>({...b,percent:b.totalActivities?Math.round(b.completedActivities/b.totalActivities*100):0})).sort((a,b)=>a.bookTitle.localeCompare(b.bookTitle));
 return {totalChapters:input.chapters.length,totalActivities,completedActivities,activityPercent:totalActivities?Math.round(completedActivities/totalActivities*100):0,reviewedChapters:knownReviews.length,dueCount:due.length,upcomingCount,atRiskCount,due:due.sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt)).slice(0,12),needsWork,averageLatestScore:latest.length?Math.round(latest.reduce((n,x)=>n+x.score,0)/latest.length):null,bookProgress,recentAssessments,dimensionInsights,chapterTrends};
}
export function readDashboardStorage(store:{getItem(key:string):string|null},chapters:DashboardChapter[]){
 const validActivityIds=new Set(chapters.flatMap(c=>c.steps.map(step=>c.id+":"+step)));
 let completed:string[]=[];let reviews:ChapterReviewRecord[]=[];const attempts:Record<string,MasteryAttempt[]>={};
 try{const p=JSON.parse(store.getItem("bioacademy.chapter-learning.v1")||"{}");if(Array.isArray(p.completed))completed=[...new Set<string>(p.completed.filter((x:unknown):x is string=>typeof x==="string"&&validActivityIds.has(x)))];}catch{}
 try{const p=JSON.parse(store.getItem("bioacademy.chapter-reviews.v1")||"[]");if(Array.isArray(p))reviews=p.filter(isChapterReviewRecord);}catch{}
 for(const c of chapters){try{const p=JSON.parse(store.getItem(masteryHistoryKey(c.id))||"[]");if(Array.isArray(p))attempts[c.id]=p.filter(x=>isMasteryAttempt(x,c.id)).slice(-20);}catch{attempts[c.id]=[];}}
 return {completed,reviews,attempts};
}
