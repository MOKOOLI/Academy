# Batch 70 — claim-level provenance coverage in lesson audit exports

## Implemented
- Added the current provenance coverage counts to each lesson's audit view and JSON export.
- Export now includes every provenance claim for the lesson, including claims tied to older content revisions.
- Includes only the exact source records referenced by those claims and their exact source versions.
- Includes related contradiction records and provenance events for the lesson's claim/source/contradiction entities.
- Current-revision support, pending, stale, and revision-mismatch counts remain distinct.
- The panel disables export and claim linking if the local provenance ledger is malformed, preventing a misleading incomplete report.

## Safeguards
- Source states and verification metadata are exported as recorded in the local ledger; the export does not independently verify them.
- Historical and stale claims remain visible rather than being silently rewritten as current.
- Only source records referenced by the lesson's claim links are included; no source identity is inferred from bibliography text.
- Claim support counts require the exact current lesson revision; old-revision claims remain historical and stale for current coverage.
