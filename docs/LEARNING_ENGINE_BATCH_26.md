# Batch 26 — Research Radar and Socratic tutor
**Date:** 30 December 2026  
**Branch:** `feature/batch-26-research-radar-socratic-tutor`  
**Pull request:** [#19](https://github.com/MOKOOLI/Academy/pull/19)

## Delivered in this batch
### Research Radar
- User-triggered search against the Europe PMC REST API for biomedical literature records.
- Displays article title, author string, year, abstract, DOI, PMID and PMCID when supplied by the source.
- Open-access filter and links to the source record and PMC full text where a PMCID is available.
- Six-hour browser-local cache, a short request cooldown, query length validation, upstream HTTP/429 error handling.
- Search is explicit and does not transmit learner answers, tutor reflections or personal notes.
- No background scheduler, automated polling, bulk full-text download or other source adapter is included.

### Socratic tutor
- Bilingual, offline four-stage guided reasoning: concept clarification, mechanism reconstruction, counterfactual reasoning and transfer.
- Hint and self-check prompts; minimum/maximum response length validation.
- Topic-specific local persistence and restore of prior reflections.
- Reflections are added to the validated progress backup allowlist.
- This is a deterministic instructional scaffold, not an LLM, not an AI-generated dialogue system and not an automated scientific grader.

### Privacy and tests
- Privacy notice updated in Persian and English to describe the Europe PMC query flow and local cache.
- Unit tests cover query validation, source mapping, cache hits, cooldown, upstream errors, tutor stages, response limits, and backup validation/round-trip.

## Explicitly not completed
- Generative AI tutor and semantic free-text grading: require a model runtime/provider, safety and evaluation design, and operational/privacy decisions.
- Background research scheduling: requires a reliable server/worker or an explicitly supported browser notification strategy; a foreground-only page cannot promise scheduled execution.
- PubMed, Crossref, OpenAlex and ClinicalTrials.gov adapters: not included in this batch.
- User accounts, cloud sync and cross-device recovery: no backend/provider is configured for this repository.
- Independent scientific review and expert sign-off for the 28 Lehninger drafts.
- Full authored, cited and reviewed lessons for all 413 chapter records.
- Production hosting, public privacy notice, legal review, manual accessibility QA and rollback drill.

## Verification status
Do not treat this batch as delivered until PR #19 passes all Node 20/22/24 CI jobs, then merges, and a separate main-branch CI run passes. No scientific sign-off or production release is implied.
