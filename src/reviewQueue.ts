import {dueChapterReviews,isChapterReviewRecord,type ChapterReviewRecord} from "./chapterReview";
export type ReviewQueueChapter={id:string;title:string;bookTitle:string};
export type ReviewQueueItem=ChapterReviewRecord&{chapterTitle:string;bookTitle:string};
export type ReviewQueueSnapshot={due:ReviewQueueItem[];upcoming:ReviewQueueItem[];total:number};
export function readChapterReviewQueue(store:{getItem(key:string):string|null},chapters:ReviewQueueChapter[],now=new Date()):ReviewQueueSnapshot{
 let records:ChapterReviewRecord[]=[];
 try{const parsed=JSON.parse(store.getItem("bioacademy.chapter-reviews.v1")||"[]");if(Array.isArray(parsed))records=parsed.filter(isChapterReviewRecord);}catch{}
 const byId=new Map(chapters.map(c=>[c.id,c]));
 const latestByChapter=new Map<string,ChapterReviewRecord>();
 for(const record of records){if(!byId.has(record.chapterId))continue;const old=latestByChapter.get(record.chapterId);if(!old||Date.parse(record.lastReviewedAt||record.dueAt)>=Date.parse(old.lastReviewedAt||old.dueAt))latestByChapter.set(record.chapterId,record);}
 const known=[...latestByChapter.values()];
 const decorate=(items:ChapterReviewRecord[])=>items.flatMap(r=>{const chapter=byId.get(r.chapterId);return chapter?[{...r,chapterTitle:chapter.title,bookTitle:chapter.bookTitle}]:[];});
 const due=decorate(dueChapterReviews(known,now));
 const upcoming=decorate(known.filter(r=>Date.parse(r.dueAt)>now.getTime()).sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt)));
 return {due,upcoming,total:known.length};
}

export function saveChapterReview(store:{getItem(key:string):string|null;setItem(key:string,value:string):void},record:ChapterReviewRecord):boolean{
 if(!isChapterReviewRecord(record))return false;
 let existing:ChapterReviewRecord[]=[];
 try{const parsed=JSON.parse(store.getItem("bioacademy.chapter-reviews.v1")||"[]");if(Array.isArray(parsed))existing=parsed.filter(isChapterReviewRecord);}catch{}
 const next=existing.filter(item=>item.chapterId!==record.chapterId);
 next.push(record);
 try{store.setItem("bioacademy.chapter-reviews.v1",JSON.stringify(next));return true;}catch{return false;}
}
