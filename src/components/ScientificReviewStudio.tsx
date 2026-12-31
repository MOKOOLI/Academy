import { useMemo, useState } from "react";
import { useI18n } from "../i18n";
import registry from "../../data/book_chapters.json";
import {
  REVIEW_DIMENSIONS,
  SCIENTIFIC_REVIEW_STORAGE_KEY,
  addReviewEvidence,
  approveScientificReview,
  beginNewScientificRevision,
  createScientificReview,
  isReviewReady,
  loadScientificReviews,
  raiseReviewIssue,
  requestScientificRevision,
  resolveReviewIssue,
  saveScientificReviews,
  startScientificReview,
  submitForReview,
  updateReviewDimension,
  type ReviewDimension,
  type ReviewDimensionStatus,
  type ScientificReviewRecord,
} from "../scientificReview";

type Chapter = { id: string; title: string; bookTitle: string };
const chapters: Chapter[] = (registry as { books: { title: string; chapters: { id: string; title: string }[] }[] })
  .books.flatMap(book => book.chapters.map(chapter => ({ id: chapter.id, title: chapter.title, bookTitle: book.title })));

const dimensionLabels: Record<ReviewDimension, { fa: string; en: string; helpFa: string; helpEn: string }> = {
  coreClaims: { fa: "ادعاهای علمی و مفاهیم پایه", en: "Core scientific claims", helpFa: "تعریف‌ها، استثناها و ادعاهای محوری", helpEn: "Definitions, exceptions, and core claims" },
  quantitativeContent: { fa: "محتوای کمی و محاسبات", en: "Quantitative content", helpFa: "واحدها، معادلات، اعداد و محاسبات مستقل", helpEn: "Units, equations, values, and independent calculations" },
  mechanisticReasoning: { fa: "استدلال مکانیسمی", en: "Mechanistic reasoning", helpFa: "جهت مسیر، جایگاه سلولی، تنظیم و علیت", helpEn: "Pathway direction, compartment, regulation, and causality" },
  assessmentKeys: { fa: "کلیدها و بازخورد آزمون", en: "Assessment keys and feedback", helpFa: "درستی کلید، یکتایی پاسخ و کیفیت گزینه‌های انحرافی", helpEn: "Answer-key validity, defensibility, and distractor quality" },
  clinicalFraming: { fa: "چارچوب بالینی و تجربی", en: "Clinical and experimental framing", helpFa: "تفکیک شواهد قطعی، فرضیه و محدودیت‌ها", helpEn: "Separate established evidence, hypotheses, and limitations" },
  bilingualParity: { fa: "هم‌ارزی فارسی و انگلیسی", en: "Persian/English parity", helpFa: "یکسانی معنا، عدم قطعیت، واحد و اصطلاحات", helpEn: "Meaning, uncertainty, units, and terminology parity" },
  learningDesign: { fa: "طراحی یادگیری", en: "Learning design", helpFa: "هم‌راستایی هدف، درس، بازیابی و انتقال", helpEn: "Alignment of objectives, lessons, retrieval, and transfer" },
  rightsAndAttribution: { fa: "حقوق محتوا و ارجاع‌دهی", en: "Rights and attribution", helpFa: "اصالت متن، مالکیت فکری و ردیابی منابع", helpEn: "Originality, intellectual property, and source traceability" },
};
const statusLabel = (status: ScientificReviewRecord["status"], en: boolean) => ({
  draft: en ? "Draft / not reviewed" : "پیش‌نویس · بازبینی‌نشده",
  "ready-for-review": en ? "Queued for review" : "در صف بازبینی",
  "in-review": en ? "In review" : "در حال بازبینی",
  "revision-requested": en ? "Revision requested" : "نیازمند اصلاح",
  approved: en ? "Approved for this revision" : "تأییدشده برای همین نسخه",
})[status];
const dimensionStatusLabel = (status: ReviewDimensionStatus, en: boolean) => ({
  pending: en ? "Pending" : "بررسی‌نشده",
  pass: en ? "Pass" : "قبول",
  issue: en ? "Issue found" : "دارای ایراد",
})[status];
const makeId = (prefix: string) => prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);

export function ScientificReviewStudio() {
  const { locale } = useI18n();
  const en = locale === "en";
  const [records, setRecords] = useState<ScientificReviewRecord[]>(() => typeof window === "undefined" ? [] : loadScientificReviews(window.localStorage));
  const [selectedChapterId, setSelectedChapterId] = useState(chapters[0]?.id ?? "");
  const [reviewer, setReviewer] = useState("");
  const [evidenceLabel, setEvidenceLabel] = useState("");
  const [evidenceUri, setEvidenceUri] = useState("");
  const [evidenceNote, setEvidenceNote] = useState("");
  const [issueDimension, setIssueDimension] = useState<ReviewDimension>("coreClaims");
  const [issueSeverity, setIssueSeverity] = useState<"minor" | "major" | "critical">("major");
  const [issueDescription, setIssueDescription] = useState("");
  const [resolutionNote, setResolutionNote] = useState("");
  const [revisionNote, setRevisionNote] = useState("");
  const [signOffNote, setSignOffNote] = useState("");
  const [message, setMessage] = useState("");

  const latestByChapter = useMemo(() => {
    const map = new Map<string, ScientificReviewRecord>();
    for (const record of records) {
      const previous = map.get(record.lessonId);
      if (!previous || record.revision > previous.revision) map.set(record.lessonId, record);
    }
    return map;
  }, [records]);
  const chapter = chapters.find(item => item.id === selectedChapterId) ?? chapters[0];
  const record = latestByChapter.get(selectedChapterId) ?? createScientificReview(selectedChapterId);
  const summary = useMemo(() => {
    const counts = { draft: 0, queued: 0, reviewing: 0, revision: 0, approved: 0 };
    for (const item of chapters) {
      const current = latestByChapter.get(item.id);
      if (!current) counts.draft++;
      else if (current.status === "draft") counts.draft++;
      else if (current.status === "ready-for-review") counts.queued++;
      else if (current.status === "in-review") counts.reviewing++;
      else if (current.status === "revision-requested") counts.revision++;
      else counts.approved++;
    }
    return counts;
  }, [latestByChapter]);

  const persist = (next: ScientificReviewRecord) => {
    try {
      const updated = [...records.filter(item => !(item.lessonId === next.lessonId && item.revision === next.revision)), next];
      if (!saveScientificReviews(updated, window.localStorage)) throw new Error("The review record failed validation or local storage is unavailable.");
      setRecords(updated);
      setMessage(en ? "Saved locally. No review status was inferred." : "به‌صورت محلی ذخیره شد؛ هیچ وضعیت بازبینی به‌صورت حدسی ثبت نشد.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (en ? "Could not save review record." : "ذخیره رکورد بازبینی انجام نشد."));
    }
  };
  const act = (operation: () => ScientificReviewRecord) => {
    try {
      const next = operation();
      persist(next);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (en ? "Review action failed." : "عملیات بازبینی ناموفق بود."));
    }
  };
  const editableEvidence = record.status === "draft" || record.status === "revision-requested";
  const activeReview = record.status === "in-review";
  const unresolved = record.issues.filter(issue => !issue.resolved);

  return <section className="scientific-review-studio" dir={en ? "ltr" : "rtl"}>
    <header className="scientific-review-header">
      <div><small>SCIENTIFIC GOVERNANCE · LOCAL REVIEW WORKFLOW</small><h2>{en ? "Scientific content review" : "کارگاه بازبینی علمی محتوا"}</h2>
        <p>{en ? "A traceable review process for every lesson before public or paid release." : "فرایند مستند بازبینی هر درس پیش از انتشار عمومی یا عرضه تجاری."}</p></div>
      <span>{en ? "LOCAL RECORDS" : "رکوردهای محلی"}</span>
    </header>
    <div className="scientific-review-summary" aria-label={en ? "Review progress" : "پیشرفت بازبینی"}>
      <article><b>{chapters.length}</b><span>{en ? "Lessons in scope" : "درس در دامنه"}</span></article>
      <article><b>{summary.approved}</b><span>{en ? "Approved revisions" : "نسخه تأییدشده"}</span></article>
      <article><b>{summary.reviewing + summary.queued}</b><span>{en ? "In review / queued" : "در صف یا در حال بازبینی"}</span></article>
      <article><b>{summary.revision}</b><span>{en ? "Revisions requested" : "نیازمند اصلاح"}</span></article>
      <article><b>{summary.draft}</b><span>{en ? "Draft / not started" : "پیش‌نویس / شروع‌نشده"}</span></article>
    </div>
    <div className="scientific-review-layout">
      <aside className="scientific-review-chapters">
        <h3>{en ? "Lesson review ledger" : "دفتر بازبینی درس‌ها"}</h3>
        {chapters.map(item => {
          const current = latestByChapter.get(item.id);
          return <button type="button" key={item.id} className={selectedChapterId === item.id ? "selected" : ""} onClick={() => { setSelectedChapterId(item.id); setMessage(""); }}>
            <span><b>{item.title}</b><small>{item.id} · {item.bookTitle}</small></span>
            <i data-status={current?.status ?? "draft"}>{current ? statusLabel(current.status, en) : (en ? "Not started" : "شروع‌نشده")}</i>
          </button>;
        })}
      </aside>
      <div className="scientific-review-detail">
        <div className="scientific-review-detail-head"><div><small>{chapter?.id}</small><h3>{chapter?.title}</h3><p>{chapter?.bookTitle}</p></div><span data-status={record.status}>{statusLabel(record.status, en)} · v{record.revision}</span></div>
        <div className="scientific-review-warning" role="note">
          {en ? "A workflow record is not scientific proof. Only a real, qualified reviewer may enter a review or sign-off. BioAcademy does not verify reviewer identity or credentials. CI and automated tests never count as expert review." : "رکورد فرایند، اثبات صحت علمی نیست. فقط بازبین واقعی و واجد صلاحیت باید بازبینی یا تأیید نهایی را ثبت کند. BioAcademy هویت و صلاحیت بازبین را راستی‌آزمایی نمی‌کند. CI و تست خودکار هرگز جای بازبینی متخصص را نمی‌گیرند."}
        </div>
        <section className="scientific-review-section">
          <h4>{en ? "1. Traceable source evidence" : "۱. شواهد منبع قابل ردیابی"}</h4>
          {record.evidence.length ? <ul>{record.evidence.map(item => <li key={item.id}><b>{item.label}</b>{item.uri && <a href={item.uri} target="_blank" rel="noreferrer">{item.uri}</a>}{item.note && <p>{item.note}</p>}</li>)}</ul> : <p>{en ? "No evidence references have been attached to this revision." : "هنوز منبعی به این نسخه پیوند نخورده است."}</p>}
          {editableEvidence && <div className="scientific-review-form">
            <label>{en ? "Source label / full citation" : "عنوان منبع / ارجاع کامل"}<input value={evidenceLabel} onChange={event => setEvidenceLabel(event.target.value)} /></label>
            <label>{en ? "HTTPS source URL (optional)" : "نشانی HTTPS منبع (اختیاری)"}<input value={evidenceUri} onChange={event => setEvidenceUri(event.target.value)} placeholder="https://" /></label>
            <label>{en ? "Claim or passage supported (optional)" : "ادعا یا بخشی که منبع پشتیبانی می‌کند (اختیاری)"}<textarea value={evidenceNote} onChange={event => setEvidenceNote(event.target.value)} rows={2} /></label>
            <button type="button" onClick={() => {
              act(() => addReviewEvidence(record, { id: makeId("evidence"), label: evidenceLabel, ...(evidenceUri.trim() ? { uri: evidenceUri.trim() } : {}), ...(evidenceNote.trim() ? { note: evidenceNote.trim() } : {}) }));
              setEvidenceLabel(""); setEvidenceUri(""); setEvidenceNote("");
            }}>{en ? "Add source evidence" : "افزودن شاهد منبع"}</button>
          </div>}
        </section>
        <section className="scientific-review-section">
          <h4>{en ? "2. Eight mandatory review dimensions" : "۲. هشت بُعد اجباری بازبینی"}</h4>
          <label className="scientific-review-reviewer">{en ? "Real reviewer name (self-declared)" : "نام واقعی بازبین (خوداظهاری)"}<input value={reviewer} onChange={event => setReviewer(event.target.value)} placeholder={en ? "Enter the assigned reviewer" : "نام بازبین مسئول را وارد کن"} /></label>
          <div className="scientific-review-dimensions">
            {REVIEW_DIMENSIONS.map(dimension => <div className="scientific-review-dimension" key={dimension}>
              <span><b>{en ? dimensionLabels[dimension].en : dimensionLabels[dimension].fa}</b><small>{en ? dimensionLabels[dimension].helpEn : dimensionLabels[dimension].helpFa}</small></span>
              {activeReview ? <select aria-label={en ? dimensionLabels[dimension].en : dimensionLabels[dimension].fa} value={record.dimensions[dimension]} onChange={event => act(() => updateReviewDimension(record, dimension, event.target.value as ReviewDimensionStatus, reviewer, new Date().toISOString(), makeId("dimension")))}><option value="pending">{dimensionStatusLabel("pending", en)}</option><option value="pass">{dimensionStatusLabel("pass", en)}</option><option value="issue">{dimensionStatusLabel("issue", en)}</option></select> : <i data-state={record.dimensions[dimension]}>{dimensionStatusLabel(record.dimensions[dimension], en)}</i>}
            </div>)}
          </div>
          {record.status === "draft" || record.status === "revision-requested" ? <button type="button" disabled={!reviewer.trim() || !record.evidence.length} onClick={() => act(() => submitForReview(record, "editor", new Date().toISOString(), makeId("submit")))}>{en ? "Submit this revision for review" : "ارسال این نسخه برای بازبینی"}</button> : null}
          {record.status === "ready-for-review" && <button type="button" disabled={!reviewer.trim()} onClick={() => act(() => startScientificReview(record, reviewer, new Date().toISOString(), makeId("start")))}>{en ? "Start assigned review" : "شروع بازبینی توسط بازبین مسئول"}</button>}
        </section>
        {activeReview && <section className="scientific-review-section">
          <h4>{en ? "3. Review findings and sign-off" : "۳. یافته‌ها و تأیید بازبینی"}</h4>
          <div className="scientific-review-form">
            <label>{en ? "Issue dimension" : "بُعد دارای ایراد"}<select aria-label={en ? "Issue dimension" : "بُعد دارای ایراد"} value={issueDimension} onChange={event => setIssueDimension(event.target.value as ReviewDimension)}>{REVIEW_DIMENSIONS.map(d => <option key={d} value={d}>{en ? dimensionLabels[d].en : dimensionLabels[d].fa}</option>)}</select></label>
            <label>{en ? "Severity" : "شدت"}<select value={issueSeverity} onChange={event => setIssueSeverity(event.target.value as typeof issueSeverity)}><option value="minor">{en ? "Minor" : "جزئی"}</option><option value="major">{en ? "Major" : "عمده"}</option><option value="critical">{en ? "Critical" : "بحرانی"}</option></select></label>
            <label>{en ? "Finding description" : "شرح ایراد"}<textarea value={issueDescription} onChange={event => setIssueDescription(event.target.value)} rows={2} /></label>
            <button type="button" disabled={!issueDescription.trim()} onClick={() => { act(() => raiseReviewIssue(record, { id: makeId("issue"), dimension: issueDimension, severity: issueSeverity, description: issueDescription }, reviewer, new Date().toISOString(), makeId("raised"))); setIssueDescription(""); }}>{en ? "Record review finding" : "ثبت یافته بازبینی"}</button>
          </div>
          {record.issues.map(issue => <article className="scientific-review-issue" key={issue.id}><b>{issue.severity.toUpperCase()} · {en ? dimensionLabels[issue.dimension].en : dimensionLabels[issue.dimension].fa}</b><p>{issue.description}</p><span>{issue.resolved ? (en ? "Resolved" : "رفع‌شده") : (en ? "Open" : "باز")}</span>{!issue.resolved && <div><input aria-label={en ? "Resolution note" : "یادداشت رفع ایراد"} value={resolutionNote} onChange={event => setResolutionNote(event.target.value)} /><button type="button" disabled={!resolutionNote.trim()} onClick={() => { act(() => resolveReviewIssue(record, issue.id, reviewer, new Date().toISOString(), makeId("resolve"), resolutionNote)); setResolutionNote(""); }}>{en ? "Resolve" : "ثبت رفع ایراد"}</button></div>}</article>)}
          <label className="scientific-review-reviewer">{en ? "Revision request reason" : "دلیل درخواست اصلاح"}<input value={revisionNote} onChange={event => setRevisionNote(event.target.value)} /></label>
          <button type="button" className="secondary" disabled={!revisionNote.trim()} onClick={() => act(() => requestScientificRevision(record, reviewer, new Date().toISOString(), makeId("revision"), revisionNote))}>{en ? "Request revision" : "درخواست اصلاح"}</button>
          <label className="scientific-review-reviewer">{en ? "Final sign-off note" : "یادداشت تأیید نهایی"}<textarea value={signOffNote} onChange={event => setSignOffNote(event.target.value)} rows={2} /></label>
          <button type="button" disabled={!isReviewReady(record) || !signOffNote.trim()} onClick={() => act(() => approveScientificReview(record, reviewer, new Date().toISOString(), makeId("approve"), signOffNote))}>{en ? "Approve this reviewed revision" : "تأیید این نسخه بازبینی‌شده"}</button>
          <small>{en ? unresolved.length + " unresolved findings block approval." : unresolved.length + " یافته رفع‌نشده مانع تأیید نهایی است."}</small>
        </section>}
        {record.status === "revision-requested" && record.issues.some(issue => !issue.resolved) && <section className="scientific-review-section">
          <h4>{en ? "Resolve findings before resubmission" : "رفع یافته‌ها پیش از ارسال دوباره"}</h4>
          {record.issues.filter(issue => !issue.resolved).map(issue => <article className="scientific-review-issue" key={issue.id}>
            <b>{issue.severity.toUpperCase()} · {en ? dimensionLabels[issue.dimension].en : dimensionLabels[issue.dimension].fa}</b>
            <p>{issue.description}</p>
            <input aria-label={en ? "Resolution note" : "یادداشت رفع ایراد"} value={resolutionNote} onChange={event => setResolutionNote(event.target.value)} />
            <button type="button" disabled={!resolutionNote.trim() || !reviewer.trim()} onClick={() => { act(() => resolveReviewIssue(record, issue.id, reviewer, new Date().toISOString(), makeId("resolve"), resolutionNote)); setResolutionNote(""); }}>{en ? "Record resolution" : "ثبت رفع ایراد"}</button>
          </article>)}
        </section>}
        {record.status === "approved" && <section className="scientific-review-section">
          <h4>{en ? "Approved revision" : "نسخه تأییدشده"}</h4>
          <p>{en ? "Approval applies only to revision " + record.approvedRevision + " and does not automatically approve later edits." : "تأیید فقط برای نسخه " + record.approvedRevision + " معتبر است و نسخه‌های بعدی را خودکار تأیید نمی‌کند."}</p>
          <label>{en ? "Change summary for the next revision" : "خلاصه تغییرات نسخه بعد"}<input value={revisionNote} onChange={event => setRevisionNote(event.target.value)} /></label>
          <button type="button" className="secondary" disabled={!revisionNote.trim()} onClick={() => act(() => beginNewScientificRevision(record, "editor", new Date().toISOString(), makeId("new-revision"), revisionNote))}>{en ? "Create a new draft revision" : "ایجاد پیش‌نویس نسخه جدید"}</button>
        </section>}
        {record.events.length > 0 && <section className="scientific-review-section"><h4>{en ? "Audit history" : "تاریخچه ممیزی"}</h4><ol>{[...record.events].reverse().map(item => <li key={item.id}><b>{item.type}</b><span>{item.actor} · {new Date(item.at).toLocaleString(en ? "en-US" : "fa-IR")}</span>{item.note && <p>{item.note}</p>}</li>)}</ol></section>}
        {message && <p role="status" className="scientific-review-message">{message}</p>}
        <small>{en ? "Stored under " + SCIENTIFIC_REVIEW_STORAGE_KEY + ". Scientific review records are local and are not included in progress backups." : "ذخیره در کلید " + SCIENTIFIC_REVIEW_STORAGE_KEY + "؛ رکورد بازبینی علمی محلی است و در فایل پشتیبان پیشرفت قرار نمی‌گیرد."}</small>
      </div>
    </div>
  </section>;
}
