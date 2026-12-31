import { useMemo } from "react";
import { useI18n } from "../i18n";
import { buildScientificAuditReports, extractScientificAuditCandidates, extractScientificAuditLanguageGaps } from "../scientificContentAudit";
import { authoredLessonContent } from "../lessons/authoredLessonInventory";

export function ScientificContentAuditPanel() {
  const { locale } = useI18n();
  const en = locale === "en";
  const candidates = useMemo(() => extractScientificAuditCandidates(), []);
  const reports = useMemo(() => buildScientificAuditReports(candidates), [candidates]);
  const total = reports.reduce((sum, report) => sum + report.candidateCount, 0);
  const populated = reports.filter((report) => report.candidateCount > 0).length;
  const gapTotal = reports.reduce((sum, report) => sum + report.possibleBilingualGapCount, 0);
  const flaggedTotal = reports.reduce((sum, report) => sum + report.flaggedCandidateCount, 0);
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
    </div>
    <div className="scientific-review-warning" role="note">{en
      ? "Automated extraction does not determine factual accuracy, source support, mechanism validity, numerical correctness, or translation equivalence. No candidate is auto-approved."
      : "استخراج خودکار، درستی علمی، پشتیبانی منبع، اعتبار مکانیسم، صحت عددی یا هم‌ارزی ترجمه را تعیین نمی‌کند. هیچ نامزدی خودکار تأیید نمی‌شود."}</div>
    <div className="scientific-review-issues">
      {reports.map((report) => {
        const rows = candidates.filter((candidate) => candidate.lessonId === report.lessonId && candidate.lessonRevision === report.revision);
        return <details className="scientific-review-issue" key={report.lessonId}>
          <summary><b>{report.titleFa} · {report.lessonId}</b> — {report.titleEn} · {report.candidateCount} {en ? "candidates" : "نامزد"}</summary>
          <p><small>{en ? "Exact content revision" : "نسخه دقیق محتوا"}: {report.revision}</small></p>
          <p>{en ? "Possible bilingual gaps" : "شکاف‌های احتمالی دوزبانگی"}: {report.possibleBilingualGapCount}</p>
          {extractScientificAuditLanguageGaps(authoredLessonContent.find((item) => item.lessonId === report.lessonId)?.content, report.lessonId, report.revision).map((gap) => <article className="scientific-review-issue" key={gap.sourcePath + gap.missingLanguage}>
            <b>{gap.sourcePath} · {gap.missingLanguage}</b><p>{gap.availableText}</p><small>{gap.note}</small>
          </article>)}
          {rows.map((candidate) => <article className="scientific-review-issue" key={candidate.candidateId}>
            <b>{candidate.kind} · {candidate.sourcePath}</b>
            {candidate.triageFlags.length > 0 && <small>{en ? "Triage flags" : "نشانگرهای بررسی"}: {candidate.triageFlags.join(" · ")}</small>}
            <p>{candidate.textFa}</p>
            <p dir="ltr">{candidate.textEn}</p>
            <small>{en ? "Pending human review · candidate only" : "در انتظار بررسی انسانی · صرفاً نامزد"}</small>
          </article>)}
        </details>;
      })}
    </div>
    <small>{en
      ? "Lexical flags only prioritize review of quantitative, causal, absolute-scope, and mechanistic wording; they are not scientific error detectors. Review dimensions: factual accuracy, source support, scope and qualifications, mechanistic accuracy, quantitative precision, Persian/English equivalence, and pedagogical simplification."
      : "نشانگرهای واژگانی فقط اولویت بررسی عبارت‌های کمی، علّی، مطلق و مکانیسمی را بالا می‌برند و آشکارساز خطای علمی نیستند. ابعاد بررسی: درستی واقعیت، پشتیبانی منبع، دامنه و قیود ادعا، دقت مکانیسم، دقت کمی، هم‌ارزی فارسی/انگلیسی و ساده‌سازی آموزشی."}</small>
  </section>;
}
