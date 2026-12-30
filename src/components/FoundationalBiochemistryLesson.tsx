import {useState} from "react";
import {useI18n} from "../i18n";
import {foundationalLessons} from "../lessons/foundations";
import {deepLessonExtensions} from "../lessons/deepLessonExtensions";
import {DeepLessonExtensionView} from "./DeepLessonExtensionView";
type Props={chapterId:"lehninger-01"|"lehninger-02"};
export function FoundationalBiochemistryLesson({chapterId}:Props){
 const {locale}=useI18n();const en=locale==="en";const pack=foundationalLessons.find(x=>x.chapterId===chapterId)!;
 const extension=deepLessonExtensions[chapterId];
 const [answers,setAnswers]=useState<Record<string,number>>({});const [graded,setGraded]=useState(false);
 const score=pack.questions.reduce((n,q)=>n+(answers[q.id]===q.answer?1:0),0);
 return <section className="protein-lesson metabolic-lesson integrated-metabolism-lesson" dir={en?"ltr":"rtl"}>
  <header className="protein-lesson-head"><div><small>ORIGINAL BILINGUAL LESSON · REVIEW PENDING</small><h5>{en?pack.titleEn:pack.titleFa}</h5><p>{en?"Original educational synthesis; independent expert review is pending.":"محتوای آموزشی تألیفی؛ بازبینی مستقل متخصص هنوز انجام نشده است."}</p></div><span>{en?"Lesson draft":"پیش‌نویس درس"}</span></header>
  <section className="protein-objectives"><b>{en?"Learning objectives":"اهداف یادگیری"}</b><ul>{(en?pack.objectivesEn:pack.objectivesFa).map(x=><li key={x}>{x}</li>)}</ul></section>
  <div className="protein-sections">{pack.sections.map((s,i)=><article key={s.id}><small>{String(i+1).padStart(2,"0")}</small><div><h6>{en?s.titleEn:s.titleFa}</h6><p>{en?s.bodyEn:s.bodyFa}</p><ul><li>{en?s.takeawayEn:s.takeawayFa}</li></ul></div></article>)}</div>
  {extension&&<DeepLessonExtensionView lesson={extension}/>}
  <section className="protein-quiz"><h6>{en?"Retrieval and misconception check":"بازیابی و بررسی بدفهمی"}</h6>{pack.questions.map((q,i)=><article key={q.id}><b>{i+1}. {en?q.promptEn:q.promptFa}</b>{(en?q.optionsEn:q.optionsFa).map((o,j)=><label key={j}><input type="radio" name={chapterId+":"+q.id} checked={answers[q.id]===j} disabled={graded} onChange={()=>setAnswers(old=>({...old,[q.id]:j}))}/>{o}</label>)}{graded&&<p>{answers[q.id]===q.answer?(en?"Correct. ":"درست است. "):(en?"Revisit the underlying concept. ":"مفهوم پایه را دوباره بررسی کن. ")}{en?q.feedbackEn:q.feedbackFa}</p>}</article>)}<button type="button" disabled={Object.keys(answers).length!==pack.questions.length} onClick={()=>setGraded(true)}>{en?"Check answers":"بررسی پاسخ‌ها"}</button>{graded&&<strong>{score}/{pack.questions.length}</strong>}<button type="button" className="secondary" onClick={()=>{setAnswers({});setGraded(false);}}>{en?"Try again":"تلاش دوباره"}</button></section>
  <section className="protein-case"><b>{en?"Transfer case":"سناریوی انتقال"}</b><p>{en?pack.caseEn:pack.caseFa}</p></section>
  <small>{en?"References: ":"منابع: "}{pack.references.join(" · ")}</small>
 </section>;
}
