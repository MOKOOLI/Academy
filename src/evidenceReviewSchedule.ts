import {
  EVIDENCE_DIMENSIONS, summarizeDimension, validateEvidenceBatch,
  type EvidenceDimension, type EvidenceEvent, type EvidenceMode, type EvidenceState
} from "./learningEvidenceEngine";

export type ReviewUrgency = "upcoming" | "due" | "overdue";
export type EvidenceReviewTask = {
  id: string;
  lessonId: string;
  lessonRevision: string;
  dimension: EvidenceDimension;
  state: EvidenceState;
  mode: EvidenceMode;
  lastEvidenceAt: string;
  dueAt: string;
  urgency: ReviewUrgency;
  intervalDays: number;
  basedOnEventIds: string[];
  reason: string;
};
export type EvidenceReviewSchedule = {
  tasks: EvidenceReviewTask[];
  eligibleDimensions: number;
  observedEvents: number;
  excludedEvents: number;
  rejectedEvents: number;
  duplicateEventIds: string[];
  futureEvents: number;
};
export type ReviewIntervals = Partial<Record<"emerging" | "provisional" | "strong_evidence", number>>;

const DEFAULT_INTERVALS = { emerging: 1, provisional: 3, strong_evidence: 7 } as const;
const MODE_BY_DIMENSION: Record<EvidenceDimension, EvidenceMode> = {
  retrieval: "recall",
  causal: "mechanism_map",
  mechanism: "mechanism_map",
  quantitative: "numeric",
  data_interpretation: "data_case",
  transfer: "transfer_case",
  calibration: "teach_back"
};

/**
 * Creates an explainable, revision-scoped review calendar.
 * Intervals are transparent scheduling defaults, not claims about a universal
 * forgetting curve. Only valid, scored, non-future events contribute.
 */
export function buildEvidenceReviewSchedule(
  events: EvidenceEvent[],
  options: {
    now?: Date;
    intervals?: ReviewIntervals;
    overdueGraceDays?: number;
    maxTasks?: number;
  } = {}
): EvidenceReviewSchedule {
  if (!Array.isArray(events)) throw new Error("A list of learning evidence events is required.");
  const now = options.now ?? new Date();
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) throw new Error("A valid scheduling date is required.");
  const intervals = { ...DEFAULT_INTERVALS, ...options.intervals };
  for (const [state, days] of Object.entries(intervals)) {
    if (!["emerging", "provisional", "strong_evidence"].includes(state)
      || typeof days !== "number" || !Number.isFinite(days) || days <= 0 || days > 365) {
      throw new Error("Review intervals must be positive values no greater than 365 days.");
    }
  }
  const overdueGraceDays = options.overdueGraceDays ?? 1;
  const maxTasks = options.maxTasks ?? 30;
  if (!Number.isFinite(overdueGraceDays) || overdueGraceDays < 0 || overdueGraceDays > 30) {
    throw new Error("Overdue grace must be between 0 and 30 days.");
  }
  if (!Number.isInteger(maxTasks) || maxTasks < 1 || maxTasks > 200) {
    throw new Error("The task limit must be an integer between 1 and 200.");
  }

  const validated = validateEvidenceBatch(events);
  const scored = validated.valid.filter(event => event.status === "scored" && typeof event.score === "number");
  const future = scored.filter(event => Date.parse(event.occurredAt) > now.getTime());
  const eligible = scored.filter(event => Date.parse(event.occurredAt) <= now.getTime());
  const groups = new Map<string, EvidenceEvent[]>();
  for (const event of eligible) {
    const key = JSON.stringify([event.lessonId, event.lessonRevision]);
    const group = groups.get(key) ?? [];
    group.push(event);
    groups.set(key, group);
  }

  const tasks: EvidenceReviewTask[] = [];
  for (const group of groups.values()) {
    const first = group[0];
    for (const dimension of EVIDENCE_DIMENSIONS) {
      const evidence = group.filter(event => event.dimension === dimension);
      if (!evidence.length) continue;
      const summary = summarizeDimension(group, dimension, undefined, now);
      if (!summary.latestAt || summary.state === "not_observed") continue;
      const intervalDays = summary.state === "needs_recheck" ? 0
        : intervals[summary.state as keyof typeof intervals];
      if (intervalDays === undefined) continue;
      const dueAtMs = Date.parse(summary.latestAt) + intervalDays * 24 * 60 * 60 * 1000;
      const urgency: ReviewUrgency = dueAtMs < now.getTime() - overdueGraceDays * 24 * 60 * 60 * 1000
        ? "overdue" : dueAtMs <= now.getTime() ? "due" : "upcoming";
      tasks.push({
        id: [first.lessonId, first.lessonRevision, dimension].join(":"),
        lessonId: first.lessonId,
        lessonRevision: first.lessonRevision,
        dimension,
        state: summary.state,
        mode: MODE_BY_DIMENSION[dimension],
        lastEvidenceAt: summary.latestAt,
        dueAt: new Date(dueAtMs).toISOString(),
        urgency,
        intervalDays,
        basedOnEventIds: evidence.slice().sort((a, b) => Date.parse(a.occurredAt) - Date.parse(b.occurredAt)).slice(-5).map(event => event.id),
        reason: summary.state === "needs_recheck"
          ? "The latest evidence is beyond the recheck window; collect fresh evidence before relying on the earlier result."
          : urgency === "overdue"
            ? "The configured review interval has passed by more than the grace period."
            : urgency === "due"
              ? "The configured review interval has arrived; retrieve this dimension again."
              : "A future review is scheduled using the visible interval policy."
      });
    }
  }
  const urgencyRank = (urgency: ReviewUrgency) => urgency === "overdue" ? 0 : urgency === "due" ? 1 : 2;
  tasks.sort((a, b) => urgencyRank(a.urgency) - urgencyRank(b.urgency)
    || Date.parse(a.dueAt) - Date.parse(b.dueAt)
    || a.lessonId.localeCompare(b.lessonId)
    || a.lessonRevision.localeCompare(b.lessonRevision)
    || a.dimension.localeCompare(b.dimension));

  return {
    tasks: tasks.slice(0, maxTasks),
    eligibleDimensions: tasks.length,
    observedEvents: eligible.length,
    excludedEvents: events.length - eligible.length,
    rejectedEvents: validated.rejected,
    duplicateEventIds: validated.duplicateIds,
    futureEvents: future.length
  };
}
