# Batch 84 — item diversity guard and executable practice modes

## Changes
- Strong dimension-specific evidence now requires at least two distinct item revisions, in addition to three sessions, delayed retrieval, the score threshold, and the transfer-only gate where applicable.
- The engine reports `distinctItems` so the dashboard can explain why evidence is still provisional.
- Evidence study tasks now include the elicitation mode appropriate to their dimension (recall, mechanism map, numeric, data case, transfer case, or teach-back), allowing the next UI layer to route learners to the right kind of activity rather than only naming a dimension.

## Scientific boundary
- Different item IDs are a conservative structural diversity check, not semantic duplicate detection. The system does not claim to detect paraphrases or near-duplicate questions.
- The two-item threshold is an explicit product safeguard, not a validated psychometric cut score.
- Strong evidence remains dimension-specific and revision-scoped.
