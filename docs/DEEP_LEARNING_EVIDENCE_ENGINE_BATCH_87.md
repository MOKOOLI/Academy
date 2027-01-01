# Deep Learning Evidence Engine — Batch 87

## Local response capture with explicit unscored status

- Added a bounded optional response-text field to evidence events (maximum 20,000 characters).
- Added a deterministic event factory for revision-bound practice responses; event ID, session ID, and clock are injected.
- The command center now lets learners save a response against the selected lesson revision and elicitation mode.
- Responses are stored only in the existing local evidence ledger. No network synchronization is introduced.
- Captured responses are always `unscored`, carry no numeric score, and remain excluded from mastery summaries and scored study planning.
- Added tests for persistence, validation, revision provenance, and the unscored boundary.

## Safety and interpretation

A saved response is an artifact of practice, not proof of correctness. The feature does not use an LLM, automatic grading, or self-reported confidence to create a score. Human review remains necessary for teach-back scoring.
