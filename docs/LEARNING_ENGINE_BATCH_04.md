# BioAcademy — Batch 04: visual mechanism reconstruction

## Implemented
- A reusable, chapter-specific graph model for mechanism reconstruction.
- Typed nodes for inputs, processes, regulators, outputs, and locations.
- Directed, labeled causal relationships with validation against missing endpoints, self-links, duplicates, and empty labels.
- Structural diagnostics for minimum graph size, required input/output roles, and disconnected nodes.
- Cycles are intentionally allowed because biological pathways can contain feedback loops and cycles.
- Defensive parsing and independent local persistence per chapter.
- Integrated visual builder in every chapter learning plan, with semantic colors, node creation, relation creation, and structural feedback.
- Automated tests for graph integrity, invalid data, orphan detection, cyclic pathways, and safe restoration.

## Scientific integrity
The editor validates graph structure, not biochemical correctness. Learners must verify every node and relationship against a trusted source or an expert-reviewed lesson. It does not fabricate chapter-specific pathways from chapter titles.

## CI verification
- GitHub Actions run #75 passed on the implementation snapshot: TypeScript typecheck, all 10 test files / 90 tests, and production build.
- The follow-up run for the final documentation-only commit is also being checked.
