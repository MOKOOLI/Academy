import { validateScientificAuditCandidate, type AuditDimension, type ScientificAuditCandidate } from "./scientificContentAudit";

export const SCIENTIFIC_AUDIT_REVIEW_STORAGE_KEY = "bioacademy.scientific-audit-reviews.v1";
export const MAX_SCIENTIFIC_AUDIT_REVIEWS = 10000;
export type ScientificAuditReviewStatus = "reviewed" | "needs_revision" | "not_a_claim";
export interface ScientificAuditReviewEvent {
  reviewId: string;
  candidateId: string;
  lessonId: string;
  lessonRevision: string;
  status: ScientificAuditReviewStatus;
  reviewer: string;
  reviewedAt: string;
  rationale: string;
  reviewedDimensions: AuditDimension[];
  linkedClaimId?: string | null;
}
export interface AuditReviewStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
const dimensions: readonly AuditDimension[] = [
  "factual_accuracy", "source_support", "scope_qualification", "mechanistic_accuracy",
  "quantitative_precision", "bilingual_equivalence", "pedagogical_simplification",
];
const statuses: readonly ScientificAuditReviewStatus[] = ["reviewed", "needs_revision", "not_a_claim"];
const nonEmpty = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const dateOk = (value: unknown): value is string => typeof value === "string" && Number.isFinite(Date.parse(value));

export function isValidScientificAuditReviewBatch(value: unknown): value is ScientificAuditReviewEvent[] {
  if (!Array.isArray(value) || value.length > MAX_SCIENTIFIC_AUDIT_REVIEWS) return false;
  const ids = new Set<string>();
  return value.every((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return false;
    const row = item as Record<string, unknown>;
    const reviewedDimensions = row.reviewedDimensions;
    if (!nonEmpty(row.reviewId) || ids.has(row.reviewId) || !nonEmpty(row.candidateId)
      || !nonEmpty(row.lessonId) || !nonEmpty(row.lessonRevision) || !statuses.includes(row.status as ScientificAuditReviewStatus)
      || !nonEmpty(row.reviewer) || !dateOk(row.reviewedAt) || !nonEmpty(row.rationale)
      || (row.linkedClaimId !== undefined && row.linkedClaimId !== null && !nonEmpty(row.linkedClaimId))
      || !Array.isArray(reviewedDimensions)
      || !reviewedDimensions.every((dimension) => dimensions.includes(dimension as AuditDimension))
      || new Set(reviewedDimensions).size !== reviewedDimensions.length) return false;
    if (row.status === "reviewed" && dimensions.some((dimension) => !reviewedDimensions.includes(dimension))) return false;
    if (row.status === "needs_revision" && reviewedDimensions.length === 0) return false;
    ids.add(row.reviewId);
    return true;
  });
}

export function appendScientificAuditReview(
  existing: readonly ScientificAuditReviewEvent[],
  candidate: ScientificAuditCandidate,
  review: Omit<ScientificAuditReviewEvent, "candidateId" | "lessonId" | "lessonRevision">,
): ScientificAuditReviewEvent[] {
  if (!validateScientificAuditCandidate(candidate)) throw new Error("The selected audit candidate is invalid or not tied to a current authored revision.");
  if (existing.length >= MAX_SCIENTIFIC_AUDIT_REVIEWS || !isValidScientificAuditReviewBatch([...existing])) {
    throw new Error("The existing scientific audit review ledger is invalid or full.");
  }
  if (!nonEmpty(review.reviewId) || existing.some((item) => item.reviewId === review.reviewId)
    || !statuses.includes(review.status) || !nonEmpty(review.reviewer) || !dateOk(review.reviewedAt)
    || !nonEmpty(review.rationale) || !Array.isArray(review.reviewedDimensions)
    || (review.linkedClaimId !== undefined && review.linkedClaimId !== null && !nonEmpty(review.linkedClaimId))
    || !review.reviewedDimensions.every((dimension) => dimensions.includes(dimension))
    || new Set(review.reviewedDimensions).size !== review.reviewedDimensions.length) {
    throw new Error("A scientific audit review needs unique identity, reviewer, date, rationale, status, and valid dimensions.");
  }
  if (review.status === "reviewed" && dimensions.some((dimension) => !review.reviewedDimensions.includes(dimension))) {
    throw new Error("A reviewed candidate requires all seven review dimensions.");
  }
  if (review.status === "needs_revision" && review.reviewedDimensions.length === 0) {
    throw new Error("A revision request must identify at least one reviewed dimension.");
  }
  const event: ScientificAuditReviewEvent = {
    ...review,
    linkedClaimId: review.linkedClaimId ?? null,
    candidateId: candidate.candidateId,
    lessonId: candidate.lessonId,
    lessonRevision: candidate.lessonRevision,
    reviewer: review.reviewer.trim(),
    rationale: review.rationale.trim(),
    reviewedDimensions: [...review.reviewedDimensions],
  };
  const next = [...existing, event];
  if (!isValidScientificAuditReviewBatch(next)) throw new Error("The scientific audit review event failed validation.");
  return next;
}

export type ScientificAuditReviewConsensusOutcome = "single_reviewer" | "unanimous" | "divergent";
export interface ScientificAuditReviewConsensus {
  candidateId: string;
  distinctReviewers: number;
  latestReviewCount: number;
  outcome: ScientificAuditReviewConsensusOutcome;
  statusCounts: Record<ScientificAuditReviewStatus, number>;
}
/** Descriptive agreement from latest self-declared reviewer records; not a reliability statistic. */
export function buildScientificAuditReviewConsensus(
  events: readonly ScientificAuditReviewEvent[],
): ScientificAuditReviewConsensus[] {
  if (!isValidScientificAuditReviewBatch([...events])) throw new Error("The scientific audit review ledger is invalid.");
  const grouped = new Map<string, Map<string, ScientificAuditReviewEvent>>();
  for (const event of events) {
    const reviewerKey = event.reviewer.trim().toLocaleLowerCase("en-US");
    const reviewers = grouped.get(event.candidateId) ?? new Map<string, ScientificAuditReviewEvent>();
    const previous = reviewers.get(reviewerKey);
    if (!previous || Date.parse(event.reviewedAt) >= Date.parse(previous.reviewedAt)) reviewers.set(reviewerKey, event);
    grouped.set(event.candidateId, reviewers);
  }
  return [...grouped.entries()].map(([candidateId, reviewers]) => {
    const latest = [...reviewers.values()];
    const statusCounts: Record<ScientificAuditReviewStatus, number> = {
      reviewed: 0, needs_revision: 0, not_a_claim: 0,
    };
    latest.forEach((review) => { statusCounts[review.status] += 1; });
    const distinctStatuses = Object.values(statusCounts).filter((count) => count > 0).length;
    const outcome: ScientificAuditReviewConsensusOutcome = reviewers.size < 2 ? "single_reviewer" : distinctStatuses === 1 ? "unanimous" : "divergent";
    return {
      candidateId,
      distinctReviewers: reviewers.size,
      latestReviewCount: latest.length,
      outcome,
      statusCounts,
    };
  }).sort((a, b) => a.candidateId.localeCompare(b.candidateId));
}

export function loadScientificAuditReviews(storage: AuditReviewStorage): ScientificAuditReviewEvent[] | null {
  try {
    const raw = storage.getItem(SCIENTIFIC_AUDIT_REVIEW_STORAGE_KEY);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    return isValidScientificAuditReviewBatch(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
export function saveScientificAuditReviews(storage: AuditReviewStorage, reviews: readonly ScientificAuditReviewEvent[]): boolean {
  if (!isValidScientificAuditReviewBatch(reviews)) return false;
  try {
    storage.setItem(SCIENTIFIC_AUDIT_REVIEW_STORAGE_KEY, JSON.stringify(reviews));
    return true;
  } catch {
    return false;
  }
}
