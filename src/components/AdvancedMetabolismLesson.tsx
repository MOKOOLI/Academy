import {useMemo,useState} from "react";
import {useI18n} from "../i18n";
import {advancedMetabolismLessons,validateAdvancedMetabolismLesson} from "../lessons/advancedMetabolism";
import type {MetabolicLesson} from "../lessons/metabolicFoundations";
type Props={chapterId:"lehninger-18"|"lehninger-19"|"lehninger-21"};
export function AdvancedMetabolismLesson({chapterId}:Props){
 const {locale}=useI18n();const en=locale==="en";const pack=advancedMetabolismLessons.find(x=>x.chapterId===chapterId) as MetabolicLesson;
 const [answers,setAnswers]=useState<Record<string,number>>({});const [graded,setGraded]=useState(false);
 const [nadh,setNadh]=useState(4);const [succinate,setSuccinate]=useState(2);const [leak,setLeak]=useState(0);
 const respiratory=useMemo(()=>{const pumped=10*nadh+6*succinate;const effective=Math.max(0,pumped-leak);return {pumped,effective,atpApprox:Math.round(effective/4.0*10)/10};},[nadh,succinate,leak]);
 const score=pack.questions.reduce((s,q)=>s+(answers[q.id]===q.answer?1:0),0);
 return <section className="protein-lesson metabolic-lesson integrated-metabolism-lesson" dir={en?"ltr":"rtl"}>
 <header className="protein-lesson-head"><div><small>ORIGINAL BILINGUAL LESSON · REVIEW PENDING</small><h5>{en?pack.titleEn:pack.titleFa}</h5><p>{en?"Original educational synthesis; expert review pending.":"محتوای آموزشی تألیفی؛ بازبینی مستقل متخصص هنوز انجام نشده است."}</p></div><span>{en?"Lesson draft":"پیش‌نویس درس"}</span></header>
 <section className="protein-objectives"><b>{en?"Learning objectives":"اهداف یادگیری"}</b><ul>{(en?pack.objectivesEn:pack.objectivesFa).map(x=><li key={x}>{x}</li>)}</ul></section>
 <div className="protein-sections">{pack.sections.map((s,i)=><article key={s.id}><small>{String(i+1).padStart(2,"0")}</small><div><h6>{en?s.titleEn:s.titleFa}</h6><p>{en?s.bodyEn:s.bodyFa}</p><ul><li>{en?s.takeawayEn:s.takeawayFa}</li></ul></div></article>)}</div>
 {chapterId==="lehninger-19"&&<section className="protein-charge-lab"><small>RESPIRATORY CHAIN · TEACHING MODEL</small><h6>{en?"Electron-flow and proton-gradient explorer":"کاوشگر انتقال الکترون و شیب پروتون"}</h6>
 <label>{en?"NADH entry events":"ورود الکترون از NADH"} · {nadh}<input type="range" min="0" max="10" value={nadh} onChange={e=>setNadh(Number(e.target.value))}/></label>
 <label>{en?"Succinate entry events":"ورود الکترون از سوکسینات"} · {succinate}<input type="range" min="0" max="10" value={succinate} onChange={e=>setSuccinate(Number(e.target.value))}/></label>
 <label>{en?"Proton leak / transport burden (model units)":"نشت پروتون و هزینه انتقال (واحد مدل)"} · {leak}<input type="range" min="0" max="40" value={leak} onChange={e=>setLeak(Number(e.target.value))}/></label>
 <div className="protein-charge-result"><strong>{en?"Illustrative pumped-proton units":"واحدهای نمایشی پروتون پمپ‌شده"}: {respiratory.pumped}</strong><span>{en?"Remaining gradient units":"واحدهای باقی‌مانده شیب"}: {respiratory.effective}</span><strong>{en?"Illustrative ATP index":"شاخص نمایشی ATP"}: {respiratory.atpApprox}</strong></div>
 <small className="protein-caveat">{en?"Teaching model only: NADH entry is assigned 10 proton units and succinate entry 6; the leak slider is an abstract burden. This is not a stoichiometric or clinical ATP predictor.":"صرفاً مدل آموزشی: برای ورود NADH ده و برای سوکسینات شش واحد پروتون فرض شده و نوار نشت یک هزینه انتزاعی است؛ این ابزار پیش‌بینی‌کننده استوکیومتری یا بالینی ATP نیست."}</small></section>}
 <section className="protein-quiz"><h6>{en?"Retrieval and misconception check":"بازیابی و بررسی بدفهمی"}</h6>{pack.questions.map((q,i)=><article key={q.id}><b>{i+1}. {en?q.promptEn:q.promptFa}</b>{(en?q.optionsEn:q.optionsFa).map((o,j)=><label key={j}><input type="radio" name={q.id} checked={answers[q.id]===j} disabled={graded} onChange={()=>setAnswers(old=>({...old,[q.id]:j}))}/>{o}</label>)}{graded&&<p>{answers[q.id]===q.answer?(en?"Correct. ":"درست است. "):(en?"Rebuild the mechanism. ":"مکانیسم را دوباره بازسازی کن. ")}{en?q.feedbackEn:q.feedbackFa}</p>}</article>)}<button type="button" disabled={Object.keys(answers).length!==pack.questions.length} onClick={()=>setGraded(true)}>{en?"Check answers":"بررسی پاسخ‌ها"}</button>{graded&&<strong>{score}/4</strong>}<button type="button" className="secondary" onClick={()=>{setAnswers({});setGraded(false);}}>{en?"Try again":"تلاش دوباره"}</button></section>
 <section className="protein-case"><b>{en?"Transfer case":"سناریوی انتقال"}</b><p>{en?pack.caseEn:pack.caseFa}</p></section>
 <small>{en?"References: ":"منابع: "}{pack.references.join(" · ")}</small>
 </section>;
}
