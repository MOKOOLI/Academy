import { isEvidenceEvent, validateEvidenceBatch, type EvidenceEvent } from "./learningEvidenceEngine";

export const LEARNING_EVIDENCE_KEY = "bioacademy.learning-evidence.v1";
export const MAX_LEARNING_EVIDENCE_EVENTS = 10000;
export interface EvidenceStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
export type EvidenceLoadResult = {
  events: EvidenceEvent[];
  rejected: number;
  duplicateIds: string[];
  corrupt: boolean;
};

/** Reads only the dedicated local key. Corrupt data is reported and never overwritten implicitly. */
export function loadLearningEvidence(store: EvidenceStorage): EvidenceLoadResult {
  const raw = store.getItem(LEARNING_EVIDENCE_KEY);
  if (raw === null) return { events: [], rejected: 0, duplicateIds: [], corrupt: false };
  let parsed: unknown;
  try { parsed = JSON.parse(raw); }
  catch { return { events: [], rejected: 0, duplicateIds: [], corrupt: true }; }
  if (!Array.isArray(parsed)) return { events: [], rejected: 0, duplicateIds: [], corrupt: true };
  const result = validateEvidenceBatch(parsed.slice(-MAX_LEARNING_EVIDENCE_EVENTS));
  return { events: result.valid, rejected: result.rejected, duplicateIds: result.duplicateIds, corrupt: false };
}

/** Atomically appends a complete set. Invalid or duplicate input never partially writes. */
export function appendLearningEvidenceBatch(store: EvidenceStorage, additions: EvidenceEvent[]): EvidenceLoadResult {
  if (!Array.isArray(additions) || additions.some(event => !isEvidenceEvent(event))) {
    throw new Error("Learning evidence batch contains an invalid event.");
  }
  const incoming = validateEvidenceBatch(additions);
  if (incoming.rejected > 0 || incoming.duplicateIds.length > 0) {
    throw new Error("Learning evidence batch contains duplicate event IDs.");
  }
  const current = loadLearningEvidence(store);
  if (current.corrupt || current.rejected > 0 || current.duplicateIds.length > 0) {
    throw new Error("Learning evidence storage needs recovery before new events can be appended.");
  }
  const existingIds = new Set(current.events.map(event => event.id));
  if (incoming.valid.some(event => existingIds.has(event.id))) throw new Error("Learning evidence event ID already exists.");
  const events = [...current.events, ...incoming.valid].slice(-MAX_LEARNING_EVIDENCE_EVENTS);
  store.setItem(LEARNING_EVIDENCE_KEY, JSON.stringify(events));
  return { events, rejected: 0, duplicateIds: [], corrupt: false };
}

/** Append one explicitly scored event. */
export function appendLearningEvidence(store: EvidenceStorage, event: EvidenceEvent): EvidenceLoadResult {
  return appendLearningEvidenceBatch(store, [event]);
}

/**
 * Replaces an unscored teach-back metadata event with its human-reviewed scored form.
 * Identity and learning provenance are immutable; corrupt stores and repeated reviews fail closed.
 */
export function replaceUnscoredReasoningEvidence(store: EvidenceStorage, reviewed: EvidenceEvent): EvidenceLoadResult {
  if (!isEvidenceEvent(reviewed) || reviewed.status !== "scored" || reviewed.mode !== "teach_back" || typeof reviewed.score !== "number") {
    throw new Error("A valid human-scored teach-back event is required.");
  }
  const reviewTimes = reviewed.sourceIds.filter(source => source.startsWith("human-reviewed-at:"));
  if (!reviewed.humanReview
    || !reviewed.sourceIds.includes("human-review:" + reviewed.humanReview.reviewerReference)
    || !reviewed.sourceIds.includes("rubric:" + reviewed.humanReview.rubricId + "@" + reviewed.humanReview.rubricVersion)
    || !reviewed.sourceIds.includes("rubric-review:" + reviewed.humanReview.rubricReviewReference)
    || !reviewed.sourceIds.some(source => source.startsWith("rubric-rating:") && source.length > "rubric-rating:".length)
    || reviewTimes.length !== 1
    || reviewTimes[0] !== "human-reviewed-at:" + reviewed.humanReview.reviewedAt
    || !Number.isFinite(Date.parse(reviewTimes[0].slice("human-reviewed-at:".length)))) {
    throw new Error("A complete criterion-level human review record and matching provenance are required.");
  }
  const current = loadLearningEvidence(store);
  if (current.corrupt || current.rejected > 0 || current.duplicateIds.length > 0) {
    throw new Error("Learning evidence storage needs recovery before a review can be applied.");
  }
  const index = current.events.findIndex(event => event.id === reviewed.id);
  if (index < 0) throw new Error("The unscored reasoning event was not found.");
  const original = current.events[index];
  if (original.status !== "unscored" || original.mode !== "teach_back") {
    throw new Error("Only an unscored teach-back event can be reviewed once.");
  }
  const immutableKeys: (keyof EvidenceEvent)[] = [
    "schemaVersion", "id", "lessonId", "lessonRevision", "itemId", "itemRevision",
    "dimension", "mode", "sessionId", "occurredAt", "transfer"
  ];
  if (immutableKeys.some(key => original[key] !== reviewed[key])
    || original.sourceIds.some(sourceId => !reviewed.sourceIds.includes(sourceId))
    || Date.parse(reviewTimes[0].slice("human-reviewed-at:".length)) < Date.parse(original.occurredAt)) {
    throw new Error("A human review cannot change original provenance or predate the reasoning attempt.");
  }
  const events = current.events.slice();
  events[index] = reviewed;
  store.setItem(LEARNING_EVIDENCE_KEY, JSON.stringify(events));
  return { events, rejected: 0, duplicateIds: [], corrupt: false };
}

/** Marks an event invalid without deleting the historical record. */
export function invalidateLearningEvidence(store: EvidenceStorage, eventId: string): EvidenceLoadResult {
  if (!eventId.trim()) throw new Error("Evidence event ID is required.");
  const current = loadLearningEvidence(store);
  if (current.corrupt || current.rejected > 0 || current.duplicateIds.length > 0) {
    throw new Error("Learning evidence storage needs recovery before events can be changed.");
  }
  let found = false;
  const events = current.events.map(event => {
    if (event.id !== eventId) return event;
    found = true;
    return { ...event, status: "invalidated" as const };
  });
  if (!found) throw new Error("Learning evidence event was not found.");
  store.setItem(LEARNING_EVIDENCE_KEY, JSON.stringify(events));
  return { events, rejected: 0, duplicateIds: [], corrupt: false };
}
