# Batch 09 — Bilingual lipid metabolism pathway / مسیر دوزبانه متابولیسم لیپیدها

## Delivered / تحویل‌شده

- Added an original English companion for all eight lipid-metabolism sections and all eight measurable objectives.
- Preserved the same stable section IDs across Persian and English, so switching languages does not reset the learner's current section.
- Added English versions of all eight retrieval questions, with identical question IDs and correct-answer indices.
- Added English versions of all eight retrieval/teach-back/transfer practice cards, including model answers, key points, transfer prompts, transfer answers, and common traps.
- Localized the lipid lesson workspace, progress labels, section navigation, self-assessment, quiz feedback, and further-reading disclaimer.
- Localized the beta-oxidation simulator and the durable-learning coach in English mode.
- Added automated parity tests for section/objective counts, quiz IDs and answer keys, and all eight practice-card translations.

## Verification / آزمون

- GitHub Actions run #177 passed on commit 344b565add87aec557c2676722e6d09def17d595.
- 14 test files; 141 tests passed.
- TypeScript typecheck and production build passed.
- npm audit reported zero vulnerabilities.

## Remaining work / کارهای باقی‌مانده

The product is not yet fully bilingual. The book/chapter explorer, all indexed chapter plans and generated prompts, research catalog, and other legacy screens still require translation. Only the enzyme and lipid lesson units now have complete English educational content. The roadmap remains 55 completed / 945 pending; the 413 indexed chapters are not 413 authored lessons.