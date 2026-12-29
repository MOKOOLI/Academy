import {useMemo,useState} from "react";
import {lipidLesson} from "../content/lipidLesson";
import {questions,gradeQuestion} from "../engine";
import {loadProgress,saveProgress} from "../storage";
import {PathwaySimulator} from "./PathwaySimulator";
import {StudyCoach} from "./StudyCoach";
type Props={onBack:()=>void};
export function LessonWorkspace({onBack}:Props){
 const [section,setSection]=useState<string>(lipidLesson.sections[0].id),[answers,setAnswers]=useState<Record<string,number>>({}),[revealed,setRevealed]=useState<Record<string,boolean>>({}),[confidence,setConfidence]=useState(3),[completed,setCompleted]=useState(()=>loadProgress().completed);
 const current=useMemo(()=>lipidLesson.sections.find(s=>s.id===section)??lipidLesson.sections[0],[section]);
 const score=questions.reduce((n,q)=>n+(answers[q.id]===q.answer?1:0),0);
 const finish=()=>{const next=[...new Set([...completed,lipidLesson.id])];setCompleted(next);saveProgress({...loadProgress(),completed:next,confidence:{...loadProgress().confidence,[lipidLesson.id]:confidence}});};
 return <div className="lesson-workspace" dir="rtl">
  <div className="lesson-top"><button onClick={onBack}>← بازگشت به آکادمی</button><span>LESSON STUDIO · BIOCHEMISTRY</span><b>{completed.includes(lipidLesson.id)?"✓ تکمیل‌شده":"در حال یادگیری"}</b></div>
  <div className="lesson-heading"><div><small>بیوشیمی / متابولیسم</small><h1>{lipidLesson.titleFa}</h1><p>{lipidLesson.titleEn} · {lipidLesson.estimatedMinutes} دقیقه مطالعه پیشنهادی · حالت عمیق</p></div><div className="lesson-progress"><strong>{lipidLesson.sections.findIndex(s=>s.id===section)+1}/{lipidLesson.sections.length}</strong><small>بخش جاری</small></div></div>
  <div className="lesson-layout"><aside className="lesson-outline"><b>نقشه درس</b>{lipidLesson.sections.map((s,i)=><button key={s.id} className={s.id===section?"chosen":""} onClick={()=>setSection(s.id)}><span>{String(i+1).padStart(2,"0")}</span>{s.titleFa}</button>)}<div className="objectives"><b>اهداف یادگیری</b>{lipidLesson.objectives.map(o=><small key={o}>✓ {o}</small>)}</div></aside>
  <article className="lesson-body"><div className="lesson-section-title"><small>{current.titleEn}</small><h2>{current.titleFa}</h2></div><p className="lesson-explanation">{current.body}</p><div className="takeaways"><b>نکته‌های کلیدی</b>{current.takeaways.map(t=><p key={t}>✳ {t}</p>)}</div><div className="lesson-controls"><button disabled={lipidLesson.sections[0].id===section} onClick={()=>setSection(lipidLesson.sections[Math.max(0,lipidLesson.sections.findIndex(s=>s.id===section)-1)].id)}>بخش قبلی</button><button className="lesson-next" onClick={()=>setSection(lipidLesson.sections[Math.min(lipidLesson.sections.length-1,lipidLesson.sections.findIndex(s=>s.id===section)+1)].id)}>بخش بعدی ←</button></div>
  <StudyCoach lessonId={lipidLesson.id}/>
  <PathwaySimulator/>
  <section className="quiz-panel"><div className="quiz-heading"><div><small>ACTIVE RECALL</small><h3>آزمون بازیابی فعال</h3></div><strong>{score}/{questions.length}</strong></div>{questions.map((q,i)=><div className="question" key={q.id}><b>{i+1}. {q.prompt}</b><div className="choices">{q.choices.map((choice,j)=><button key={choice} className={revealed[q.id]&&j===q.answer?"right":answers[q.id]===j?"selected":""} onClick={()=>setAnswers(a=>({...a,[q.id]:j}))}>{String.fromCharCode(65+j)}. {choice}</button>)}</div><button className="check-answer" disabled={answers[q.id]===undefined} onClick={()=>setRevealed(r=>({...r,[q.id]:true}))}>بررسی پاسخ</button>{revealed[q.id]&&<p className={gradeQuestion(q,answers[q.id] ?? -1).correct?"feedback good":"feedback"}>{gradeQuestion(q,answers[q.id] ?? -1).correct?"درست است. ":"هنوز نه. "}{q.why}</p>}</div>)}</section>
  <section className="finish-panel"><div><b>خودارزیابی اطمینان</b><p>از ۱ (حدس) تا ۵ (می‌توانم آموزش بدهم)</p></div><input aria-label="سطح اطمینان" type="range" min="1" max="5" value={confidence} onChange={e=>setConfidence(Number(e.target.value))}/><strong>{confidence}/5</strong><button onClick={finish}>ثبت پیشرفت درس</button></section>
  <div className="lesson-reference"><b>منابع تکمیلی و اعتبار علمی</b>{lipidLesson.references.map(r=><a key={r.url} href={r.url} target="_blank" rel="noreferrer">{r.label} ↗</a>)}<small>{lipidLesson.disclaimer}</small></div>
  </article></div></div>;
}
