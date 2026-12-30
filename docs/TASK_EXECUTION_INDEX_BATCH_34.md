# Batch 34 — Executable metadata for the 1,000-task roadmap

## What changed

Added `data/task_execution_index.json`, a planning overlay for all 1,000 canonical roadmap entries. It adds, per stable task ID:

- workstream priority (P0/P1/P2);
- execution phase (design, implementation, validation, documentation, review);
- acceptance criteria tailored to the workstream and phase;
- related code/documentation paths, with each path explicitly marked existing or planned;
- required test categories;
- external blockers where applicable;
- dependency metadata.

## Integrity rules

- The canonical `data/task_roadmap_1000.json` remains the source of truth for task title, status, chapter ID, and completion evidence.
- The overlay preserves all 1,000 IDs and the existing 70 completed / 930 backlog counts.
- No task status was changed by this batch.
- `dependsOn` remains empty because the source roadmap does not define defensible task-to-task dependency IDs. Each record says this explicitly instead of inventing dependency links.
- Planned paths are marked `planned`; they are not represented as existing files.
- The index is a prioritization aid, not evidence that a task has been implemented or independently reviewed.

## Priority model

- **P0:** scientific governance, privacy/legal gates, release infrastructure and rollback.
- **P1:** core chapter content, assessment, research evidence workflows, and accessibility.
- **P2:** learning-science extensions, visual/simulation work, knowledge graph expansion, and mastery refinements.

Priority is an execution ordering proposal; external legal, scientific, hosting, and domain dependencies remain explicit.

## Validation

A new Vitest suite verifies:
- all 1,000 IDs are preserved;
- status/evidence fields exactly match the canonical roadmap;
- every task has priority, phase, acceptance criteria, related files, test plan, and dependency note;
- related-file availability is labelled existing/planned;
- completed tasks retain evidence and backlog tasks are not silently marked complete;
- no unknown dependency IDs are introduced.

