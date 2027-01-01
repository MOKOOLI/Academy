# Batch 89 — Human-review evidence integrity hardening

This increment improves the human-review creation path while preserving compatibility with existing evidence consumers.

- The review creator emits an exact `rubric-rating:<criterionId>:<score>/<maxScore>` reference for each rubric criterion.
- Human review is limited to 20 unique criteria and cannot predate the learner attempt.
- The creator deduplicates provenance references and fails explicitly if the complete set would exceed the engine's 30-reference event limit; it never silently truncates evidence.
- The scored event preserves the original event identity, revisions, session and occurrence time.
- The Batch 88 TypeScript CI blocker (unused type import) is removed.
- Review-disagreement tests now compare criterion ratings on a normalized scale, rather than mistakenly comparing event-level score values.

Important boundary: the shared evidence validator retains its existing compatibility contract for historical and adjacent review workflows. Exact criterion-level marker verification is guaranteed by the new creator output, but a generic event imported from elsewhere is not cryptographically authenticated. Reviewer identity remains a supplied reference and must be authenticated by a trusted application layer before production use. This is structural integrity work, not scientific correctness or automated grading.
