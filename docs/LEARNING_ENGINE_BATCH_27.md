# Batch 27 — learner data governance and release hardening

Date: 30 December 2026  
Branch: `feature/batch-27-data-governance-release-gates`

## Implemented in this batch

- Added a bilingual Privacy & Data screen reachable from the primary navigation.
- Added a scoped inventory of BioAcademy-managed localStorage keys, record count, and an approximate UTF-8 storage-size estimate.
- Added explicit, confirmation-gated deletion of allowlisted BioAcademy records only. Unrelated browser storage keys are preserved.
- Disclosed current data boundaries in the UI: no account, backend, cloud sync, advertising tracker, or product analytics in this build; a user-submitted Research Radar query is sent to Europe PMC, while tutor reflections and learning records are not.
- Added unit tests for allowlist scoping, storage summaries, deletion behavior, and preservation of unrelated keys.
- Added Playwright coverage for the privacy center, scoped deletion, and automated WCAG 2.1 A/AA checks.
- Extended the versioned backup allowlist to include the core `bioacademy.progress.v1` store and added validation/round-trip regression coverage.
- Updated the bilingual privacy notice to describe the in-app deletion control.

## Data safety boundaries

Deletion is intentionally restricted to keys already recognized by the backup allowlist. It does not call `localStorage.clear()`, and therefore does not erase unrelated website or browser data. The deletion action is irreversible from the app; users are advised to export a backup first. Browser backup files remain outside the app's deletion scope.

Core progress import is validated before writing and remains part of the existing 5 MB backup envelope. The current backup schema version remains 1 because this change adds a previously omitted allowlisted key without changing the outer document structure. Compatibility with older version-1 backups remains intact.

## Verification status

PR #20 was merged as `d0a9e69743de5a01d062c0fdc9e9ddd6681fdc9d`. PR #21 subsequently corrected Research Radar cache/cooldown coverage and was merged as `dc22232a70c96274dbe6c85239aac7042826b34e`. Post-merge main CI run #52762247879 passed on Node.js 20/22/24, with 39 test files, 329 unit/regression tests, 16 Chromium E2E tests, TypeScript, production build, and npm audit reporting zero vulnerabilities. The run is available at https://github.com/MOKOOLI/Academy/actions/runs/52762247879.

## Remaining release gates — not represented as complete

- Public HTTPS deployment, staging smoke test, rollback rehearsal, and public release.
- Official support contact and legal review/publication of the privacy notice.
- Independent scientific and language review; all 28 Lehninger lesson drafts remain drafts until real reviewers and evidence are recorded.
- Manual keyboard, screen-reader, cross-browser and visual QA.
- Live Europe PMC connectivity verification in a real browser.
- Generative AI tutor, semantic grading, account system, cross-device sync, and background research scheduling; these require separately selected/authorized infrastructure and are not part of this offline-first implementation.
- Expansion from the 28 lesson drafts to the full 413-chapter registry and 3,304 activity scaffolds.

The 1,000-task ledger is not incremented by this batch unless the individual task evidence is independently matched and audited.
