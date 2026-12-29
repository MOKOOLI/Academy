# Learning Engine Batch 06 — first original scientific lesson and visual learning tools

**Date:** 2026-12-29  
**Verified commit:** `7cecc8ebc5ec3e6d78be9489f98895235b2e7fa5`

## Original chapter lesson

Added an original Persian lesson draft for Lehninger 8th edition, Chapter 6 (Enzymes), without reproducing textbook prose, publisher figures, or test-bank material.

The lesson includes:
- Five measurable learning objectives.
- Four original explanation sections covering catalysis, Michaelis–Menten assumptions, Km/Vmax/kcat, and classical inhibition patterns.
- Three equations with interpretation and units.
- A three-stage enzyme catalytic cycle.
- A worked Michaelis–Menten calculation.
- Four misconception checks with corrective explanations.
- A transfer case based on experimental changes in apparent Km and Vmax.
- Five retrieval questions with item-level feedback and an 80% pass threshold.
- Bibliographic references for further study.

## Interactive learning models

- Added a live Michaelis–Menten rate calculator with Vmax, Km and substrate sliders.
- Added a responsive SVG saturation curve and current-state marker.
- Added a classical inhibition-pattern classifier. It distinguishes competitive, pure noncompetitive, uncompetitive and mixed patterns, while refusing to label noncanonical parameter combinations as one of those patterns.
- Added unit tests for kinetic calculations, curve sampling, inhibition classification, lesson structure and quiz feedback.
- Marked only `lehninger-06` as `lesson-draft`; the other indexed chapters remain `not-yet-authored`.

## Mechanism-map improvements

- Added strict map validation for chapter identity, node/edge identifiers, node kinds, endpoints, self-links, duplicate relationships and timestamps.
- Added JSON import/export with cross-chapter import rejection.
- Added deletion of individual nodes and their dependent edges, plus individual edge deletion.
- Reloads the correct chapter map when navigating between chapters.
- Handles unavailable/corrupt local storage without silently claiming persistence.

## Learning analytics and storage

- Added per-book activity progress and future-review counts to the learning dashboard.
- Deduplicates completed activity IDs and ignores unknown IDs.
- Deduplicates review records by chapter and keeps the latest event.
- Filters dashboard completion data to known chapter/activity pairs.
- Added explicit error feedback when chapter activity persistence fails.
- Hardened mastery evaluation against empty chapter IDs, invalid timestamps and malformed incoming attempts.

## Verification

GitHub Actions run **158** passed on Node.js 24.24.0 / npm 11.21.3:
- npm audit: **0 vulnerabilities**
- TypeScript typecheck: passed
- Vitest: **12 test files, 130 tests passed**
- Vite production build: passed

## Roadmap and limitations

- The 1,000-item roadmap has **55 completed** and **945 pending** tasks; only task BA1K-0067 was newly marked complete in this batch.
- The enzyme lesson is an original draft, not expert-reviewed or published scientific material.
- The lesson currently covers one chapter only. It must not be represented as completion of the remaining 412 indexed chapter lessons.
- The quiz is objective auto-scoring for its fixed questions; it does not semantically grade free-text scientific explanations.
- Mechanism-map validation is structural, not a scientific correctness checker.
- Data remains browser-local. No cloud sync, telemetry, paid API or external service was introduced.
- `package-lock.json` is still absent; reproducible dependency locking remains open.
