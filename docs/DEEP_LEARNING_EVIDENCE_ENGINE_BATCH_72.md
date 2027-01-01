# Batch 72 — evidence-grounded learning command center

## Implemented
- Added a read-only dashboard adapter that consumes the existing local evidence ledger and revision-scoped planner.
- The Learning & Mastery Command Center now shows an evidence-based practice queue alongside spaced review and remediation.
- Each item exposes lesson ID/revision, learning dimension, recommended practice action, evidence-event count, and an explainable reason.
- The UI reports malformed/duplicate records and future-dated events without silently rewriting learner data.
- Corrupt evidence storage fails closed: no recommendations are generated and the original stored bytes remain untouched.
- Added adapter tests for normal evidence, duplicate/malformed records, corrupt storage, empty state, and no-write guarantees.

## Boundaries
- The queue is a practice scheduler, not a mastery verdict or automated grader.
- Only scored, structurally valid, non-duplicate, non-future evidence influences recommendations.
- Evidence is local to the current browser; no synchronization, telemetry, external API, or cloud storage is introduced.
- Dashboard recommendations are explainable and remain scoped to exact lesson revisions.

## Verification
- Automated CI is required for the exact commit. No passing result is claimed until Node 20, 22, and 24 checks complete.
