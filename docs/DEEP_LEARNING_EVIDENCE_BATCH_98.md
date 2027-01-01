# Deep-learning evidence integrity — Batch 98

## Collision-safe composite identities

Composite identities are encoded as JSON tuples instead of delimiter-concatenated strings. This prevents distinct values containing separators such as `::` or `@` from accidentally producing the same internal key.

Applied to event + normalized reviewer identity, event + normalized adjudicator identity, and exact rubric ID + version + review-reference tuples in review and adjudication batch validation.

## Adjudicator reuse audit

The read-only evidence audit detects multiple adjudication records that reuse the same normalized adjudicator identity for one learner event. All colliding adjudications are excluded, with a dedicated `DUPLICATE_ADJUDICATOR_IDENTITY` finding and stable rejection counts.

## Regression coverage

Tests cover delimiter-bearing identities, exact rubric tuple distinctions, and reversed-order adjudicator collision batches. Existing unique records remain accepted.

## Scope

This is structural collision detection. It does not authenticate reviewer identities or infer which conflicting record is legitimate.
