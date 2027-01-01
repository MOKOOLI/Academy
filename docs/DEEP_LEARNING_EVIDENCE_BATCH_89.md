# Batch 89 — Human-review evidence integrity hardening

This increment closes provenance gaps in scored teach-back evidence.

- Every rubric criterion must have its own exact `rubric-rating:<criterionId>:<score>/<maxScore>` source reference; a generic rating marker is insufficient.
- Human review is limited to 20 unique criteria and cannot predate the learner attempt.
- Source references must be unique and remain within the engine's 30-reference event limit. The review creator deduplicates references and fails explicitly if the complete provenance cannot fit; it never silently truncates evidence.
- The human-review creator preserves the original event and emits criterion-specific provenance.
- The review agreement module's unused type import is removed, fixing the TypeScript CI blocker from Batch 88.

These checks establish structural integrity, not reviewer authentication, scientific correctness, or automated grading. Reviewer identity remains a supplied reference and must be authenticated by a trusted application layer before production use.
