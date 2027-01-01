import { buildEvidenceStudyPlan, type EvidenceStudyPlan } from "./evidenceStudyPlan";
import { loadLearningEvidence, type EvidenceStorage } from "./learningEvidenceStore";
import { buildEvidenceReviewSchedule, type EvidenceReviewSchedule } from "./evidenceReviewSchedule";

export type EvidenceDashboardSnapshot = {
  plan: EvidenceStudyPlan;
  schedule: EvidenceReviewSchedule;
  corrupt: boolean;
  rejected: number;
  duplicateIds: string[];
};

/** Read-only dashboard adapter. It never repairs, rewrites, or deletes learner evidence. */
export function readEvidenceDashboard(store: EvidenceStorage, now = new Date()): EvidenceDashboardSnapshot {
  const loaded = loadLearningEvidence(store);
  if (loaded.corrupt) {
    return { plan: buildEvidenceStudyPlan([], { now }), schedule: buildEvidenceReviewSchedule([], { now }), corrupt: true, rejected: loaded.rejected, duplicateIds: loaded.duplicateIds };
  }
  return {
    plan: buildEvidenceStudyPlan(loaded.events, { now }),
    schedule: buildEvidenceReviewSchedule(loaded.events, { now }),
    corrupt: false,
    rejected: loaded.rejected,
    duplicateIds: loaded.duplicateIds
  };
}
