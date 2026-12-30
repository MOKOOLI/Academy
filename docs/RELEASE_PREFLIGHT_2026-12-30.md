# BioAcademy release preflight — 30 December 2026

## Current verified state

- Main code baseline before this documentation-only status update: `0e02ffc555d70cb4256ac44014c003555c8374b7`.
- Latest post-merge main CI Run #52797171355 passed on Node 20, 22, and 24: 53 test files, 394 unit/regression tests, 26 Playwright Chromium E2E tests, TypeScript, production build, and npm audit with zero vulnerabilities.
- PR #48 adds a real browser backup/restore round-trip check, including preservation of unrelated localStorage records.
- Research Radar has five provider adapters and all-source aggregation. Live production-host CORS and provider availability are not verified.
- Twelve bilingual pathway blueprints exist. Only biochemistry is active and linked to 28 lesson drafts.
- The 28 lesson drafts have not received independent expert approval; the scientific review ledger remains the source of truth.
- The 413-chapter catalogue and 3,304 activity scaffolds are not 413 completed courses or validated exercise packs.
- No BioAcademy Vercel project is currently linked and no public production URL has been verified.

## Deployment candidate

The connected Vercel account exposes an AI Bio team on the Hobby plan. No project linked to `MOKOOLI/Academy` exists in that team. Vercel is therefore a feasible free-first candidate for a static Vite deployment, but the project has not been created and no deployment has been triggered.

Do not link the Git repository until the release candidate is ready: linking it would establish automatic deployment behavior for future pushes to the production branch.

## Release blockers

1. **Scientific review:** independent subject-matter review and approval records for the 28 lesson drafts are missing.
2. **Privacy publication:** the Persian/English privacy notice is still a repository draft. Production host, public support contact, retention details, and legal review must be completed before publishing it as final.
3. **Live integration verification:** test Europe PMC, PubMed, Crossref, OpenAlex, and ClinicalTrials.gov from the actual deployed browser origin; record CORS, rate-limit, timeout, partial-failure, and recovery behavior.
4. **Production host and domain:** choose the final public URL and confirm DNS/custom-domain requirements. No domain is assumed by this report.
5. **Release QA:** run backup/restore, keyboard and screen-reader review, manual RTL/LTR review, and smoke tests against a deployed staging URL.
6. **Rollback and monitoring:** define the production rollback procedure and post-release error monitoring.

## Safe final deployment sequence

1. Complete all code and documentation changes that do not require external credentials or human approvals.
2. Obtain independent scientific review and legal/privacy sign-off; never synthesize approval.
3. Freeze a release candidate on `main` after all CI checks pass.
4. Create/link the Vercel project under the intended team and deploy a preview/staging candidate.
5. Run live-host API, accessibility, backup/restore, and smoke tests.
6. Assign the approved production domain and deploy the exact reviewed commit.
7. Verify the public privacy notice, HTTPS, production smoke tests, and rollback readiness.
8. Record the deployment URL, commit SHA, build status, and unresolved limitations.

## Important

A green GitHub Actions run proves the repository build and automated checks pass. It does not prove that the app is publicly deployed, that third-party APIs work from the production origin, that scientific content is peer-reviewed, or that legal publication requirements have been met.


## Latest verified development addendum — 30 December 2026

- PR #47 is merged. Four bilingual chapter-specific retrieval tasks now cover Lehninger chapters 25–28 and are displayed only in their matching chapter learning plans; the lipid lesson retains its separate general practice queue.
- PR #48 is merged. A Chromium test now imports a valid versioned backup, accepts the confirmation dialog, verifies the restored record, and verifies unrelated browser storage remains intact.
- PR #48 CI Run #52796865066 passed on Node 20/22/24: 53 test files, 394 unit/regression tests, 26 Chromium E2E tests, TypeScript, build, and npm audit with zero vulnerabilities.
- Post-merge main CI Run #52797171355 also passed on Node 20/22/24.
- Task index: 15/1,000 completed and 985 pending; this is not a product completion percentage.
- Production blockers listed above remain unchanged: independent scientific review, public privacy/legal sign-off, production host/domain and deployment, live-provider testing from that host, manual accessibility QA, and rollback/monitoring readiness.


## Batch 50 verification addendum — 30 December 2026

- PR #50 merged into main at `7a60e169aa0cf15125f2f838087c1656d71fd14c`.
- Post-merge main CI Run #52800969145 passed on Node.js 20, 22 and 24.
- Verified on each Node version: 53 test files, 396 unit/regression tests, 26 Chromium E2E tests, TypeScript, production build, and npm audit with zero reported vulnerabilities.
- Batch 50 balances spaced reviews with targeted remediation to prevent review backlogs from starving weak concepts.
- All external release gates remain open: scientific review, privacy/legal sign-off, public deployment and domain, live-provider testing, manual accessibility QA, and rollback readiness.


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
