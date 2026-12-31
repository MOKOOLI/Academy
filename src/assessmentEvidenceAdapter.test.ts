import { describe, expect, it } from "vitest";
import { assessmentAttemptToEvidence, persistAssessmentEvidenceAttempt } from "./assessmentEvidenceAdapter";
import { LEARNING_EVIDENCE_KEY } from "./learningEvidenceStore";
import type { CumulativeAssessmentAttempt } from "./assessmentHistory";

const attempt: CumulativeAssessmentAttempt = {
  id: "attempt-1", createdAt: "2026-12-31T10:00:00.000Z", seed: 4,
  total: 2, correct: 1, percent: 50,
  byChapter: [{ chapterId: "bio-1", chapterTitleFa: "بیوشیمی", chapterTitleEn: "Biochemistry", correct: 1, total: 2, percent: 50 }],
  missedQuestionIds: ["bio-1:q2"], weakChapterIds: ["bio-1"],
  questionOutcomes: [
    { questionId: "bio-1:q1", chapterId: "bio-1", correct: true },
    { questionId: "bio-1:q2", chapterId: "bio-1", correct: false }
  ]
};
const mapping = {
  "bio-1:q1": { lessonId: "bio-1", lessonRevision: "r1", itemRevision: "q1-v1", dimension: "mechanism" as const, mode: "single_choice" as const, sourceIds: ["lesson:bio-1#mechanism"] },
  "bio-1:q2": { lessonId: "bio-1", lessonRevision: "r1", itemRevision: "q2-v1", dimension: "data_interpretation" as const, mode: "data_case" as const, sourceIds: ["case:synthetic-1"], transfer: true }
};

describe("assessment evidence adapter", () => {
  it("converts only explicitly mapped authored outcomes", () => {
    const result = assessmentAttemptToEvidence(attempt, mapping);
    expect(result.unmappedQuestionIds).toEqual([]);
    expect(result.events).toHaveLength(2);
    expect(result.events.map(event => event.score)).toEqual([1, 0]);
    expect(result.events[1].transfer).toBe(true);
    expect(new Set(result.events.map(event => event.sessionId))).toEqual(new Set(["attempt-1"]));
  });
  it("does not guess missing item mappings or provenance", () => {
    const result = assessmentAttemptToEvidence(attempt, { "bio-1:q1": mapping["bio-1:q1"] });
    expect(result.events).toHaveLength(1);
    expect(result.unmappedQuestionIds).toEqual(["bio-1:q2"]);
  });

  it("persists mapped evidence in one local write and returns unmapped IDs", () => {
    const values = new Map<string, string>();
    const store = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
    const result = persistAssessmentEvidenceAttempt(store, attempt, { "bio-1:q1": mapping["bio-1:q1"] });
    expect(result.events).toHaveLength(1);
    expect(result.unmappedQuestionIds).toEqual(["bio-1:q2"]);
    expect(JSON.parse(values.get(LEARNING_EVIDENCE_KEY) ?? "[]")).toHaveLength(1);
  });
  it("does not write storage when no question has an approved mapping", () => {
    const values = new Map<string, string>();
    const store = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
    persistAssessmentEvidenceAttempt(store, attempt, {});
    expect(values.size).toBe(0);
  });
  it("does not fabricate question-level evidence for legacy attempts", () => {
    const legacy = { ...attempt, questionOutcomes: undefined };
    const result = assessmentAttemptToEvidence(legacy, mapping);
    expect(result.events).toEqual([]);
    expect(result.unmappedQuestionIds).toEqual(["bio-1:q2"]);
  });
});
