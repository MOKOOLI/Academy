# Batch 65 — append-only human review records for scientific audit

## Implemented
- Added a separate local review ledger for extracted scientific-audit candidates.
- Each review event binds to the exact candidate ID, lesson ID, and content revision.
- Review outcomes distinguish reviewed, needs revision, and not an independent scientific claim.
- A completed review requires all seven audit dimensions: factual accuracy, source support, scope/qualification, mechanistic accuracy, quantitative precision, bilingual equivalence, and pedagogical simplification risk.
- A revision request requires at least one explicitly reviewed dimension and a rationale.
- Review events are append-only. A later reviewer adds a new event; earlier assessments are not overwritten.
- Added a bilingual form in the Scientific Content Audit panel, including reviewer self-identification, outcome, dimensions actually reviewed, and rationale.
- Added corruption-safe local storage and validation.
- Added the review ledger to the explicit progress-backup allowlist and validates records on import before restoration.

## Safeguards
- Reviewer names/references are self-declared and unauthenticated.
- A review record documents a human action; it does not prove identity, qualifications, independence, or scientific truth.
- The review ledger does not automatically change the scientific provenance status of claims or certify a lesson.
- The audit candidate remains tied to its original content revision. A changed lesson produces a different candidate identity; prior review records remain historical.
- Local-only review data is included in the existing 5 MB backup boundary.

## Verification
- The first CI attempt found a TypeScript narrowing issue in review-dimension validation; the validator was corrected to narrow the dimensions array before membership checks.
- Exact current head e4391b3993ddf9e2c5208852701da5cf66ef1e73 passed GitHub Actions run 52961368655: Node 20, Node 22, and Node 24 all succeeded. Node 22 browser E2E, TypeScript, unit/regression tests, dependency audit, and production build passed.
