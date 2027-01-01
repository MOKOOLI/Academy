# Batch 106 — verified evidence-link invariants

Date: 2027-01-01

## Change

A claim assessed as `supported` must have at least one verified direct or indirect evidence link. In addition, **every** direct or indirect evidence link attached to that claim must resolve to a source version whose current lifecycle state is `verified`.

The rule is enforced in two places:

- `assessScientificClaim` rejects promotion when any direct/indirect link points to an unverified, superseded, retracted, or withdrawn source version.
- `validateScientificProvenanceLedger` rejects imported or restored ledgers that attempt to retain a supported status with any non-verified direct/indirect evidence link.

Background links remain contextual and do not count as evidence support. Explicit `contradicts` links and open/acknowledged contradictions continue to block supported status.

## Why

The previous “at least one verified source” rule was insufficient for a claim linked to multiple direct/indirect sources: a single verified source could mask another source that had become unverified or withdrawn in a forged or stale imported ledger. The stricter invariant matches the existing source-lifecycle behavior, which invalidates a supported claim when one of its evidence-bearing sources changes state.

## Regression coverage

- A mixed ledger with one verified direct source and one withdrawn direct source cannot validate while the claim remains supported.
- A new supported assessment is rejected when any direct/indirect source link is not currently verified.

## Scientific boundary

This is a data-integrity and workflow invariant only. It does not establish that a source is authentic, that its locator supports the claim, that a reviewer is qualified, or that the scientific claim is correct. Source verification remains a documented human action and independent scientific review remains mandatory.

## Verification

- Code commit: `4028662354151faa2600ad0b44715a4a14a544c5`.
- Regression-test commit: `c0d4521813373e22ff42dec1cb94b7606f59fe55`; fixture correction: `cfe7f8ef26dcb86adc55305d4b2dcaec31a97b9d`; final mutation guard code: `7f052f468e1d7f21ee9feca339e9a0fc80f542a3`; final regression tests: `bd97e96921623bb1ddc709f3d8bd09c872ac101d`.
- Initial CI run `53164098371` exposed an invalid test fixture (the withdrawn source was only a background link); the fixture was corrected. CI run `53164301266` passed Node 20 and Node 24 while Node 22 browser E2E was still running. A final exact-head CI run `53164398988` passed the exact Batch 106 code/test head on Node 20, 22, and 24, including Chromium browser E2E, TypeScript, unit/regression tests, dependency audit, and production build. Documentation-only commits followed; CI run `53164460015` is running against the latest documentation head.
