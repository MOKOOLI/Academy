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
7. Research Radar: the current browser client queries Europe PMC on explicit user action, stores a six-hour local result cache, and links DOI/PMID/PMCID records. Other adapters remain future work.
9. Socratic tutor: offline guided reasoning prompts for clarification, mechanism, counterfactual reasoning, and transfer; learner reflections are stored locally and included in the validated progress backup.
8. Content catalogue: bibliographic metadata and rights-aware source records.

## Data contracts
Entities carry stable IDs, language variants, domain tags, prerequisites, citations, review status, version and licensing metadata. Questions carry rationale, difficulty, objective and review status. Research items carry DOI/PMID, dates, study design, limitations and source URL.

## Persistence
Start with bundled JSON and browser-local persistence behind an interface. Keep storage replaceable with IndexedDB or a future desktop wrapper.

## Security
No secrets in source control, no telemetry by default, sanitize imported content, safe external links, and never send learner notes or tutor reflections to research services. Only the explicit Research Radar query is sent to Europe PMC.

## Desktop layout
Right-to-left Persian shell, persistent navigation, central lesson canvas, optional context panel and keyboard-first interactions. The responsive web interface is tested down to 320px; no native mobile application is included.
