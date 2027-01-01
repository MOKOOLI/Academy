# Deep Learning Evidence — Batch 95

## Exact-revision cohort profiles

- Added a deterministic, read-only profile for each exact `lessonId + lessonRevision` cohort.
- Profiles count valid events by status (scored, unscored, invalidated, superseded), distinct sessions, distinct item-and-item-revision pairs, dimensions, modes, and transfer attempts.
- Each profile includes the first and last observed attempt timestamps.
- The bilingual integrity panel displays the profile without exposing learner response text or score values.

## Interpretation boundaries

- Cohort profiles describe evidence-record coverage only.
- No mean score, mastery state, score trend, learning gain, causal effect, or cross-revision comparison is calculated.
- A change in item/session composition is descriptive and does not establish semantic equivalence or difficulty equivalence.
- Profiles are scoped to an exact lesson revision; historical revisions remain separate.
- Existing local records remain read-only. No schema migration, network request, or paid service is introduced.

## Validation

- Added a regression test covering separate lesson revisions, distinct sessions/items, event statuses, and transfer-mode counting.
- CI validation is required before this batch is considered complete.
