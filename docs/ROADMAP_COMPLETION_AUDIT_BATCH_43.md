# Batch 43 — Roadmap completion-evidence audit

## Audit finding

The canonical 1,000-task roadmap previously showed 70 completed items. A task-by-task review found that 55 of those entries (BA1K-0001..0054 and BA1K-0067) did not have evidence that matched the acceptance criteria of the specific task.

Examples of the mismatch:
- Several chapter-specific design tasks cited generic UI or persistence changes rather than a chapter-specific learning design.
- Several interleaving, generative explanation, transfer, and metacognition tasks cited spaced-review or unrelated navigation/validation changes.
- Several validation tasks cited implementation work for a different feature instead of a task-specific validation result.
- BA1K-0067 was a documentation-phase item, but its evidence cited a lesson draft and tests rather than a matching user/developer documentation deliverable.

## Correction

- Reclassified those 55 entries from `completed` to `backlog`.
- Cleared their completion evidence from both the canonical roadmap and the execution overlay so stale, mismatched evidence cannot be mistaken for approval.
- Preserved their stable IDs, titles, priority, phases, related paths, and acceptance criteria in the execution overlay.
- Synchronized `data/task_execution_index.json` with canonical task statuses.
- Updated `docs/ROADMAP_1000.md` and added regression tests to prevent silent drift.
- No source code or learning functionality was removed. This is a correction to the task ledger, not a rollback of implemented product features.

## Remaining completed entries

15 entries remain completed, all tied to the Research Radar provider work:
- BA1K-0601..0605 — provider design/registry and documentation evidence.
- BA1K-0621..0625 — provider adapters, user-triggered selection, and controlled adapter tests.
- BA1K-0661..0665 — provider registry/source documentation and behavior disclosure.

These entries do not claim live browser-origin integration tests; that external validation remains open.

## New accounting

- Completed: **15 / 1,000**
- Backlog: **985 / 1,000**
- The count is a ledger count, not product completion percentage or release readiness.

## Validation

- Canonical roadmap contains exactly 1,000 unique task IDs.
- Completed + backlog equals 1,000.
- The execution overlay preserves all 1,000 IDs and matches canonical status values.
- Automated tests pin the current completion allowlist to the 15 provider tasks until additional task-specific evidence is reviewed.
