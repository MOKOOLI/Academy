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

/** Append is explicit and bounded. Existing malformed records are not silently discarded. */
export function appendLearningEvidence(store: EvidenceStorage, event: EvidenceEvent): EvidenceLoadResult {
  if (!isEvidenceEvent(event)) throw new Error("Learning evidence event is invalid.");
  const current = loadLearningEvidence(store);
  if (current.corrupt || current.rejected > 0 || current.duplicateIds.length > 0) {
    throw new Error("Learning evidence storage needs recovery before new events can be appended.");
  }
  if (current.events.some(existing => existing.id === event.id)) throw new Error("Learning evidence event ID already exists.");
  const events = [...current.events, event].slice(-MAX_LEARNING_EVIDENCE_EVENTS);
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
