# Batch 10 — Bilingual learning workspace / بسته دهم: دوزبانه‌سازی فضای یادگیری

## Scope delivered

- Added a typed English companion for all eight generic chapter-learning activities: method, title, purpose, learner prompt, and evidence of success.
- Added bilingual mastery dimensions, retrieval-grade labels, remediation instructions, priority guidance, and misconception labels.
- Localized the textbook/chapter explorer, including search, chapter-list verification states, partial-list warnings, chapter status, and learning-standard labels. Bibliographic book and chapter titles remain as published rather than being mistranslated.
- Localized the learning command center: chapter/activity metrics, book progress, due reviews, reinforcement queue, dates, empty states, refresh feedback, and local-storage/synchronization disclosures.
- Localized the mechanism-map workshop: node types, node/relationship controls, empty states, structural diagnostics, JSON import/export guidance, and scientific-validity disclaimer.
- Extended the application shell localization to the reference library, research radar, publisher/source links, topic tags, selection feedback, and key landing-page content.
- Preserved chapter IDs, activity IDs, review records, mastery history keys, and quiz answer identities across locale changes. Locale changes do not create parallel progress histories.
- Added automated tests for the eight English chapter-activity templates, all mastery dimensions, remediation paths, priority states, and retrieval-grade labels.

## Verification

- GitHub Actions run #188 passed on commit `4e2ca8be7358acd5ae513ebd92977dfc232c786d`.
- 15 test files; 144 tests passed.
- TypeScript typecheck and production build passed.
- npm audit reported zero vulnerabilities.
- Additional small localization polish commits were pushed after run #188; their final verification is tracked by the latest CI run on the current main commit.

## Remaining limitations

- This is a substantial bilingual coverage expansion, not proof that every visible string or all 413 indexed chapter records have been authored in both languages.
- Some legacy/metadata strings and generated chapter prompts still require a full audit for language parity.
- English translations of generic learning prompts are authored, but they do not turn chapter scaffolds into scientifically authored lessons.
- The English and Persian versions share local browser storage; cross-device synchronization is not implemented.
- The roadmap remains 55 completed / 945 pending. No roadmap task was marked complete merely because a screen was translated.
