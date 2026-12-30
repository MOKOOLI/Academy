# BioAcademy — post Batch 27 verification audit

Date: 30 December 2026  
Repository: `MOKOOLI/Academy`  
Main head: `dc22232a70c96274dbe6c85239aac7042826b34e`

## Batch 27 delivery

- PR #20 — learner data governance and privacy center — merged as `d0a9e69743de5a01d062c0fdc9e9ddd6681fdc9d`.
- PR #21 — Research Radar local cache/cooldown deletion coverage — merged as `dc22232a70c96274dbe6c85239aac7042826b34e`.
- Privacy & Data center is available in Persian and English through primary navigation.
- It inventories recognized BioAcademy localStorage records, estimates their UTF-8 size, and deletes only explicitly managed keys after confirmation.
- Managed keys include the core learning progress, chapter progress/review, mastery/quiz/mechanism/tutor records, language preference, and Research Radar cache/cooldown keys.
- Deletion does not call `localStorage.clear()`; unrelated browser storage is preserved.
- Research Radar cache is disclosed and deletable but is intentionally excluded from portable progress backups.
- Core `bioacademy.progress.v1` is included in the validated version-1 backup allowlist. Import is size-limited and validates before writing.
- The bilingual privacy notice now describes in-app deletion and the locally cached research metadata.

## Verification evidence

PR #20 branch CI run **52761178941** passed:
- Node.js 20, 22 and 24.
- 39 test files and 329 unit/regression tests.
- 16 Chromium Playwright end-to-end tests.
- TypeScript and production build.
- npm audit: zero vulnerabilities.

PR #21 branch CI run **52762071688** passed with the same matrix and test coverage.

Post-merge main CI run **52762247879** completed successfully on main head `dc22232a70c96274dbe6c85239aac7042826b34e`:
- Node.js 20, 22 and 24 all successful.
- TypeScript, unit/regression tests, Chromium E2E and production build successful.
- npm audit reported zero vulnerabilities.

CI run: https://github.com/MOKOOLI/Academy/actions/runs/52762247879

## Remaining release and product gates

These are not completed by Batch 27:

1. Public HTTPS deployment, a real staging URL, production smoke test, rollback rehearsal, and public release.
2. Publicly hosted privacy notice, official support contact, and legal review adapted to the final hosting/processing providers.
3. Independent scientific and bilingual editorial review of the 28 Lehninger lesson drafts. The review ledger must remain honest; no expert sign-off is inferred from software tests.
4. Manual screen-reader, keyboard, visual, and cross-browser QA.
5. Live Europe PMC browser connectivity verification; CI tests the adapter and user interface, not the external provider's real-world uptime.
6. Expansion of the biochemistry curriculum beyond the 28 drafts to the 413-chapter registry and 3,304 activity scaffolds.
7. Generative AI tutoring, semantic grading, accounts, cloud sync, and scheduled research retrieval remain outside the implemented offline-first scope and require separate provider/infrastructure decisions.

The roadmap ledger remains **55/1000** until individual task evidence is matched and audited. This count is not a product completion percentage or a release-readiness score.
