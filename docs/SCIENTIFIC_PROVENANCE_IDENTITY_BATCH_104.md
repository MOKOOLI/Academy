# Scientific provenance identity hardening — Batch 104

## Changes

- Source/version pairs now use JSON tuple identities rather than delimiter concatenation for uniqueness checks, claim-link identities, and contradiction reference deduplication.
- Newly recorded source lifecycle events use the namespaced `source-version:[sourceId,version]` entity identity.
- Per-lesson exports match the structured identity exactly.
- Legacy `sourceId@version` lifecycle events remain exportable only when that flattened key is unique across the ledger. If two source/version pairs collide under the legacy encoding, the event is deliberately left unattributed rather than risking cross-linking.
- Added regression coverage for colliding pairs such as `["alpha@beta","gamma"]` and `["alpha","beta@gamma"]`.

## Compatibility and limitations

- The persisted ledger schema remains version 1; the new event entity IDs are additive strings and existing non-source entity IDs are unchanged.
- Existing legacy source events are not rewritten. Ambiguous legacy identities cannot be safely reconstructed after the fact and are excluded from per-lesson source attribution.
- This hardening improves identity integrity; it does not verify source content, establish that a source supports a claim, or constitute independent scientific review.
- All authored lesson candidates remain pending until qualified human review.
