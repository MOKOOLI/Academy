# Deep Learning Evidence Engine — Batch 87

## Human-reviewed teach-back scoring

This batch adds a pure, deterministic conversion from an existing unscored teach-back response to a scored evidence event. The learner's prose is never parsed, classified, or automatically graded.

### Scoring rule

Each rubric criterion contributes its normalized score (score / maximum) multiplied by its positive weight. The event score is the sum of weighted normalized scores divided by total weight. Criterion IDs must be unique; ratings must be finite and within their declared maxima.

### Provenance and safeguards

- Requires reviewer reference, review timestamp, rubric ID and version, and a review-record reference.
- Rejects a review timestamp earlier than the original response.
- Preserves the original event identity, lesson/item revisions, session, attempt time, and original source references.
- Adds criterion-level provenance references and a structured human-review record.
- Limits a review to 1–20 criteria so event provenance remains bounded.
- Does not authenticate the reviewer or host a rubric repository; those remain application/institution responsibilities.
- The existing store replacement operation remains the persistence boundary and rejects repeated reviews.

The weighted score is a transparent product calculation, not a validated psychometric model. Rubric quality, reviewer calibration, and reviewer authorization require separate governance.
