# Learning Engine Batch 05 — review integrity and local data hardening

## Scope

This batch closes a gap between the chapter-level review scheduler, the dashboard and the home-screen review queue. It also hardens local learning records and backup imports.

## Implemented

- Added a shared runtime validator for chapter review records, including chapter identity, interval, confidence, grade, lapse count and timestamp checks.
- Prevented a review record from being reused for a different chapter.
- Rejected invalid recall grades, blank chapter IDs and invalid scheduling clocks.
- Kept review scheduling deterministic across UTC day boundaries.
- Added a single review-queue adapter reading the exact local-storage key written by chapter learning.
- Decorated queue items with their book and chapter titles, ordered due/upcoming items and ignored unknown chapter IDs.
- Deduplicated duplicate records for a chapter by retaining the latest review event.
- Rewired the home-screen queue: opening a due item now navigates to the matching book and chapter, not the unrelated lipid demo lesson.
- Reused chapter-review validation in the chapter plan and learning dashboard.
- Added strict runtime validation for mastery history before it is retained or aggregated.
- Normalized imported/exported progress, deduplicated completion IDs, and filtered malformed mastery/confidence fields.
- Added regression tests for invalid records, cross-chapter contamination, duplicate records, queue ordering, malformed JSON, backup versions and date boundaries.

## Verification

- GitHub Actions runs 90–94 passed for the scheduler, queue, storage and mastery-history changes.
- UI integration changes were pushed afterward; the latest runs for those commits must pass before this batch is considered fully CI-verified.
- CI dependency installation continues to report 6 audit findings (3 moderate, 3 critical); no blind dependency upgrades were made.

## Scope honesty

- The 1,000-item roadmap remains at 54 completed and 946 pending. This batch does not mark unrelated pre-existing roadmap entries complete merely to inflate the count.
- Review scheduling remains heuristic and local-first; it is not a clinically validated learning-science model.
- Data remains in the current browser profile. No cloud sync, telemetry, paid API or external service was added.
