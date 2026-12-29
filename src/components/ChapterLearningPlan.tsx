import {useMemo,useState} from "react";
import {buildChapterLearningPlan,planProgress,readCompletion,setStepDone} from "../chapterLearning";
type Props={bookId:string;bookTitle:string;domain:string;chapter:{id:string;number:number;title:string;learningStatus:string}};
export function ChapterLearningPlan({bookId,bookTitle,domain,chapter}:Props){
const plan=useMemo(()=>buildChapterLearningPlan({bookId,bookTitle,domain,chapter}),[bookId,bookTitle,domain,chapter.id]);
const [tick,setTick]=useState(0);
const state=useMemo(()=>typeof window==="undefined"?{completed:[],updatedAt:""}:readCompletion(window.localStorage),[tick]);
const progress=planProgress(plan,state);
const toggle=(id:string,done:boolean)=>{if(typeof window!=="undefined")setStepDone(window.localStorage,chapter.id,id,done);setTick(x=>x+1);};
return <section className="chapter-plan" aria-label={"برنامه یادگیری فصل "+chapter.title}><header><div><small>LEARN TO UNDERSTAND · NOT TO MEMORIZE</small><h5>برنامه یادگیری فعال این فصل</h5><p>۸ تمرین برای فهم، بازسازی، انتقال و تثبیت دانش</p></div><b>{progress.percent}٪</b></header><div className="chapter-plan-bar"><i style={{width:progress.percent+"%"}}/></div><div className="chapter-plan-steps">{plan.steps.map((step,i)=><article key={step.id}><label><input type="checkbox" checked={state.completed.includes(chapter.id+":"+step.id)} onChange={e=>toggle(step.id,e.target.checked)}/><span><small>مرحله {i+1} · {step.method}</small><b>{step.title}</b><em>{step.purpose}</em></span></label><details><summary>نمایش تمرین</summary><p>{step.prompt}</p><small>نشانه موفقیت: {step.evidence}</small></details></article>)}</div><p className="chapter-plan-rule">{plan.masteryRule}</p></section>;
}