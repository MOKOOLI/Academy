# BioAcademy — implementation status report

**Repository:** MOKOOLI/Academy  
**Default branch:** main  
**Visibility:** Public  
**Report date:** 2026-12-29  
**Chapter-coverage commit:** `ff4d1c147ec437ec97fb1da9aa20e9155da398fa`

## New all-books / all-chapters foundation

- Added `data/book_chapters.json`, a versioned chapter registry representing all 19 books in the existing reference catalogue.
- Indexed **127 chapter titles** from four edition-specific TOCs that could be verified:
  - Lehninger Principles of Biochemistry, 8th edition: 28 chapters.
  - Molecular Cell Biology (Lodish), 9th edition: 25 chapters.
  - Molecular Biology of the Cell (Alberts), 7th edition: 24 chapters.
  - Tietz Fundamentals of Clinical Chemistry and Molecular Diagnostics, 9th edition: 50 chapters.
- Recorded Harper's nine publisher-listed sections. Chapter-level headings still need extraction and verification.
- Corrected Lippincott Illustrated Reviews: Biochemistry to 9th edition (2025), updated authors and ISBN.
- Verified Marks' Basic Medical Biochemistry 6th edition metadata.
- Corrected Tietz to 9th edition metadata and ISBN.
- Added a desktop Persian RTL chapter explorer to the scientific library, including book search, chapter cards, edition metadata, source links, and explicit pending states.
- Added a per-chapter learning blueprint: objectives, prerequisites, original Persian explanation, bilingual terms, mechanism map, original diagram/animation, worked case, active recall, assessment, misconception checks, provenance, and spaced review.
- Added tests to enforce unique IDs, expected TOC counts, and the rule that unverified book TOCs must not be filled with guessed chapter names.
- Added `docs/BOOKS_100_TASKS.md` with 108 implementation/acceptance items for this chapter-coverage foundation.

## Important distinction: indexed chapters are not finished lessons

The 127 chapter entries are verified chapter titles and chapter slots, not 127 fully authored lesson units. The lesson-authoring status remains `not-yet-authored`. All 19 books appear in the registry, but 15 books still need exact edition-specific TOC verification; Harper has section-level verification but not chapter-level indexing. This distinction is deliberate to avoid invented chapter names or false claims of completion.

## CI validation

GitHub Actions run **#22** passed on chapter-coverage commit `ff4d1c147ec437ec97fb1da9aa20e9155da398fa`:
- npm install: passed.
- TypeScript typecheck: passed.
- 4 test files, 18 tests: passed.
- Production build: passed.
- Run: https://github.com/MOKOOLI/Academy/actions/runs/52468455551

## Dependency security follow-up

The CI install still reports **6 dependency vulnerabilities (3 moderate, 3 critical)**. Package-level advisory triage and safe remediation remain open. No forced dependency upgrade has been applied.

## Existing product boundaries

- Desktop-first only for the current release.
- Persian RTL default with English scientific terminology.
- Free-first/offline-first; no paid API, cloud or subscription infrastructure without explicit approval.
- No copyrighted textbook chapters, publisher figures, scans, commercial question banks, or private API credentials are stored in the public repository.
- The initial lipid lesson remains a single authored learning unit; the new registry is the structure for expanding to every chapter across all books.

## Next development batch

1. Extract and verify exact chapter TOCs for the remaining 15 books, including chapter-level Harper contents.
2. Resolve edition ambiguity for older/incorrect catalogue entries before importing their TOCs.
3. Generate chapter learning plans across all indexed chapters, then author and review lessons in coherent subject batches.
4. Build cross-book topic alignment and prerequisite graph, preserving per-book chapter provenance.
5. Expand the visual engine: original diagrams, animated mechanisms, interactive pathway maps, graph interpretation and chapter-level assessments.
6. Triage the six npm dependency advisories and add a reproducible lockfile.
