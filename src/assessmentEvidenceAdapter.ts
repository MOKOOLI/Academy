import type { CumulativeAssessmentAttempt } from "./assessmentHistory";
import { isEvidenceEvent, type EvidenceDimension, type EvidenceEvent, type EvidenceMode } from "./learningEvidenceEngine";
import { appendLearningEvidenceBatch, type EvidenceStorage } from "./learningEvidenceStore";

export type AssessmentEvidenceMapping = {
  lessonId: string;
  lessonRevision: string;
  itemRevision: string;
  dimension: EvidenceDimension;
  mode: EvidenceMode;
  sourceIds: string[];
  transfer?: boolean;
};
export type AssessmentEvidenceResult = { events: EvidenceEvent[]; unmappedQuestionIds: string[] };

/**
 * Converts only explicitly mapped, authored multiple-choice outcomes into item-level evidence.
 * Missing provenance/revision mappings are reported, never guessed from topic names.
 */
export function assessmentAttemptToEvidence(
  attempt: CumulativeAssessmentAttempt,
  mappings: Record<string, AssessmentEvidenceMapping>
): AssessmentEvidenceResult {
  if (!attempt.questionOutcomes) {
    return { events: [], unmappedQuestionIds: attempt.missedQuestionIds.slice() };
  }
  const events: EvidenceEvent[] = [];
  const unmappedQuestionIds: string[] = [];
  for (const outcome of attempt.questionOutcomes) {
    const mapping = mappings[outcome.questionId];
    if (!mapping || !mapping.lessonId.trim() || !mapping.lessonRevision.trim()
      || !mapping.itemRevision.trim() || !mapping.sourceIds.length
      || mapping.sourceIds.some(id => !id.trim())) {
      unmappedQuestionIds.push(outcome.questionId);
      continue;
    }
    const event: EvidenceEvent = {
      schemaVersion: 1,
      id: attempt.id + ":" + outcome.questionId,
      lessonId: mapping.lessonId,
      lessonRevision: mapping.lessonRevision,
      itemId: outcome.questionId,
      itemRevision: mapping.itemRevision,
      dimension: mapping.dimension,
      mode: mapping.mode,
      sessionId: attempt.id,
      occurredAt: attempt.createdAt,
      status: "scored",
      score: outcome.correct ? 1 : 0,
      transfer: mapping.transfer ?? false,
      sourceIds: [...mapping.sourceIds]
    };
    if (!isEvidenceEvent(event)) {
      unmappedQuestionIds.push(outcome.questionId);
      continue;
    }
    events.push(event);
  }
  return { events, unmappedQuestionIds };
}

/** Persists the mapped portion as one atomic local-storage write; unmapped items remain explicit. */
export function persistAssessmentEvidenceAttempt(
  store: EvidenceStorage,
  attempt: CumulativeAssessmentAttempt,
  mappings: Record<string, AssessmentEvidenceMapping>
): AssessmentEvidenceResult {
  const result = assessmentAttemptToEvidence(attempt, mappings);
  if (result.events.length) appendLearningEvidenceBatch(store, result.events);
  return result;
}
