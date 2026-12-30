# Batch 50 — balanced adaptive daily study planning

**Scope:** prevent review backlogs from starving targeted remediation.

## Verified issue
The previous planner appended every due review before remediation. A long queue could consume a 25-minute session with 4-minute reviews and leave the learner's weakest concepts untouched.

## Implementation
- Preserve local-first inputs and transparent task types.
- Sort due reviews by earliest due date, then stable chapter ID.
- Sort remediation by lowest self-assessment score, then stable chapter ID.
- Alternate review and remediation, starting with review when reviews exist.
- If the preferred task does not fit the remaining time, try the other type before stopping.
- Preserve deduplication, input validation, bounded budgets, and explicit unused time.
- Planning does not mutate learner records or claim mastery.

## Acceptance coverage
- Mixed workload schedules both review and remediation when the budget permits.
- A large review backlog cannot automatically consume the entire session first.
- Overdue ordering and weakest-score ordering remain deterministic.
- Duplicate records are collapsed and task IDs remain unique.
- Invalid records are ignored; invalid budgets and clocks are rejected.
- For every supported budget from 5 to 180 minutes, planned duration equals task durations and never exceeds the budget.

## Boundary
This deterministic scheduler uses locally stored review dates and self-assessments. It is not semantic grading, AI diagnosis, or proof of scientific mastery. No paid API, cloud account, telemetry, or external service is introduced.
