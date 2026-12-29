# Batch 21 — Foundational biochemistry coverage

## Delivered
- Added original Persian/English lesson drafts for the verified Lehninger Principles of Biochemistry, 8th edition, chapters 1 and 2.
- Each lesson contains four substantial explanatory sections, four measurable learning objectives, retrieval questions with corrective feedback, and a transfer case.
- Chapter 1 covers living systems as open systems, chemical interactions, free energy versus kinetics/equilibrium, and scientific/causal reasoning.
- Chapter 2 covers water polarity and hydrogen bonding, hydration and hydrophobic effects, acid-base chemistry and buffers, and osmosis/tonicity.
- Integrated both lessons into the chapter workspace and cumulative interleaved assessment.
- Expanded the default cumulative assessment from 44 questions / 22 chapters to 56 questions across all 28 authored Lehninger chapters. The three protein-foundation lessons (chapters 3–5) and enzyme lesson (chapter 6) are adapted into the same bilingual question schema.
- Updated only the two matching Lehninger chapter statuses to `lesson-draft`.

## Scientific boundaries
- Content is original educational synthesis, not reproduced publisher prose, figures, or test-bank items.
- These are drafts pending independent expert review; they are not peer-reviewed or publication-ready.
- Osmotic and thermodynamic explanations state their model assumptions and limits.
- No external APIs, paid services, cloud storage, telemetry, or cross-device sync were introduced.
- The 1,000-task roadmap count remains unchanged until task-level evidence is audited.

## Verification
- Added focused tests for bilingual parity, content completeness, unique question IDs, answer-key bounds, and core conceptual distinctions.
- Updated cumulative retrieval tests for complete 28-chapter coverage and 56 baseline questions, including bilingual checks for chapters 3–6.
- PR CI run `52514935627` passed: TypeScript, 29 test files / 250 tests, production build, and npm audit (0 vulnerabilities).
- Follow-up PR #12 filled the cumulative-assessment gap for chapters 3–6; default assessment now covers all 28 Lehninger chapters with 56 questions. PR CI run `52515508994` passed: 29 test files / 251 tests, production build, and npm audit (0 vulnerabilities).
- PR #12 merged as `51280544ba2865049db98dd6cc7668281bf2ef87`.
- Main-branch CI run `52515041659` independently passed on merge commit `2221c66bf3b6c973cb28cf84f95290a0e659287d`.
- Initial entry chunk is 173.43 KB (57.01 KB gzip); the new lesson UI is lazy-loaded as a 2.79 KB chunk (1.34 KB gzip).
