import {useI18n} from "../i18n";
import {formatLocalizedNumber} from "../dashboardNavigation";
type Props={onOpenLibrary:()=>void;onOpenPaths:()=>void};
export const facultyCatalog=[
 {id:"bio",fa:"بیوشیمی",en:"Biochemistry",statusFa:"مسیر فعال",statusEn:"Active pathway",chapters:28,descFa:"از ساختار مولکول‌ها و پروتئین‌ها تا آنزیم‌ها، پیام‌رسانی و یکپارچگی متابولیسم.",descEn:"From molecular and protein structure to enzymes, signaling, and integrated metabolism.",active:true},
 {id:"cell",fa:"زیست‌شناسی سلولی",en:"Cell Biology",statusFa:"در حال آماده‌سازی",statusEn:"In preparation",chapters:18,descFa:"ساختار سلول، اندامک‌ها، غشاها، انتقال درون‌سلولی و چرخه سلولی.",descEn:"Cell architecture, organelles, membranes, intracellular transport, and the cell cycle.",active:false},
 {id:"mol",fa:"زیست‌شناسی مولکولی",en:"Molecular Biology",statusFa:"در حال آماده‌سازی",statusEn:"In preparation",chapters:20,descFa:"جریان اطلاعات ژنتیکی، همانندسازی، رونویسی، ترجمه و تنظیم بیان ژن.",descEn:"Genetic information flow, replication, transcription, translation, and gene regulation.",active:false},
 {id:"gen",fa:"ژنتیک و ژنومیک",en:"Genetics & Genomics",statusFa:"نقشه راه",statusEn:"Roadmap",chapters:16,descFa:"وراثت، تنوع ژنتیکی، تحلیل ژنوم و روش‌های محاسباتی.",descEn:"Inheritance, genetic variation, genome analysis, and computational methods.",active:false}
];
export function FacultiesPage({onOpenLibrary,onOpenPaths}:Props){
 const {locale}=useI18n();const en=locale==="en";
 return <section className="catalog-view">
  <div className="section-head"><div><small>{en?"ACADEMIC FACULTIES":"دانشکده‌های علوم زیستی"}</small><h3>{en?"Faculties of life sciences":"دانشکده‌های علوم زیستی"}</h3></div><span className="catalog-note">{en?"One active learning pathway; other faculties are planned":"یک مسیر آموزشی فعال؛ سایر دانشکده‌ها در برنامه توسعه"}</span></div>
  <p className="research-intro">{en?"Each faculty has an explicit delivery status. A roadmap or preparation label does not mean complete lessons are available.":"وضعیت هر دانشکده به‌صورت شفاف مشخص شده است. برچسب نقشه راه یا آماده‌سازی به معنی وجود درس‌های کامل نیست."}</p>
  <div className="book-grid">{facultyCatalog.map(f=><article className="book-card" key={f.id}><small>{en?f.statusEn:f.statusFa}</small><h4>{en?f.en:f.fa}</h4><p>{en?f.descEn:f.descFa}</p><div className="book-meta">{formatLocalizedNumber(f.chapters,locale)+(en?" planned chapters":" فصل پیشنهادی")}</div>{f.active?<button type="button" className="faculty-action" onClick={onOpenLibrary}>{en?"Explore biochemistry chapters":"مشاهده فصل‌های بیوشیمی"} ↗</button>:<span className="faculty-unavailable">{en?"Full curriculum not released":"برنامه درسی کامل منتشر نشده است"}</span>}</article>)}</div>
  <div className="section-head faculty-path-link"><div><small>{en?"LEARNING PATHWAYS":"مسیرهای یادگیری"}</small><h3>{en?"Choose a structured route":"یک مسیر یادگیری ساختاریافته انتخاب کن"}</h3></div><button type="button" onClick={onOpenPaths}>{en?"Explore learning paths →":"مشاهده مسیرهای یادگیری ←"}</button></div>
 </section>;
}
