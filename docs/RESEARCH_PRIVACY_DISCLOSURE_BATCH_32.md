# Batch 32 — Research Radar privacy disclosure alignment

## Audit finding

The Privacy Center and repository privacy notice still described Research Radar as sending queries only to Europe PMC. After Batch 29, the interface and provider adapter support five selectable sources: Europe PMC, PubMed, Crossref, OpenAlex, and ClinicalTrials.gov. The previous wording was incomplete and could mislead users.

## Changes

- Updated the Persian and English privacy notice to describe manual, user-triggered queries to the selected provider(s), including the all-five option.
- Clarified that the search phrase and ordinary technical request data may be processed by external providers under their own policies.
- Disclosed provider-specific local cache/cooldown records and the six-hour cache lifetime.
- Disclosed local scientific-review records and reviewer notes, and clarified that they are excluded from the current learning-progress backup.
- Updated the in-app Privacy Center to match the implemented provider behavior.
- Extended the browser privacy deletion test to seed and verify deletion of the scientific-review key while preserving unrelated browser data.

## Validation boundary

This is a documentation and UI disclosure correction, not legal approval. The notice remains a draft pending real hosting/provider confirmation, an official support contact, and legal/jurisdictional review. The app still performs no scheduled background search and has no account/cloud synchronization.

