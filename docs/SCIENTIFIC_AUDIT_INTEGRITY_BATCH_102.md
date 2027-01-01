# Deep audit integrity batch — 1 January 2027

## Scope

Hardening of the claim-triage export and deterministic identities used by the scientific content audit. This batch does not approve content, authenticate reviewer identity, or change any lesson's Draft status.

## Findings and fixes

1. **Source lifecycle events were omitted from per-lesson exports.** Provenance source events use `sourceId@version` as their entity identifier, while the exporter previously matched bare source IDs. The export now matches the exact linked source version. This also prevents unrelated versions of the same source from being included.
2. **Candidate identity used delimiter concatenation.** A lesson ID, revision, path, or bilingual text containing `|` could make distinct field tuples serialize to the same pre-hash string. Candidate identity now hashes a JSON tuple, preserving field boundaries.
3. **Regression coverage added.** Tests distinguish delimiter-collision candidate tuples and verify that a lesson export includes the linked source's registration and verification events but excludes a different, unlinked version.

## Boundaries

- A source verification event is an audit-history record, not proof that the source supports a specific claim.
- A claim's status is unchanged by export.
- Automated lexical triage remains a review-prioritization aid, not scientific fact-checking.
- All 28 lessons remain drafts pending qualified independent review.

## Verification

This batch must pass the complete CI matrix before it is considered verified.
