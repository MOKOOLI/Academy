# Batch 90 — Cross-ledger evidence integrity audit

Adds a read-only audit across the learner evidence ledger, independent reviewer sidecars, and adjudication records.

The report checks:
- invalid and duplicate learner events;
- exact criterion-level source references and recomputed weighted review scores;
- independent-review orphan records, chronology, reviewer identity collisions, and rubric/criterion alignment;
- adjudication orphan records, missing compared-review references, adjudicator/reviewer identity collisions, chronology, and complete resolved-criterion coverage;
- stable severity counts and deterministic finding ordering.

The audit never changes local storage, regrades prose, repairs records, or removes history. A clean report means only that the inspected records pass these structural cross-ledger checks. It does not prove reviewer identity, blinding, scientific validity, inter-rater reliability, or correctness of a final decision.
