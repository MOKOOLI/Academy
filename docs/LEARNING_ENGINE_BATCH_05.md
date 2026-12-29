# Learning Engine Batch 05 — review integrity and local data hardening

## Scope

This batch closes a gap between the chapter-level review scheduler, the dashboard and the home-screen review queue. It also hardens local learning records, backup imports and the development dependency tree.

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
- Added guarded review writes with visible quota/storage failure feedback instead of silently claiming success.
- Added strict runtime validation for mastery history before it is retained or aggregated.
- Normalized imported/exported progress, deduplicated completion IDs, and filtered malformed mastery/confidence fields.
- Added regression tests for invalid records, cross-chapter contamination, duplicate records, queue ordering, malformed JSON, backup versions, safe persistence, write failures and date boundaries.
- Added an npm audit summary to CI, upgraded Vite to 6.4.6 and Vitest to 4.1.12, and removed the six reported dependency vulnerabilities.

## Verification

- GitHub Actions run 111 passed on Node.js 24.24.0 / npm 11.21.3: TypeScript typecheck, 11 test files, 108 tests, production build and dependency audit.
- The npm audit step reports **0 vulnerabilities** after the compatible Vite/Vitest security upgrade.
- Intermediate UI runs 95–96 failed because the App callback had not yet been updated to the new chapter-specific queue contract; the subsequent integration snapshots passed.
- Updated actions/checkout to v5 and actions/setup-node to v6 (both run on Node 24); the final CI run no longer emits the Node.js 20 action-runtime deprecation warning.\n- Two intermediate attempts on Node 22 failed during npm dependency resolution with an npm Arborist `edgesOut` error; switching CI to Node 24/npm 11 resolved it, and the full pipeline passed.

## Scope honesty

- The 1,000-item roadmap remains at 54 completed and 946 pending. This batch does not mark unrelated pre-existing roadmap entries complete merely to inflate the count.
- Review scheduling remains heuristic and local-first; it is not a clinically validated learning-science model.
- Data remains in the current browser profile. No cloud sync, telemetry, paid API or external service was added.
- A committed npm lockfile is still missing, so exact transitive dependency reproducibility remains open.
