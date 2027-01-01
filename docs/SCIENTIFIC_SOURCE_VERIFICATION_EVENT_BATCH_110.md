# Batch 110 — verified-source audit payload binding

Date: 2027-01-01

## Change

For every source whose current lifecycle state is `verified`, ledger validation now requires exactly one matching `source-verified` event and requires the event actor, timestamp, and note to match the source's `verifiedBy`, `verifiedAt`, and `verificationNote` fields.

New structured source/version entity IDs are preferred. A legacy flattened entity ID is accepted only when it uniquely identifies one source/version pair; ambiguous legacy IDs are not attributed to a specific source.

## Regression coverage

Tests mutate each verification metadata field and the corresponding event payload to confirm that forged reviewer identity, note, timestamp, or actor causes validation to fail.

## Boundary

This binds the self-declared verification record to its local audit event; it does not authenticate the reviewer or independently verify a DOI, publisher record, or scientific claim.

## Verification

- Code commit: `5174f3306929194435a67a9c71fcf9d10a735182`.
- Regression-test commit: `5ea16f017dc8dc4230f9231c38dea02ff3d3127e`.
- CI run `53165705393` passed Node 20, Node 22, and Node 24 on the Batch 110 code/test head, including Chromium browser E2E, TypeScript, unit/regression tests, dependency audit, and production build. The exact latest documentation head also passed in CI run `53165900399` across Node 20, Node 22, and Node 24.
