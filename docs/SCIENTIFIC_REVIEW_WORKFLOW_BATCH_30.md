# Batch 30 — Scientific review workflow foundation

## Scope

This batch adds a typed, local-first workflow for scientific lesson review. It does not claim that any lesson has been independently reviewed, and it does not change the existing 28 Lehninger ledger entries from `not-started`.

## Implemented

- Stable lesson/revision identity and eight explicit review dimensions: core claims, quantitative content, mechanisms, assessment keys, clinical/experimental framing, bilingual parity, learning design, and rights/provenance.
- Explicit states: draft, ready for review, in review, revision requested, and approved.
- Reviewer assignment checks; only the assigned reviewer can assess dimensions, raise issues, request revisions, or approve.
- Evidence records with stable IDs and HTTPS-only external links.
- Issue tracking with severity and resolution notes.
- Approval gates: every dimension must pass, all issues must be resolved, evidence must exist, and a reviewer sign-off note must be recorded.
- Revisioning invalidates prior approval and resets the dimensions to pending.
- Append-only audit events retained across revisions.
- Defensive local persistence that ignores malformed records and rejects invalid writes.

## Validation

Vitest covers initial draft state, evidence requirements, reviewer authorization, all-dimension approval, unresolved-issue blocking, revision requests, approval invalidation on new revisions, persistence validation, and unsafe/duplicate evidence.

## Explicit limitations

- This is workflow infrastructure, not scientific peer review.
- Reviewer identity is supplied by the calling application; there is no authentication backend yet. A locally stored name is not proof of identity.
- The event log is append-only by API convention, not cryptographically tamper-evident.
- The current UI does not yet expose this workflow.
- No remote model, paid service, or external reviewer integration is activated.
