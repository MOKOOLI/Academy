import { readCumulativeAssessmentHistory } from "./assessmentHistory";
import { cumulativeLessonPacks } from "./lessons/cumulativeRetrieval";
import {
  isMasteryAttempt,
  masteryDimensions,
  masteryTrend,
  type MasteryAttempt,
  type MasteryDimension,
} from "./chapterMastery";

export type TeacherInsightStore = {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type ChapterLearningInsight = {
  chapterId: string;
  title: string;
  attempts: number;
  latest: MasteryAttempt;
  trend: ReturnType<typeof masteryTrend>;
  weakestDimension: MasteryDimension | null;
  attentionReasons: string[];
  priority: number;
};

export type ObjectiveQuizSignal = {
  chapterId: string; title: string; attempts: number; questions: number; correct: number;
  percent: number; weakAttempts: number; trend: "insufficient-data" | "improving" | "declining" | "stable";
};

export type QuestionLearningSignal = {
  questionId: string; chapterId: string; chapterTitle: string; prompt: string; feedback: string;
  attempts: number; correct: number; missed: number; percent: number;
};

export type TeacherLearningInsights = {
  chapterCount: number;
  attemptCount: number;
  repairCount: number;
  developingCount: number;
  averageLatestScore: number | null;
  objectiveAttemptCount: number;
  objectiveQuestionCount: number;
  objectiveAveragePercent: number | null;
  objectivePriorities: ObjectiveQuizSignal[];
  mostMissedQuestions: QuestionLearningSignal[];
  priorities: ChapterLearningInsight[];
};

/**
 * Aggregates only validated, chapter-scoped local self-assessments.
 * These are learner reflections, not objective grades or verified mastery.
 */
export function buildTeacherLearningInsights(
  store: TeacherInsightStore,
  titles: Record<string, string> = {},
  language: "fa" | "en" = "fa",
): TeacherLearningInsights {
  const bundledTitles = new Map(cumulativeLessonPacks.map(lesson => [lesson.chapterId, language === "fa" ? lesson.titleFa : lesson.titleEn] as const));
  const titleFor = (chapterId: string, fallback = "") => titles[chapterId] || bundledTitles.get(chapterId) || fallback || chapterId;
  const histories = new Map<string, MasteryAttempt[]>();
  let storageLength: number;
  try {
    storageLength = store.length;
  } catch {
    return { chapterCount: 0, attemptCount: 0, repairCount: 0, developingCount: 0, averageLatestScore: null, objectiveAttemptCount: 0, objectiveQuestionCount: 0, objectiveAveragePercent: null, objectivePriorities: [], mostMissedQuestions: [], priorities: [] };
  }
  for (let index = 0; index < storageLength; index += 1) {
    let key: string | null;
    try {
      key = store.key(index);
    } catch {
      continue;
    }
    if (!key?.startsWith("bioacademy.mastery.v1:")) continue;
    const chapterId = key.slice("bioacademy.mastery.v1:".length);
    if (!chapterId) continue;
    try {
      const parsed: unknown = JSON.parse(store.getItem(key) ?? "null");
      if (!Array.isArray(parsed)) continue;
      const attempts = parsed
        .filter((item): item is MasteryAttempt => isMasteryAttempt(item, chapterId))
        .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
        .slice(-20);
      if (attempts.length) histories.set(chapterId, attempts);
    } catch {
      // Corrupt or inaccessible local records are ignored, never repaired silently.
    }
  }

  const priorities: ChapterLearningInsight[] = [...histories.entries()].map(([chapterId, history]) => {
    const latest = history[history.length - 1];
    const trend: ChapterLearningInsight["trend"] = masteryTrend(history);
    const weak = masteryDimensions
      .filter((dimension) => latest.scores[dimension.key] <= 2)
      .sort((a, b) => latest.scores[a.key] - latest.scores[b.key])[0];
    const attentionReasons: string[] = [];
    if (latest.status === "repair") attentionReasons.push("repair");
    else if (latest.status === "developing") attentionReasons.push("developing");
    if (latest.misconceptions.includes("confidence-overreach")) attentionReasons.push("confidence-overreach");
    if (weak) attentionReasons.push("weakest-dimension");
    const priority = (latest.status === "repair" ? 300 : latest.status === "developing" ? 200 : 0)
      + (latest.misconceptions.includes("confidence-overreach") ? 50 : 0)
      + (weak ? 20 - latest.scores[weak.key] : 0);
    return {
      chapterId,
      title: titleFor(chapterId),
      attempts: history.length,
      latest,
      trend,
      weakestDimension: weak?.key ?? null,
      attentionReasons,
      priority,
    };
  }).sort((a, b) => b.priority - a.priority
    || Date.parse(b.latest.createdAt) - Date.parse(a.latest.createdAt)
    || a.chapterId.localeCompare(b.chapterId));

  const quizHistory = readCumulativeAssessmentHistory(store);
  const quizByChapter = new Map<string, Array<{ createdAt: string; correct: number; total: number; weak: boolean; title: string }>>();
  for (const attempt of quizHistory) for (const chapter of attempt.byChapter) {
    const entries = quizByChapter.get(chapter.chapterId) ?? [];
    entries.push({
      createdAt: attempt.createdAt,
      correct: chapter.correct,
      total: chapter.total,
      weak: attempt.weakChapterIds.includes(chapter.chapterId),
      title: titleFor(chapter.chapterId, chapter.chapterTitleFa || chapter.chapterTitleEn),
    });
    quizByChapter.set(chapter.chapterId, entries);
  }
  const objectivePriorities: ObjectiveQuizSignal[] = [...quizByChapter.entries()].map(([chapterId, entries]) => {
    const questions = entries.reduce((sum, item) => sum + item.total, 0);
    const correct = entries.reduce((sum, item) => sum + item.correct, 0);
    const percent = Math.round(correct / questions * 100);
    const recent = entries.slice(-2);
    const delta = recent.length < 2 ? 0 : Math.round(recent[1].correct / recent[1].total * 100) - Math.round(recent[0].correct / recent[0].total * 100);
    const trend: ObjectiveQuizSignal["trend"] = recent.length < 2 ? "insufficient-data" : delta >= 5 ? "improving" : delta <= -5 ? "declining" : "stable";
    return {
      chapterId,
      title: entries[entries.length - 1].title,
      attempts: entries.length,
      questions,
      correct,
      percent,
      weakAttempts: entries.filter(item => item.weak).length,
      trend,
    };
  }).sort((a, b) => a.percent - b.percent || b.weakAttempts - a.weakAttempts || a.chapterId.localeCompare(b.chapterId));
  const questionLookup = new Map(cumulativeLessonPacks.flatMap(lesson => lesson.questions.map(question => [
    lesson.chapterId + ":" + question.id,
    {
      chapterId: lesson.chapterId,
      chapterTitle: titleFor(lesson.chapterId, language === "fa" ? lesson.titleFa : lesson.titleEn),
      prompt: language === "fa" ? question.promptFa : question.promptEn,
      feedback: language === "fa" ? question.feedbackFa : question.feedbackEn,
    },
  ] as const)));
  const questionTotals = new Map<string, { attempts: number; correct: number }>();
  for (const attempt of quizHistory) for (const outcome of attempt.questionOutcomes ?? []) {
    const totals = questionTotals.get(outcome.questionId) ?? { attempts: 0, correct: 0 };
    totals.attempts += 1;
    if (outcome.correct) totals.correct += 1;
    questionTotals.set(outcome.questionId, totals);
  }
  const mostMissedQuestions: QuestionLearningSignal[] = [...questionTotals.entries()]
    .flatMap(([questionId, totals]) => {
      const metadata = questionLookup.get(questionId);
      if (!metadata || !totals.attempts || totals.attempts - totals.correct < 2) return [];
      return [{
        questionId,
        ...metadata,
        attempts: totals.attempts,
        correct: totals.correct,
        missed: totals.attempts - totals.correct,
        percent: Math.round(totals.correct / totals.attempts * 100),
      }];
    })
    .sort((a, b) => a.percent - b.percent || b.missed - a.missed || b.attempts - a.attempts || a.questionId.localeCompare(b.questionId))
    .slice(0, 3);
  const latestScores = priorities.map((item) => item.latest.score);
  const objectiveQuestions = quizHistory.reduce((sum, item) => sum + item.total, 0);
  const objectiveCorrect = quizHistory.reduce((sum, item) => sum + item.correct, 0);
  return {
    chapterCount: priorities.length,
    attemptCount: priorities.reduce((sum, item) => sum + item.attempts, 0),
    repairCount: priorities.filter((item) => item.latest.status === "repair").length,
    developingCount: priorities.filter((item) => item.latest.status === "developing").length,
    averageLatestScore: latestScores.length
      ? Math.round(latestScores.reduce((sum, score) => sum + score, 0) / latestScores.length)
      : null,
    objectiveAttemptCount: quizHistory.length,
    objectiveQuestionCount: objectiveQuestions,
    objectiveAveragePercent: objectiveQuestions ? Math.round(objectiveCorrect / objectiveQuestions * 100) : null,
    objectivePriorities,
    mostMissedQuestions,
    priorities,
  };
}
