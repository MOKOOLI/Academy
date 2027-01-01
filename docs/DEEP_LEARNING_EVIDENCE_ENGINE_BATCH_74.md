# Batch 74 — connect spaced evidence reviews to the learning command center

## Implemented
- The read-only evidence dashboard adapter now returns both the revision-scoped practice queue and the new spaced evidence review calendar.
- The command center displays upcoming, due, and overdue evidence reviews with lesson revision, evidence dimension, suggested elicitation mode, latest evidence date, and configured interval.
- The interface explains the 1/3/7-day defaults as configurable product scheduling values, not a universal forgetting-curve law.
- Corrupt evidence storage continues to fail closed; neither planner generates tasks from corrupt input.
- Added dashboard integration tests for schedule exposure, invalid/duplicate/future-event exclusion, and corrupt-store behavior.

## Boundaries
- The calendar is read-only and does not write review events or change mastery state.
- The same evidence validation and revision boundaries are applied to both planners.
- No remote sync, telemetry, external APIs, or new paid infrastructure.

## Verification
- The exact commit must pass the repository's TypeScript, unit, production build, and end-to-end workflows before it is considered verified.
