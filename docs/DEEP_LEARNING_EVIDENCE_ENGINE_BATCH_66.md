# Batch 66 — compound-passage triage and atomic-claim safeguards

## Implemented
- Added a deterministic lexical flag for bilingual passages containing three or more sentence-like units in either language, or unusually long paired passages.
- Added Persian and English labels that explicitly recommend splitting compound passages into atomic claims before source-level review.
- Preserved the distinction between a paragraph-level review candidate and a scientific claim. The heuristic does not split text or assert how many independent claims a passage contains.
- Added unit coverage for compound-passage detection and retained candidate validation for the expanded flag vocabulary.

## Safeguards
- Sentence counting is punctuation-based and language-agnostic only at a coarse heuristic level; it may over- or under-count sentences.
- Long or multi-sentence text is not necessarily scientifically compound. The flag is a human-review prompt, not an automatic finding.
- No claim is auto-created, approved, or linked to a source by this heuristic.
