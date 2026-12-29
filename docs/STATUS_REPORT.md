# BioAcademy — implementation status report

**Repository:** MOKOOLI/Academy  
**Default branch:** main  
**Repository visibility:** Public  
**Report date:** 2026-12-29

## Delivered in this foundation pass

- Created the first React 18 + TypeScript + Vite desktop-first application shell.
- Added a Persian RTL dashboard with navigation, course cards, a lipid-metabolism pathway entry point and topic search.
- Added a browsable textbook catalogue view and a research-source directory view.
- Seeded 19 bibliographic records across biochemistry, cell biology, molecular biology, genetics/genomics, immunology and pathology.
- Added a starter biochemistry curriculum with foundational chemistry, carbohydrate metabolism, lipid metabolism, energy metabolism, nitrogen metabolism and metabolic integration.
- Added JSON schemas for rapid/deep/research learning modes and nine assessment formats.
- Defined source adapters for PubMed, Europe PMC, Crossref, OpenAlex and ClinicalTrials.gov. These are specifications only; live API retrieval is not implemented yet.
- Added product, architecture, learning-engine, copyright and reference-source documentation.
- Added a 200-item implementation register (BA-001 through BA-200).
- Added a GitHub Actions workflow for typecheck, tests and production build.

## Bibliography status

There are 19 catalogue entries:
- 4 marked publisher-verified (Lehninger 8e, Harper 33e, Molecular Biology of the Cell 7e, Molecular Cell Biology 9e).
- 14 marked as requiring edition/ISBN verification.
- 1 marked as requiring ISBN confirmation despite an author-site edition reference.

This is a starter catalogue of the titles previously identified for the project, not an exhaustive list of every textbook in life sciences and medicine. Chapter-by-chapter mapping, ISBN validation for provisional entries, and full lesson content remain outstanding.

## Validation status

- GitHub repository and committed files: confirmed.
- Task register: exactly 200 sequential IDs confirmed.
- Remote font dependency: removed; UI uses local system font fallbacks.
- CSS typo found during review: corrected.
- CI run #8 started, but failed during actions/setup-node before npm install because the workflow requested npm caching without a lockfile.
- The cache requirement was removed from the workflow. A subsequent successful run has not yet been observed, so typecheck, unit tests and production build are **not yet verified**.

## Important limitations

- The repository is public. Do not upload copyrighted textbooks, licensed scans, private notes, API keys or secrets.
- Full textbook content, publisher images and proprietary test banks are not bundled.
- Research APIs are documented but not connected.
- The current UI is a functional visual scaffold, not a complete lesson player or assessment engine.
- The 200-item register is a scoped work plan; it does not mean 200 implementation tasks have been completed.

## Recommended next execution batch

1. Obtain a successful CI run and fix any compile/test/build failures.
2. Add a reproducible npm lockfile.
3. Validate every provisional textbook edition and ISBN against publisher/library records.
4. Build a chapter-to-topic crosswalk for the 19 titles without copying protected text.
5. Implement the first complete biochemistry module and lesson renderer.
6. Implement question delivery, answer rationale, scoring and local progress persistence.
7. Add the first interactive lipid pathway model and mechanism-reconstruction exercise.
8. Implement one free research adapter with caching, attribution and rate-limit handling.
9. Add accessibility and desktop browser checks.
10. Continue the 200-task register in coherent batches, updating statuses only after evidence of completion.
