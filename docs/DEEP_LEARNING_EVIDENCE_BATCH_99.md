# Deep-learning evidence integrity — Batch 99

## Stable diagnostics for equivalent timestamps

Timestamp ordering in revision lineage and revision cohorts now uses the parsed instant first and the original ISO timestamp string as a deterministic tie-breaker. Equivalent instants represented with different UTC offsets therefore produce stable first/last timestamp fields regardless of input order.

## Stable finding ordering

Findings retain severity, event, record, and code as their primary sort keys. When those keys tie, references and then the diagnostic message provide deterministic tie-breakers. This removes dependence on stable-sort preservation of the incoming ledger order for otherwise tied findings.

## Regression coverage

- Equivalent instants with different ISO offset representations produce byte-for-byte equivalent audit reports when event order is reversed.
- Duplicate review findings with the same record/event/code keys but differently formatted reviewer references are consistently ordered.

## Scope

The audit preserves the original timestamp representation; it does not normalize or rewrite stored evidence.
