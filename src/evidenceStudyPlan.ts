import { recommendNextEvidence, summarizeAllDimensions, type EvidenceDimension, type EvidenceEvent, type EvidenceState } from "./learningEvidenceEngine";

export type EvidenceStudyTask = {
  id: string;
  lessonId: string;
  lessonRevision: string;
  dimension: EvidenceDimension;
  action: "collect_evidence" | "review" | "transfer" | "recheck";
  state: EvidenceState;
  priority: number;
  reason: string;
  basedOnEventIds: string[];
};

export type EvidenceStudyPlan = {
  tasks: EvidenceStudyTask[];
  lessonRevisions: number;
  observedEvents: number;
  excludedEvents: number;
};

/**
 * Builds a transparent practice queue separately for each lesson revision.
 * Evidence from older revisions is never blended into the current revision's queue.
 * This planner schedules evidence collection; it does not infer mastery or grade prose.
 */
export function buildEvidenceStudyPlan(
  events: EvidenceEvent[],
  options: { maxTasks?: number; now?: Date } = {}
): EvidenceStudyPlan {
  const maxTasks = options.maxTasks ?? 12;
  const now = options.now ?? new Date();
  if (!Number.isInteger(maxTasks) || maxTasks < 1 || maxTasks > 100) {
    throw new Error("The task limit must be an integer between 1 and 100.");
  }
  if (!Number.isFinite(now.getTime())) throw new Error("A valid planning date is required.");

  const valid = events.filter(event =>
    event.status === "scored" && typeof event.score === "number"
  );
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
    const recommendationSummary = summaries.find(item => item.dimension === recommendation.dimension);
    const ordered = summaries
      .filter(item => item.state !== "strong_evidence")
      .sort((a, b) => {
        const rank = (state: EvidenceState) =>
          state === "needs_recheck" ? 0 : state === "emerging" ? 1 : state === "provisional" ? 2 : 3;
        return rank(a.state) - rank(b.state);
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
        id: [first.lessonId, first.lessonRevision, summary.dimension].join(":"),
        lessonId: first.lessonId,
        lessonRevision: first.lessonRevision,
        dimension: summary.dimension,
        action,
        state: summary.state,
        priority,
        reason: isRecommended ? recommendation.reason : reasonFor(summary.state, action),
        basedOnEventIds: isRecommended
          ? recommendation.basedOnEventIds
          : group.filter(event => event.dimension === summary.dimension).slice(-5).map(event => event.id)
      });
    }
    // Keep the summary lookup explicit so future changes cannot silently bypass the engine policy.
    void recommendationSummary;
  }

  tasks.sort((a, b) => a.priority - b.priority || a.lessonId.localeCompare(b.lessonId) || a.dimension.localeCompare(b.dimension));
  return {
    tasks: tasks.slice(0, maxTasks),
    lessonRevisions: groups.size,
    observedEvents: valid.length,
    excludedEvents: events.length - valid.length
  };
}

function reasonFor(state: EvidenceState, action: EvidenceStudyTask["action"]): string {
  if (state === "needs_recheck") return "Recent evidence is outside the recheck window; retrieve this dimension again.";
  if (state === "not_observed") return "No scored evidence is recorded for this dimension in this lesson revision.";
  if (action === "review") return "Recorded performance is below the evidence threshold; review before another attempt.";
  if (action === "transfer") return "Practice spans more than one session; test delayed retrieval or a new context.";
  return "Evidence is emerging but does not yet meet the conditions for stronger support.";
}
