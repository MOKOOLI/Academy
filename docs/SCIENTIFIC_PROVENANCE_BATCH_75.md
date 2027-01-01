# Batch 75 — contradiction-aware scientific claim integrity

## Implemented
- Scientific claim assessment now refuses a "supported" verdict whenever any linked source is explicitly classified with the "contradicts" relation.
- Persisted-ledger validation independently enforces the same invariant, so a forged or manually edited supported state cannot pass validation.
- Existing provenance tests now distinguish background sources from explicitly contradictory links.
- Added regression coverage for both the write path and ledger validation, while preserving contested assessments.

## Scientific integrity
- A verified supportive source does not erase a linked contradictory result.
- Contradictory evidence remains visible; the system does not silently remove, downgrade, or resolve it.
- Reviewers may retain contested or uncertain states. A new claim/review record is required if the scientific interpretation changes.
- This is a conservative evidence-governance rule, not automated scientific adjudication.

## Verification
- The exact commit requires CI. No test pass is claimed until the workflow finishes.
