import {useState} from "react";
import {useI18n} from "../i18n";
import {loadLearningEvidence} from "../learningEvidenceStore";
import {createUnscoredReasoningEvent,isPendingReasoningReviewEvent,persistHumanReasoningReview,persistUnscoredReasoningEvent,type ReasoningRubric,type ReasoningPrompt} from "../structuredReasoningEvidence";
import {appendIndependentReasoningReview,createIndependentReasoningReview,listIndependentReasoningReviews,summarizeReviewAgreement} from "../multiRaterReasoningReview";
import {appendReasoningAdjudication,createReasoningAdjudication,listReasoningAdjudications,type ReasoningAdjudication} from "../reasoningAdjudication";
import type {EvidenceEvent} from "../learningEvidenceEngine";

const RUBRIC_ID="socratic-four-stage-human-review";
const RUBRIC_VERSION="1.0";
const criteria:ReasoningRubric["criteria"]=[
 {id:"mechanism",weight:1,maxScore:4,labelFa:"درستی و انسجام مکانیسم",labelEn:"Mechanistic accuracy and coherence"},
 {id:"causality",weight:1,maxScore:4,labelFa:"استدلال علّی و روابط",labelEn:"Causal reasoning and relationships"},
 {id:"evidence",weight:1,maxScore:4,labelFa:"استفاده از شواهد و بیان فرض‌ها",labelEn:"Use of evidence and stated assumptions"},
 {id:"transfer",weight:1,maxScore:4,labelFa:"کاربرد در مسئله تازه و بیان محدودیت‌ها",labelEn:"Transfer to a new problem and limitations"}
];
function newId(prefix:string){return prefix+"-"+(typeof crypto!=="undefined"&&"randomUUID"in crypto?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2));}
function readPending():EvidenceEvent[]{try{if(typeof window==="undefined")return[];return loadLearningEvidence(window.localStorage).events.filter(e=>isPendingReasoningReviewEvent(e,RUBRIC_ID,RUBRIC_VERSION));}catch{return[];}}
function isCurrentReviewedEvent(e:EvidenceEvent):boolean{return e.mode==="teach_back"&&e.status==="scored"&&!!e.humanReview&&e.humanReview.rubricId===RUBRIC_ID&&e.humanReview.rubricVersion===RUBRIC_VERSION&&e.sourceIds.includes("rubric:"+RUBRIC_ID+"@"+RUBRIC_VERSION);}
function readReviewed():EvidenceEvent[]{try{if(typeof window==="undefined")return[];return loadLearningEvidence(window.localStorage).events.filter(isCurrentReviewedEvent).slice(-5).reverse();}catch{return[];}}
export function StructuredReasoningReviewPanel({canRecord}:{canRecord:boolean}){
 const{locale}=useI18n(),en=locale==="en";
 const[dimension,setDimension]=useState<ReasoningPrompt["dimension"]>("mechanism");
 const[rubricReference,setRubricReference]=useState("");
 const[artifactReference,setArtifactReference]=useState("");
 const[reviewerReference,setReviewerReference]=useState("");
 const[ratings,setRatings]=useState<Record<string,number>>({});
 const[selectedId,setSelectedId]=useState("");
 const[pending,setPending]=useState<EvidenceEvent[]>(readPending);
 const[completed,setCompleted]=useState<EvidenceEvent[]>(readReviewed);
 const[selectedCompletedId,setSelectedCompletedId]=useState("");
 const[independentReviewerReference,setIndependentReviewerReference]=useState("");
 const[independentRatings,setIndependentRatings]=useState<Record<string,number>>({});
 const[blindnessConfirmed,setBlindnessConfirmed]=useState(false);
 const[adjudicatorReference,setAdjudicatorReference]=useState("");
 const[adjudicationOutcome,setAdjudicationOutcome]=useState<"resolved"|"unresolved">("resolved");
 const[adjudicationRationaleReference,setAdjudicationRationaleReference]=useState("");
 const[adjudicationRatings,setAdjudicationRatings]=useState<Record<string,number>>({});
 const[adjudicationCriterionRefs,setAdjudicationCriterionRefs]=useState<Record<string,string>>({});
 const[message,setMessage]=useState("");
 const[storageIssue,setStorageIssue]=useState(false);
 const selected=pending.find(e=>e.id===selectedId)??pending[0];
 const selectedCompleted=completed.find(e=>e.id===selectedCompletedId)??completed[0];
 const independentReviews=(()=>{try{return selectedCompleted?listIndependentReasoningReviews(window.localStorage,selectedCompleted.id):[];}catch{return[];}})();
 const agreement=selectedCompleted?summarizeReviewAgreement(selectedCompleted,independentReviews):null;
 const adjudications=(()=>{try{return selectedCompleted?listReasoningAdjudications(window.localStorage,selectedCompleted.id):[];}catch{return[];}})();
 const refresh=()=>{try{const loaded=loadLearningEvidence(window.localStorage);setPending(loaded.events.filter(e=>isPendingReasoningReviewEvent(e,RUBRIC_ID,RUBRIC_VERSION)));setCompleted(loaded.events.filter(isCurrentReviewedEvent).slice(-5).reverse());setStorageIssue(loaded.corrupt||loaded.rejected>0||loaded.duplicateIds.length>0);}catch{setStorageIssue(true);}};
 const record=()=>{try{
  if(!canRecord)throw new Error(en?"Complete all four Socratic stages first.":"ابتدا هر چهار مرحله مربی سقراطی را کامل کن.");
  if(rubricReference.trim().length<6)throw new Error(en?"Enter the reference to a real, independently reviewed rubric record.":"ارجاع به رکورد واقعیِ بازبینی مستقل روبریک را وارد کن.");
  if(artifactReference.trim().length<4)throw new Error(en?"Enter a reference to the separately retained learner response; raw text is not stored here.":"ارجاع پاسخ یادگیرنده را که جداگانه نگهداری می‌شود وارد کن؛ متن پاسخ اینجا ذخیره نمی‌شود.");
  const prompt:ReasoningPrompt={lessonId:"socratic-tutor",lessonRevision:"four-stage-v1",itemId:"four-stage-reasoning",itemRevision:"four-stage-v1",dimension,promptSourceId:"socratic:tutor-four-stage:v1"};
  const approvedRubric:ReasoningRubric={id:RUBRIC_ID,version:RUBRIC_VERSION,reviewState:"reviewed",reviewReference:rubricReference.trim(),criteria};
  const now=new Date().toISOString();
  const event=createUnscoredReasoningEvent(prompt,approvedRubric,newId("session"),newId("reasoning"),now);
  const withArtifact:EvidenceEvent={...event,sourceIds:[...event.sourceIds,"response-artifact:"+artifactReference.trim()]};
  persistUnscoredReasoningEvent(window.localStorage,withArtifact);
  setMessage(en?"Unscored metadata saved locally. The separate response artifact was not copied.":"فراداده تلاش بدون نمره، محلی ذخیره شد؛ متن پاسخ جداگانه کپی یا ذخیره نشد.");
  setArtifactReference("");refresh();
 }catch(error){setMessage(error instanceof Error?error.message:(en?"Could not save reasoning metadata.":"ذخیره فراداده استدلال انجام نشد."));}};
 const submitReview=()=>{try{
  if(!selected)throw new Error(en?"Select a pending artifact.":"یک مورد در انتظار را انتخاب کن.");
  if(reviewerReference.trim().length<3)throw new Error(en?"Enter a reviewer reference.":"شناسه بازبین را وارد کن.");
  if(criteria.some(c=>!Number.isInteger(ratings[c.id])||ratings[c.id]<0||ratings[c.id]>c.maxScore))throw new Error(en?"Rate every criterion from 0 to 4.":"برای همه معیارها از ۰ تا ۴ امتیاز ثبت کن.");
  const ref=selected.sourceIds.find(x=>x.startsWith("rubric-review:"))?.slice("rubric-review:".length);
  if(!ref)throw new Error(en?"The event has no rubric review provenance.":"این رویداد ارجاع بازبینی روبریک ندارد.");
  const exactRubric:ReasoningRubric={id:RUBRIC_ID,version:RUBRIC_VERSION,reviewState:"reviewed",reviewReference:ref,criteria};
  persistHumanReasoningReview(window.localStorage,selected,exactRubric,{reviewerReference:reviewerReference.trim(),reviewedAt:new Date().toISOString(),ratings:criteria.map(c=>({criterionId:c.id,score:ratings[c.id]}))});
  setMessage(en?"Human review saved. The original attempt timestamp and provenance were preserved.":"بازبینی انسانی ذخیره شد؛ زمان تلاش اولیه و منشأ آن حفظ شدند.");
  setRatings({});setReviewerReference("");refresh();
 }catch(error){setMessage(error instanceof Error?error.message:(en?"Review could not be saved.":"ذخیره بازبینی انجام نشد."));}};
 const submitIndependentReview=()=>{try{
  if(!selectedCompleted)throw new Error(en?"Select an artifact with an initial review.":"یک مستند دارای ارزیابی اولیه انتخاب کن.");
  if(!blindnessConfirmed)throw new Error(en?"Confirm that you reviewed the artifact without seeing other reviewers scores.":"تأیید کن که مستند را بدون مشاهده امتیاز سایر ارزیابان بررسی کرده‌ای.");
  if(independentReviewerReference.trim().length<3)throw new Error(en?"Enter a distinct reviewer reference.":"شناسه متمایز بازبین را وارد کن.");
  if(criteria.some(c=>!Number.isInteger(independentRatings[c.id])||independentRatings[c.id]<0||independentRatings[c.id]>c.maxScore))throw new Error(en?"Rate every criterion from 0 to 4.":"برای همه معیارها از ۰ تا ۴ امتیاز ثبت کن.");
  const ref=selectedCompleted.sourceIds.find(x=>x.startsWith("rubric-review:"))?.slice("rubric-review:".length);
  if(!ref)throw new Error(en?"The artifact has no rubric review provenance.":"این مستند منشأ بازبینی روبریک ندارد.");
  const exactRubric:ReasoningRubric={id:RUBRIC_ID,version:RUBRIC_VERSION,reviewState:"reviewed",reviewReference:ref,criteria};
  const independent=createIndependentReasoningReview(selectedCompleted,exactRubric,{reviewerReference:independentReviewerReference.trim(),reviewedAt:new Date().toISOString(),ratings:criteria.map(c=>({criterionId:c.id,score:independentRatings[c.id]}))},newId("independent-review"));
  appendIndependentReasoningReview(window.localStorage,independent);
  setMessage(en?"Independent review saved separately; the original score was not changed.":"بازبینی مستقل جداگانه ذخیره شد؛ نمره اصلی تغییری نکرد.");
  setIndependentReviewerReference("");setIndependentRatings({});setBlindnessConfirmed(false);
 }catch(error){setMessage(error instanceof Error?error.message:(en?"Independent review could not be saved.":"ذخیره بازبینی مستقل انجام نشد."));}};
 const submitAdjudication=()=>{try{
  if(!selectedCompleted)throw new Error(en?"Select a reviewed artifact.":"یک مستند ارزیابی‌شده انتخاب کن.");
  if(independentReviews.length<1)throw new Error(en?"At least one independent follow-up review is required.":"حداقل یک بازبینی مستقل تکمیلی لازم است.");
  if(adjudicatorReference.trim().length<3||adjudicationRationaleReference.trim().length<4)throw new Error(en?"Enter a distinct adjudicator reference and a decision-record reference.":"شناسه داور متمایز و ارجاع مستند تصمیم را وارد کن.");
  if(adjudicationOutcome==="resolved"&&criteria.some(c=>!Number.isInteger(adjudicationRatings[c.id])||adjudicationRatings[c.id]<0||adjudicationRatings[c.id]>c.maxScore||!adjudicationCriterionRefs[c.id]?.trim()))throw new Error(en?"Resolve every criterion with a 0–4 score and rationale reference.":"برای هر معیار امتیاز ۰ تا ۴ و ارجاع توجیه تصمیم ثبت کن.");
  const ref=selectedCompleted.sourceIds.find(x=>x.startsWith("rubric-review:"))?.slice("rubric-review:".length);
  if(!ref)throw new Error(en?"The artifact has no rubric review provenance.":"این مستند منشأ بازبینی روبریک ندارد.");
  const result=createReasoningAdjudication(selectedCompleted,independentReviews,{
   adjudicationId:newId("adjudication"),adjudicatorReference:adjudicatorReference.trim(),adjudicatedAt:new Date().toISOString(),
   outcome:adjudicationOutcome,rationaleReference:adjudicationRationaleReference.trim(),
   decisions:adjudicationOutcome==="resolved"?criteria.map(c=>({criterionId:c.id,score:adjudicationRatings[c.id],maxScore:c.maxScore,rationaleReference:adjudicationCriterionRefs[c.id].trim()})):[]
  });
  appendReasoningAdjudication(window.localStorage,result);
  setMessage(en?"Adjudication saved as a separate audit record. Original learner and reviewer scores remain unchanged.":"داوری به‌صورت رکورد مستقل ثبت شد؛ امتیاز اصلی یادگیرنده و ارزیاب‌ها بدون تغییر ماند.");
  setAdjudicatorReference("");setAdjudicationRationaleReference("");setAdjudicationRatings({});setAdjudicationCriterionRefs({});
 }catch(error){setMessage(error instanceof Error?error.message:(en?"Adjudication could not be saved.":"ثبت داوری انجام نشد."));}};
 return <section className="structured-reasoning-review" dir={en?"ltr":"rtl"}>
  <header><div><small>STRUCTURED REASONING · HUMAN REVIEW</small><h3>{en?"Reasoning evidence & assessor queue":"شواهد استدلال و صف ارزیابی انسانی"}</h3><p>{en?"A local-only workflow. No learner response text is copied into the evidence store.":"گردش‌کار کاملاً محلی؛ متن پاسخ یادگیرنده وارد مخزن شواهد نمی‌شود."}</p></div><b>{pending.length} {en?"pending":"در انتظار"}</b></header>
  <aside className="reasoning-review-warning">{en?"Important: the rubric reference must point to a real independent review record. This app cannot verify that record, reviewer identity, qualifications, or rubric validity. The four criteria are a pilot rubric, not psychometrically validated. Keep the learner response in an approved separate location and enter only its reference here.":"مهم: ارجاع روبریک باید به رکورد واقعی بازبینی مستقل اشاره کند. برنامه نمی‌تواند وجود آن رکورد، هویت و صلاحیت بازبین یا اعتبار روبریک را راستی‌آزمایی کند. چهار معیار فعلی روبریک آزمایشی‌اند و اعتبارسنجی روان‌سنجی نشده‌اند. پاسخ یادگیرنده را در محل جداگانه و مجاز نگه دار و فقط شناسه آن را اینجا وارد کن."}</aside>
  {canRecord&&<div className="reasoning-review-create">
   <h4>{en?"Submit this completed Socratic attempt":"ثبت این تلاش تکمیل‌شده مربی سقراطی"}</h4>
   <label>{en?"Primary evidence dimension":"بُعد اصلی شواهد"}<select aria-label={en?"Primary reasoning evidence dimension":"بُعد اصلی شواهد استدلال"} value={dimension} onChange={e=>setDimension(e.target.value as ReasoningPrompt["dimension"])}><option value="causal">{en?"Causal reasoning":"استدلال علّی"}</option><option value="mechanism">{en?"Mechanism":"مکانیسم"}</option><option value="quantitative">{en?"Quantitative reasoning":"استدلال کمی"}</option><option value="data_interpretation">{en?"Data interpretation":"تفسیر داده"}</option><option value="transfer">{en?"Transfer":"انتقال یادگیری"}</option></select></label>
   <label>{en?"Independent rubric review record reference":"ارجاع رکورد بازبینی مستقل روبریک"}<input value={rubricReference} maxLength={180} onChange={e=>setRubricReference(e.target.value)} placeholder={en?"e.g. internal review record ID":"شناسه رکورد بازبینی واقعی"}/></label>
   <label>{en?"Separate learner-response artifact reference":"ارجاع جداگانه به مستند پاسخ یادگیرنده"}<input value={artifactReference} maxLength={240} onChange={e=>setArtifactReference(e.target.value)} placeholder={en?"Private document / controlled record ID":"شناسه سند خصوصی یا رکورد کنترل‌شده"}/></label>
   <button type="button" onClick={record} disabled={!canRecord}>{en?"Save unscored metadata":"ثبت فراداده بدون نمره"}</button>
   <small>{en?"Only event metadata, selected dimension, rubric reference, and response-artifact reference are added to the evidence store. The separate “Save reflection” action in the tutor may store answers locally in this browser.":"فقط فراداده رویداد، بُعد انتخابی و ارجاع روبریک و پاسخ وارد مخزن شواهد می‌شوند. دکمه جداگانه «ذخیره بازاندیشی» در مربی سقراطی ممکن است پاسخ‌ها را در همین مرورگر ذخیره کند."}</small>
  </div>}
  <div className="reasoning-review-queue">
   <div className="reasoning-review-queue-head"><h4>{en?"Pending human reviews":"موارد در انتظار ارزیابی انسانی"}</h4><button type="button" className="secondary" onClick={refresh}>{en?"Refresh":"به‌روزرسانی"}</button></div>
   {storageIssue&&<p role="alert">{en?"Evidence storage contains invalid or corrupt data; review writes are blocked.":"مخزن شواهد داده نامعتبر یا خراب دارد؛ ثبت بازبینی مسدود است."}</p>}
   {!pending.length?<p>{en?"No pending teach-back artifacts with a separate response reference.":"مورد تشریحی در انتظار با ارجاع جداگانه پاسخ وجود ندارد."}</p>:<>
    <label>{en?"Select artifact":"انتخاب مستند"}<select value={selected?.id??""} onChange={e=>{setSelectedId(e.target.value);setRatings({});}}>{pending.map(e=><option key={e.id} value={e.id}>{e.dimension} · {e.id} · {new Date(e.occurredAt).toLocaleString(en?"en-US":"fa-IR")}</option>)}</select></label>
    {selected&&<><p className="reasoning-artifact-ref"><b>{en?"Separate artifact reference: ":"ارجاع مستند جداگانه: "}</b>{selected.sourceIds.find(x=>x.startsWith("response-artifact:"))?.slice("response-artifact:".length)}</p><p className="reasoning-artifact-ref"><b>{en?"Attempt time: ":"زمان تلاش: "}</b>{new Date(selected.occurredAt).toLocaleString(en?"en-US":"fa-IR")}</p>
     <label>{en?"Reviewer reference (self-declared)":"شناسه بازبین (خوداظهاری)"}<input value={reviewerReference} maxLength={120} onChange={e=>setReviewerReference(e.target.value)}/></label>
     <div className="reasoning-rating-list">{criteria.map(c=><label key={c.id}><span><b>{en?c.labelEn:c.labelFa}</b><small>{en?"0 = not demonstrated · 4 = strong evidence in this artifact":"۰ = نشان داده نشد · ۴ = شواهد قوی در همین مستند"}</small></span><select value={ratings[c.id]??""} onChange={e=>setRatings(old=>({...old,[c.id]:e.target.value===""?NaN:Number(e.target.value)}))}><option value="">{en?"Rate 0–4":"امتیاز ۰ تا ۴"}</option>{[0,1,2,3,4].map(n=><option key={n} value={n}>{n}</option>)}</select></label>)}</div>
     <button type="button" onClick={submitReview} disabled={storageIssue||!reviewerReference.trim()||criteria.some(c=>!Number.isInteger(ratings[c.id])||ratings[c.id]<0||ratings[c.id]>4)}>{en?"Submit human review":"ثبت بازبینی انسانی"}</button>
    </>}
   </>}
   {completed.length>0&&<div className="reasoning-completed-list"><h4>{en?"Recently reviewed artifacts":"مستندهای تازه ارزیابی‌شده"}</h4>{completed.map(event=><article key={event.id}><b>{event.dimension} · {event.id}</b><span>{en?"Reviewer: ":"بازبین: "}{event.humanReview!.reviewerReference} · {Math.round((event.score??0)*100)}%</span><small>{new Date(event.humanReview!.reviewedAt).toLocaleString(en?"en-US":"fa-IR")}</small><ul>{event.humanReview!.ratings.map(rating=>{const criterion=criteria.find(c=>c.id===rating.criterionId);return <li key={rating.criterionId}>{en?criterion?.labelEn:criterion?.labelFa}: {rating.score}/{rating.maxScore}</li>;})}</ul></article>)}</div>}
   {selectedCompleted&&<div className="reasoning-review-create">
    <h4>{en?"Independent follow-up review":"بازبینی مستقل تکمیلی"}</h4>
    <label>{en?"Reviewed artifact":"مستند ارزیابی‌شده"}<select value={selectedCompleted.id} onChange={e=>{setSelectedCompletedId(e.target.value);setIndependentRatings({});setBlindnessConfirmed(false);}}>{completed.map(e=><option key={e.id} value={e.id}>{e.dimension} · {e.id}</option>)}</select></label>
    <p className="reasoning-artifact-ref">{en?"Additional independent reviews: ":"تعداد بازبینی‌های مستقل تکمیلی: "}{independentReviews.length}</p>
    <label>{en?"Independent reviewer reference (self-declared)":"شناسه بازبین مستقل (خوداظهاری)"}<input value={independentReviewerReference} maxLength={120} onChange={e=>setIndependentReviewerReference(e.target.value)}/></label>
    <div className="reasoning-rating-list">{criteria.map(c=><label key={c.id}><span><b>{en?c.labelEn:c.labelFa}</b><small>{en?"0–4 for this artifact only":"امتیاز ۰ تا ۴ فقط برای همین مستند"}</small></span><select value={independentRatings[c.id]??""} onChange={e=>setIndependentRatings(old=>({...old,[c.id]:e.target.value===""?NaN:Number(e.target.value)}))}><option value="">{en?"Rate 0–4":"امتیاز ۰ تا ۴"}</option>{[0,1,2,3,4].map(n=><option key={n} value={n}>{n}</option>)}</select></label>)}</div>
    <label><input type="checkbox" checked={blindnessConfirmed} onChange={e=>setBlindnessConfirmed(e.target.checked)}/>{en?"I attest that I reviewed the artifact independently without seeing other reviewers scores.":"تأیید می‌کنم مستند را مستقل و بدون مشاهده امتیاز سایر ارزیابان بررسی کرده‌ام."}</label>
    <button type="button" onClick={submitIndependentReview} disabled={storageIssue||!blindnessConfirmed||!independentReviewerReference.trim()||criteria.some(c=>!Number.isInteger(independentRatings[c.id])||independentRatings[c.id]<0||independentRatings[c.id]>4)}>{en?"Save separate review":"ثبت بازبینی جداگانه"}</button>
    {agreement&&<p className="reasoning-artifact-ref">{agreement.state==="insufficient_raters"?(en?"Agreement summary unavailable: fewer than three distinct reviewers or insufficient shared rubric criteria.":"خلاصه توافق در دسترس نیست: کمتر از سه بازبین متمایز یا معیار مشترک ناکافی است."):(en?"Descriptive only · "+agreement.reviewerCount+" reviewers · exact agreement "+Math.round((agreement.exactAgreementRate??0)*100)+"% · within-quarter-scale "+Math.round((agreement.withinQuarterScaleRate??0)*100)+"% · mean normalized difference "+(agreement.meanAbsoluteNormalizedDifference??0).toFixed(2):"توصیفی · "+agreement.reviewerCount+" بازبین · توافق دقیق "+Math.round((agreement.exactAgreementRate??0)*100)+"٪ · در محدوده یک‌چهارم مقیاس "+Math.round((agreement.withinQuarterScaleRate??0)*100)+"٪ · میانگین اختلاف نرمال‌شده "+(agreement.meanAbsoluteNormalizedDifference??0).toFixed(2))}</p>}
    <small>{en?"Blindness is a self-attestation, not technically enforced. Descriptive agreement is not a validated reliability statistic and never changes the original learner score.":"کوربودن ارزیابی خوداظهاری است و از نظر فنی تضمین نمی‌شود. توافق توصیفی شاخص پایایی اعتبارسنجی‌شده نیست و هرگز نمره اصلی یادگیرنده را تغییر نمی‌دهد."}</small>
    <div className="reasoning-review-create">
     <h4>{en?"Third-party adjudication":"داوری مستقل اختلاف‌ها"}</h4>
     <p className="reasoning-artifact-ref">{en?"Separate adjudication records: ":"تعداد رکوردهای داوری مستقل: "}{adjudications.length}</p>
     <label>{en?"Adjudicator reference (must differ from all reviewers)":"شناسه داور (باید با همه ارزیاب‌ها متفاوت باشد)"}<input value={adjudicatorReference} maxLength={120} onChange={e=>setAdjudicatorReference(e.target.value)}/></label>
     <label>{en?"Decision record reference":"ارجاع مستند تصمیم"}<input value={adjudicationRationaleReference} maxLength={240} onChange={e=>setAdjudicationRationaleReference(e.target.value)}/></label>
     <label>{en?"Adjudication result":"نتیجه داوری"}<select value={adjudicationOutcome} onChange={e=>setAdjudicationOutcome(e.target.value as "resolved"|"unresolved")}><option value="resolved">{en?"Resolved with criterion decisions":"حل اختلاف با تصمیم معیاربه‌معیار"}</option><option value="unresolved">{en?"Unresolved — retain disagreement":"حل‌نشده — حفظ اختلاف"}</option></select></label>
     {adjudicationOutcome==="resolved"&&<div className="reasoning-rating-list">{criteria.map(c=><label key={c.id}><span><b>{en?c.labelEn:c.labelFa}</b><small>{en?"Adjudicated score 0–4":"امتیاز نهایی داوری ۰ تا ۴"}</small><input value={adjudicationCriterionRefs[c.id]??""} maxLength={180} placeholder={en?"Criterion rationale reference":"ارجاع توجیه این معیار"} onChange={e=>setAdjudicationCriterionRefs(old=>({...old,[c.id]:e.target.value}))}/></span><select value={adjudicationRatings[c.id]??""} onChange={e=>setAdjudicationRatings(old=>({...old,[c.id]:e.target.value===""?NaN:Number(e.target.value)}))}><option value="">{en?"Score":"امتیاز"}</option>{[0,1,2,3,4].map(n=><option key={n} value={n}>{n}</option>)}</select></label>)}</div>}
     <button type="button" onClick={submitAdjudication} disabled={storageIssue||!independentReviews.length||!adjudicatorReference.trim()||!adjudicationRationaleReference.trim()}>{en?"Save append-only adjudication":"ثبت داوری مستقل و غیرقابل‌بازنویسی"}</button>
     {adjudications.length>0&&<ol>{adjudications.map((item:ReasoningAdjudication)=><li key={item.adjudicationId}><b>{item.outcome==="resolved"?(en?"Resolved":"حل‌شده"):(en?"Unresolved":"حل‌نشده")}</b> · {item.adjudicatorReference} · {new Date(item.adjudicatedAt).toLocaleString(en?"en-US":"fa-IR")}<small>{en?"Compared reviews: ":"بازبینی‌های مبنا: "}{item.comparedReviewRefs.join(", ")}</small>{item.decisions.length>0&&<ul>{item.decisions.map(d=><li key={d.criterionId}>{d.criterionId}: {d.score}/{d.maxScore} · {d.rationaleReference}</li>)}</ul>}</li>)}</ol>}
     <small>{en?"Adjudication is a separate human decision record, not an objective truth or validated score. It never overwrites the original attempt, first review, or independent reviews.":"داوری یک رکورد تصمیم انسانی مستقل است، نه حقیقت عینی یا نمره اعتبارسنجی‌شده. این فرایند تلاش اولیه، ارزیابی اول یا بازبینی‌های مستقل را بازنویسی نمی‌کند."}</small>
    </div>
   </div>}
  </div>
  {message&&<p className="reasoning-review-message" role="status">{message}</p>}
  <p className="reasoning-review-boundary">{en?"A score summarizes one review against this pilot rubric. Independent follow-up reviews are stored separately; their small-sample descriptive agreement is not an objective grade, consensus, validated reliability coefficient, expert credential, or proof of mastery. Reviewer identity and blinded assignment are not authenticated or technically enforced.":"نمره، خلاصه یک ارزیابی بر اساس روبریک آزمایشی است. بازبینی‌های مستقل جداگانه ذخیره می‌شوند؛ توافق توصیفی با نمونه کوچک، نمره عینی، اجماع، ضریب پایایی اعتبارسنجی‌شده، گواهی صلاحیت متخصص یا اثبات تسلط نیست. هویت بازبین و تخصیص کور احراز یا از نظر فنی تضمین نمی‌شود."}</p>
 </section>;
}
