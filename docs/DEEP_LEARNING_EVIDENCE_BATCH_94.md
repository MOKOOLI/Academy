# Deep Learning Evidence — Batch 94

## Revision-aware historical grouping

- Added a deterministic lesson-level revision-history grouping to the read-only evidence integrity report.
- Each group reports the number of distinct lesson revisions and the total number of valid events represented by its revision entries.
- The exact per-revision lineage remains available, including event count, item-revision count, and first/last attempt timestamps.
- The grouping explicitly declares `within_revision_only`; it is navigation/history metadata, not a cross-revision performance comparison.
- The audit UI reports how many lessons have multiple content revisions and explains that scores and mastery states are never pooled across revisions.
- Added regression tests for a lesson with two revisions and a lesson with multiple item revisions under one lesson revision.

## Guardrails

- No score averaging, score normalization, learning-gain claim, or mastery-state aggregation is performed across lesson revisions.
- Revision boundaries are not treated as corruption.
- Existing event records are read-only; no migration, rewrite, network request, or paid service is introduced.
- Structural integrity findings remain distinct from scientific validity and reviewer authentication.

## Validation

Automated unit, TypeScript, browser, dependency-audit, and production-build checks are run by the repository CI matrix. This document does not claim success until the new commit's CI completes.
