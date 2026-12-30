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

## Verification result — delivered
- PR #19 merged on 30 December 2026. Merge commit: `70105f7955fbd7c27e4ef30d9411586d7054bd18`.
- Post-merge main CI: [Run #52746165951](https://github.com/MOKOOLI/Academy/actions/runs/52746165951) — success on Node 20, 22 and 24.
- 38 test files / 323 unit and regression tests passed.
- 14 Chromium Playwright end-to-end tests passed, including new Research Radar and Socratic tutor navigation/interaction checks.
- TypeScript, production build and npm audit passed; zero vulnerabilities reported.
- API adapter tests use mocked fetch responses. A live Europe PMC network integration check and manual visual/screen-reader QA have not been performed.

No scientific sign-off or production release is implied.
