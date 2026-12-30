import{useI18n}from"../i18n";import{formatLocalizedNumber}from"../dashboardNavigation";import pathwayData from "../../data/learning_pathways.json";import booksCatalog from "../../data/books.json";import{buildPrerequisitePlan}from"../learningPathEngine";
type Props={onOpenLibrary:()=>void};
export const learningPathCatalog=pathwayData.pathways;
export function LearningPathsPage({onOpenLibrary}:Props){
 const{locale}=useI18n();const en=locale==="en";
 const text=(fa:string,english:string)=>en?english:fa;
 const progression=(path:typeof learningPathCatalog[number])=>buildPrerequisitePlan((en?path.phasesEn:path.phasesFa).map((title,i)=>({id:path.id+"-phase-"+i,title,prerequisites:i?[path.id+"-phase-"+(i-1)]:[],available:path.active})));
 return <section className="catalog-view">
  <div className="section-head"><div><small>{en?"STRUCTURED LEARNING":"یادگیری ساختاریافته"}</small><h3>{en?"Learning pathways":"مسیرهای یادگیری"}</h3></div><span className="catalog-note">{text("۱۲ چارچوب دوزبانه؛ فقط یک مسیر دارای پیش‌نویس درس است","12 bilingual blueprints; only one pathway currently has lesson drafts")}</span></div>
  <p className="research-intro">{text("هر چارچوب شامل پیش‌نیاز، فازهای آموزشی، سرفصل‌های درس، تمرین، پروژه، ارزیابی، منابع و معیار پایان است. چارچوب طراحی‌شده به معنی دوره منتشرشده نیست.","Each blueprint defines prerequisites, learning phases, lesson modules, practice, a capstone, assessment, references, and completion criteria. A blueprint is not a released course.")}</p>
  <div className="pathway-list">{learningPathCatalog.map(path=><article className="pathway-card" key={path.id}>
   <div className="pathway-heading"><div><small>{en?path.statusEn:path.statusFa}</small><h4>{en?path.en:path.fa}</h4></div><span>{path.chapterDraftCount?text(formatLocalizedNumber(path.chapterDraftCount,locale)+" پیش‌نویس فصل",formatLocalizedNumber(path.chapterDraftCount,locale)+" lesson drafts"):text("چارچوب درسی · در دست تألیف","Curriculum blueprint · authoring pending")}</span></div>
   <p>{en?path.descEn:path.descFa}</p>
   <h5>{text("فازهای یادگیری و پیش‌نیازها","Learning phases and prerequisites")}</h5><p className="pathway-prerequisite-note">{path.active?text("ترتیب پیش‌نیازها بررسی شده؛ بازشدن فاز بعدی به تکمیل فاز قبلی وابسته است.","Prerequisite order validated; each next phase depends on completing the previous phase.") : text("این مسیر هنوز فعال نیست؛ فازها فقط چارچوب برنامه‌ریزی‌اند.","This pathway is not active yet; phases are planning blueprints only.")}</p><ol>{(en?path.phasesEn:path.phasesFa).map((phase,i)=><li key={phase}><span>{formatLocalizedNumber(i+1,locale,2)}</span>{phase}<small className="pathway-phase-status">{progression(path).unlocked.includes(path.id+"-phase-"+i)?text("دروازه نخست باز است","First phase is unlocked"):text("نیازمند تکمیل پیش‌نیاز","Requires prerequisite completion")}</small></li>)}</ol>
   <details className="pathway-details"><summary>{text("مشاهده طرح اجرایی مسیر","View pathway implementation blueprint")}</summary>
    <div className="pathway-detail-grid">
     <section><h5>{text("پیش‌نیازها","Prerequisites")}</h5><ul>{(en?path.prerequisitesEn:path.prerequisitesFa).map(x=><li key={x}>{x}</li>)}</ul></section>
     <section><h5>{text("سرفصل‌های درسی","Lesson modules")}</h5><ul>{(en?path.modulesEn:path.modulesFa).map(x=><li key={x}>{x}</li>)}</ul></section>
     <section><h5>{text("تمرین‌ها","Practice")}</h5><ul>{(en?path.practiceEn:path.practiceFa).map(x=><li key={x}>{x}</li>)}</ul></section>
     <section><h5>{text("ارزیابی","Assessment")}</h5><ul>{(en?path.assessmentEn:path.assessmentFa).map(x=><li key={x}>{x}</li>)}</ul></section>
     <section><h5>{text("پروژه پایانی","Capstone project")}</h5><p>{en?path.capstoneEn:path.capstoneFa}</p></section>
     <section><h5>{text("معیار پایان مسیر","Completion criteria")}</h5><p>{en?path.completionEn:path.completionFa}</p></section>
     <section className="pathway-resources"><h5>{text("منابع مرجع ثبت‌شده","Registered reference sources")}</h5><ul>{path.referenceBookIds.map(id=>{const book=booksCatalog.books.find(x=>x.id===id);return book?<li key={id}>{book.url?<a href={book.url} target="_blank" rel="noreferrer">{book.title}</a>:book.title} · {book.authors.join(", ")} <small>{book.status==="publisher-verified"?text("فراداده ناشر بررسی‌شده","Publisher metadata verified"):text("نیازمند بررسی ویرایش","Edition verification pending")}</small></li>:null;})}</ul><p className="catalog-note">{text("ثبت منبع به معنی دسترسی به متن کامل یا تأیید محتوای درس نیست.","A catalogue entry does not grant full-text access or constitute lesson approval.")}</p></section>
    </div>
   </details>
   {path.active?<button type="button" className="faculty-action" onClick={onOpenLibrary}>{text("ورود به کتابخانه فصل‌ها","Open chapter library")} ↗</button>:<div className="faculty-unavailable">{text("چارچوب آماده است؛ درس‌ها و ارزیابی‌های کامل هنوز منتشر نشده‌اند.","Blueprint is available; complete lessons and assessments are not yet released.")}</div>}
  </article>)}</div>
 </section>;
}
