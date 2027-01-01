# Batch 64 — deterministic scientific content audit queue

## Scope
- Exposes the exact authored lesson packs to audit tooling without copying or rewriting lesson content.
- Extracts paired Persian/English instructional text from bilingual scalar fields and parallel language arrays.
- Captures stable candidate identity, lesson ID, exact lesson content revision, source path, and a coarse content kind.
- Builds a separate report for every authored lesson, including lessons with no extracted candidates.
- Detects possible missing Persian/English text pairs and unequal parallel-array lengths. These are warnings for human confirmation, not automatic translation-error judgments.
- Adds transparent lexical triage flags for numeric expressions, causal language, absolute-scope wording, and mechanistic terminology. Flags prioritize review only; they do not detect scientific errors.
- Integrates the candidate queue into the existing bilingual Scientific Provenance Studio.

## Review dimensions
Each candidate is queued for human review across factual accuracy, source support, scope and qualification, mechanistic accuracy, quantitative precision, bilingual equivalence, and pedagogical simplification risk.

## Safeguards and limitations
- Extracted text is a review candidate, not a claim proven to be independently testable or scientifically factual.
- Every candidate remains pending. Extraction does not score correctness, verify references, assess translation quality, or approve content.
- Source path and content revision are provenance aids, not cryptographic signatures.
- Lexical triage is intentionally conservative and incomplete: it may miss relevant claims or flag harmless phrasing. It is not a substitute for contextual scientific review.
- The report does not infer missing citations, resolve DOIs, or invent primary literature.
- Human reviewers must split compound passages into atomic claims when needed, inspect the full context, verify exact source passages, and document uncertainty or disagreement.
- Automated tests establish deterministic extraction and schema behavior only; they do not establish scientific validity.

## Verification
- The first CI attempt identified a TypeScript narrowing issue in candidate validation; it was corrected.
- Exact head `89497348da00d7071ab1577b2dac4480c1ddf210` passed Node 20/22/24, including browser E2E on Node 22.
- Additional bilingual-gap and lexical-triage work followed that successful run; exact latest-head CI is pending.
