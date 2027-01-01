# Batch 107 — contradiction lifecycle event integrity

Date: 2027-01-01

## Change

The provenance validator now requires every contradiction record to be backed by its corresponding immutable lifecycle events:

- Every contradiction must have exactly one `contradiction-opened` event with the expected deterministic event ID and the exact linked claim ID.
- An `open` contradiction must not have a resolution/acknowledgement event.
- A `resolved` contradiction must have exactly one `contradiction-resolved` event referencing that contradiction ID.
- An `acknowledged` contradiction must have exactly one `contradiction-acknowledged` event referencing that contradiction ID.
- A resolution event of the wrong type, a missing event, or duplicate/mixed terminal events invalidates the ledger.

This prevents an imported ledger from changing a contradiction's state to `resolved` without preserving the resolution event, which could otherwise make a claim appear eligible for a supported assessment.

## Regression coverage

Tests cover valid open/resolved/acknowledged histories, missing opening events, missing resolution events, and mismatched resolution event types.

## Scientific boundary

This validates internal record consistency only. It does not judge whether the explanation is scientifically adequate, whether sources truly contradict one another, or whether the reviewer is qualified. Human scientific review remains necessary.

## Verification

- Code commit: `aca1b4cc9de147362979298cbeaeb963941442ff`.
- Regression-test commit: `9521959228b047c9aeae2fd2c76f92283200deff`.
- CI run `53164761215` passed Node 20, Node 22, and Node 24 on the exact Batch 107 code/test head, including Chromium browser E2E, TypeScript, unit/regression tests, dependency audit, and production build. Documentation-only commits followed; the exact latest documentation head still needs its own status check.
