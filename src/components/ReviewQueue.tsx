import {useMemo,useState} from "react";
import registry from "../../data/book_chapters.json";
import {readChapterReviewQueue,type ReviewQueueChapter} from "../reviewQueue";
const chapters:ReviewQueueChapter[]=(registry as {books:{title:string;chapters:{id:string;title:string}[]}[]}).books.flatMap(b=>b.chapters.map(c=>({id:c.id,title:c.title,bookTitle:b.title})));
export function ReviewQueue({onOpenChapter}:{onOpenChapter:(chapterId:string)=>void}){
 const [refresh,setRefresh]=useState(0);
 const queue=useMemo(()=>typeof window==="undefined"?{due:[],upcoming:[],total:0}:readChapterReviewQueue(window.localStorage,chapters),[refresh]);
 const fmt=(v:string)=>new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium"}).format(new Date(v));
 return <section className="review-queue"><div className="review-queue-head"><div><small>SPACED RETRIEVAL</small><h3>مرورهای زمان‌بندی‌شده</h3><p>برنامه مرور فصل‌ها بر اساس بازیابی ثبت‌شده در هر فصل.</p></div><span>{queue.due.length} مرور سررسیدشده</span></div>{queue.due.length>0?<div className="review-due-list">{queue.due.slice(0,5).map(r=><article key={r.chapterId}><b>{r.chapterTitle}</b><small>{r.bookTitle} · {r.repetitions} بازیابی موفق متوالی</small><time>موعد: {fmt(r.dueAt)}</time><button type="button" className="review-open-chapter" onClick={()=>onOpenChapter(r.chapterId)}>بازکردن همین فصل ←</button></article>)}</div>:<p className="review-empty">{queue.total?"فعلاً مروری سررسید نشده؛ مرورهای آینده را در فهرست زیر ببین.":"بعد از اولین تمرین بازیابی در یک فصل، برنامه مرور شخصی اینجا ساخته می‌شود."}</p>}{queue.upcoming.length>0&&<div className="review-upcoming"><b>مرورهای آینده</b>{queue.upcoming.slice(0,3).map(r=><span key={r.chapterId}>{r.chapterTitle} · {fmt(r.dueAt)}</span>)}</div>}<div className="review-queue-actions"><span>برای مرور، فصل سررسیدشده را مستقیماً باز کن.</span><button className="review-refresh" onClick={()=>setRefresh(x=>x+1)}>به‌روزرسانی</button></div></section>;
}
