import {dueChapterReviews,isChapterReviewRecord,type ChapterReviewRecord} from "./chapterReview";
export type ReviewQueueChapter={id:string;title:string;bookTitle:string};
export type ReviewQueueItem=ChapterReviewRecord&{chapterTitle:string;bookTitle:string};
export type ReviewQueueSnapshot={due:ReviewQueueItem[];upcoming:ReviewQueueItem[];total:number};
export function readChapterReviewQueue(store:{getItem(key:string):string|null},chapters:ReviewQueueChapter[],now=new Date()):ReviewQueueSnapshot{
 let records:ChapterReviewRecord[]=[];
 try{const parsed=JSON.parse(store.getItem("bioacademy.chapter-reviews.v1")||"[]");if(Array.isArray(parsed))records=parsed.filter(isChapterReviewRecord);}catch{}
 const byId=new Map(chapters.map(c=>[c.id,c]));
 const decorate=(items:ChapterReviewRecord[])=>items.flatMap(r=>{const chapter=byId.get(r.chapterId);return chapter?[{...r,chapterTitle:chapter.title,bookTitle:chapter.bookTitle}]:[];});
 const due=decorate(dueChapterReviews(records,now));
 const upcoming=decorate(records.filter(r=>Date.parse(r.dueAt)>now.getTime()).sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt)));
 return {due,upcoming,total:records.length};
}
