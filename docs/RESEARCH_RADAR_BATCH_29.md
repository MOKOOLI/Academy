# Batch 29 — cross-source Research Radar aggregation

Date: 30 December 2026  
Repository: `MOKOOLI/Academy`

## Delivery

Research Radar now supports either a single selected provider or a user-triggered search across all five public sources:
- Europe PMC
- PubMed
- Crossref
- OpenAlex
- ClinicalTrials.gov

Cross-source aggregation:
- runs provider requests independently;
- preserves results from providers that succeed when another provider fails;
- reports partial provider failures;
- attributes each result to its source or sources;
- merges records only when DOI or PMID identifiers match;
- deliberately avoids title-only deduplication to reduce false merges.

## Privacy and storage

The learner must explicitly submit a search. The app sends the search query to the selected provider(s), not learner notes or tutor reflections.

Provider-specific cache and cooldown keys are now included in the managed-data allowlist. The Privacy & Data screen can inventory and delete these keys while preserving unrelated browser storage. Provider caches are isolated by source so concurrent all-source searches cannot overwrite one another's cache entries.

## Validation added

- Cross-provider DOI deduplication test.
- Partial-provider-failure test.
- Provider-specific cache and cooldown deletion test.
- Browser smoke test for the all-five-sources selector.

## Boundaries

- This is metadata aggregation, not full-text retrieval.
- A shared DOI/PMID is used for identity matching; title similarity is not enough to merge records.
- Open-access labels are shown only when supplied by a provider. Lack of a label is not proof that an article is closed access.
- Registry records are not proof of clinical efficacy.
- No automated evidence grading, clinical recommendation, background monitoring, or AI synthesis is claimed.
- Live provider availability, rate limits, and browser CORS must be verified on the actual deployment host.
