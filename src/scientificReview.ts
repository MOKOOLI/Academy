export const REVIEW_DIMENSIONS = [
  "coreClaims",
  "quantitativeContent",
  "mechanisticReasoning",
  "assessmentKeys",
  "clinicalFraming",
  "bilingualParity",
  "learningDesign",
  "rightsAndAttribution",
] as const;

export type ReviewDimension = (typeof REVIEW_DIMENSIONS)[number];
export type ReviewDimensionStatus = "pending" | "pass" | "issue";
export type ScientificReviewStatus =
  | "draft"
  | "ready-for-review"
  | "in-review"
  | "revision-requested"
  | "approved";
export type ReviewDimensions = Record<ReviewDimension, ReviewDimensionStatus>;

export interface ReviewEvidence {
  id: string;
  label: string;
  uri?: string;
  note?: string;
}
export interface ReviewIssue {
  id: string;
  dimension: ReviewDimension;
  severity: "minor" | "major" | "critical";
  description: string;
  resolved: boolean;
}
export interface ReviewEvent {
  id: string;
  type: "prepared" | "submitted" | "review-started" | "dimension-updated" | "issue-raised" | "issue-resolved" | "revision-requested" | "approved";
  at: string;
  actor: string;
  note?: string;
  dimension?: ReviewDimension;
  value?: ReviewDimensionStatus;
  issueId?: string;
  revision: number;
}
export interface ScientificReviewRecord {
  lessonId: string;
  revision: number;
  status: ScientificReviewStatus;
  dimensions: ReviewDimensions;
  evidence: ReviewEvidence[];
  issues: ReviewIssue[];
  events: ReviewEvent[];
  reviewer: string | null;
  reviewedAt: string | null;
  approvedAt: string | null;
  approvedRevision: number | null;
}

export const SCIENTIFIC_REVIEW_STORAGE_KEY = "bioacademy.scientific-review.v1";
const dimensionDefaults = (): ReviewDimensions => Object.fromEntries(
  REVIEW_DIMENSIONS.map((dimension) => [dimension, "pending"]),
) as ReviewDimensions;

const nonEmpty = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;
const validDate = (value: string): boolean => Number.isFinite(Date.parse(value));

export function createScientificReview(lessonId: string): ScientificReviewRecord {
  if (!nonEmpty(lessonId)) throw new Error("A lesson ID is required.");
  return {
    lessonId: lessonId.trim(),
    revision: 1,
    status: "draft",
    dimensions: dimensionDefaults(),
    evidence: [],
    issues: [],
    events: [],
    reviewer: null,
    reviewedAt: null,
    approvedAt: null,
    approvedRevision: null,
  };
}

export function isReviewReady(record: ScientificReviewRecord): boolean {
  return REVIEW_DIMENSIONS.every((dimension) => record.dimensions[dimension] === "pass")
    && record.issues.every((issue) => issue.resolved)
    && record.evidence.length > 0;
}

function event(record: ScientificReviewRecord, value: Omit<ReviewEvent, "revision">): ReviewEvent {
  if (!nonEmpty(value.actor) || !validDate(value.at) || !nonEmpty(value.id)) {
    throw new Error("Review events require an actor, unique ID, and valid timestamp.");
  }
  if (record.events.some((existing) => existing.id === value.id)) {
    throw new Error("Review event IDs must be unique across the audit history.");
  }
  return { ...value, actor: value.actor.trim(), revision: record.revision };
}

export function submitForReview(
  record: ScientificReviewRecord,
  actor: string,
  at: string,
  eventId: string,
): ScientificReviewRecord {
  if (record.status !== "draft" && record.status !== "revision-requested") {
    throw new Error("Only a draft or requested revision can be submitted.");
  }
  if (record.evidence.length === 0) throw new Error("At least one traceable evidence item is required.");
  return {
    ...record,
    status: "ready-for-review",
    events: [...record.events, event(record, { id: eventId, type: "submitted", actor, at })],
  };
}

export function startScientificReview(
  record: ScientificReviewRecord,
  reviewer: string,
  at: string,
  eventId: string,
): ScientificReviewRecord {
  if (record.status !== "ready-for-review") throw new Error("The lesson is not queued for review.");
  if (!nonEmpty(reviewer)) throw new Error("A real reviewer identity is required.");
  return {
    ...record,
    status: "in-review",
    reviewer: reviewer.trim(),
    reviewedAt: at,
    events: [...record.events, event(record, { id: eventId, type: "review-started", actor: reviewer, at })],
  };
}

export function updateReviewDimension(
  record: ScientificReviewRecord,
  dimension: ReviewDimension,
  value: ReviewDimensionStatus,
  reviewer: string,
  at: string,
  eventId: string,
  note?: string,
): ScientificReviewRecord {
  if (record.status !== "in-review") throw new Error("Dimensions can only be assessed during review.");
  if (reviewer.trim() !== record.reviewer) throw new Error("Only the assigned reviewer can assess this review.");
  if (!REVIEW_DIMENSIONS.includes(dimension) || !["pending", "pass", "issue"].includes(value)) {
    throw new Error("Invalid review dimension or status.");
  }
  return {
    ...record,
    dimensions: { ...record.dimensions, [dimension]: value },
    events: [...record.events, event(record, { id: eventId, type: "dimension-updated", actor: reviewer, at, dimension, value, note })],
  };
}

export function addReviewEvidence(
  record: ScientificReviewRecord,
  evidence: ReviewEvidence,
): ScientificReviewRecord {
  if (record.status !== "draft" && record.status !== "revision-requested") {
    throw new Error("Evidence can only be added before submission or during a requested revision.");
  }
  if (!nonEmpty(evidence.id) || !nonEmpty(evidence.label)) throw new Error("Evidence needs a stable ID and label.");
  if (record.evidence.some((item) => item.id === evidence.id)) throw new Error("Evidence IDs must be unique.");
  if (evidence.uri && !/^https:\/\//i.test(evidence.uri)) throw new Error("Evidence links must use HTTPS.");
  return { ...record, evidence: [...record.evidence, { ...evidence, label: evidence.label.trim() }] };
}

export function raiseReviewIssue(
  record: ScientificReviewRecord,
  issue: Omit<ReviewIssue, "resolved">,
  reviewer: string,
  at: string,
  eventId: string,
): ScientificReviewRecord {
  if (record.status !== "in-review" || reviewer.trim() !== record.reviewer) {
    throw new Error("Only the assigned reviewer can raise issues during review.");
  }
  if (!nonEmpty(issue.id) || !nonEmpty(issue.description) || record.issues.some((item) => item.id === issue.id)
    || !["minor", "major", "critical"].includes(issue.severity)) {
    throw new Error("Issues require a unique ID, valid severity, and description.");
  }
  return {
    ...record,
    issues: [...record.issues, { ...issue, description: issue.description.trim(), resolved: false }],
    events: [...record.events, event(record, { id: eventId, type: "issue-raised", actor: reviewer, at, issueId: issue.id })],
  };
}

export function resolveReviewIssue(
  record: ScientificReviewRecord,
  issueId: string,
  actor: string,
  at: string,
  eventId: string,
  note: string,
): ScientificReviewRecord {
  if (record.status !== "in-review" && record.status !== "revision-requested") {
    throw new Error("Issues can only be resolved during an active review or revision.");
  }
  if (!nonEmpty(note)) throw new Error("A resolution note is required.");
  const found = record.issues.some((issue) => issue.id === issueId);
  if (!found) throw new Error("The issue does not exist.");
  return {
    ...record,
    issues: record.issues.map((issue) => issue.id === issueId ? { ...issue, resolved: true } : issue),
    events: [...record.events, event(record, { id: eventId, type: "issue-resolved", actor, at, issueId, note })],
  };
}

export function requestScientificRevision(
  record: ScientificReviewRecord,
  reviewer: string,
  at: string,
  eventId: string,
  note: string,
): ScientificReviewRecord {
  if (record.status !== "in-review" || reviewer.trim() !== record.reviewer || !nonEmpty(note)) {
    throw new Error("A revision request requires the assigned reviewer and a reason.");
  }
  return {
    ...record,
    status: "revision-requested",
    events: [...record.events, event(record, { id: eventId, type: "revision-requested", actor: reviewer, at, note })],
  };
}

export function approveScientificReview(
  record: ScientificReviewRecord,
  reviewer: string,
  at: string,
  eventId: string,
  signOffNote: string,
): ScientificReviewRecord {
  if (record.status !== "in-review" || reviewer.trim() !== record.reviewer) {
    throw new Error("Only the assigned reviewer can approve an active review.");
  }
  if (!isReviewReady(record)) throw new Error("Approval requires all dimensions passed, resolved issues, and traceable evidence.");
  if (!nonEmpty(signOffNote)) throw new Error("A review sign-off note is required.");
  return {
    ...record,
    status: "approved",
    approvedAt: at,
    approvedRevision: record.revision,
    events: [...record.events, event(record, { id: eventId, type: "approved", actor: reviewer, at, note: signOffNote })],
  };
}

export function beginNewScientificRevision(
  record: ScientificReviewRecord,
  actor: string,
  at: string,
  eventId: string,
  changeSummary: string,
): ScientificReviewRecord {
  if (record.status !== "approved" || !nonEmpty(changeSummary)) {
    throw new Error("Only an approved lesson can start a new revision, with a change summary.");
  }
  const next = {
    ...record,
    revision: record.revision + 1,
    status: "draft" as const,
    dimensions: dimensionDefaults(),
    issues: [],
    reviewer: null,
    reviewedAt: null,
    approvedAt: null,
    approvedRevision: null,
  };
  return {
    ...next,
    events: [...record.events, event(next, { id: eventId, type: "prepared", actor, at, note: changeSummary })],
  };
}

export function validateScientificReview(value: unknown): value is ScientificReviewRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<ScientificReviewRecord>;
  if (!nonEmpty(record.lessonId) || typeof record.revision !== "number" || !Number.isInteger(record.revision) || record.revision < 1) return false;
  const currentRevision = record.revision;
  if (!["draft", "ready-for-review", "in-review", "revision-requested", "approved"].includes(record.status ?? "")) return false;
  if (!record.dimensions || !REVIEW_DIMENSIONS.every((key) => ["pending", "pass", "issue"].includes(record.dimensions?.[key] ?? ""))) return false;
  if (!Array.isArray(record.evidence) || !Array.isArray(record.issues) || !Array.isArray(record.events)) return false;
  if (!record.evidence.every((item) => item && nonEmpty(item.id) && nonEmpty(item.label) && (!item.uri || /^https:\/\//i.test(item.uri)))) return false;
  if (new Set(record.evidence.map((item) => item.id)).size !== record.evidence.length) return false;
  if (!record.issues.every((item) => item && nonEmpty(item.id) && nonEmpty(item.description)
    && REVIEW_DIMENSIONS.includes(item.dimension) && ["minor", "major", "critical"].includes(item.severity)
    && typeof item.resolved === "boolean")) return false;
  if (new Set(record.issues.map((item) => item.id)).size !== record.issues.length) return false;
  const eventTypes = ["prepared", "submitted", "review-started", "dimension-updated", "issue-raised", "issue-resolved", "revision-requested", "approved"];
  if (!record.events.every((item) => item && nonEmpty(item.id) && nonEmpty(item.actor) && validDate(item.at)
    && Number.isInteger(item.revision) && item.revision >= 1 && item.revision <= currentRevision
    && eventTypes.includes(item.type)
    && (item.dimension === undefined || REVIEW_DIMENSIONS.includes(item.dimension))
    && (item.value === undefined || ["pending", "pass", "issue"].includes(item.value)))) return false;
  if (new Set(record.events.map((item) => item.id)).size !== record.events.length) return false;
  if (record.reviewer !== null && !nonEmpty(record.reviewer)) return false;
  if (record.reviewedAt !== null && (typeof record.reviewedAt !== "string" || !validDate(record.reviewedAt))) return false;
  if (record.approvedAt !== null && (typeof record.approvedAt !== "string" || !validDate(record.approvedAt))) return false;
  if (record.approvedRevision !== null && (typeof record.approvedRevision !== "number" || !Number.isInteger(record.approvedRevision) || record.approvedRevision < 1)) return false;

  const events = record.events as ReviewEvent[];
  if (record.status === "ready-for-review") {
    if (record.evidence.length === 0 || !events.some((item) => item.type === "submitted" && item.revision === record.revision)) return false;
  }
  if (record.status === "in-review" || record.status === "revision-requested" || record.status === "approved") {
    if (!nonEmpty(record.reviewer) || !record.reviewedAt || !validDate(record.reviewedAt)) return false;
    if (!events.some((item) => item.type === "review-started" && item.revision === record.revision
      && item.actor === record.reviewer && item.at === record.reviewedAt)) return false;
  }
  if (record.status === "approved") {
    const signOff = events[events.length - 1];
    if (!isReviewReady(record as ScientificReviewRecord) || !record.approvedAt
      || record.approvedRevision !== record.revision || signOff?.type !== "approved"
      || signOff.revision !== record.revision || signOff.actor !== record.reviewer
      || signOff.at !== record.approvedAt || !nonEmpty(signOff.note)) return false;
  } else if (record.approvedAt !== null || record.approvedRevision !== null) {
    return false;
  }
  return true;
}

export function loadScientificReviews(storage: Pick<Storage, "getItem"> = localStorage): ScientificReviewRecord[] {
  try {
    const raw = storage.getItem(SCIENTIFIC_REVIEW_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed.filter((item) => {
      if (!validateScientificReview(item)) return false;
      const key = `${item.lessonId}:${item.revision}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  } catch {
    return [];
  }
}

export function saveScientificReviews(
  records: ScientificReviewRecord[],
  storage: Pick<Storage, "setItem"> = localStorage,
): boolean {
  if (!records.every(validateScientificReview)) return false;
  const identities = records.map((record) => `${record.lessonId}:${record.revision}`);
  if (new Set(identities).size !== identities.length) return false;
  try {
    storage.setItem(SCIENTIFIC_REVIEW_STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}
