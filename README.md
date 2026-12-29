# BioAcademy

A desktop-first, bilingual digital learning environment for life sciences and medicine.

## Product direction
- Start with a complete biochemistry learning pathway.
- Keep the underlying taxonomy extensible to cell biology, molecular biology, genetics, physiology, immunology, microbiology, pathology, pharmacology and clinical laboratory sciences.
- Combine text, annotated diagrams, simulations, retrieval practice, spaced review, case-based learning and research discovery.
- Keep core learning usable offline after content is installed.
- No paid APIs, subscriptions, telemetry or cloud dependencies by default.

## Copyright and source policy
BioAcademy stores bibliographic metadata, topic mappings, learning objectives, original explanations, original assessments and links to lawful sources. It does **not** redistribute copyrighted textbook chapters, figures, test banks or scans without permission. Full-text ingestion is permitted only for public-domain, openly licensed, or user-provided materials for which the user has confirmed the necessary rights.

## Development
The initial application is a desktop-first React + TypeScript + Vite workspace. See:
- [Product brief](docs/PRODUCT_BRIEF.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Learning design](docs/LEARNING_ENGINE.md)
- [Book catalogue](data/books.json)
- [200-task implementation register](docs/IMPLEMENTATION_200.md)
- [Implementation status report](docs/STATUS_REPORT.md)
- [Reference sources](docs/REFERENCE_SOURCES.md)
- [Copyright policy](docs/COPYRIGHT_POLICY.md)

## Local development
Requires Node.js 20+ and npm.

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm test
```

## Status
Foundational scaffold and first desktop learning workspace. Content depth, scientific review, accessibility validation and end-to-end testing remain ongoing work; the task register reports status honestly.


## Initial implementation status
The first desktop UI scaffold, 19-title bibliographic catalogue, curriculum seed, learning-mode and assessment schemas, research-source adapter specifications, copyright policy, and CI workflow are committed. Research API calls and full course content are not yet implemented. See the 200-task register for outstanding work.
