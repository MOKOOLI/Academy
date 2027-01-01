# Deterministic scientific audit exports — Batch 103

## Change

Per-lesson scientific audit exports now use stable ordering for all source-backed collections:
- current-revision bilingual candidates by source path and candidate ID;
- matching review events by review instant, original timestamp, and review ID;
- claims by claim ID;
- linked source records by source ID and version;
- contradictions by contradiction ID;
- related provenance events by event instant, original timestamp, and event ID;
- revision mismatch records by claim ID and prior revision.

This makes equivalent ledgers produce the same export even when their arrays were loaded or assembled in a different order.

## Verification boundary

The export is a reproducibility improvement, not a scientific approval. Source records, review events, and claim assessments retain their original meanings and statuses. Reviewer identity remains self-declared, and lesson approval still requires qualified independent review.
