# BioAcademy

A Persian-first, bilingual (Persian/English) learning environment for life sciences and medicine, currently focused on an original biochemistry learning pathway.

## Current verified product scope

- React 18 + TypeScript + Vite; browser-local progress and no account/backend requirement.
- 19 bibliographic reference records and a 413-chapter registry. Chapter records and activity scaffolds are not full authored lessons.
- 28 Lehninger 8th-edition chapter lesson drafts, in Persian and English. They are original educational drafts, not peer-reviewed or publication-approved content.
- Cumulative retrieval assessment: 56 questions across 28 Lehninger chapters.
- Chapter-specific molecular-information retrieval practice: four bilingual cards for Lehninger chapters 25–28, each with closed-book recall, a model explanation, key points, transfer reasoning, and a common-misconception check.
- Spaced review, learner self-assessment rubric, chapter dashboard, explainable daily study plan, mechanism-map workspace, and validated local progress backup/restore.
- Adaptive practice sequencing prioritizes overdue and weak topics from local mastery history while preserving the initial foundation sequence and interleaving domains.
- Research Radar supports user-triggered searches across Europe PMC, PubMed, Crossref, OpenAlex, and ClinicalTrials.gov, with provider-specific metadata mapping, one-source or all-five-source search, DOI/PMID-based cross-source deduplication, open-access filtering where supplied, provider-specific local six-hour caches, partial-failure reporting, and query-only disclosure. It does not run background scheduled retrieval; live provider uptime and browser CORS must be verified on the production host.
- Twelve bilingual life-sciences pathway blueprints now specify prerequisites, phases, lesson modules, practice, capstone projects, assessments, catalogue references, and completion criteria. Only the biochemistry pathway currently has 28 lesson drafts; the other 11 are curriculum blueprints, not released courses.
- A bilingual Privacy & Data screen inventories recognized local records and deletes only managed BioAcademy keys, including the Research Radar cache/cooldown, while preserving unrelated browser storage. Core progress is included in validated versioned backups; the short-lived research cache is not exported.
- The offline Socratic tutor guides clarification, mechanism reconstruction, counterfactual reasoning and transfer; reflections are local and included in validated progress backups. It is a structured reasoning scaffold, not a generative AI tutor or automated scientific grader.
- No paid APIs, subscriptions, telemetry, cloud sync or external account infrastructure by default.

## Product boundaries

The 28 chapter lesson drafts do not mean all 28 chapters have passed expert review. The 413 chapter records and 3,304 activity prompts are catalogue/scaffold coverage, not 413 completed courses. Free-text mastery scoring is learner self-assessment, not automated semantic grading or scientific fact-checking. Progress is stored in the current browser and does not sync across devices.

The app does not redistribute copyrighted textbook chapters, figures, scans, instructor materials or commercial question banks. Bibliographic metadata and links do not grant reproduction rights. Source edition and table-of-contents records marked for verification remain provisional.

## Privacy

The bilingual privacy notice is available as a repository draft at [docs/PRIVACY_NOTICE_FA_EN.md](docs/PRIVACY_NOTICE_FA_EN.md). It is not yet a published public-domain privacy policy: the production host, official support contact and legal review must be confirmed before public release.

## Development

Requires Node.js 20+ and npm.

```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npm audit --audit-level=high
```

CI verifies Node.js 20, 22 and 24 using npm 11 and `npm ci` against the committed npm lockfile. The latest full-code main-branch run before documentation-only PR #49, #52797171355, passed on Node.js 20, 22 and 24: 53 test files, 394 unit/regression tests, 26 Chromium E2E tests, TypeScript, production build, and npm audit reporting zero vulnerabilities.

## Project documentation

- [Product brief](docs/PRODUCT_BRIEF.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Learning design](docs/LEARNING_ENGINE.md)
- [Batch 25 — adaptive practice sequencing](docs/LEARNING_ENGINE_BATCH_25.md)
- [Post-Batch-25 release audit (30 Dec 2026)](docs/POST_BATCH_25_AUDIT_2026-12-30.md)
- [Batch 26 — Research Radar and Socratic tutor](docs/LEARNING_ENGINE_BATCH_26.md)\n- [Batch 27 — learner data governance and privacy controls](docs/LEARNING_ENGINE_BATCH_27.md)
- [Post-Batch-27 verification audit (30 Dec 2026)](docs/POST_BATCH_27_AUDIT_2026-12-30.md)
- [Batch 28 — twelve bilingual pathway blueprints](docs/LEARNING_PATHWAYS_BATCH_28.md)
- [Batch 29 — cross-source Research Radar](docs/RESEARCH_RADAR_BATCH_29.md)
- [Release preflight and deployment gates](docs/RELEASE_PREFLIGHT_2026-12-30.md)
- [Batch 47 — bilingual molecular-information retrieval practice](docs/MOLECULAR_INFORMATION_PRACTICE_BATCH_47.md)
- [Batch 50 — balanced adaptive daily study planner](docs/ADAPTIVE_STUDY_PLANNER_BATCH_50.md)
- [Six-pillar implementation and production gates](docs/SIX_PILLAR_IMPLEMENTATION_BATCH.md)
- [Production readiness gates](docs/PRODUCTION_READINESS_GATES_SIX_PILLARS.md)
- [Batch 53 — local AI teacher and academic cases](docs/LOCAL_AI_TEACHER_AND_CASES_BATCH.md)
- [Current verified release status — 30 Dec 2026](docs/CURRENT_RELEASE_STATUS_2026-12-30.md)
- [Scientific content review protocol](docs/SCIENTIFIC_CONTENT_REVIEW.md)
- [Scientific review ledger — 28 Lehninger lessons](docs/SCIENTIFIC_REVIEW_LEDGER.md)
- [Batch 61 — deep learning evidence engine contract](docs/DEEP_LEARNING_EVIDENCE_ENGINE_BATCH_61.md)
- [Batch 61 — scientific tutor evaluation and claim provenance](docs/SCIENTIFIC_TUTOR_EVALUATION_BATCH_61.md)
- [Book catalogue](data/books.json)
- [Chapter registry](data/book_chapters.json)
- [1,000-task roadmap](docs/ROADMAP_1000.md)
- [Implementation status](docs/STATUS_REPORT.md)
- [Comprehensive audit (29 Dec)](docs/COMPREHENSIVE_AUDIT_2026-12-29.md)
- [Comprehensive audit (30 Dec)](docs/COMPREHENSIVE_AUDIT_2026-12-30.md)
- [Comprehensive product and release audit (1 Jan 2027)](docs/COMPREHENSIVE_AUDIT_2027-01-01.md)
- [Scientific audit integrity batch 102](docs/SCIENTIFIC_AUDIT_INTEGRITY_BATCH_102.md)
- [Scientific provenance event integrity — Batch 105](docs/SCIENTIFIC_EVENT_REFERENCE_INTEGRITY_BATCH_105.md)
- [Verified evidence-link invariants — Batch 106](docs/SCIENTIFIC_SUPPORTED_EVIDENCE_INVARIANTS_BATCH_106.md)
- [Contradiction lifecycle event integrity — Batch 107](docs/SCIENTIFIC_CONTRADICTION_LIFECYCLE_BATCH_107.md)
- [Contradiction audit payload binding — Batch 108](docs/SCIENTIFIC_CONTRADICTION_AUDIT_PAYLOAD_BATCH_108.md)
- [Contradiction chronology validation — Batch 109](docs/SCIENTIFIC_CONTRADICTION_CHRONOLOGY_BATCH_109.md)
- [Verified-source audit payload binding — Batch 110](docs/SCIENTIFIC_SOURCE_VERIFICATION_EVENT_BATCH_110.md)
- [Release readiness and publication gates — 1 Jan 2027](docs/RELEASE_READINESS_2027-01-01.md)
- [Deterministic scientific audit exports batch 103](docs/SCIENTIFIC_AUDIT_DETERMINISM_BATCH_103.md)
- [Reference sources](docs/REFERENCE_SOURCES.md)
- [Copyright policy](docs/COPYRIGHT_POLICY.md)

## Current verification snapshot

Batch 45/46/47, Batch 50, and six-pillar increments in PRs #52/#53 are merged. Main CI Run #52808838043 passed on Node.js 20/22/24: 60 test files, 426 unit/regression tests, 28 Chromium E2E tests, TypeScript, production build, and npm audit with zero reported vulnerabilities. Video transcription/OCR, expert review, legal sign-off, public deployment, live-provider verification, manual QA, monitoring, and rollback remain open.
