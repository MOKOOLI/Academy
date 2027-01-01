# Deep Learning Evidence Engine — Batch 88

## Independent reviewer disagreement flags

Adds a deterministic comparison helper for multiple human reviews of the same attempt and rubric version.

- Groups reviews by attempt ID, rubric ID, and rubric version.
- Requires distinct reviewer references (default: at least two).
- Normalizes each criterion score by its declared maximum before comparing.
- Flags a criterion when its normalized spread reaches the configurable threshold (default 0.25).
- Flags a missing criterion rating as a disagreement requiring adjudication.
- Keeps different rubric versions separate and returns stable ordering.

This is a transparent triage heuristic. It is not Cohen's kappa, an intraclass correlation, a validated reliability estimate, or a replacement for adjudication. The caller must supply independently recorded reviews; this helper does not authenticate reviewers or persist a second review.
