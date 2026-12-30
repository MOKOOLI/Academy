# Batch 28 — bilingual life-sciences pathway blueprints

Date: 30 December 2026  
Repository: `MOKOOLI/Academy`

## Delivery

Added `data/learning_pathways.json` as the single bilingual source of truth for 12 life-sciences curriculum blueprints:

1. Biochemistry
2. Cell biology
3. Molecular biology
4. Genetics and genomics
5. Bioinformatics
6. Structural biology
7. Biotechnology
8. Immunology
9. Molecular oncology
10. Pharmacology and drug discovery
11. Computational biology
12. Research literacy and methods

Each blueprint records:
- prerequisites;
- four learning phases;
- lesson-module topics;
- practice formats;
- a capstone project;
- assessment formats;
- explicit completion criteria;
- references linked by stable IDs to the existing 19-book catalogue.

The faculty page and learning-path page now read from this shared registry. The learning-path page exposes the full blueprint details in Persian and English, including catalogue-linked references and the distinction between publisher-metadata verification and scientific lesson approval.

## Truthful availability states

- Biochemistry remains the only active pathway and links to the existing 28 lesson drafts.
- The other 11 entries are structured curriculum blueprints. Their lessons, exercises, answer keys, and expert review are not yet complete.
- The 12 pathways must not be counted as 12 completed courses.
- Reference IDs identify catalogue records only; they do not provide full-text access or confer reuse rights.
- No new lesson is marked peer-reviewed or published by this batch.

## Validation added

The faculty/pathway unit tests now verify:
- exactly 12 unique bilingual pathway and faculty identifiers;
- only biochemistry is marked active;
- every pathway contains prerequisites, lesson modules, practice, capstone, assessment, resources, and completion criteria in both languages;
- every reference ID resolves to a real entry in `data/books.json`.

The Playwright smoke test now opens the pathway blueprint and checks its prerequisite content.

## Remaining work

- Author full original lessons and assessment packs for the 11 planned pathways.
- Complete scientific and bilingual editorial review of the 28 biochemistry lesson drafts.
- Verify edition and rights metadata where the catalogue flags pending checks.
- Add manual expert review and evidence records before marking any lesson approved.
- Run the complete CI matrix and merge only after all checks pass.
