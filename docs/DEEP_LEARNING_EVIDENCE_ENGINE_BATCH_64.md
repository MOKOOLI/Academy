# Batch 64 — deterministic scientific content audit queue

## Scope
- Exposes the exact authored lesson packs to audit tooling without copying or rewriting lesson content.
- Extracts paired Persian/English instructional text from bilingual scalar fields and parallel language arrays.
- Captures stable candidate identity, lesson ID, exact lesson content revision, source path, and a coarse content kind.
- Builds a separate report for every authored lesson, including lessons with no extracted candidates.
- Integrates the candidate queue into the existing bilingual Scientific Provenance Studio.

## Review dimensions
Each candidate is queued for human review across factual accuracy, source support, scope and qualification, mechanistic accuracy, quantitative precision, bilingual equivalence, and pedagogical simplification risk.

## Safeguards and limitations
- Extracted text is a review candidate, not a claim proven to be independently testable or scientifically factual.
- Every candidate remains pending. Extraction does not score correctness, verify references, assess translation quality, or approve content.
- Source path and content revision are provenance aids, not cryptographic signatures.
- The report does not infer missing citations, resolve DOIs, or invent primary literature.
- Human reviewers must split compound passages into atomic claims when needed, inspect the full context, verify exact source passages, and document uncertainty or disagreement.
- Automated tests establish deterministic extraction and schema behavior only; they do not establish scientific validity.

## Verification
Pending exact-head GitHub Actions verification.
