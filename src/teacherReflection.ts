import {
  appendMasteryAttempt,
  evaluateChapterMastery,
  masteryTrend,
  type MasteryAttempt,
  type MasteryScores,
} from "./chapterMastery";

export type TeacherReflectionStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type TeacherReflectionInput = {
  chapterId: string;
  answer: string;
  scores: MasteryScores;
  confidence: number;
  now?: Date;
};

export type TeacherReflectionResult = {
  attempt: MasteryAttempt;
  trend: ReturnType<typeof masteryTrend>;
  attemptsForChapter: number;
};

/**
 * Persists a learner-authored self-rating. The rubric is not an objective
 * grader, AI judgment, or expert certification of scientific correctness.
 */
export function recordTeacherReflection(
  store: TeacherReflectionStore,
  input: TeacherReflectionInput,
): TeacherReflectionResult {
  const attempt = evaluateChapterMastery(
    input.chapterId,
    input.answer,
    input.scores,
    input.confidence,
    input.now,
  );
  const history = appendMasteryAttempt(store, attempt);
  const chronological = [...history].sort(
    (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt),
  );
  return {
    attempt,
    trend: masteryTrend(chronological),
    attemptsForChapter: history.length,
  };
}
