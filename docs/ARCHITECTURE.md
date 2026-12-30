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
7. Research Radar: provider adapters query Europe PMC, PubMed, Crossref, OpenAlex, and ClinicalTrials.gov on explicit user action. A one-provider or all-provider search can be used; results are attributed and merged only on shared DOI/PMID identifiers. Provider-specific six-hour caches and cooldowns are managed by the privacy center. Live host CORS and provider availability remain release checks.
9. Socratic tutor: offline guided reasoning prompts for clarification, mechanism, counterfactual reasoning, and transfer; learner reflections are stored locally and included in the validated progress backup.
8. Content catalogue: bibliographic metadata, rights-aware source records, and the bilingual 12-pathway curriculum blueprint registry. Only the biochemistry path is currently linked to 28 lesson drafts; the other pathways are planning blueprints, not released courses.

## Data contracts
Entities carry stable IDs, language variants, domain tags, prerequisites, citations, review status, version and licensing metadata. Questions carry rationale, difficulty, objective and review status. Research items carry DOI/PMID, dates, study design, limitations and source URL.

## Video learning\nThe Video Learning Studio previews user-selected local video files in the browser and parses SRT/WebVTT captions locally. Caption text is not uploaded by this feature. Timestamped notes are stored under a dedicated local-storage key and are included in the privacy deletion allowlist, but are not part of the current learning-progress backup. Automatic transcription, slide OCR, cloud processing, and generated video summaries are not implemented.\n\n## Assessment and prerequisite planning\nThe prerequisite planner validates a directed acyclic learning-unit graph, topologically orders units, and computes unlock eligibility. Adaptive assessment assembly selects only authored questions using local topic-level performance and due dates; grading is limited to the authored multiple-choice answer keys. Neither function infers free-text correctness or durable mastery.\n\n## Persistence
Start with bundled JSON and browser-local persistence behind an interface. Keep storage replaceable with IndexedDB or a future desktop wrapper.

## Security
No secrets in source control, no telemetry by default, sanitize imported content, safe external links, and never send learner notes or tutor reflections to research services. Only the explicit Research Radar query is sent to the selected provider(s); learner notes and tutor reflections are not sent.

## Desktop layout
Right-to-left Persian shell, persistent navigation, central lesson canvas, optional context panel and keyboard-first interactions. The responsive web interface is tested down to 320px; no native mobile application is included.
