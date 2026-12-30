# BioAcademy — current verified release status
**Snapshot:** 30 December 2026  
**Repository:** `MOKOOLI/Academy`  
**Production branch:** `main`  
**Current commit:** `0e02ffc555d70cb4256ac44014c003555c8374b7`

## Automated verification

Latest post-merge main CI: Run #52797171355 — **passed** on Node.js 20, 22, and 24.

- 53 test files
- 394 unit and regression tests
- 26 Playwright Chromium end-to-end tests
- TypeScript check
- Production build
- npm audit: zero reported vulnerabilities

The backup/restore browser test verifies a valid versioned JSON import, user confirmation, restored progress data, and preservation of unrelated local browser data.

## Recently merged work

- **PR #45:** expanded DNA, RNA, protein, and gene-expression lesson content.
- **PR #47:** added four bilingual retrieval/transfer practice cards for Lehninger chapters 25–28 and scoped the adaptive StudyCoach to the matching chapter.
- **PR #48:** added browser-level backup/restore round-trip coverage.

## Honest progress accounting

The evidence-based 1,000-task index records **15 completed / 985 pending**. This is a ledger count, not a defensible percentage of overall product completion. Earlier snapshots reporting 55/1,000 are superseded.

## Product scope still incomplete

- 28 Lehninger lessons are drafts, not independently expert-reviewed content; verified expert-reviewed count: zero.
- 12 pathway blueprints exist; only biochemistry is connected to authored lessons. The other 11 are not released courses.
- The 19-book / 413-chapter / 3,304-activity catalogue is a reference and scaffold registry, not 413 complete courses.
- The Socratic tutor is an offline reasoning scaffold, not a generative AI tutor or scientific fact-checker.
- Full video ingestion, transcription, slide/diagram understanding, and a live classroom assistant are not implemented.
- Research Radar live provider behavior has not been verified from a deployed production origin.
- Student progress is browser-local; there is no account system or cloud/multi-device synchronization.

## Release blockers

1. Independent subject-matter review and approval records for the 28 lesson drafts.
2. Final Persian/English privacy notice, public production host, official support contact, and legal/privacy sign-off.
3. Production/staging deployment, custom domain, HTTPS, and rollback procedure.
4. Live testing of Europe PMC, PubMed, Crossref, OpenAlex, and ClinicalTrials.gov from the deployed browser origin.
5. Manual keyboard, screen-reader, RTL/LTR, mobile, and production smoke testing.
6. Monitoring and incident/rollback readiness.

## Release decision

**Not production-ready yet.** A green CI run demonstrates automated repository quality, not scientific approval, legal compliance, live integration reliability, public deployment, or manual accessibility sign-off.


## Latest verified development — Batch 50 (30 December 2026)

- PR #50 is merged in main: balanced adaptive daily study planning.
- The daily planner now alternates due spaced-retrieval work and targeted remediation, starting with review when due reviews exist.
- Within each task type, the oldest due review and lowest self-assessed mastery score are prioritized; ties are deterministic.
- If the preferred task does not fit the remaining budget, the planner tries the other task type before ending the session.
- Planning remains local-first and does not modify learner records or claim scientific mastery.
- Main commit: `7a60e169aa0cf15125f2f838087c1656d71fd14c`.
- Post-merge main CI Run #52800969145 passed on Node 20/22/24: 53 test files, 396 unit/regression tests, 26 Chromium E2E tests, TypeScript, production build, and zero npm audit vulnerabilities.

The production blockers listed above remain unchanged.


## Six-pillar implementation update — 30 December 2026

- PR #52 merged: local video preview, SRT/WebVTT import/search/timestamp navigation, timestamped notes with validated backup/restore, prerequisite graph sequencing, balanced adaptive assessment, and the first bilingual synthetic kinetics case.
- PR #53 merged: optional generative Socratic feedback through a user-managed local Ollama runtime (explicit user action only; no cloud AI API), a second bilingual synthetic oxidative-phosphorylation case, and adaptive assessment coverage across three domains.
- Batch 50's balanced spaced-review/remediation planner remains in main.
- Main commit: `625bc4ad9531fd3fdde1f714708cac221b4d0561`.
- Post-merge main CI Run #52808838043 passed on Node 20, 22, and 24: 60 test files, 426 unit/regression tests, 28 Chromium E2E tests, TypeScript, production build, and npm audit with zero reported vulnerabilities.

## Remaining release blockers
- Video speech-to-text, slide OCR, and generated video summaries are not implemented.
- Local AI requires the user to install/run Ollama and a model, and configure the exact app origin in `OLLAMA_ORIGINS`; model output is not scientifically verified.
- The prerequisite engine validates and sequences graphs, but not every pathway phase is connected to verified lesson and assessment completion evidence.
- The new cases are synthetic teaching data and still require expert scientific review; most of the wider catalogue remains blueprint/draft content.
- Public hosting/domain verification, published privacy notice and legal sign-off, live provider testing from the production origin, manual accessibility/device QA, monitoring, and rollback rehearsal remain open.

**Release decision remains: not production-ready.** Automated CI success is not scientific, legal, or deployment approval.
