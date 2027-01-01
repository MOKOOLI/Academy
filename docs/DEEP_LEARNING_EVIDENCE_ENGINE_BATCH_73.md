# Batch 73 — revision-aware spaced evidence review scheduler

## Implemented
- Added a deterministic review-calendar engine for every observed learning dimension within each lesson revision.
- Review tasks expose the latest evidence timestamp, configured interval, due timestamp, urgency, source event IDs, and an explicit rationale.
- Dimension-to-task-mode mapping selects recall, mechanism mapping, numeric work, data interpretation, transfer cases, or human-reviewed teach-back.
- Invalid, duplicate, unscored, invalidated, superseded, and future-dated records cannot affect scheduling.
- Lesson revisions remain isolated; no evidence is blended across revisions.
- Intervals are configurable and visible product defaults (1 day emerging, 3 days provisional, 7 days strong evidence), not a claim that one forgetting curve fits every learner or subject.
- Added tests for due/overdue boundaries, revision isolation, event exclusions, task modes, policy validation, determinism, immutability, and output bounds.

## Scientific and learner-data boundaries
- The scheduler does not grade responses, infer misconceptions, or upgrade mastery states.
- A scheduled item is a prompt to collect fresh evidence, not a guarantee of retention.
- Teach-back remains a human-reviewed mode under the existing evidence contract.
- No network calls, telemetry, cloud storage, or automatic learner-data writes were added.

## Verification
- CI must validate this exact commit. No passing result is claimed before the repository workflow completes.
