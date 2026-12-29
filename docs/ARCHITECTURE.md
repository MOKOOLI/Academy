# Architecture

## Initial stack
React 18, TypeScript strict mode, Vite, CSS variables and static JSON content. No backend, paid API, telemetry or account system is required for the initial desktop prototype.

## Modules
1. Academy shell: navigation, dashboard, search and workspace.
2. Knowledge model: domains, courses, modules, topics, objectives, prerequisites and glossary.
3. Lesson renderer: structured text, original/licensed figures, diagrams, animation and citations.
4. Mechanism engine: reaction steps, enzymes, substrates, products, cofactors, energy and regulation.
5. Assessment engine: MCQ, multi-select, short answer, calculation, pathway reconstruction, diagram labeling, graph interpretation and cases.
6. Mastery engine: recall history, confidence, misconceptions, spacing and mastery criteria.
7. Research Radar: adapters for PubMed, Europe PMC, Crossref, OpenAlex and ClinicalTrials.gov.
8. Content catalogue: bibliographic metadata and rights-aware source records.

## Data contracts
Entities carry stable IDs, language variants, domain tags, prerequisites, citations, review status, version and licensing metadata. Questions carry rationale, difficulty, objective and review status. Research items carry DOI/PMID, dates, study design, limitations and source URL.

## Persistence
Start with bundled JSON and browser-local persistence behind an interface. Keep storage replaceable with IndexedDB or a future desktop wrapper.

## Security
No secrets in source control, no telemetry by default, sanitize imported content, safe external links, and never send learner notes to research services.

## Desktop layout
Right-to-left Persian shell, persistent navigation, central lesson canvas, optional context panel and keyboard-first interactions. Desktop is the only supported v1 target.
