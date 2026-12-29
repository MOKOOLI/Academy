import {useMemo,useState} from "react";
import {lipidLesson} from "../content/lipidLesson";
import {lipidLessonEnglish} from "../content/lipidLesson.en";
import {questions,questionsEn,gradeQuestion} from "../engine";
import {loadProgress,saveProgress} from "../storage";
import {PathwaySimulator} from "./PathwaySimulator";
import {StudyCoach} from "./StudyCoach";
import {useI18n} from "../i18n";
type Props={onBack:()=>void};
export function LessonWorkspace({onBack}:Props){
 const {locale}=useI18n();const en=locale==="en";const content=en?lipidLessonEnglish:lipidLesson;const activeQuestions=en?questionsEn:questions;
 const [section,setSection]=useState<string>(lipidLesson.sections[0].id),[answers,setAnswers]=useState<Record<string,number>>({}),[revealed,setRevealed]=useState<Record<string,boolean>>({}),[confidence,setConfidence]=useState(3),[completed,setCompleted]=useState(()=>loadProgress().completed);
 const current=useMemo(()=>content.sections.find(s=>s.id===section)??content.sections[0],[section,content]);
 const score=activeQuestions.reduce((n,q)=>n+(answers[q.id]===q.answer?1:0),0);
 const finish=()=>{const next=[...new Set([...completed,lipidLesson.id])];setCompleted(next);saveProgress({...loadProgress(),completed:next,confidence:{...loadProgress().confidence,[lipidLesson.id]:confidence}});};
 return <div className="lesson-workspace" dir={en?"ltr":"rtl"}>
  <div className="lesson-top"><button onClick={onBack}>{en?"← Back to Academy":"← بازگشت به آکادمی"}</button><span>LESSON STUDIO · BIOCHEMISTRY</span><b>{completed.includes(lipidLesson.id)?(en?"✓ Completed":"✓ تکمیل‌شده"):(en?"In progress":"در حال یادگیری")}</b></div>
  <div className="lesson-heading"><div><small>{en?"Biochemistry / Metabolism":"بیوشیمی / متابولیسم"}</small><h1>{content.title}</h1><p>{lipidLesson.titleEn} · {lipidLesson.estimatedMinutes} {en?"minutes · deep study":"دقیقه مطالعه پیشنهادی · حالت عمیق"}</p></div><div className="lesson-progress"><strong>{content.sections.findIndex(s=>s.id===section)+1}/{content.sections.length}</strong><small>{en?"Current section":"بخش جاری"}</small></div></div>
  <div className="lesson-layout"><aside className="lesson-outline"><b>{en?"Lesson map":"نقشه درس"}</b>{content.sections.map((s,i)=><button key={s.id} className={s.id===section?"chosen":""} onClick={()=>setSection(s.id)}><span>{String(i+1).padStart(2,"0")}</span>{s.title}</button>)}<div className="objectives"><b>{en?"Learning objectives":"اهداف یادگیری"}</b>{content.objectives.map(o=><small key={o}>✓ {o}</small>)}</div></aside>
  <article className="lesson-body"><div className="lesson-section-title"><small>{current.title}</small><h2>{current.title}</h2></div><p className="lesson-explanation">{current.body}</p><div className="takeaways"><b>{en?"Key takeaways":"نکته‌های کلیدی"}</b>{current.takeaways.map(t=><p key={t}>✳ {t}</p>)}</div><div className="lesson-controls"><button disabled={content.sections[0].id===section} onClick={()=>setSection(content.sections[Math.max(0,content.sections.findIndex(s=>s.id===section)-1)].id)}>{en?"Previous section":"بخش قبلی"}</button><button className="lesson-next" onClick={()=>setSection(content.sections[Math.min(content.sections.length-1,content.sections.findIndex(s=>s.id===section)+1)].id)}>{en?"Next section →":"بخش بعدی ←"}</button></div>
  <StudyCoach lessonId={lipidLesson.id}/>
  <PathwaySimulator/>
  <section className="quiz-panel"><div className="quiz-heading"><div><small>ACTIVE RECALL</small><h3>{en?"Active-retrieval quiz":"آزمون بازیابی فعال"}</h3></div><strong>{score}/{activeQuestions.length}</strong></div>{activeQuestions.map((q,i)=><div className="question" key={q.id}><b>{i+1}. {q.prompt}</b><div className="choices">{q.choices.map((choice,j)=><button key={choice} className={revealed[q.id]&&j===q.answer?"right":answers[q.id]===j?"selected":""} onClick={()=>setAnswers(a=>({...a,[q.id]:j}))}>{String.fromCharCode(65+j)}. {choice}</button>)}</div><button className="check-answer" disabled={answers[q.id]===undefined} onClick={()=>setRevealed(r=>({...r,[q.id]:true}))}>{en?"Check answer":"بررسی پاسخ"}</button>{revealed[q.id]&&<p className={gradeQuestion(q,answers[q.id]??-1).correct?"feedback good":"feedback"}>{gradeQuestion(q,answers[q.id]??-1).correct?(en?"Correct. ":"درست است."):(en?"Not yet. ":"هنوز نه.")} {q.why}</p>}</div>)}</section>
  <section className="finish-panel"><div><b>{en?"Confidence self-assessment":"خودارزیابی اطمینان"}</b><p>{en?"From 1 (guessing) to 5 (can teach it)":"از ۱ (حدس) تا ۵ (می‌توانم آموزش بدهم)"}</p></div><input aria-label={en?"Confidence level":"سطح اطمینان"} type="range" min="1" max="5" value={confidence} onChange={e=>setConfidence(Number(e.target.value))}/><strong>{confidence}/5</strong><button onClick={finish}>{en?"Save lesson progress":"ثبت پیشرفت درس"}</button></section>
  <div className="lesson-reference"><b>{en?"Further reading and scientific validity":"منابع تکمیلی و اعتبار علمی"}</b>{lipidLesson.references.map(r=><a key={r.url} href={r.url} target="_blank" rel="noreferrer">{r.label} ↗</a>)}<small>{en?"Original educational content; not a substitute for reference texts, clinical guidance, or instructor assessment. Energy balance depends on P/O conventions and physiological context.":lipidLesson.disclaimer}</small></div>
  </article></div></div>;
}
