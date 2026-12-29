import {useMemo,useState} from "react";
import {loadProgress} from "../storage";
import {dueReviewRecords} from "../learningScience";
export function ReviewQueue({onOpenLesson}:{onOpenLesson:()=>void}){
 const [refresh,setRefresh]=useState(0);
 const state=useMemo(()=>loadProgress(),[refresh]);
 const due=dueReviewRecords(state.mastery);
 const upcoming=state.mastery.filter(r=>Date.parse(r.dueAt)>Date.now()).sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt));
 const fmt=(v:string)=>new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium"}).format(new Date(v));
 return <section className="review-queue"><div className="review-queue-head"><div><small>SPACED RETRIEVAL</small><h3>مرورهای زمان‌بندی‌شده</h3><p>برنامه مرور بر اساس عملکرد واقعی، نه تعداد دفعات بازکردن صفحه.</p></div><span>{due.length} مرور سررسیدشده</span></div>{due.length>0?<div className="review-due-list">{due.slice(0,5).map(r=><article key={r.topic}><b>{r.topic}</b><small>{r.correct} بازیابی موفق از {r.attempts} تلاش</small><time>موعد: {fmt(r.dueAt)}</time></article>)}</div>:<p className="review-empty">{state.mastery.length?"فعلاً مروری سررسید نشده؛ فاصله مرور بعدی را در فهرست زیر ببین.":"بعد از اولین تمرین بازیابی، برنامه مرور شخصی اینجا ساخته می‌شود."}</p>}{upcoming.length>0&&<div className="review-upcoming"><b>مرورهای آینده</b>{upcoming.slice(0,3).map(r=><span key={r.topic}>{r.topic} · {fmt(r.dueAt)}</span>)}</div>}<div className="review-queue-actions"><button onClick={onOpenLesson}>شروع بازیابی و مرور ←</button><button className="review-refresh" onClick={()=>setRefresh(x=>x+1)}>به‌روزرسانی</button></div></section>;
}