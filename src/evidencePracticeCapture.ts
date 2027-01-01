import type { EvidenceDimension, EvidenceEvent, EvidenceMode } from "./learningEvidenceEngine";

export type EvidencePracticeTask = {
  id: string;
  lessonId: string;
  lessonRevision: string;
  dimension: EvidenceDimension;
  mode: EvidenceMode;
};

/**
 * Creates an unscored, revision-bound practice record.
 * IDs, session and clock are injected so the function is deterministic and testable.
 */
export function createUnscoredPracticeEvent(
  task: EvidencePracticeTask,
  responseText: string,
  metadata: { eventId: string; sessionId: string; occurredAt: string }
): EvidenceEvent {
  if (!task || !task.id.trim() || !task.lessonId.trim() || !task.lessonRevision.trim()) {
    throw new Error("A valid revision-scoped practice task is required.");
  }
  if (typeof responseText !== "string" || !responseText.trim() || responseText.length > 20000) {
    throw new Error("Write a response of 1 to 20,000 characters before saving.");
  }
  if (!metadata.eventId.trim() || !metadata.sessionId.trim() || !Number.isFinite(Date.parse(metadata.occurredAt))) {
    throw new Error("Valid event, session, and timestamp metadata are required.");
  }
  return {
    schemaVersion: 1,
    id: metadata.eventId,
    lessonId: task.lessonId,
    lessonRevision: task.lessonRevision,
    itemId: "guided-practice:" + task.dimension,
    itemRevision: "evidence-mode-guide-v1",
    dimension: task.dimension,
    mode: task.mode,
    sessionId: metadata.sessionId,
    occurredAt: metadata.occurredAt,
    status: "unscored",
    transfer: task.mode === "transfer_case",
    sourceIds: ["lesson:" + task.lessonId, "practice-task:" + task.id, "guide:" + task.mode + "@1"],
    responseText: responseText.trim()
  };
}
