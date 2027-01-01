# Deep-learning evidence integrity — Batch 97

## Duplicate identity collision policy

The read-only evidence audit now rejects **all** structurally valid records that share a supposedly unique identity, rather than accepting whichever record happens to appear first in an input array.

- Learner evidence events: every event in a duplicate event-ID group is excluded from the valid evidence set. Duplicate IDs are unique and sorted in the diagnostic list.
- Independent review sidecars: every record sharing a review ID or the same event/reviewer identity is excluded.
- Adjudications: every record sharing an adjudication ID is excluded.
- Malformed records continue to be rejected independently.
- Rejection counts include every excluded record. The audit does not mutate, repair, delete, or select a preferred record.

This prevents input ordering from silently deciding which conflicting record is trusted. The policy is intentionally conservative: collisions require upstream reconciliation rather than an arbitrary first-wins decision.

## Regression coverage

Tests cover reversed input order for event, independent-review, and adjudication collisions, including stable counts and complete audit reports. Existing event duplicate-count expectations were updated to reflect rejecting both members of a collision group.

## Scope and limitations

This is structural integrity reporting, not identity verification, provenance authentication, or a claim about learning gains. The audit remains read-only and does not infer which colliding record is authentic.
