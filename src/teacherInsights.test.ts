import { describe, expect, it } from "vitest";
import { evaluateChapterMastery, masteryHistoryKey } from "./chapterMastery";
import { buildTeacherLearningInsights } from "./teacherInsights";
import { CUMULATIVE_ASSESSMENT_KEY } from "./assessmentHistory";
import { cumulativeLessonPacks } from "./lessons/cumulativeRetrieval";

const answer = "A regulated input changes the pathway through linked molecular steps and creates a measurable output. I would test the predicted change by controlling one variable.";
const scores = (value: number) => ({
  accuracy: value,
  causal: value,
  mechanism: value,
  transfer: value,
  explanation: value,
});
class MemoryStore {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

describe("local teacher learning insights", () => {
  it("aggregates chapter-scoped histories and prioritizes learner-reported repair needs", () => {
    const store = new MemoryStore();
    const old = evaluateChapterMastery("c1", answer, scores(1), 5, new Date("2026-12-29T00:00:00Z"));
    const latest = evaluateChapterMastery("c1", answer, scores(2), 5, new Date("2026-12-31T00:00:00Z"));
    const developing = evaluateChapterMastery("c2", answer, scores(3), 3, new Date("2026-12-30T00:00:00Z"));
    const provisional = evaluateChapterMastery("c3", answer, scores(4), 3, new Date("2026-12-31T00:00:00Z"));
    store.setItem(masteryHistoryKey("c1"), JSON.stringify([latest, old]));
    store.setItem(masteryHistoryKey("c2"), JSON.stringify([developing]));
    store.setItem(masteryHistoryKey("c3"), JSON.stringify([provisional]));

    const result = buildTeacherLearningInsights(store, { c1: "Chapter One" });
    expect(result).toMatchObject({
      chapterCount: 3,
      attemptCount: 4,
      repairCount: 1,
      developingCount: 1,
      averageLatestScore: 75,
    });
    expect(result.priorities.map((item) => item.chapterId)).toEqual(["c1", "c2", "c3"]);
    expect(result.priorities[0]).toMatchObject({
      title: "Chapter One",
      attempts: 2,
      trend: "improving",
      weakestDimension: "accuracy",
      attentionReasons: ["repair", "confidence-overreach", "weakest-dimension"],
    });
  });

  it("ignores corrupt, invalid, cross-chapter, and unrelated browser records", () => {
    const store = new MemoryStore();
    const valid = evaluateChapterMastery("c1", answer, scores(4), 3);
    store.setItem(masteryHistoryKey("c1"), JSON.stringify([valid, { ...valid, score: 101 }]));
    store.setItem(masteryHistoryKey("c2"), "not-json");
    store.setItem("bioacademy.mastery.v1:c3", JSON.stringify([{ ...valid, chapterId: "wrong" }]));
    store.setItem("private.token", JSON.stringify({ secret: true }));
    const result = buildTeacherLearningInsights(store);
    expect(result.chapterCount).toBe(1);
    expect(result.attemptCount).toBe(1);
    expect(result.priorities[0].chapterId).toBe("c1");
  });

  it("returns an empty summary when browser storage access is denied", () => {
    const denied = {
      get length(): number { throw new Error("storage blocked"); },
      key: () => null,
      getItem: () => null,
      setItem: () => undefined,
    };
    expect(buildTeacherLearningInsights(denied).chapterCount).toBe(0);
    expect(buildTeacherLearningInsights(denied).averageLatestScore).toBeNull();
  });

  it("keeps authored quiz evidence separate from learner self-ratings", () => {
    const store = new MemoryStore();
    const quizAttempt = {
      id: "quiz-1", createdAt: "2026-12-30T00:00:00.000Z", seed: 7,
      total: 2, correct: 1, percent: 50,
      byChapter: [{
        chapterId: "lipid-metabolism-foundations",
        chapterTitleFa: "متابولیسم لیپیدها",
        chapterTitleEn: "Lipid metabolism",
        correct: 1, total: 2, percent: 50,
      }],
      missedQuestionIds: ["q2"], weakChapterIds: ["lipid-metabolism-foundations"],
    };
    store.setItem(CUMULATIVE_ASSESSMENT_KEY, JSON.stringify([quizAttempt]));
    const result = buildTeacherLearningInsights(store);
    expect(result.objectiveAttemptCount).toBe(1);
    expect(result.objectiveQuestionCount).toBe(2);
    expect(result.objectiveAveragePercent).toBe(50);
    expect(result.objectivePriorities[0]).toMatchObject({
      chapterId: "lipid-metabolism-foundations",
      attempts: 1, questions: 2, correct: 1, percent: 50, weakAttempts: 1,
      trend: "insufficient-data",
    });
    expect(result.chapterCount).toBe(0);
    expect(result.averageLatestScore).toBeNull();
  });

  it("surfaces the most-missed authored question with feedback in the selected language", () => {
    const store = new MemoryStore();
    const lesson = cumulativeLessonPacks.find(item => item.questions.length >= 2)!;
    const [missed, correct] = lesson.questions;
    const quizAttempt = {
      id: "question-level-quiz", createdAt: "2026-12-31T00:00:00.000Z", seed: 3,
      total: 2, correct: 1, percent: 50,
      byChapter: [{
        chapterId: lesson.chapterId, chapterTitleFa: lesson.titleFa, chapterTitleEn: lesson.titleEn,
        correct: 1, total: 2, percent: 50,
      }],
      missedQuestionIds: [lesson.chapterId + ":" + missed.id],
      weakChapterIds: [lesson.chapterId],
      questionOutcomes: [
        { questionId: lesson.chapterId + ":" + missed.id, chapterId: lesson.chapterId, correct: false },
        { questionId: lesson.chapterId + ":" + correct.id, chapterId: lesson.chapterId, correct: true },
      ],
    };
    store.setItem(CUMULATIVE_ASSESSMENT_KEY, JSON.stringify([quizAttempt, { ...quizAttempt, id: "quiz-2", createdAt: "2026-12-31T00:01:00.000Z" }]));
    const result = buildTeacherLearningInsights(store, {}, "en");
    expect(result.mostMissedQuestions[0]).toMatchObject({
      questionId: lesson.chapterId + ":" + missed.id,
      chapterId: lesson.chapterId,
      chapterTitle: lesson.titleEn,
      prompt: missed.promptEn,
      feedback: missed.feedbackEn,
      attempts: 2, correct: 0, missed: 2, percent: 0,
    });
    expect(buildTeacherLearningInsights(store, {}, "fa").mostMissedQuestions[0].chapterTitle).toBe(lesson.titleFa);
  });

  it("returns a truthful empty state when no validated self-assessments exist", () => {
    const result = buildTeacherLearningInsights(new MemoryStore());
    expect(result).toEqual({
      chapterCount: 0,
      attemptCount: 0,
      repairCount: 0,
      developingCount: 0,
      averageLatestScore: null,
      objectiveAttemptCount: 0,
      objectiveQuestionCount: 0,
      objectiveAveragePercent: null,
      objectivePriorities: [],
      mostMissedQuestions: [],
      priorities: [],
    });
  });
});
