import { validateScientificAuditCandidate, type ScientificAuditCandidate } from "./scientificContentAudit";
import { registerScientificClaim, type ScientificProvenanceLedger } from "./scientificProvenance";

/**
 * Converts one explicitly selected current-revision audit candidate into a pending
 * provenance claim. It never creates or verifies a source link or approves the claim.
 */
export function createPendingClaimFromAuditCandidate(
  ledger: ScientificProvenanceLedger,
  candidate: ScientificAuditCandidate,
  actor: string,
  at: string,
): { ledger: ScientificProvenanceLedger; claimId: string } {
  if (!validateScientificAuditCandidate(candidate)) {
    throw new Error("Only a valid candidate from the current authored lesson revision can become a claim.");
  }
  if (!actor.trim() || !Number.isFinite(Date.parse(at))) {
    throw new Error("A reviewer reference and valid timestamp are required to record the conversion.");
  }
  const claimId = "audit-candidate-" + candidate.candidateId;
  if (ledger.claims.some((claim) => claim.claimId === claimId)) {
    throw new Error("This audit candidate already has a provenance claim.");
  }
  const next = registerScientificClaim(ledger, {
    claimId,
    lessonId: candidate.lessonId,
    lessonRevision: candidate.lessonRevision,
    claimFa: candidate.textFa,
    claimEn: candidate.textEn,
    domain: "biochemistry",
  }, actor, at, "claim-from-" + candidate.candidateId);
  return { ledger: next, claimId };
}
