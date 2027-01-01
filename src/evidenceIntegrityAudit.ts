import { validateEvidenceBatch } from "./learningEvidenceEngine";
import { isIndependentReasoningReview, type IndependentReasoningReview } from "./multiRaterReasoningReview";
import { isReasoningAdjudication, type ReasoningAdjudication } from "./reasoningAdjudication";

export type EvidenceIntegritySeverity = "error" | "warning" | "info";
export type EvidenceIntegrityFinding = {
  code: string;
  severity: EvidenceIntegritySeverity;
  eventId?: string;
  recordId?: string;
  message: string;
  references: string[];
};
export type EvidenceRevisionLineage = {
  lessonId: string;
  lessonRevision: string;
  eventCount: number;
  itemRevisionCount: number;
  firstAttemptAt: string;
  lastAttemptAt: string;
};
export type EvidenceLessonRevisionGroup = {
  lessonId: string;
  revisionCount: number;
  totalEventCount: number;
  revisions: EvidenceRevisionLineage[];
  comparisonScope: "within_revision_only";
};
export type EvidenceRevisionCohort = {
  lessonId: string;
  lessonRevision: string;
  eventCount: number;
  scoredEventCount: number;
  unscoredEventCount: number;
  invalidatedEventCount: number;
  supersededEventCount: number;
  distinctSessions: number;
  distinctItems: number;
  distinctDimensions: number;
  distinctModes: number;
  transferEventCount: number;
  firstAttemptAt: string;
  lastAttemptAt: string;
};
export type EvidenceIntegrityReport = {
  revisionLineage: EvidenceRevisionLineage[];
  lessonRevisionGroups: EvidenceLessonRevisionGroup[];
  revisionCohorts: EvidenceRevisionCohort[];
  eventCount: number;
  validEventCount: number;
  rejectedEventCount: number;
  duplicateEventIds: string[];
  independentReviewCount: number;
  rejectedIndependentReviewCount: number;
  adjudicationCount: number;
  rejectedAdjudicationCount: number;
  findings: EvidenceIntegrityFinding[];
  bySeverity: Record<EvidenceIntegritySeverity, number>;
  structurallyClean: boolean;
};

const SCORE_TOLERANCE = 1e-6;
const identity = (value: string) => value.trim().toLocaleLowerCase("en-US");
const asRecordId = (value: unknown): string | undefined => {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  return typeof record.id === "string" ? record.id : undefined;
};

/**
 * Read-only audit across learner events and their review sidecars.
 * It reports inconsistencies; it never repairs, scores, deletes, or rewrites records.
 */
export function auditLearningEvidenceIntegrity(
  events: unknown[],
  independentReviews: unknown[] = [],
  adjudications: unknown[] = []
): EvidenceIntegrityReport {
  if (!Array.isArray(events) || !Array.isArray(independentReviews) || !Array.isArray(adjudications)) {
    throw new Error("Evidence, independent review, and adjudication inputs must be arrays.");
  }

  const eventBatch = validateEvidenceBatch(events);
  const validEvents = eventBatch.valid;
  const eventById = new Map(validEvents.map(event => [event.id, event]));
  const findings: EvidenceIntegrityFinding[] = [];
  const add = (finding: EvidenceIntegrityFinding) => findings.push(finding);

  for (const event of validEvents) {
    if (event.sourceIds.length !== new Set(event.sourceIds).size) {
      add({ code: "DUPLICATE_SOURCE_REFERENCE", severity: "warning", eventId: event.id,
        message: "The event contains duplicate provenance references.", references: event.sourceIds });
    }
    const review = event.humanReview;
    if (!review) continue;
    const required = review.ratings.map(rating =>
      "rubric-rating:" + rating.criterionId + ":" + rating.score + "/" + rating.maxScore);
    const missing = required.filter(reference => !event.sourceIds.includes(reference));
    if (missing.length) {
      add({ code: "MISSING_CRITERION_PROVENANCE", severity: "warning", eventId: event.id,
        message: "One or more criterion ratings do not have an exact matching source reference.",
        references: missing });
    }
    const totalWeight = review.ratings.reduce((sum, rating) => sum + rating.weight, 0);
    const weighted = totalWeight > 0
      ? review.ratings.reduce((sum, rating) => sum + rating.score / rating.maxScore * rating.weight, 0) / totalWeight
      : NaN;
    if (!Number.isFinite(weighted) || Math.abs(weighted - (event.score ?? NaN)) > SCORE_TOLERANCE) {
      add({ code: "REVIEW_SCORE_MISMATCH", severity: "error", eventId: event.id,
        message: "The stored event score does not match the weighted mean of its recorded rubric ratings.",
        references: ["event-score:" + String(event.score), "recomputed-score:" + String(weighted),
          "rubric:" + review.rubricId + "@" + review.rubricVersion] });
    }
    if (Date.parse(review.reviewedAt) < Date.parse(event.occurredAt)) {
      add({ code: "REVIEW_PRECEDES_ATTEMPT", severity: "error", eventId: event.id,
        message: "The human review timestamp predates the learner attempt.",
        references: [event.occurredAt, review.reviewedAt] });
    }
  }

  const structurallyValidReviews = independentReviews.filter(isIndependentReasoningReview);
  let rejectedIndependentReviewCount = independentReviews.length - structurallyValidReviews.length;
  for (const candidate of independentReviews) {
    if (!isIndependentReasoningReview(candidate)) {
      add({ code: "INVALID_INDEPENDENT_REVIEW", severity: "error", recordId: asRecordId(candidate),
        message: "An independent review sidecar failed structural validation.", references: [] });
    }
  }
  const reviewIdCounts = new Map<string, number>();
  const reviewerPairCounts = new Map<string, number>();
  for (const review of structurallyValidReviews) {
    reviewIdCounts.set(review.reviewId, (reviewIdCounts.get(review.reviewId) ?? 0) + 1);
    const pair = JSON.stringify([review.eventId, identity(review.reviewerReference)]);
    reviewerPairCounts.set(pair, (reviewerPairCounts.get(pair) ?? 0) + 1);
  }
  const validReviews: IndependentReasoningReview[] = [];
  for (const review of structurallyValidReviews) {
    const pair = JSON.stringify([review.eventId, identity(review.reviewerReference)]);
    if ((reviewIdCounts.get(review.reviewId) ?? 0) > 1 || (reviewerPairCounts.get(pair) ?? 0) > 1) {
      rejectedIndependentReviewCount++;
      add({ code: "DUPLICATE_INDEPENDENT_REVIEW", severity: "error", eventId: review.eventId,
        recordId: review.reviewId, message: "The sidecar shares a review ID or reviewer identity with another record for this attempt; all colliding records are excluded.",
        references: [review.reviewId, review.reviewerReference] });
      continue;
    }
    validReviews.push(review);
  }

  const reviewsByEvent = new Map<string, IndependentReasoningReview[]>();
  for (const review of validReviews) {
    const event = eventById.get(review.eventId);
    if (!event) {
      add({ code: "ORPHAN_INDEPENDENT_REVIEW", severity: "error", eventId: review.eventId,
        recordId: review.reviewId, message: "The independent review has no matching valid learner evidence event.",
        references: [review.reviewId] });
      continue;
    }
    if (Date.parse(review.reviewedAt) < Date.parse(event.occurredAt)) {
      add({ code: "INDEPENDENT_REVIEW_PRECEDES_ATTEMPT", severity: "error", eventId: event.id,
        recordId: review.reviewId, message: "The independent review predates the learner attempt.",
        references: [event.occurredAt, review.reviewedAt] });
    }
    if (!event.sourceIds.includes("rubric:" + review.rubricId + "@" + review.rubricVersion)
      || !event.sourceIds.includes("rubric-review:" + review.rubricReviewReference)) {
      add({ code: "INDEPENDENT_REVIEW_RUBRIC_MISMATCH", severity: "error", eventId: event.id,
        recordId: review.reviewId, message: "The sidecar rubric does not match the rubric provenance on the original event.",
        references: ["rubric:" + review.rubricId + "@" + review.rubricVersion,
          "rubric-review:" + review.rubricReviewReference] });
    }
    if (event.humanReview) {
      if (identity(event.humanReview.reviewerReference) === identity(review.reviewerReference)) {
        add({ code: "REVIEWER_IDENTITY_COLLISION", severity: "error", eventId: event.id,
          recordId: review.reviewId, message: "The independent reviewer matches the original reviewer identity.",
          references: [event.humanReview.reviewerReference, review.reviewerReference] });
      }
      const baseline = event.humanReview;
      const sameCriteria = baseline.rubricId === review.rubricId
        && baseline.rubricVersion === review.rubricVersion
        && baseline.rubricReviewReference === review.rubricReviewReference
        && baseline.ratings.length === review.ratings.length
        && baseline.ratings.every(rating => {
          const other = review.ratings.find(item => item.criterionId === rating.criterionId);
          return !!other && other.maxScore === rating.maxScore && other.weight === rating.weight;
        });
      if (!sameCriteria) {
        add({ code: "INDEPENDENT_REVIEW_CRITERIA_MISMATCH", severity: "error", eventId: event.id,
          recordId: review.reviewId, message: "Independent and original reviews do not share the same rubric criteria and weights.",
          references: [review.rubricId + "@" + review.rubricVersion] });
      }
    }
    const group = reviewsByEvent.get(review.eventId) ?? [];
    group.push(review);
    reviewsByEvent.set(review.eventId, group);
  }

  const structurallyValidAdjudications = adjudications.filter(isReasoningAdjudication);
  let rejectedAdjudicationCount = adjudications.length - structurallyValidAdjudications.length;
  const adjudicationIdCounts = new Map<string, number>();
  const adjudicatorPairCounts = new Map<string, number>();
  for (const record of structurallyValidAdjudications) {
    adjudicationIdCounts.set(record.adjudicationId, (adjudicationIdCounts.get(record.adjudicationId) ?? 0) + 1);
    const pair = JSON.stringify([record.eventId, identity(record.adjudicatorReference)]);
    adjudicatorPairCounts.set(pair, (adjudicatorPairCounts.get(pair) ?? 0) + 1);
  }
  const validAdjudications: ReasoningAdjudication[] = [];
  for (const candidate of adjudications) {
    if (!isReasoningAdjudication(candidate)) {
      add({ code: "INVALID_ADJUDICATION", severity: "error",
        recordId: candidate && typeof candidate === "object" && typeof (candidate as Record<string, unknown>).adjudicationId === "string"
          ? (candidate as Record<string, string>).adjudicationId : undefined,
        message: "An adjudication record is malformed or shares a duplicate adjudication ID; all colliding records are excluded.", references: [] });
      continue;
    }
    if ((adjudicationIdCounts.get(candidate.adjudicationId) ?? 0) > 1) {
      rejectedAdjudicationCount++;
      add({ code: "INVALID_ADJUDICATION", severity: "error", recordId: candidate.adjudicationId,
        message: "An adjudication record shares a duplicate adjudication ID; all colliding records are excluded.", references: [] });
      continue;
    }
    const pair = JSON.stringify([candidate.eventId, identity(candidate.adjudicatorReference)]);
    if ((adjudicatorPairCounts.get(pair) ?? 0) > 1) {
      rejectedAdjudicationCount++;
      add({ code: "DUPLICATE_ADJUDICATOR_IDENTITY", severity: "error", eventId: candidate.eventId,
        recordId: candidate.adjudicationId,
        message: "The adjudicator identity is reused for this learner attempt; all colliding adjudications are excluded.",
        references: [candidate.adjudicatorReference] });
      continue;
    }
    validAdjudications.push(candidate);
  }

  for (const adjudication of validAdjudications) {
    const event = eventById.get(adjudication.eventId);
    const group = reviewsByEvent.get(adjudication.eventId) ?? [];
    if (!event) {
      add({ code: "ORPHAN_ADJUDICATION", severity: "error", eventId: adjudication.eventId,
        recordId: adjudication.adjudicationId, message: "The adjudication has no matching valid learner evidence event.",
        references: adjudication.comparedReviewRefs });
      continue;
    }
    const expectedOriginal = event.humanReview ? "original:" + event.humanReview.reviewerReference : undefined;
    const expectedSidecars = new Set(group.map(review => "sidecar:" + review.reviewId));
    const actualSidecars = new Set(adjudication.comparedReviewRefs.filter(reference => reference.startsWith("sidecar:")));
    const missingExpectedSidecars = [...expectedSidecars].filter(reference => !actualSidecars.has(reference));
    const missingRefs = adjudication.comparedReviewRefs.filter(reference =>
      reference.startsWith("sidecar:") ? !expectedSidecars.has(reference)
        : reference.startsWith("original:") ? reference !== expectedOriginal : true);
    if (missingRefs.length || missingExpectedSidecars.length
      || !adjudication.comparedReviewRefs.some(reference => reference.startsWith("original:"))
      || !adjudication.comparedReviewRefs.some(reference => reference.startsWith("sidecar:"))) {
      add({ code: "ADJUDICATION_REVIEW_REFERENCE_MISSING", severity: "error", eventId: event.id,
        recordId: adjudication.adjudicationId, message: "The adjudication does not resolve to its original and independent review records.",
        references: [...missingRefs, ...missingExpectedSidecars].length
          ? [...missingRefs, ...missingExpectedSidecars] : adjudication.comparedReviewRefs });
    }
    const reviewerIds = [
      ...(event.humanReview ? [event.humanReview.reviewerReference] : []),
      ...group.map(review => review.reviewerReference)
    ];
    if (reviewerIds.some(reviewer => identity(reviewer) === identity(adjudication.adjudicatorReference))) {
      add({ code: "ADJUDICATOR_IDENTITY_COLLISION", severity: "error", eventId: event.id,
        recordId: adjudication.adjudicationId, message: "The adjudicator also appears among the compared reviewers.",
        references: [adjudication.adjudicatorReference] });
    }
    const reviewDates = [
      ...(event.humanReview ? [Date.parse(event.humanReview.reviewedAt)] : []),
      ...group.map(review => Date.parse(review.reviewedAt))
    ];
    if (reviewDates.length && Date.parse(adjudication.adjudicatedAt) < Math.max(...reviewDates)) {
      add({ code: "ADJUDICATION_PRECEDES_REVIEW", severity: "error", eventId: event.id,
        recordId: adjudication.adjudicationId, message: "The adjudication predates one or more compared reviews.",
        references: [adjudication.adjudicatedAt] });
    }
    const baselineReview = event.humanReview ?? group[0];
    if (baselineReview && (adjudication.rubricId !== baselineReview.rubricId
      || adjudication.rubricVersion !== baselineReview.rubricVersion
      || adjudication.rubricReviewReference !== baselineReview.rubricReviewReference
      || group.some(review => review.rubricId !== adjudication.rubricId
        || review.rubricVersion !== adjudication.rubricVersion
        || review.rubricReviewReference !== adjudication.rubricReviewReference))) {
      add({ code: "ADJUDICATION_RUBRIC_MISMATCH", severity: "error", eventId: event.id,
        recordId: adjudication.adjudicationId,
        message: "The adjudication rubric does not match the exact rubric version used by the compared reviews.",
        references: [adjudication.rubricId + "@" + adjudication.rubricVersion,
          baselineReview.rubricId + "@" + baselineReview.rubricVersion] });
    }
    const baseline = baselineReview?.ratings ?? [];
    if (adjudication.outcome === "resolved") {
      const expectedCriteria = new Set(baseline.map(rating => rating.criterionId));
      const actualCriteria = new Set(adjudication.decisions.map(decision => decision.criterionId));
      if (expectedCriteria.size !== actualCriteria.size || [...expectedCriteria].some(id => !actualCriteria.has(id))) {
        add({ code: "ADJUDICATION_CRITERIA_INCOMPLETE", severity: "error", eventId: event.id,
          recordId: adjudication.adjudicationId, message: "The resolved adjudication does not cover every criterion in the source rubric.",
          references: [...expectedCriteria] });
      }
      const scaleMismatches = adjudication.decisions.filter(decision =>
        baseline.some(rating => rating.criterionId === decision.criterionId
          && rating.maxScore !== decision.maxScore));
      if (scaleMismatches.length) {
        add({ code: "ADJUDICATION_CRITERIA_SCALE_MISMATCH", severity: "error", eventId: event.id,
          recordId: adjudication.adjudicationId,
          message: "One or more resolved criterion decisions use a different maximum score from the source rubric.",
          references: scaleMismatches.map(decision => decision.criterionId) });
      }
    }
  }

  // Keep historical attempts partitioned by the exact lesson content revision.
  // A new revision is not treated as corruption; it is an explicit lineage boundary.
  const lineage = new Map<string, { lessonId: string; lessonRevision: string; itemRevisions: Set<string>; timestamps: string[] }>();
  for (const event of validEvents) {
    const key = event.lessonId + "::" + event.lessonRevision;
    const current = lineage.get(key) ?? {
      lessonId: event.lessonId, lessonRevision: event.lessonRevision,
      itemRevisions: new Set<string>(), timestamps: []
    };
    current.itemRevisions.add(event.itemRevision);
    current.timestamps.push(event.occurredAt);
    lineage.set(key, current);
  }
  const revisionLineage = [...lineage.values()].map(item => {
    const timestamps = [...item.timestamps].sort((left, right) => Date.parse(left) - Date.parse(right) || left.localeCompare(right));
    return {
      lessonId: item.lessonId, lessonRevision: item.lessonRevision,
      eventCount: timestamps.length, itemRevisionCount: item.itemRevisions.size,
      firstAttemptAt: timestamps[0], lastAttemptAt: timestamps[timestamps.length - 1]
    };
  }).sort((left, right) => left.lessonId.localeCompare(right.lessonId)
    || left.lessonRevision.localeCompare(right.lessonRevision));

  // Group revision counts for navigation only; never pool scores across content revisions.
  const groupedLineage = new Map<string, EvidenceRevisionLineage[]>();
  for (const revision of revisionLineage) {
    const group = groupedLineage.get(revision.lessonId) ?? [];
    group.push(revision);
    groupedLineage.set(revision.lessonId, group);
  }
  const lessonRevisionGroups: EvidenceLessonRevisionGroup[] = [...groupedLineage.entries()]
    .map(([lessonId, revisions]) => ({
      lessonId,
      revisionCount: revisions.length,
      totalEventCount: revisions.reduce((sum, revision) => sum + revision.eventCount, 0),
      revisions,
      comparisonScope: "within_revision_only" as const
    }))
    .sort((left, right) => left.lessonId.localeCompare(right.lessonId));


  // Descriptive cohort profiles are scoped to one exact lesson revision.
  // They intentionally omit scores and do not infer learning gains or semantic change.
  const cohortMap = new Map<string, {
    lessonId: string; lessonRevision: string; events: typeof validEvents;
  }>();
  for (const event of validEvents) {
    const key = JSON.stringify([event.lessonId, event.lessonRevision]);
    const current = cohortMap.get(key) ?? {
      lessonId: event.lessonId, lessonRevision: event.lessonRevision, events: []
    };
    current.events.push(event);
    cohortMap.set(key, current);
  }
  const revisionCohorts: EvidenceRevisionCohort[] = [...cohortMap.values()]
    .map(cohort => {
      const timestamps = cohort.events.map(event => event.occurredAt)
        .sort((left, right) => Date.parse(left) - Date.parse(right) || left.localeCompare(right));
      return {
        lessonId: cohort.lessonId,
        lessonRevision: cohort.lessonRevision,
        eventCount: cohort.events.length,
        scoredEventCount: cohort.events.filter(event => event.status === "scored").length,
        unscoredEventCount: cohort.events.filter(event => event.status === "unscored").length,
        invalidatedEventCount: cohort.events.filter(event => event.status === "invalidated").length,
        supersededEventCount: cohort.events.filter(event => event.status === "superseded").length,
        distinctSessions: new Set(cohort.events.map(event => event.sessionId)).size,
        distinctItems: new Set(cohort.events.map(event => JSON.stringify([event.itemId, event.itemRevision]))).size,
        distinctDimensions: new Set(cohort.events.map(event => event.dimension)).size,
        distinctModes: new Set(cohort.events.map(event => event.mode)).size,
        transferEventCount: cohort.events.filter(event => event.transfer || event.mode === "transfer_case").length,
        firstAttemptAt: timestamps[0],
        lastAttemptAt: timestamps[timestamps.length - 1]
      };
    })
    .sort((left, right) => left.lessonId.localeCompare(right.lessonId)
      || left.lessonRevision.localeCompare(right.lessonRevision));

  const severityOrder: Record<EvidenceIntegritySeverity, number> = { error: 0, warning: 1, info: 2 };
  findings.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]
    || (a.eventId ?? "").localeCompare(b.eventId ?? "")
    || (a.recordId ?? "").localeCompare(b.recordId ?? "")
    || a.code.localeCompare(b.code)
    || JSON.stringify(a.references).localeCompare(JSON.stringify(b.references))
    || a.message.localeCompare(b.message));
  const bySeverity = {
    error: findings.filter(f => f.severity === "error").length,
    warning: findings.filter(f => f.severity === "warning").length,
    info: findings.filter(f => f.severity === "info").length
  };
  return {
    revisionLineage,
    lessonRevisionGroups,
    revisionCohorts,
    eventCount: events.length,
    validEventCount: validEvents.length,
    rejectedEventCount: eventBatch.rejected,
    duplicateEventIds: [...eventBatch.duplicateIds].sort((left, right) => left.localeCompare(right)),
    independentReviewCount: validReviews.length,
    rejectedIndependentReviewCount,
    adjudicationCount: validAdjudications.length,
    rejectedAdjudicationCount,
    findings,
    bySeverity,
    structurallyClean: bySeverity.error === 0 && bySeverity.warning === 0
  };
}
