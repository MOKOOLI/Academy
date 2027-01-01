# Batch 71 — evidence planner integrity and clock-skew safeguards

## Implemented
- The revision-scoped evidence planner now validates every input record against the shared evidence-event contract before it can influence recommendations.
- Duplicate event IDs are rejected deterministically; malformed records are counted separately from valid-but-ineligible records.
- Future-dated scored events are excluded from planning and surfaced as a clock-skew diagnostic.
- Unscored, invalidated, superseded, malformed, duplicate, and future-dated records cannot influence evidence summaries or next-step recommendations.
- Plan output now reports rejected-event count, duplicate IDs, and future-event count while preserving the existing observed/excluded counts.
- Task ordering now includes lesson revision as a stable tie-breaker, and planning does not mutate the supplied event array.

## Scientific and data safeguards
- This remains a transparent evidence-collection planner, not a mastery classifier or automated grader.
- A future timestamp is treated as ineligible evidence for this planning run; the original stored record is not modified or deleted.
- Validation checks structural contract and provenance fields only; it does not verify the scientific correctness of a source or learner response.
- No evidence, source, review, or mastery status is fabricated or promoted.

## Verification
- Automated verification is delegated to the repository CI after this commit. No test result is claimed until the exact commit's CI run completes.
