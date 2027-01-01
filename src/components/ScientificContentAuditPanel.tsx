import { useMemo, useState, type FormEvent } from "react";
import { useI18n } from "../i18n";
import { authoredLessonContent, buildLessonProvenanceCoverage } from "../lessons/authoredLessonInventory";
import {
  buildScientificAuditLessonExport, buildScientificAuditReports, extractScientificAuditCandidates, extractScientificAuditLanguageGaps,
  type AuditDimension, type AuditTriageFlag,
} from "../scientificContentAudit";
import {
  appendScientificAuditReview, buildScientificAuditReviewConsensus, loadScientificAuditReviews, saveScientificAuditReviews,
  type ScientificAuditReviewStatus, type ScientificAuditReviewConsensus, type ScientificAuditReviewConsensusOutcome,
} from "../scientificAuditReview";
import { loadScientificProvenanceLedger, saveScientificProvenanceLedger, type ScientificProvenanceLedger } from "../scientificProvenance";
import { createPendingClaimFromAuditCandidate } from "../scientificAuditClaimBridge";

const dimensions: { id: AuditDimension; fa: string; en: string }[] = [
  { id: "factual_accuracy", fa: "ممیزی · درستی علمی", en: "Factual accuracy" },
  { id: "source_support", fa: "ممیزی · پشتیبانی منبع", en: "Source support" },
  { id: "scope_qualification", fa: "ممیزی · دامنه و قیود", en: "Scope and qualifications" },
  { id: "mechanistic_accuracy", fa: "ممیزی · دقت مکانیسم", en: "Mechanistic accuracy" },
  { id: "quantitative_precision", fa: "ممیزی · دقت کمی و عددی", en: "Quantitative precision" },
  { id: "bilingual_equivalence", fa: "ممیزی · هم‌ارزی فارسی و انگلیسی", en: "Persian/English equivalence" },
  { id: "pedagogical_simplification", fa: "ممیزی · خطر ساده‌سازی آموزشی", en: "Pedagogical simplification risk" },
];
const triageFlagLabel = (flag: AuditTriageFlag, en: boolean) => ({
  quantitative: en ? "Quantitative wording" : "عبارت کمی",
  causal_language: en ? "Causal wording" : "عبارت علّی",
  absolute_scope: en ? "Absolute-scope wording" : "تعمیم مطلق",
  mechanistic_language: en ? "Mechanistic wording" : "عبارت مکانیسمی",
  compound_passage: en ? "Compound passage · consider atomic splitting" : "متن چندجمله‌ای · تفکیک به ادعاهای اتمی",
})[flag];
const reviewStatuses: { id: ScientificAuditReviewStatus; fa: string; en: string }[] = [
  { id: "reviewed", fa: "بررسی کامل شد", en: "Reviewed" },
  { id: "needs_revision", fa: "نیازمند اصلاح", en: "Needs revision" },
  { id: "not_a_claim", fa: "ادعای علمی مستقل نیست", en: "Not an independent claim" },
];
const makeReviewId = () => "audit-review-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
const reviewStatusLabel = (status: ScientificAuditReviewStatus, en: boolean) => reviewStatuses.find((item) => item.id === status)?.[en ? "en" : "fa"] ?? status;
const consensusLabel = (outcome: ScientificAuditReviewConsensusOutcome, en: boolean) => ({ single_reviewer: en ? "Single reviewer" : "یک بازبین", unanimous: en ? "Unanimous latest outcomes" : "نتایج اخیر هم‌سو", divergent: en ? "Divergent latest outcomes" : "نتایج اخیر متفاوت" })[outcome];

export function ScientificContentAuditPanel() {
  const { locale } = useI18n();
  const en = locale === "en";
  const candidates = useMemo(() => extractScientificAuditCandidates(), []);
  const reports = useMemo(() => buildScientificAuditReports(candidates), [candidates]);
  const loadedReviews = useMemo(() => typeof window === "undefined" ? [] : loadScientificAuditReviews(window.localStorage), []);
  const [reviews, setReviews] = useState(loadedReviews ?? []);
  const [storageValid] = useState(loadedReviews !== null);
  const [provenanceLedger, setProvenanceLedger] = useState<ScientificProvenanceLedger | null>(() => typeof window === "undefined" ? null : loadScientificProvenanceLedger(window.localStorage));
  const provenanceLedgerValid = provenanceLedger !== null;
  const provenanceCoverage = useMemo(() => buildLessonProvenanceCoverage(provenanceLedger?.claims ?? []), [provenanceLedger]);
  const [selectedCandidateId, setSelectedCandidateId] = useState(candidates[0]?.candidateId ?? "");
  const [reviewStatus, setReviewStatus] = useState<ScientificAuditReviewStatus>("reviewed");
  const [reviewer, setReviewer] = useState("");
  const [rationale, setRationale] = useState("");
  const [linkedClaimId, setLinkedClaimId] = useState("");
  const [reviewedDimensions, setReviewedDimensions] = useState<AuditDimension[]>([]);
  const [message, setMessage] = useState("");
  const total = reports.reduce((sum, report) => sum + report.candidateCount, 0);
  const populated = reports.filter((report) => report.candidateCount > 0).length;
  const gapTotal = reports.reduce((sum, report) => sum + report.possibleBilingualGapCount, 0);
  const flaggedTotal = reports.reduce((sum, report) => sum + report.flaggedCandidateCount, 0);
  const selectedCandidate = candidates.find((candidate) => candidate.candidateId === selectedCandidateId);
  const consensusSummaries = useMemo(() => buildScientificAuditReviewConsensus(reviews), [reviews]);
  const consensusByCandidate = useMemo(() => new Map<string, ScientificAuditReviewConsensus>(consensusSummaries.map((summary) => [summary.candidateId, summary])), [consensusSummaries]);
  const latestReviewByCandidate = useMemo(() => {
    const latest = new Map<string, (typeof reviews)[number]>();
    for (const review of reviews) latest.set(review.candidateId, review);
    return latest;
  }, [reviews]);
  const exportLesson = (lessonId: string) => {
    const report = buildScientificAuditLessonExport(lessonId, candidates, reviews, undefined, provenanceLedger ?? undefined);
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeLessonId = lessonId.replace(/[^a-z0-9-]/gi, "-");
    link.href = url;
    link.download = "bioacademy-scientific-audit-" + safeLessonId + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const handleReview = (event: FormEvent) => {
    event.preventDefault();
    if (!storageValid || !selectedCandidate) return;
    try {
      const claimId = linkedClaimId.trim();
      if (claimId) {
        const provenance = loadScientificProvenanceLedger(window.localStorage);
        const linkedClaim = provenance?.claims.find((claim) => claim.claimId === claimId);
        if (!linkedClaim || linkedClaim.lessonId !== selectedCandidate.lessonId
          || linkedClaim.lessonRevision !== selectedCandidate.lessonRevision) {
          setMessage(en ? "The linked provenance claim must exist for this exact lesson revision." : "ادعای پیوندشده باید در دفتر منابع و برای همین نسخه دقیق درس وجود داشته باشد.");
          return;
        }
      }
      const next = appendScientificAuditReview(reviews, selectedCandidate, {
        reviewId: makeReviewId(), status: reviewStatus, reviewer, reviewedAt: new Date().toISOString(),
        rationale, reviewedDimensions, linkedClaimId: claimId || null,
      });
      if (!saveScientificAuditReviews(window.localStorage, next)) {
        setMessage(en ? "Local save failed; the previous ledger was preserved." : "ذخیره محلی ناموفق بود؛ دفتر قبلی حفظ شد.");
        return;
      }
      setReviews(next);
      setRationale("");
      setLinkedClaimId("");
      setReviewedDimensions([]);
      setMessage(en ? "Review event appended locally and included in progress backup." : "رویداد بررسی به‌صورت محلی ثبت شد و در پشتیبان پیشرفت قرار می‌گیرد.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : (en ? "Review could not be saved." : "ثبت بررسی ممکن نشد."));
    }
  };
  return <section className="scientific-review-section scientific-content-audit" aria-labelledby="scientific-content-audit-title">
    <h4 id="scientific-content-audit-title">{en ? "1. Scientific content audit queue" : "۱. صف ممیزی محتوای علمی"}</h4>
    <p>{en
      ? "A deterministic scan of authored bilingual instructional text. Every row is a review candidate, not a verified scientific claim."
      : "اسکن قطعی متن‌های آموزشی دوزبانه تألیف‌شده. هر ردیف فقط نامزد بررسی است، نه ادعای علمی راستی‌آزمایی‌شده."}</p>
    <div className="scientific-review-summary">
      <article><b>{reports.length}</b><span>{en ? "Authored lessons" : "درس تألیف‌شده"}</span></article>
      <article><b>{populated}</b><span>{en ? "With candidates" : "دارای نامزد بررسی"}</span></article>
      <article><b>{total}</b><span>{en ? "Pending candidates" : "نامزد در انتظار بررسی"}</span></article>
      <article><b>{gapTotal}</b><span>{en ? "Possible language gaps" : "ناهم‌ترازی احتمالی زبان"}</span></article>
      <article><b>{flaggedTotal}</b><span>{en ? "Lexically flagged" : "دارای نشانگر واژگانی"}</span></article>
      <article><b>{reviews.length}</b><span>{en ? "Human review events" : "رویداد بررسی انسانی"}</span></article>
    </div>
    <div className="scientific-review-warning" role="note">{en
      ? "Automated extraction does not determine factual accuracy, source support, mechanism validity, numerical correctness, or translation equivalence. No candidate is auto-approved."
      : "استخراج خودکار، درستی علمی، پشتیبانی منبع، اعتبار مکانیسم، صحت عددی یا هم‌ارزی ترجمه را تعیین نمی‌کند. هیچ نامزدی خودکار تأیید نمی‌شود."}</div>
    <div className="scientific-review-issues">
      {reports.map((report) => {
        const rows = candidates.filter((candidate) => candidate.lessonId === report.lessonId && candidate.lessonRevision === report.revision);
        const gaps = extractScientificAuditLanguageGaps(authoredLessonContent.find((item) => item.lessonId === report.lessonId)?.content, report.lessonId, report.revision);
        const coverage = provenanceCoverage.find((item) => item.lessonId === report.lessonId);
        return <details className="scientific-review-issue" key={report.lessonId}>
          <summary><b>{report.titleFa} · {report.lessonId}</b> — {report.titleEn} · {report.candidateCount} {en ? "candidates" : "نامزد"}</summary>
          <p><small>{en ? "Exact content revision" : "نسخه دقیق محتوا"}: {report.revision}</small></p>
          <button type="button" disabled={!storageValid || !provenanceLedgerValid} onClick={() => exportLesson(report.lessonId)}>{en ? "Export lesson audit JSON" : "خروجی JSON گزارش ممیزی درس"}</button>
          <p>{en ? "Possible bilingual gaps" : "شکاف‌های احتمالی دوزبانگی"}: {report.possibleBilingualGapCount} · {en ? "Lexically flagged candidates" : "نامزدهای دارای نشانگر"}: {report.flaggedCandidateCount}</p>
          <p>{en ? "Provenance claims" : "ادعاهای دفتر منابع"}: {coverage?.claimCount ?? 0} · {en ? "Linked" : "دارای منبع"}: {coverage?.linkedClaimCount ?? 0} · {en ? "Pending" : "در انتظار"}: {coverage?.pendingClaimCount ?? 0} · {en ? "Supported on current revision" : "پشتیبانی‌شده در نسخه جاری"}: {coverage?.supportedClaimCount ?? 0} · {en ? "Stale / revision mismatch" : "منسوخ / عدم تطابق نسخه"}: {coverage?.staleClaimCount ?? 0}</p>
          {gaps.map((gap) => <article className="scientific-review-issue" key={gap.sourcePath + gap.missingLanguage}>
            <b>{gap.sourcePath} · {gap.missingLanguage}</b><p>{gap.availableText}</p><small>{gap.note}</small>
          </article>)}
          {rows.map((candidate) => {
            const prior = latestReviewByCandidate.get(candidate.candidateId);
            const linkedClaim = provenanceLedger?.claims.find((claim) => claim.claimId === "audit-candidate-" + candidate.candidateId);
            return <article className="scientific-review-issue" key={candidate.candidateId}>
              <b>{candidate.kind} · {candidate.sourcePath}</b>
              {candidate.triageFlags.length > 0 && <small>{en ? "Triage flags" : "نشانگرهای بررسی"}: {candidate.triageFlags.map((flag) => triageFlagLabel(flag, en)).join(" · ")}</small>}
              <p>{candidate.textFa}</p>
              <p dir="ltr">{candidate.textEn}</p>
              <small>{prior ? (en ? "Latest human status" : "آخرین وضعیت انسانی") + ": " + reviewStatusLabel(prior.status, en) : (en ? "Pending human review · candidate only" : "در انتظار بررسی انسانی · صرفاً نامزد")}</small>
              {linkedClaim && <small>{en?"Provenance claim":"ادعای دفتر منابع"}: {linkedClaim.claimId} · {en?"status":"وضعیت"}: {linkedClaim.assessment} · {linkedClaim.links.length} {en?"source links":"پیوند منبع"}</small>}
              <button type="button" disabled={!provenanceLedgerValid || !selectedCandidate || selectedCandidate.candidateId!==candidate.candidateId || !reviewer.trim() || !!linkedClaim} onClick={()=>{try{const result=createPendingClaimFromAuditCandidate(provenanceLedger!,candidate,reviewer,new Date().toISOString());if(!saveScientificProvenanceLedger(result.ledger,window.localStorage))throw new Error("Could not save the provenance ledger; the previous record was preserved.");setProvenanceLedger(result.ledger);setLinkedClaimId(result.claimId);setMessage(en?"Created a pending provenance claim for this exact lesson revision. No source support or scientific approval was inferred.":"ادعای در انتظار بررسی برای همین نسخه دقیق درس ساخته شد؛ هیچ منبع یا تأیید علمی به‌صورت خودکار ثبت نشد.");}catch(error){setMessage(error instanceof Error?error.message:(en?"Could not create claim.":"ساخت ادعا ناموفق بود."));}}}>{en?"Create pending provenance claim":"ساخت ادعای در انتظار بررسی در دفتر منابع"}</button>
              {consensusByCandidate.get(candidate.candidateId) && <small>{consensusByCandidate.get(candidate.candidateId)!.distinctReviewers} {en ? "distinct self-declared reviewers" : "بازبین خوداظهاری متمایز"} · {consensusLabel(consensusByCandidate.get(candidate.candidateId)!.outcome, en)}</small>}
            </article>;
          })}
        </details>;
      })}
    </div>
    <small>{en
      ? "Lexical flags only prioritize review of quantitative, causal, absolute-scope, and mechanistic wording; they are not scientific error detectors. Review dimensions cover accuracy, sources, scope, mechanism, quantitative precision, bilingual equivalence, and pedagogical simplification."
      : "نشانگرهای واژگانی فقط اولویت بررسی عبارت‌های کمی، علّی، مطلق و مکانیسمی را بالا می‌برند و آشکارساز خطای علمی نیستند. ابعاد بررسی شامل درستی، منابع، دامنه، مکانیسم، دقت کمی، هم‌ارزی دوزبانه و ساده‌سازی آموزشی است."}</small>

    <section className="scientific-review-section">
      <h4>{en ? "2. Append a human review event" : "۲. ثبت رویداد بررسی انسانی"}</h4>
      {!provenanceLedgerValid && <p role="alert">{en ? "The scientific provenance ledger is malformed. Export and claim linking are disabled to avoid an incomplete report." : "دفتر منابع علمی نامعتبر است؛ برای جلوگیری از گزارش ناقص، خروجی و پیوند ادعا غیرفعال شده است."}</p>}
      {!storageValid && <p role="alert">{en ? "The stored review ledger is malformed. Editing is disabled to protect existing data." : "دفتر بررسی ذخیره‌شده نامعتبر است؛ برای حفاظت از داده‌ها ویرایش غیرفعال شده است."}</p>}
      <form className="scientific-review-form" onSubmit={handleReview}>
        <label>{en ? "Candidate to review" : "نامزد مورد بررسی"}
          <select required value={selectedCandidateId} onChange={(event) => setSelectedCandidateId(event.target.value)}>
            {candidates.map((candidate) => <option key={candidate.candidateId} value={candidate.candidateId}>{candidate.lessonId} · {candidate.sourcePath}</option>)}
          </select>
        </label>
        {selectedCandidate && <div className="scientific-review-issue">
          <b>{selectedCandidate.lessonId} · {selectedCandidate.sourcePath}</b>
          <p>{selectedCandidate.textFa}</p><p dir="ltr">{selectedCandidate.textEn}</p>
          <small>{en ? "Candidate revision" : "نسخه نامزد"}: {selectedCandidate.lessonRevision}</small>
        </div>}
        <label>{en ? "Review outcome" : "نتیجه بررسی"}
          <select value={reviewStatus} onChange={(event) => setReviewStatus(event.target.value as ScientificAuditReviewStatus)}>
            {reviewStatuses.map((status) => <option key={status.id} value={status.id}>{en ? status.en : status.fa}</option>)}
          </select>
        </label>
        <label>{en ? "Reviewer reference / name (self-declared)" : "نام یا شناسه بازبین (خوداظهاری)"}
          <input required value={reviewer} onChange={(event) => setReviewer(event.target.value)} />
        </label>
        <fieldset>
          <legend>{en ? "Dimensions actually reviewed" : "ابعادی که واقعاً بررسی شده‌اند"}</legend>
          {dimensions.map((dimension) => <label key={dimension.id}>
            <input type="checkbox" checked={reviewedDimensions.includes(dimension.id)} onChange={(event) => setReviewedDimensions((current) => event.target.checked ? [...current, dimension.id] : current.filter((item) => item !== dimension.id))} />
            {en ? dimension.en : dimension.fa}
          </label>)}
          <small>{en ? "A Reviewed outcome requires all seven dimensions. A Needs revision outcome requires at least one." : "نتیجه «بررسی کامل شد» به هر هفت بُعد نیاز دارد؛ «نیازمند اصلاح» دست‌کم یک بُعد می‌خواهد."}</small>
        </fieldset>
        <label>{en ? "Optional linked provenance claim ID" : "شناسه ادعای پیوندشده در دفتر منابع (اختیاری)"}
          <input value={linkedClaimId} onChange={(event) => setLinkedClaimId(event.target.value)} />
          <small>{en ? "If supplied, it must match this exact lesson revision. This link never changes the claim assessment." : "در صورت ورود، باید با همین نسخه دقیق درس منطبق باشد؛ این پیوند وضعیت ارزیابی ادعا را تغییر نمی‌دهد."}</small>
        </label>
        <label>{en ? "Evidence-based rationale / limitations" : "استدلال مبتنی بر شواهد و محدودیت‌ها"}
          <textarea required value={rationale} onChange={(event) => setRationale(event.target.value)} rows={4} />
        </label>
        <button type="submit" disabled={!storageValid || !selectedCandidate || !reviewer.trim() || !rationale.trim()}>{en ? "Append review event locally" : "ثبت رویداد بررسی به‌صورت محلی"}</button>
      </form>
      {message && <p role="status" className="scientific-review-message">{message}</p>}
      <small>{en ? "Agreement is descriptive only and uses the latest self-declared reviewer outcome. It is not an inter-rater reliability statistic." : "هم‌سویی فقط توصیفی است و بر اساس آخرین نتیجه بازبینان خوداظهاری محاسبه می‌شود؛ این شاخص، آمار اعتبار بین‌ارزیاب نیست."}</small>
      <div className="scientific-review-issues">
        {[...reviews].slice(-10).reverse().map((review) => <article className="scientific-review-issue" key={review.reviewId}>
          <b>{reviewStatusLabel(review.status, en)} · {review.lessonId} · {review.reviewer}</b>
          <p>{review.rationale}</p>
          {review.linkedClaimId && <small>{en ? "Linked provenance claim" : "ادعای پیوندشده"}: {review.linkedClaimId}</small>}
          <small>{review.reviewedAt} · {review.reviewedDimensions.length}/7 {en ? "dimensions" : "بُعد بررسی‌شده"}</small>
        </article>)}
      </div>
    </section>
  </section>;
}
