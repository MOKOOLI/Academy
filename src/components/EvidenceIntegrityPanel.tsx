import { useState } from "react";
import { useI18n } from "../i18n";
import { auditLearningEvidenceIntegrity } from "../evidenceIntegrityAudit";
import { LEARNING_EVIDENCE_KEY } from "../learningEvidenceStore";
import { MULTI_RATER_REVIEW_KEY } from "../multiRaterReasoningReview";
import { REASONING_ADJUDICATION_KEY } from "../reasoningAdjudication";

type AuditState = ReturnType<typeof readAudit>;
function readArray(key: string): unknown[] {
  const raw = window.localStorage.getItem(key);
  if (raw === null) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("A local evidence ledger is not an array.");
  return parsed;
}
function readAudit() {
  try {
    if (typeof window === "undefined") return { report: null, error: "" };
    const report = auditLearningEvidenceIntegrity(
      readArray(LEARNING_EVIDENCE_KEY),
      readArray(MULTI_RATER_REVIEW_KEY),
      readArray(REASONING_ADJUDICATION_KEY)
    );
    return { report, error: "" };
  } catch (error) {
    return { report: null, error: error instanceof Error ? error.message : "Local evidence audit is unavailable." };
  }
}
const label = (code: string, en: boolean) => {
  const labels: Record<string, [string, string]> = {
    REVIEW_SCORE_MISMATCH: ["عدم تطابق نمره با محاسبه معیارها", "Stored score differs from rubric recomputation"],
    MISSING_CRITERION_PROVENANCE: ["ارجاع دقیق یک یا چند معیار ثبت نشده", "Exact provenance is missing for one or more criteria"],
    ORPHAN_INDEPENDENT_REVIEW: ["ارزیابی مستقل بدون رویداد یادگیری", "Independent review has no matching learning event"],
    ORPHAN_ADJUDICATION: ["تصمیم داوری بدون رویداد یادگیری", "Adjudication has no matching learning event"],
    ADJUDICATION_REVIEW_REFERENCE_MISSING: ["ارجاع یکی از ارزیابی‌های مبنای داوری پیدا نشد", "A compared review reference is missing"],
    ADJUDICATOR_IDENTITY_COLLISION: ["داور در میان ارزیاب‌های مقایسه‌شده نیز حضور دارد", "Adjudicator also appears among the compared reviewers"],
    REVIEWER_IDENTITY_COLLISION: ["هویت ارزیاب مستقل با ارزیاب نخست یکسان است", "Independent reviewer matches the original reviewer"],
    INDEPENDENT_REVIEW_RUBRIC_MISMATCH: ["نسخه روبریک ارزیابی مستقل با سند اصلی تطبیق ندارد", "Independent review rubric does not match the source event"],
    INDEPENDENT_REVIEW_CRITERIA_MISMATCH: ["معیارها یا وزن‌های ارزیابی مستقل متفاوت‌اند", "Independent review criteria or weights differ"],
    REVIEW_PRECEDES_ATTEMPT: ["زمان ارزیابی پیش از زمان پاسخ است", "Review timestamp predates the learner attempt"],
    ADJUDICATION_PRECEDES_REVIEW: ["زمان داوری پیش از ارزیابی‌های مبناست", "Adjudication predates one or more compared reviews"],
    ADJUDICATION_CRITERIA_INCOMPLETE: ["تصمیم نهایی همه معیارها را پوشش نمی‌دهد", "Resolved decision omits one or more criteria"],
    ADJUDICATION_RUBRIC_MISMATCH: ["نسخه روبریک داوری با ارزیابی‌های مبنا همخوان نیست", "Adjudication rubric differs from the compared reviews"],
    ADJUDICATION_CRITERIA_SCALE_MISMATCH: ["مقیاس نمره‌دهی معیار در داوری با روبریک مبنا متفاوت است", "Adjudication criterion scale differs from the source rubric"],
    DUPLICATE_SOURCE_REFERENCE: ["ارجاع منبع تکراری است", "Duplicate provenance reference"],
    INVALID_INDEPENDENT_REVIEW: ["ساختار یک ارزیابی مستقل نامعتبر است", "Independent review failed structural validation"],
    INVALID_ADJUDICATION: ["ساختار یک رکورد داوری نامعتبر است", "Adjudication record failed structural validation"],
    DUPLICATE_INDEPENDENT_REVIEW: ["ارزیابی مستقل تکراری است", "Duplicate independent review"]
  };
  return labels[code]?.[en ? 1 : 0] ?? code;
};

export function EvidenceIntegrityPanel() {
  const { locale } = useI18n();
  const en = locale === "en";
  const [state, setState] = useState<AuditState>(readAudit);
  const report = state.report;
  return <section className="command-panel evidence-integrity-panel">
    <header>
      <div><small>LOCAL · READ-ONLY · CROSS-LEDGER</small>
        <h3>{en ? "Evidence integrity audit" : "ممیزی یکپارچگی شواهد"}</h3>
      </div>
      <button type="button" onClick={() => setState(readAudit())}>{en ? "Run audit" : "اجرای ممیزی"}</button>
    </header>
    {state.error ? <p className="command-empty" role="alert">{en ? "Audit unavailable: " : "ممیزی در دسترس نیست: "}{state.error}</p>
      : report ? <>
        <div className="command-metrics">
          <article><small>{en ? "Valid events" : "رویداد معتبر"}</small><b>{report.validEventCount}</b></article>
          <article><small>{en ? "Independent reviews" : "ارزیابی مستقل"}</small><b>{report.independentReviewCount}</b></article>
          <article><small>{en ? "Adjudications" : "تصمیم داوری"}</small><b>{report.adjudicationCount}</b></article>
          <article><small>{en ? "Content revisions" : "نسخه‌های محتوا"}</small><b>{report.revisionLineage.length}</b></article>
          <article><small>{en ? "Lessons with multiple revisions" : "درس‌های چندنسخه‌ای"}</small><b>{report.lessonRevisionGroups.filter(group => group.revisionCount > 1).length}</b></article>
          <article><small>{en ? "Findings" : "یافته‌ها"}</small><b>{report.findings.length}</b></article>
        </div>
        {report.lessonRevisionGroups.some(group => group.revisionCount > 1) &&
          <p className="daily-plan-note">{en
            ? "Historical evidence is partitioned by exact lesson revision. Counts are grouped for navigation only; scores and mastery states are never pooled across revisions."
            : "شواهد تاریخی بر اساس نسخه دقیق درس جدا شده‌اند. گروه‌بندی فقط برای مرور تاریخچه است؛ نمره‌ها و وضعیت تسلط میان نسخه‌ها با هم تجمیع نمی‌شوند."}</p>}
        {report.revisionCohorts.length > 0 && <div className="command-list">
          {report.revisionCohorts.map(cohort =>
            <article key={cohort.lessonId + ":" + cohort.lessonRevision}>
              <span>
                <b>{cohort.lessonId} · {cohort.lessonRevision}</b>
                <small>{en
                  ? `${cohort.eventCount} events · ${cohort.distinctSessions} sessions · ${cohort.distinctItems} item versions`
                  : `${cohort.eventCount} رویداد · ${cohort.distinctSessions} نشست · ${cohort.distinctItems} نسخهٔ آیتم`}</small>
                <small>{en
                  ? `${cohort.scoredEventCount} scored · ${cohort.unscoredEventCount} unscored · ${cohort.invalidatedEventCount} invalidated · ${cohort.supersededEventCount} superseded`
                  : `${cohort.scoredEventCount} نمره‌دار · ${cohort.unscoredEventCount} بدون نمره · ${cohort.invalidatedEventCount} بی‌اعتبار · ${cohort.supersededEventCount} جایگزین‌شده`}</small>
                <small>{en
                  ? `${cohort.distinctDimensions} dimensions · ${cohort.distinctModes} modes · ${cohort.transferEventCount} transfer attempts`
                  : `${cohort.distinctDimensions} بُعد · ${cohort.distinctModes} شیوه · ${cohort.transferEventCount} تلاش انتقالی`}</small>
                <small>{en
                  ? `Observed: ${cohort.firstAttemptAt} → ${cohort.lastAttemptAt}`
                  : `بازهٔ مشاهده: ${cohort.firstAttemptAt} ← ${cohort.lastAttemptAt}`}</small>
              </span>
            </article>)}
        </div>}
        <small className="daily-plan-note">{en
          ? "Cohort profiles describe record coverage only. They do not compare scores, establish semantic equivalence, or prove learning gains."
          : "نمایهٔ هر گروه فقط پوشش رکوردها را توصیف می‌کند؛ نمره‌ها را مقایسه نمی‌کند، هم‌ارزی معنایی را ثابت نمی‌کند و نشان‌دهندهٔ میزان پیشرفت یادگیری نیست."}</small>
        {report.structurallyClean
          ? <p className="command-empty" role="status">{en ? "No structural inconsistencies were found in the inspected local records. This is not a scientific-validity or reviewer-authentication verdict." : "در رکوردهای محلی بررسی‌شده ناسازگاری ساختاری پیدا نشد؛ این نتیجه تأیید علمی محتوا یا احراز هویت ارزیاب نیست."}</p>
          : <div className="command-list">{report.findings.slice(0, 6).map((finding, index) =>
            <article key={finding.code + ":" + (finding.eventId ?? finding.recordId ?? index)}>
              <span><b>{label(finding.code, en)}</b>
                <small>{finding.eventId ?? finding.recordId ?? (en ? "Ledger" : "دفتر شواهد")}</small>
              </span>
              <i>{finding.severity === "error" ? (en ? "Error" : "خطا") : (en ? "Warning" : "هشدار")}</i>
            </article>)}</div>}
        <small className="daily-plan-note">{en
          ? `${report.rejectedEventCount} rejected events · ${report.rejectedIndependentReviewCount} rejected reviews · ${report.rejectedAdjudicationCount} rejected adjudications. No records were changed.`
          : `${report.rejectedEventCount} رویداد ردشده · ${report.rejectedIndependentReviewCount} ارزیابی ردشده · ${report.rejectedAdjudicationCount} داوری ردشده. هیچ رکوردی تغییر نکرد.`}</small>
      </> : null}
  </section>;
}
