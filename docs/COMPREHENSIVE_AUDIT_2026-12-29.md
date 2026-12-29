# Comprehensive product audit — 2026-12-29

## Executive summary

BioAcademy is a working React/TypeScript learning prototype with a substantial local-first learning engine. It is not yet a production-ready, expert-reviewed digital academy. The audit inspected repository metadata/history, the full source tree inventory, primary UI and state modules, learning and assessment modules, book/curriculum data, copyright and bilingual standards, backup/restore logic, tests, and GitHub Actions history.

## Verified baseline at audit start

- Main commit: `a2ee19df7afc6faea01c6280f9f56a7a7a4dda96`.
- 19 bibliographic books; 413 chapter records; 3,304 activity scaffolds.
- 28 Lehninger chapter lesson drafts, not peer-reviewed.
- 56 cumulative retrieval questions across 28 chapters.
- Latest main CI before this audit: 258 tests, 30 test files; TypeScript, build and npm audit succeeded.
- No open PRs or issues at the start of this audit.
- No production deployment URL is configured in repository metadata.

## Areas inspected

1. Repository health: branches, recent commits, open PRs/issues, CI run history.
2. Product scope and claims: README, product brief, architecture, status, roadmap.
3. UI shell: navigation, language switch, search, course cards, dashboard date, notification affordance, research catalogue.
4. Learning engine: chapter registry, learning dashboard, mastery rubric, review queue, cumulative retrieval, daily planner.
5. Persistence: browser-local state, import/export normalization, allowlisted backup and rollback behavior.
6. Content governance: bilingual parity standard, copyright policy, reference provenance, lesson-draft status.
7. Automation: dependency install, npm audit behavior, TypeScript, tests, production build.

## Findings and remediation in this audit branch

- **CI security gate was non-blocking:** `npm audit --json ... || true` swallowed audit failures. Replaced with a blocking high/critical audit step.
- **CI permissions and concurrency:** added least-privilege read-only contents permission, run timeout and cancellation of superseded runs.
- **Stale dashboard date:** replaced hard-coded date with current locale-aware date formatting, including Persian calendar.
- **Course metadata drift:** aligned the displayed biochemistry chapter count to the 28-chapter Lehninger registry.
- **Inert controls:** removed a decorative keyboard shortcut that had no handler and changed the notification button to a non-interactive status indicator.
- **Keyboard access:** added a skip-to-main-content link.
- **Daily planner robustness:** deduplicates repeated chapter records; retains earliest due review and lowest mastery score; ignores records with missing identifiers/display metadata.
- **Registry test wording:** corrected the verified-TOC count description (15, not 14).
- **Data integrity regression suite:** added structural tests for unique IDs, chapter-count consistency, lesson draft coverage, bilingual curriculum titles, research-source identifiers/URLs and source privacy policy.

## Known gaps / release blockers

- No committed `package-lock.json`; dependency resolution is not fully reproducible. This remains a release-hardening item.
- Research Radar has source metadata only; live retrieval, cache, scheduling, rate limiting and attribution workflow are not implemented.
- The 28 Lehninger units are drafts. Scientific expert review and independent language review are still required.
- Free-text rubric is learner self-assessment, not automated semantic grading or fact-checking.
- Browser-local progress has no account, cloud backup or cross-device sync.
- Mechanism maps validate structure, not scientific correctness.
- No browser E2E suite, screen-reader validation, formal WCAG audit or cross-browser test was executed in this audit.
- Several top-level navigation labels still share fallback content; some legacy interface strings remain hard-coded and need a full localization pass.
- Planned faculties are catalogue cards, not completed learning pathways.
- No production deployment or public release was performed.

## Acceptance rule

A feature is complete only when its implementation, tests and CI evidence exist. Scientific review, production deployment, E2E/browser accessibility and cloud capabilities are not marked complete without their own evidence.
