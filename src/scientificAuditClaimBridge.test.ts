import { describe, expect, it } from "vitest";
import { extractScientificAuditCandidates } from "./scientificContentAudit";
import { createScientificProvenanceLedger, validateScientificProvenanceLedger } from "./scientificProvenance";
import { createPendingClaimFromAuditCandidate } from "./scientificAuditClaimBridge";

describe("audit candidate to provenance claim bridge", () => {
  const candidate = extractScientificAuditCandidates()[0];
  it("creates a pending bilingual claim for the exact authored revision without inventing sources", () => {
    const result = createPendingClaimFromAuditCandidate(createScientificProvenanceLedger(), candidate, "reviewer", "2026-12-31T12:00:00.000Z");
    const claim = result.ledger.claims[0];
    expect(claim.claimId).toBe(result.claimId);
    expect(claim.lessonId).toBe(candidate.lessonId);
    expect(claim.lessonRevision).toBe(candidate.lessonRevision);
    expect(claim.claimFa).toBe(candidate.textFa);
    expect(claim.claimEn).toBe(candidate.textEn);
    expect(claim.assessment).toBe("pending");
    expect(claim.links).toEqual([]);
    expect(claim.reviewedBy).toBeNull();
    expect(validateScientificProvenanceLedger(result.ledger)).toBe(true);
  });
  it("rejects duplicate conversion and malformed or stale candidates", () => {
    const ledger = createScientificProvenanceLedger();
    const first = createPendingClaimFromAuditCandidate(ledger, candidate, "reviewer", "2026-12-31T12:00:00.000Z");
    expect(() => createPendingClaimFromAuditCandidate(first.ledger, candidate, "reviewer", "2026-12-31T12:01:00.000Z")).toThrow(/already has/);
    expect(() => createPendingClaimFromAuditCandidate(ledger, {...candidate, lessonRevision:"stale"}, "reviewer", "2026-12-31T12:00:00.000Z")).toThrow();
    expect(() => createPendingClaimFromAuditCandidate(ledger, candidate, " ", "2026-12-31T12:00:00.000Z")).toThrow();
  });
});
