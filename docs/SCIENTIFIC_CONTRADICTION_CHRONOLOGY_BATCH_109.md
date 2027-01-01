# Batch 109 — contradiction chronology validation

Date: 2027-01-01

## Change

Contradiction resolution and acknowledgement timestamps may not precede the recorded opening timestamp.

- `resolveSourceContradiction` rejects earlier resolution timestamps.
- `validateScientificProvenanceLedger` rejects imported records whose terminal timestamp predates opening, even when the matching event payload was altered to carry the same earlier timestamp.
- A resolution at the exact opening timestamp remains valid; the rule prevents temporal inversion without imposing an arbitrary minimum review interval.

## Regression coverage

Tests verify rejection of an earlier resolution through the public transition function and rejection of a forged record/event pair with an earlier terminal timestamp.

## Boundary

This is a chronology consistency check, not proof that the review happened at the stated time or that the reviewer identity is authenticated.

## Verification

- Code commit: `d21c7df6b43b5eb7f691914eafd1318af8e26ba4`.
- Regression-test commit: `3b594199ac3395b9a5f29d85ea0ef0ff4c78ec94`.
- CI run `53165377544` passed Node 20, Node 22, and Node 24 on the Batch 109 code/test head, including Chromium browser E2E, TypeScript, unit/regression tests, dependency audit, and production build. Documentation-only commits followed; exact latest documentation-head CI remains to be checked.
