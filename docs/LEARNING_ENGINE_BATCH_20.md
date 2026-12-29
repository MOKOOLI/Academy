# Batch 20 — Adaptive cumulative assessment and portable history

## Delivered in this batch
- Replaced the fixed cumulative-set builder with an adaptive builder that can add focused questions for chapters identified as weak in recent attempts, while capping selection at the available unique questions per chapter.
- Kept the existing deterministic seed/rotation behavior and the default 44-question / 22-chapter baseline when no focus history exists.
- Hardened assessment grading: rejects missing answers, out-of-range options, unknown question IDs, duplicate item IDs, invalid seeds, and invalid adaptive parameters.
- Added a versioned browser-local cumulative assessment history with strict runtime validation, duplicate-attempt protection, a 50-attempt retention cap, and safe behavior when storage is malformed or unavailable.
- Stored exact missed-question IDs and weak chapter IDs in each attempt; recent weak chapters are prioritized with a recency-weighted ranking.
- Added an attempt trend indicator (improving / declining / stable / insufficient data) without treating it as a validated psychometric measure.
- Integrated adaptive question selection, automatic result persistence, bilingual history indicators, and chapter-level diagnostics into the cumulative assessment panel.
- Extended the allowlisted progress backup schema to export, validate, and restore cumulative assessment history without touching unrelated browser data.
- Lazy-loaded lesson, book explorer, review queue, mastery dashboard, backup, and cumulative-assessment workspaces to reduce initial application JavaScript.
- Added regression tests for adaptive selection, no-duplicate guarantees, invalid/missing answers, history validation, recency-weighted focus, trends, and backup round-trips.

## Scientific and product boundaries
- The current question bank is the existing set of original bilingual lesson questions; this batch improves selection and longitudinal feedback, not the number of authored scientific questions.
- Multiple-choice grading remains deterministic. No semantic/free-text grading or AI diagnosis of misconceptions was added.
- A chapter below 80% or with missed items is prioritized for practice; this is a formative rule, not proof of knowledge deficit.
- The history trend compares adjacent stored assessment percentages; it is not a validated measure of long-term retention.
- Data remain local to the browser. No account, cloud sync, telemetry, paid API, or external service was added.
- Roadmap counts are unchanged until task-level audit evidence supports new completion claims.

## Verification
- PR CI run `52513547780` passed on commit `2cc170dcca72bab3111e65ee5f25d7e983be4be5`: TypeScript, 28 test files / 245 tests, production build, and dependency audit (0 vulnerabilities).
- The minified initial entry chunk is 173.39 KB (57.00 KB gzip), down from 582.34 KB (168.70 KB gzip) before lazy-loading; the prior >500 KB chunk warning is no longer emitted.
- Main-branch CI remains required after merge.
