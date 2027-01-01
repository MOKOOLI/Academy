export const SCIENTIFIC_PROVENANCE_SCHEMA = 1 as const;
export const SCIENTIFIC_PROVENANCE_STORAGE_KEY = "bioacademy.scientific-provenance.v1";
export const MAX_PROVENANCE_SOURCES = 5000;
export const MAX_PROVENANCE_CLAIMS = 20000;

export type ScientificSourceKind = "primary" | "secondary" | "textbook" | "guideline" | "database";
export type ScientificSourceState = "unverified" | "verified" | "superseded" | "retracted" | "withdrawn";
export type ClaimAssessment = "pending" | "supported" | "contested" | "uncertain" | "rejected" | "stale";
export type ClaimLinkRelation = "direct" | "indirect" | "background" | "contradicts";
export type ContradictionState = "open" | "resolved" | "acknowledged";

export interface ScientificSource {
  sourceId: string;
  version: string;
  kind: ScientificSourceKind;
  title: string;
  authors: string;
  publicationYear: number | null;
  doi: string | null;
  pmid: string | null;
  url: string;
  publisher: string;
  sourceState: ScientificSourceState;
  verifiedBy: string | null;
  verifiedAt: string | null;
  verificationNote: string | null;
}
export interface ClaimSourceLink {
  sourceId: string;
  sourceVersion: string;
  relation: ClaimLinkRelation;
  locator: string;
  note: string;
}
export interface ScientificClaim {
  claimId: string;
  lessonId: string;
  lessonRevision: string;
  claimFa: string;
  claimEn: string;
  domain: string;
  assessment: ClaimAssessment;
  links: ClaimSourceLink[];
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
}
export interface SourceContradiction {
  contradictionId: string;
  claimId: string;
  sourceRefs: Array<{sourceId: string; sourceVersion: string}>;
  description: string;
  state: ContradictionState;
  openedBy: string;
  openedAt: string;
  resolution: string | null;
  resolvedBy: string | null;
  resolvedAt: string | null;
}
export interface ProvenanceEvent {
  eventId: string;
  type: "source-added" | "source-verified" | "source-state-changed" | "claim-added" | "claim-source-linked" | "claim-assessed" | "claim-invalidated" | "contradiction-opened" | "contradiction-resolved" | "contradiction-acknowledged";
  at: string;
  actor: string;
  entityId: string;
  note: string;
}
export interface ScientificProvenanceLedger {
  schemaVersion: typeof SCIENTIFIC_PROVENANCE_SCHEMA;
  sources: ScientificSource[];
  claims: ScientificClaim[];
  contradictions: SourceContradiction[];
  events: ProvenanceEvent[];
}

const nonEmpty = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

/** Collision-safe identity for an exact source/version pair. */
export const createScientificSourceVersionKey = (sourceId: string, version: string): string => JSON.stringify([sourceId, version]);
/** New lifecycle events use a namespaced structured identity; legacy IDs remain readable when unambiguous. */
export const createScientificSourceVersionEntityId = (sourceId: string, version: string): string => "source-version:" + createScientificSourceVersionKey(sourceId, version);
const dateOk = (v: unknown): v is string => typeof v === "string" && Number.isFinite(Date.parse(v));
const sourceKinds: ScientificSourceKind[] = ["primary", "secondary", "textbook", "guideline", "database"];
const sourceStates: ScientificSourceState[] = ["unverified", "verified", "superseded", "retracted", "withdrawn"];
const assessments: ClaimAssessment[] = ["pending", "supported", "contested", "uncertain", "rejected", "stale"];
const relations: ClaimLinkRelation[] = ["direct", "indirect", "background", "contradicts"];

export function createScientificProvenanceLedger(): ScientificProvenanceLedger {
  return { schemaVersion: SCIENTIFIC_PROVENANCE_SCHEMA, sources: [], claims: [], contradictions: [], events: [] };
}
function appendEvent(ledger: ScientificProvenanceLedger, event: ProvenanceEvent): ScientificProvenanceLedger {
  const previousForEntity = [...ledger.events].reverse().find((item) => item.entityId === event.entityId);
  if (!nonEmpty(event.eventId) || !nonEmpty(event.actor) || !dateOk(event.at) || !nonEmpty(event.entityId)
    || ledger.events.some((item) => item.eventId === event.eventId)
    || (previousForEntity && Date.parse(event.at) < Date.parse(previousForEntity.at))) {
    throw new Error("Provenance events require unique IDs, an actor, entity, and a non-decreasing entity timestamp.");
  }
  return { ...ledger, events: [...ledger.events, { ...event, actor: event.actor.trim(), note: event.note.trim() }] };
}
export function registerScientificSource(ledger: ScientificProvenanceLedger, source: ScientificSource, actor: string, at: string, eventId: string): ScientificProvenanceLedger {
  if (ledger.sources.length >= MAX_PROVENANCE_SOURCES) throw new Error("Source ledger limit reached.");
  if (!nonEmpty(source.sourceId) || !nonEmpty(source.version) || !sourceKinds.includes(source.kind) || !nonEmpty(source.title)
    || !nonEmpty(source.authors) || !nonEmpty(source.publisher) || !/^https:\/\//i.test(source.url)
    || (source.doi !== null && !nonEmpty(source.doi)) || (source.pmid !== null && !/^\d+$/.test(source.pmid))
    || (source.publicationYear !== null && (!Number.isInteger(source.publicationYear) || source.publicationYear < 1500 || source.publicationYear > 2200))
    || source.sourceState !== "unverified" || source.verifiedBy !== null || source.verifiedAt !== null || source.verificationNote !== null) {
    throw new Error("New sources need complete bibliographic metadata and must start unverified.");
  }
  if (ledger.sources.some((item) => item.sourceId === source.sourceId && item.version === source.version)) throw new Error("Source ID and version must be unique.");
  const next = { ...ledger, sources: [...ledger.sources, { ...source, title: source.title.trim(), url: source.url.trim() }] };
  return appendEvent(next, { eventId, type: "source-added", at, actor, entityId: createScientificSourceVersionEntityId(source.sourceId, source.version), note: "Source registered as unverified." });
}
export function verifyScientificSource(ledger: ScientificProvenanceLedger, sourceId: string, version: string, reviewer: string, at: string, eventId: string, note: string): ScientificProvenanceLedger {
  const source = ledger.sources.find((item) => item.sourceId === sourceId && item.version === version);
  if (!source) throw new Error("The exact source version does not exist.");
  if (source.sourceState !== "unverified" || !nonEmpty(reviewer) || !dateOk(at) || !nonEmpty(note)) throw new Error("Only an unverified source can receive a documented verification.");
  const next = { ...ledger, sources: ledger.sources.map((item) => item === source ? { ...item, sourceState: "verified" as const, verifiedBy: reviewer.trim(), verifiedAt: at, verificationNote: note.trim() } : item) };
  return appendEvent(next, { eventId, type: "source-verified", at, actor: reviewer, entityId: createScientificSourceVersionEntityId(sourceId, version), note });
}
export function changeScientificSourceState(ledger: ScientificProvenanceLedger, sourceId: string, version: string, state: Exclude<ScientificSourceState, "unverified" | "verified">, actor: string, at: string, eventId: string, reason: string): ScientificProvenanceLedger {
  const source = ledger.sources.find((item) => item.sourceId === sourceId && item.version === version);
  if (!source || !["superseded", "retracted", "withdrawn"].includes(state) || source.sourceState === "retracted" || source.sourceState === "withdrawn" || source.sourceState === state || !nonEmpty(reason)) throw new Error("A valid source-state transition and reason are required.");
  const invalidated = ledger.claims.filter((claim) => claim.assessment === "supported" && claim.links.some((link) => link.sourceId === sourceId && link.sourceVersion === version && (link.relation === "direct" || link.relation === "indirect")));
  let next: ScientificProvenanceLedger = { ...ledger, sources: ledger.sources.map((item) => item === source ? { ...item, sourceState: state } : item),
    claims: ledger.claims.map((claim) => invalidated.some((item) => item.claimId === claim.claimId) ? {
      ...claim, assessment: "stale" as const, reviewedBy: actor.trim(), reviewedAt: at,
      reviewNote: "Previous support marked stale because source " + sourceId + "@" + version + " became " + state + ": " + reason.trim(),
    } : claim) };
  next = appendEvent(next, { eventId, type: "source-state-changed", at, actor, entityId: createScientificSourceVersionEntityId(sourceId, version), note: state + ": " + reason.trim() });
  for (const claim of invalidated) next = appendEvent(next, { eventId: eventId + ":claim:" + claim.claimId, type: "claim-invalidated", at, actor, entityId: claim.claimId, note: "Previous support marked stale because source " + sourceId + "@" + version + " became " + state + ": " + reason.trim() });
  return next;
}
export function registerScientificClaim(ledger: ScientificProvenanceLedger, claim: Omit<ScientificClaim, "assessment" | "links" | "reviewedBy" | "reviewedAt" | "reviewNote">, actor: string, at: string, eventId: string): ScientificProvenanceLedger {
  if (ledger.claims.length >= MAX_PROVENANCE_CLAIMS) throw new Error("Claim ledger limit reached.");
  if (!nonEmpty(claim.claimId) || !nonEmpty(claim.lessonId) || !nonEmpty(claim.lessonRevision) || !nonEmpty(claim.claimFa)
    || !nonEmpty(claim.claimEn) || !nonEmpty(claim.domain) || ledger.claims.some((item) => item.claimId === claim.claimId)) {
    throw new Error("Claims require unique IDs, lesson revision, domain, and both language versions.");
  }
  const record: ScientificClaim = { ...claim, assessment: "pending", links: [], reviewedBy: null, reviewedAt: null, reviewNote: null };
  return appendEvent({ ...ledger, claims: [...ledger.claims, record] }, { eventId, type: "claim-added", at, actor, entityId: claim.claimId, note: "Claim registered pending evidence review." });
}
export function linkSourceToClaim(ledger: ScientificProvenanceLedger, claimId: string, link: ClaimSourceLink, actor: string, at: string, eventId: string): ScientificProvenanceLedger {
  const claim = ledger.claims.find((item) => item.claimId === claimId);
  const source = ledger.sources.find((item) => item.sourceId === link.sourceId && item.version === link.sourceVersion);
  if (!claim || !source) throw new Error("Claim and exact source version must both exist.");
  if (!relations.includes(link.relation) || !nonEmpty(link.locator) || !nonEmpty(link.note)) throw new Error("A source link needs a relation, precise locator, and rationale.");
  if (claim.assessment === "supported" && link.relation === "contradicts") {
    throw new Error("Reassess a supported claim before attaching an explicitly contradictory source link.");
  }
  if (claim.assessment === "supported" && (link.relation === "direct" || link.relation === "indirect") && source.sourceState !== "verified") {
    throw new Error("A supported claim cannot receive a direct or indirect link to a source version that is not currently verified.");
  }
  if (claim.links.some((item) => item.sourceId === link.sourceId && item.sourceVersion === link.sourceVersion && item.locator === link.locator)) throw new Error("This exact source locator is already linked.");
  const next = { ...ledger, claims: ledger.claims.map((item) => item === claim ? { ...item, links: [...item.links, { ...link, locator: link.locator.trim(), note: link.note.trim() }] } : item) };
  return appendEvent(next, { eventId, type: "claim-source-linked", at, actor, entityId: claimId, note: link.sourceId + "@" + link.sourceVersion + " — " + link.relation });
}
export function assessScientificClaim(ledger: ScientificProvenanceLedger, claimId: string, assessment: Exclude<ClaimAssessment, "pending">, reviewer: string, at: string, eventId: string, note: string): ScientificProvenanceLedger {
  const claim = ledger.claims.find((item) => item.claimId === claimId);
  if (!claim || !assessments.includes(assessment) || !nonEmpty(reviewer) || !dateOk(at) || !nonEmpty(note)) throw new Error("Claim assessment requires an existing claim, reviewer, timestamp, and rationale.");
  if (!claim.links.length) throw new Error("A claim cannot be assessed without claim-level source links.");
  if (assessment === "supported" && !claim.links.some((link) => (link.relation === "direct" || link.relation === "indirect") && ledger.sources.some((source) => source.sourceId === link.sourceId && source.version === link.sourceVersion && source.sourceState === "verified"))) throw new Error("Support requires at least one verified direct or indirect source version; unverified links do not qualify.");
  if (assessment === "supported" && claim.links.some((link) => (link.relation === "direct" || link.relation === "indirect")
    && !ledger.sources.some((source) => source.sourceId === link.sourceId && source.version === link.sourceVersion && source.sourceState === "verified"))) {
    throw new Error("Every direct or indirect evidence link for a supported claim must reference a currently verified source version.");
  }
  if (assessment === "supported" && claim.links.some((link) => link.relation === "contradicts")) throw new Error("A claim with an explicitly contradictory source link cannot be assessed as supported; retain a contested or uncertain assessment.");
  if (assessment === "supported" && ledger.contradictions.some((item) => item.claimId === claimId && (item.state === "open" || item.state === "acknowledged"))) throw new Error("An open or acknowledged source contradiction prevents a supported assessment.");
  const next = { ...ledger, claims: ledger.claims.map((item) => item === claim ? { ...item, assessment, reviewedBy: reviewer.trim(), reviewedAt: at, reviewNote: note.trim() } : item) };
  return appendEvent(next, { eventId, type: "claim-assessed", at, actor: reviewer, entityId: claimId, note: assessment + ": " + note });
}
/** Explicitly invalidates a claim tied to an earlier authored lesson revision. */
export function invalidateClaimForLessonRevision(
  ledger: ScientificProvenanceLedger,
  claimId: string,
  currentLessonRevision: string,
  reviewer: string,
  at: string,
  eventId: string,
  reason: string,
): ScientificProvenanceLedger {
  const claim = ledger.claims.find((item) => item.claimId === claimId);
  if (!claim || !nonEmpty(currentLessonRevision) || claim.lessonRevision === currentLessonRevision
    || !nonEmpty(reviewer) || !dateOk(at) || !nonEmpty(reason)) {
    throw new Error("Revision invalidation requires an existing claim from a different lesson revision, reviewer, timestamp, and rationale.");
  }
  if (claim.assessment === "stale") throw new Error("The claim is already marked stale.");
  const next = {
    ...ledger,
    claims: ledger.claims.map((item) => item === claim
      ? { ...item, assessment: "stale" as const, reviewedBy: reviewer.trim(), reviewedAt: at, reviewNote: "Lesson content revision changed: " + reason.trim() }
      : item),
  };
  return appendEvent(next, { eventId, type: "claim-invalidated", at, actor: reviewer, entityId: claimId, note: "Lesson content revision changed: " + reason.trim() });
}

export function openSourceContradiction(ledger: ScientificProvenanceLedger, contradiction: Omit<SourceContradiction, "state" | "resolution" | "resolvedBy" | "resolvedAt">): ScientificProvenanceLedger {
  const claim = ledger.claims.find((item) => item.claimId === contradiction.claimId);
  const refs = contradiction.sourceRefs;
  if (!claim || !nonEmpty(contradiction.contradictionId) || !nonEmpty(contradiction.description) || !nonEmpty(contradiction.openedBy)
    || !dateOk(contradiction.openedAt) || refs.length < 2 || new Set(refs.map((ref) => createScientificSourceVersionKey(ref.sourceId, ref.sourceVersion))).size !== refs.length
    || refs.some((ref) => !claim.links.some((link) => link.sourceId === ref.sourceId && link.sourceVersion === ref.sourceVersion)
      || !ledger.sources.some((source) => source.sourceId === ref.sourceId && source.version === ref.sourceVersion))
    || ledger.contradictions.some((item) => item.contradictionId === contradiction.contradictionId)) {
    throw new Error("A contradiction needs two or more distinct, existing source versions linked to the same claim.");
  }
  let next: ScientificProvenanceLedger = { ...ledger, contradictions: [...ledger.contradictions, { ...contradiction, state: "open" as const, resolution: null, resolvedBy: null, resolvedAt: null }],
    claims: ledger.claims.map((item) => item.claimId === contradiction.claimId ? { ...item, assessment: "contested" as const, reviewedBy: contradiction.openedBy.trim(), reviewedAt: contradiction.openedAt, reviewNote: "Source contradiction recorded: " + contradiction.description.trim() } : item) };
  next = appendEvent(next, { eventId: "claim-contested:" + contradiction.contradictionId, type: "claim-assessed", at: contradiction.openedAt, actor: contradiction.openedBy, entityId: contradiction.claimId, note: "contested: Source contradiction recorded: " + contradiction.description.trim() });
  return appendEvent(next, { eventId: "contradiction:" + contradiction.contradictionId, type: "contradiction-opened", at: contradiction.openedAt, actor: contradiction.openedBy, entityId: contradiction.claimId, note: contradiction.description });
}
export function resolveSourceContradiction(ledger: ScientificProvenanceLedger, contradictionId: string, state: "resolved" | "acknowledged", actor: string, at: string, eventId: string, rationale: string): ScientificProvenanceLedger {
  const contradiction = ledger.contradictions.find((item) => item.contradictionId === contradictionId);
  if (!contradiction || contradiction.state !== "open" || !nonEmpty(actor) || !dateOk(at)
    || Date.parse(at) < Date.parse(contradiction.openedAt) || !nonEmpty(rationale)) {
    throw new Error("An open contradiction, non-earlier resolution timestamp, and documented reviewer rationale are required.");
  }
  const next = { ...ledger, contradictions: ledger.contradictions.map((item) => item === contradiction ? { ...item, state, resolution: rationale.trim(), resolvedBy: actor.trim(), resolvedAt: at } : item) };
  return appendEvent(next, { eventId, type: state === "resolved" ? "contradiction-resolved" : "contradiction-acknowledged", at, actor, entityId: contradictionId, note: rationale });
}

export function validateScientificProvenanceLedger(value: unknown): value is ScientificProvenanceLedger {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const ledger = value as Partial<ScientificProvenanceLedger>;
  if (ledger.schemaVersion !== SCIENTIFIC_PROVENANCE_SCHEMA || !Array.isArray(ledger.sources) || !Array.isArray(ledger.claims)
    || !Array.isArray(ledger.contradictions) || !Array.isArray(ledger.events)
    || ledger.sources.length > MAX_PROVENANCE_SOURCES || ledger.claims.length > MAX_PROVENANCE_CLAIMS || ledger.events.length > 50000) return false;
  const sources = ledger.sources;
  const claims = ledger.claims;
  const contradictions = ledger.contradictions;
  const events = ledger.events;
  const sourceKey = createScientificSourceVersionKey;
  if (!sources.every((s) => s && nonEmpty(s.sourceId) && nonEmpty(s.version) && sourceKinds.includes(s.kind) && nonEmpty(s.title)
    && nonEmpty(s.authors) && nonEmpty(s.publisher) && /^https:\/\//i.test(s.url) && sourceStates.includes(s.sourceState)
    && (s.doi === null || nonEmpty(s.doi)) && (s.pmid === null || /^\d+$/.test(s.pmid))
    && (s.publicationYear === null || (Number.isInteger(s.publicationYear) && s.publicationYear >= 1500 && s.publicationYear <= 2200))
    && (s.sourceState === "unverified" ? s.verifiedBy === null && s.verifiedAt === null && s.verificationNote === null
      : s.sourceState === "verified" ? nonEmpty(s.verifiedBy) && dateOk(s.verifiedAt) && nonEmpty(s.verificationNote)
        : true))) return false;
  if (new Set(sources.map((s) => sourceKey(s.sourceId, s.version))).size !== sources.length) return false;
  const sourceExists = (id: string, version: string) => sources.some((s) => s.sourceId === id && s.version === version);
  const validClaim = (c: ScientificClaim): boolean => {
    if (!c || typeof c !== "object" || !nonEmpty(c.claimId) || !nonEmpty(c.lessonId) || !nonEmpty(c.lessonRevision)
      || !nonEmpty(c.claimFa) || !nonEmpty(c.claimEn) || !nonEmpty(c.domain) || !assessments.includes(c.assessment)
      || !Array.isArray(c.links)) return false;
    if (!c.links.every((l) => l && sourceExists(l.sourceId, l.sourceVersion) && relations.includes(l.relation) && nonEmpty(l.locator) && nonEmpty(l.note))) return false;
    if (new Set(c.links.map((l) => JSON.stringify([l.sourceId, l.sourceVersion, l.locator]))).size !== c.links.length) return false;
    if (c.reviewedBy === null ? c.reviewedAt !== null || c.reviewNote !== null
      : !nonEmpty(c.reviewedBy) || !dateOk(c.reviewedAt) || !nonEmpty(c.reviewNote)) return false;
    if (c.assessment === "supported") {
      const evidenceLinks = c.links.filter((link) => link.relation === "direct" || link.relation === "indirect");
      const hasVerifiedSupport = evidenceLinks.some((link) =>
        sources.some((source) => source.sourceId === link.sourceId && source.version === link.sourceVersion && source.sourceState === "verified"));
      const hasUnverifiedEvidence = evidenceLinks.some((link) =>
        !sources.some((source) => source.sourceId === link.sourceId && source.version === link.sourceVersion && source.sourceState === "verified"));
      const hasUnresolvedConflict = contradictions.some((item) => item.claimId === c.claimId && (item.state === "open" || item.state === "acknowledged"));
      const hasContradictoryLink = c.links.some((link) => link.relation === "contradicts");
      if (!hasVerifiedSupport || hasUnverifiedEvidence || hasUnresolvedConflict || hasContradictoryLink) return false;
    }
    return true;
  };
  if (!claims.every(validClaim)) return false;
  if (new Set(claims.map((c) => c.claimId)).size !== claims.length) return false;
  if (!contradictions.every((c) => c && nonEmpty(c.contradictionId) && claims.some((claim) => claim.claimId === c.claimId)
    && nonEmpty(c.description) && nonEmpty(c.openedBy) && dateOk(c.openedAt) && Array.isArray(c.sourceRefs) && c.sourceRefs.length >= 2
    && new Set(c.sourceRefs.map((r) => sourceKey(r.sourceId, r.sourceVersion))).size === c.sourceRefs.length
    && c.sourceRefs.every((r) => sourceExists(r.sourceId, r.sourceVersion) && claims.some((claim) => claim.claimId === c.claimId && claim.links.some((l) => l.sourceId === r.sourceId && l.sourceVersion === r.sourceVersion)))
    && ["open", "resolved", "acknowledged"].includes(c.state)
    && (c.state === "open" ? c.resolution === null && c.resolvedBy === null && c.resolvedAt === null
      : nonEmpty(c.resolution) && nonEmpty(c.resolvedBy) && dateOk(c.resolvedAt)))) return false;
  if (new Set(contradictions.map((c) => c.contradictionId)).size !== contradictions.length) return false;
  const eventTypes = ["source-added", "source-verified", "source-state-changed", "claim-added", "claim-source-linked", "claim-assessed", "claim-invalidated", "contradiction-opened", "contradiction-resolved", "contradiction-acknowledged"];
  if (!events.every((e) => e && nonEmpty(e.eventId) && eventTypes.includes(e.type) && dateOk(e.at) && nonEmpty(e.actor) && nonEmpty(e.entityId) && typeof e.note === "string")
    || new Set(events.map((e) => e.eventId)).size !== events.length) return false;
  // Events for the same entity must remain in non-decreasing timestamp order.
  const lastEventAtByEntity = new Map<string, number>();
  for (const event of events) {
    const timestamp = Date.parse(event.at);
    const previous = lastEventAtByEntity.get(event.entityId);
    if (previous !== undefined && timestamp < previous) return false;
    lastEventAtByEntity.set(event.entityId, timestamp);
  }
  // Resolve every event entity to the correct ledger collection.
  const structuredSourceEntityIds = new Set(sources.map((source) => createScientificSourceVersionEntityId(source.sourceId, source.version)));
  const legacySourceEntityCounts = new Map<string, number>();
  for (const source of sources) {
    const legacyId = source.sourceId + "@" + source.version;
    legacySourceEntityCounts.set(legacyId, (legacySourceEntityCounts.get(legacyId) ?? 0) + 1);
  }
  const sourceEventTypes = new Set(["source-added", "source-verified", "source-state-changed"]);
  const claimEventTypes = new Set(["claim-added", "claim-source-linked", "claim-assessed", "claim-invalidated", "contradiction-opened"]);
  const contradictionEventTypes = new Set(["contradiction-resolved", "contradiction-acknowledged"]);
  if (!events.every((event) => {
    if (sourceEventTypes.has(event.type)) {
      if (structuredSourceEntityIds.has(event.entityId)) return true;
      // Ambiguous legacy IDs are retained but never assigned to either source pair.
      return (legacySourceEntityCounts.get(event.entityId) ?? 0) > 0;
    }
    if (claimEventTypes.has(event.type)) return claims.some((claim) => claim.claimId === event.entityId);
    if (contradictionEventTypes.has(event.type)) return contradictions.some((item) => item.contradictionId === event.entityId);
    return false;
  })) return false;
  // A terminal source state must be the last state recorded by its exact source-version lifecycle events.
  if (!sources.every((source) => {
    const structuredId = createScientificSourceVersionEntityId(source.sourceId, source.version);
    const legacyId = source.sourceId + "@" + source.version;
    const entityIds = [structuredId];
    if (legacySourceEntityCounts.get(legacyId) === 1) entityIds.push(legacyId);
    const transitions = events.filter((event) => event.type === "source-state-changed" && entityIds.includes(event.entityId));
    if (source.sourceState === "unverified" || source.sourceState === "verified") return transitions.length === 0;
    if (transitions.length === 0) return false;
    const latest = transitions[transitions.length - 1];
    return latest.note.startsWith(source.sourceState + ": ") && nonEmpty(latest.note.slice(source.sourceState.length + 2));
  })) return false;
  // Verified source metadata must be an exact projection of its verification event.
  if (!sources.every((source) => {
    if (source.sourceState !== "verified") return true;
    const structuredId = createScientificSourceVersionEntityId(source.sourceId, source.version);
    const legacyId = source.sourceId + "@" + source.version;
    const entityIds = [structuredId];
    if (legacySourceEntityCounts.get(legacyId) === 1) entityIds.push(legacyId);
    const verificationEvents = events.filter((event) => event.type === "source-verified" && entityIds.includes(event.entityId));
    return verificationEvents.length === 1
      && verificationEvents[0].actor === source.verifiedBy
      && verificationEvents[0].at === source.verifiedAt
      && verificationEvents[0].note === source.verificationNote;
  })) return false;
  // The latest claim assessment/invalidation event must exactly project to the mutable claim snapshot.
  if (!claims.every((claim) => {
    const lifecycle = events.filter((event) =>
      (event.type === "claim-assessed" || event.type === "claim-invalidated") && event.entityId === claim.claimId);
    if (claim.reviewedBy === null) return lifecycle.length === 0 && claim.assessment === "pending";
    if (lifecycle.length === 0) return false;
    const latest = lifecycle[lifecycle.length - 1];
    if (latest.actor !== claim.reviewedBy || latest.at !== claim.reviewedAt) return false;
    if (latest.type === "claim-invalidated") {
      return claim.assessment === "stale" && latest.note === claim.reviewNote;
    }
    return latest.note === claim.assessment + ": " + claim.reviewNote;
  })) return false;
  // Contradiction lifecycle state must be backed by its corresponding immutable events.
  if (!contradictions.every((contradiction) => {
    const opened = events.filter((event) => event.type === "contradiction-opened"
      && event.eventId === "contradiction:" + contradiction.contradictionId
      && event.entityId === contradiction.claimId);
    const resolutions = events.filter((event) =>
      (event.type === "contradiction-resolved" || event.type === "contradiction-acknowledged")
      && event.entityId === contradiction.contradictionId);
    if (opened.length !== 1 || opened[0].actor !== contradiction.openedBy.trim()
      || opened[0].at !== contradiction.openedAt || opened[0].note !== contradiction.description.trim()) return false;
    if (contradiction.state === "open") return resolutions.length === 0;
    if (resolutions.length !== 1 || resolutions[0].actor !== contradiction.resolvedBy
      || resolutions[0].at !== contradiction.resolvedAt || resolutions[0].note !== contradiction.resolution
      || Date.parse(contradiction.resolvedAt ?? "") < Date.parse(contradiction.openedAt)) return false;
    return contradiction.state === "resolved"
      ? resolutions[0].type === "contradiction-resolved"
      : resolutions[0].type === "contradiction-acknowledged";
  })) return false;
  return true;
}
export function isValidScientificProvenanceBatch(value: unknown): boolean {
  return Array.isArray(value) && value.length <= 1 && value.every(validateScientificProvenanceLedger);
}

export function loadScientificProvenanceLedger(storage: Pick<Storage, "getItem"> = localStorage): ScientificProvenanceLedger | null {
  try {
    const raw = storage.getItem(SCIENTIFIC_PROVENANCE_STORAGE_KEY);
    if (raw === null) return createScientificProvenanceLedger();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length !== 1 || !validateScientificProvenanceLedger(parsed[0])) return null;
    return parsed[0];
  } catch {
    return null;
  }
}
export function saveScientificProvenanceLedger(ledger: ScientificProvenanceLedger, storage: Pick<Storage, "setItem"> = localStorage): boolean {
  if (!validateScientificProvenanceLedger(ledger)) return false;
  try {
    storage.setItem(SCIENTIFIC_PROVENANCE_STORAGE_KEY, JSON.stringify([ledger]));
    return true;
  } catch {
    return false;
  }
}
