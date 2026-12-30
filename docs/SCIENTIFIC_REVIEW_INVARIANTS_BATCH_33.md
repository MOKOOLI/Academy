# Batch 33 — Scientific review state and revision invariants

## Audit findings

A second pass over the Batch 30 review workflow identified several integrity gaps: evidence could be appended after approval without invalidating sign-off; a new-revision audit event was stamped with the prior revision number; persisted records did not enforce status-specific metadata or unique identifiers; and duplicate lesson/revision records could be saved together.

## Changes

- Evidence can now be added only while a record is a draft or a revision has been requested.
- The `prepared` audit event for a new revision is now stamped with the new revision number.
- Runtime validation enforces unique evidence, issue, event, and lesson/revision identities.
- Persisted issues must use a recognized severity; events must use known types, valid timestamps, valid dimensions, and revision numbers within the record history.
- Queued, active, revision-requested, and approved states require the corresponding submission/reviewer/sign-off evidence in their audit history.
- An approved record must have all eight dimensions passed, no unresolved issues, traceable evidence, a valid reviewer assignment, and a matching final approval event.
- Loading filters duplicate lesson/revision records; saving rejects duplicate identities.

## Tests

Added regression tests for post-submission evidence mutation, duplicate audit IDs, forged reviewer metadata, invalid timestamps, revision-number correctness, and duplicate record identity.

## Limitations

This remains local workflow infrastructure. Reviewer names are self-asserted, not authenticated; localStorage and the event log are not cryptographically tamper-proof. Approval in this data model is not evidence that an independent scientific review has actually occurred unless a real reviewer and their evidence are supplied by a trusted process.
