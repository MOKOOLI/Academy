# Deep-learning evidence engine — Batch 100

## Chronological evidence ordering

A shared chronological comparator now orders evidence by parsed occurrence time, then original timestamp representation, then event ID. This makes equal-instant records deterministic without rewriting their timestamps.

Dimension summaries use this comparator before deriving the latest evidence timestamp.

## Recommendation evidence references

Recommendations now cite the five most recent scored events in chronological order:
- For a dimension-specific action, only scored events from the selected dimension are considered.
- For the all-dimensions transfer action, the five most recent scored events across dimensions are considered.
- Ledger insertion order no longer controls which event IDs appear in the recommendation.

## Regression coverage

Tests verify reversed-order equivalence for equal-instant timestamps and for recommendation evidence references, including selection of the most recent five scored events.

## Scope

This changes ordering and reference selection only. It does not change scoring, mastery thresholds, recommendation priorities, or learner evidence records.
