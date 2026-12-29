# Batch 19 — Adaptive review workload and retention insights

## Scope
This batch strengthens the existing offline-first spaced-retrieval workflow. It does not claim to add semantic grading, expert validation, cloud synchronization, or a quantitative memory-retention predictor.

## Delivered
- Added a pure review-insights module that consolidates due and upcoming chapter records and safely deduplicates by chapter using the latest review timestamp.
- Added deterministic priority bands: overdue by at least seven full days, recently overdue, due now, at-risk upcoming, and stable spaced recall.
- Added workload indicators for overdue count, due today, next seven days, at-risk chapters, estimated due-review minutes, and a bounded suggested daily target.
- Added transparent at-risk flags for repeated lapses, low recall grades, and high-confidence/low-recall mismatch. These are study prompts, not diagnoses of a learner or scientific misconceptions.
- Added stable-retrieval recognition only when at least three repetitions, a recall grade of 3 or 4, and an interval of at least 14 days are all present.
- Integrated the indicators into the review queue in Persian and English, including responsive layout and an overdue-age prompt.
- Added 15 focused unit tests for date boundaries, priority, risk, stability, workload estimates, deduplication, and invalid reference dates.

## Validation boundaries
- The workload estimate is a simple planning heuristic of four minutes per due review; it is not measured learner time.
- The daily target is a bounded heuristic, not a medical, cognitive, or psychometric recommendation.
- All progress remains browser-local. No network, telemetry, account, or paid dependency was added.
- No roadmap item was marked complete in this batch; the audited roadmap count remains 55/1,000 until its task-level evidence is reconciled.
- CI must pass on the PR and on the resulting main commit before this batch is called verified.
