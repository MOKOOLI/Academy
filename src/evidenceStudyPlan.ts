import { compareEvidenceChronology, recommendNextEvidence, summarizeAllDimensions, validateEvidenceBatch, type EvidenceDimension, type EvidenceEvent, type EvidenceState } from "./learningEvidenceEngine";

export type EvidenceStudyTask = {
  id: string;
  lessonId: string;
  lessonRevision: string;
  dimension: EvidenceDimension;
  mode: import("./learningEvidenceEngine").EvidenceMode;
  action: "collect_evidence" | "review" | "transfer" | "recheck";
  state: EvidenceState;
  priority: number;
  reason: string;
  basedOnEventIds: string[];
};

const MODE_BY_DIMENSION: Record<EvidenceDimension, import("./learningEvidenceEngine").EvidenceMode> = { retrieval:"recall", causal:"mechanism_map", mechanism:"mechanism_map", quantitative:"numeric", data_interpretation:"data_case", transfer:"transfer_case", calibration:"teach_back" };

export type EvidenceStudyPlan = {
  tasks: EvidenceStudyTask[];
  lessonRevisions: number;
  observedEvents: number;
  excludedEvents: number;
  rejectedEvents: number;
  duplicateEventIds: string[];
  futureEvents: number;
};

/**
 * Builds a transparent practice queue separately for each lesson revision.
 * Malformed, duplicate, non-scored, and future-dated records are excluded.
 * Evidence from older revisions is never blended into the current revision's queue.
 * This planner schedules evidence collection; it does not infer mastery or grade prose.
 */
export function buildEvidenceStudyPlan(
  events: EvidenceEvent[],
  options: { maxTasks?: number; now?: Date } = {}
): EvidenceStudyPlan {
  const maxTasks = options.maxTasks ?? 12;
  const now = options.now ?? new Date();
  if (!Array.isArray(events)) throw new Error("A list of learning evidence events is required.");
  if (!Number.isInteger(maxTasks) || maxTasks < 1 || maxTasks > 100) {
    throw new Error("The task limit must be an integer between 1 and 100.");
  }
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) {
    throw new Error("A valid planning date is required.");
  }

  const validation = validateEvidenceBatch(events);
  const scored = validation.valid.filter(event =>
    event.status === "scored" && typeof event.score === "number"
  );
  const future = scored.filter(event => Date.parse(event.occurredAt) > now.getTime());
  const valid = scored.filter(event => Date.parse(event.occurredAt) <= now.getTime());
  const groups = new Map<string, EvidenceEvent[]>();
  for (const event of valid) {
    const key = JSON.stringify([event.lessonId, event.lessonRevision]);
    const group = groups.get(key) ?? [];
    group.push(event);
    groups.set(key, group);
  }

  const tasks: EvidenceStudyTask[] = [];
  for (const group of groups.values()) {
    const first = group[0];
    const summaries = summarizeAllDimensions(group, undefined, now);
    const recommendation = recommendNextEvidence(group, undefined, now);
    const ordered = summaries
      .filter(item => item.state !== "strong_evidence")
      .sort((a, b) => {
        const rank = (state: EvidenceState) =>
          state === "needs_recheck" ? 0 : state === "emerging" ? 1 : state === "provisional" ? 2 : 3;
        return rank(a.state) - rank(b.state) || a.dimension.localeCompare(b.dimension);
      });

    for (const summary of ordered) {
      const isRecommended = summary.dimension === recommendation.dimension;
      const action = isRecommended
        ? recommendation.action
        : summary.state === "needs_recheck" ? "recheck"
          : summary.state === "not_observed" ? "collect_evidence"
            : summary.meanScore !== undefined && summary.meanScore < 0.8 ? "review" : "transfer";
      const priority = (summary.state === "needs_recheck" ? 0 : summary.state === "emerging" ? 10 : summary.state === "provisional" ? 20 : 30)
        + (isRecommended ? 0 : 1);
      tasks.push({
        id: JSON.stringify([first.lessonId, first.lessonRevision, summary.dimension]),
        lessonId: first.lessonId,
        lessonRevision: first.lessonRevision,
        dimension: summary.dimension,
        mode: MODE_BY_DIMENSION[summary.dimension],
        action,
        state: summary.state,
        priority,
        reason: isRecommended ? recommendation.reason : reasonFor(summary.state, action),
        basedOnEventIds: isRecommended
          ? recommendation.basedOnEventIds
          : group.filter(event => event.dimension === summary.dimension).slice().sort(compareEvidenceChronology).slice(-5).map(event => event.id)
      });
    }
  }

  tasks.sort((a, b) =>
    a.priority - b.priority
    || a.lessonId.localeCompare(b.lessonId)
    || a.lessonRevision.localeCompare(b.lessonRevision)
    || a.dimension.localeCompare(b.dimension)
  );
  const observedEvents = valid.length;
  return {
    tasks: tasks.slice(0, maxTasks),
    lessonRevisions: groups.size,
    observedEvents,
    excludedEvents: events.length - observedEvents,
    rejectedEvents: validation.rejected,
    duplicateEventIds: validation.duplicateIds,
    futureEvents: future.length
  };
}

function reasonFor(state: EvidenceState, action: EvidenceStudyTask["action"]): string {
  if (state === "needs_recheck") return "Recent evidence is outside the recheck window; retrieve this dimension again.";
  if (state === "not_observed") return "No scored evidence is recorded for this dimension in this lesson revision.";
  if (action === "review") return "Recorded performance is below the evidence threshold; review before another attempt.";
  if (action === "transfer") return "Practice spans more than one session; test delayed retrieval or a new context.";
  return "Evidence is emerging but does not yet meet the conditions for stronger support.";
}
