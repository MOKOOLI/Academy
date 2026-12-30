# Batch 25 — Adaptive retrieval sequencing

## Delivered implementation

- Added a deterministic adaptive practice scheduler for the durable-learning coach.
- The first two authored cards remain a stable foundation; the remaining cards are reordered from the learner's local mastery records.
- Overdue topics receive the strongest scheduling priority, with overdue age capped at one year to prevent unbounded scores.
- Weak recent performance raises priority even when a topic is not yet due.
- High-confidence / low-accuracy patterns receive an additional corrective-practice priority.
- A domain-run guard avoids unnecessary streaks of the same subject area while preserving every card exactly once.
- The scheduler validates its inputs, does not mutate card or mastery data, and has no network, account, telemetry, or paid-service dependency.
- Integrated the scheduler into StudyCoach using the existing browser-local progress store.

## Important boundaries

- This changes practice order only; it does not grade free-text answers or verify scientific correctness.
- The existing learner-entered rubric remains formative self-assessment, not an independent assessment.
- A missing mastery record is treated as an unattempted topic, not as a weak topic.
- The authored foundation sequence is preserved to avoid introducing interleaving before initial orientation.

## Automated verification

The new adaptive-practice test suite covers foundation preservation, overdue prioritization, weak-performance prioritization, immutability, card uniqueness, domain-run control, and invalid input handling. CI remains the release evidence; this document does not claim local execution.
