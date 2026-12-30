import { useI18n } from "../i18n";
import type { DeepLessonExtension } from "../lessons/deepLessonExtensions";

export function DeepLessonExtensionView({ lesson }: { lesson: DeepLessonExtension }) {
  const { locale } = useI18n();
  const en = locale === "en";
  const select = (fa: string, english: string) => en ? english : fa;
  return <section className="deep-lesson-extension" aria-label={select("محتوای تکمیلی عمیق","Deep lesson extensions")}>
    <header className="deep-extension-heading">
      <small>DEEP CONTENT · MECHANISMS · APPLICATION</small>
      <h6>{select("واژگان، معادلات و تحلیل عمیق","Vocabulary, equations, and deeper analysis")}</h6>
      <p>{select("این بخش برای فهم رابطه میان مفهوم، سازوکار و کاربرد طراحی شده است؛ نه حفظ فرمول‌ها.","Connect concepts, mechanisms, and applications rather than memorizing formulas.")}</p>
    </header>

    <section className="deep-extension-block">
      <h6>{select("واژگان تخصصی","Scientific glossary")}</h6>
      <div className="deep-extension-grid">
        {lesson.glossary.map((term) => <article className="deep-extension-card" key={term.termEn}>
          <b>{select(term.termFa, term.termEn)}</b>
          <small>{select(term.termEn, term.termFa)}</small>
          <p>{select(term.definitionFa, term.definitionEn)}</p>
        </article>)}
      </div>
    </section>

    <section className="deep-extension-block">
      <h6>{select("معادلات و فرض‌های کاربرد","Equations and assumptions")}</h6>
      <div className="deep-extension-grid">
        {lesson.equations.map((equation) => <article className="deep-extension-card deep-equation-card" key={equation.formula}>
          <b>{select(equation.labelFa, equation.labelEn)}</b>
          <code dir="ltr">{equation.formula}</code>
          <p>{select(equation.interpretationFa, equation.interpretationEn)}</p>
          <small>{select("فرض‌ها و محدودیت‌ها: ","Assumptions and limits: ")}{select(equation.assumptionsFa, equation.assumptionsEn)}</small>
        </article>)}
      </div>
    </section>

    <section className="deep-extension-block">
      <h6>{select("مکانیسم‌های مرحله‌به‌مرحله","Stepwise mechanisms")}</h6>
      {lesson.mechanisms.map((mechanism) => <article className="deep-extension-card deep-mechanism" key={mechanism.titleEn}>
        <b>{select(mechanism.titleFa, mechanism.titleEn)}</b>
        <ol>{(en ? mechanism.stepsEn : mechanism.stepsFa).map((step, index) => <li key={index}>{step}</li>)}</ol>
      </article>)}
    </section>

    <section className="deep-extension-block">
      <h6>{select("مثال‌های حل‌شده","Worked examples")}</h6>
      {lesson.workedExamples.map((example) => <article className="deep-extension-card deep-worked-example" key={example.titleEn}>
        <b>{select(example.titleFa, example.titleEn)}</b>
        <p>{select(example.promptFa, example.promptEn)}</p>
        <ol>{(en ? example.solutionEn : example.solutionFa).map((step, index) => <li key={index}>{step}</li>)}</ol>
        <strong>{select("پاسخ و تفسیر: ","Answer and interpretation: ")}{select(example.answerFa, example.answerEn)}</strong>
      </article>)}
    </section>

    <section className="deep-extension-block">
      <h6>{select("بدفهمی‌های رایج و اصلاح آن‌ها","Common misconceptions and corrections")}</h6>
      <div className="deep-extension-grid">
        {lesson.misconceptions.map((item, index) => <article className="deep-extension-card deep-misconception" key={index}>
          <b>{select("برداشت نادرست: ","Misconception: ")}{select(item.claimFa, item.claimEn)}</b>
          <p>{select("اصلاح علمی: ","Scientific correction: ")}{select(item.correctionFa, item.correctionEn)}</p>
        </article>)}
      </div>
    </section>

    <section className="deep-extension-block deep-concept-map">
      <h6>{select("نقشه مفهومی متنی","Textual concept map")}</h6>
      <p>{select(lesson.conceptMap.summaryFa, lesson.conceptMap.summaryEn)}</p>
      <div className="deep-concept-nodes">{(en ? lesson.conceptMap.nodesEn : lesson.conceptMap.nodesFa).map((node) => <span key={node}>{node}</span>)}</div>
      <ol>{(en ? lesson.conceptMap.linksEn : lesson.conceptMap.linksFa).map((link, index) => <li key={index}>{link}</li>)}</ol>
    </section>
  </section>;
}
