# Batch 69 — per-lesson scientific audit report export

## Implemented
- Added a deterministic per-lesson JSON export containing the exact current lesson ID, bilingual titles, content revision, section and assessment counts, and verbatim bibliography entries.
- Included all current-revision audit candidates with their exact source paths, bilingual text, candidate kinds, and lexical triage flags.
- Included possible bilingual gaps and matching review events for the current revision only.
- Added local browser download controls inside each lesson's audit panel.
- Added unit tests for revision filtering, report structure, verbatim bibliography preservation, unknown lessons, and invalid timestamps.
- Added browser E2E coverage that opens a lesson report and verifies the JSON download filename.

## Safeguards
- Bibliography entries are exported verbatim; no DOI resolution, source verification, or citation quality is inferred.
- Historical review events for older lesson revisions remain in the local ledger but are not presented as current-revision reviews in the export.
- The export carries explicit limitations: extraction is not scientific validation, reviewer identity is not authenticated, and review outcomes do not establish truth.
