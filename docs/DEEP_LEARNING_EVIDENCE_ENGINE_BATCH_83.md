# Batch 83 — dimension-specific strong-evidence criteria

## Change
Separated the transfer requirement from other learning dimensions. Retrieval, causal reasoning, mechanism, quantitative reasoning, data interpretation, and calibration can reach a strong dimension-specific evidence state through repeated delayed performance across three distinct sessions at the configured threshold. The transfer dimension additionally requires explicit transfer evidence.

## Why
The previous rule required a transfer event inside every dimension's own event group. This conflated distinct constructs and made strong evidence unattainable for dimensions whose authored tasks correctly did not claim transfer.

## Safeguards
- Strong evidence remains dimension-specific, not an overall mastery verdict.
- Transfer evidence remains explicit and independently tracked.
- The threshold remains a transparent product heuristic, not a psychometrically validated cutoff.

## Tests
- Three-session delayed causal evidence can become strong without a transfer event.
- Transfer-dimension evidence does not become strong unless the events carry transfer provenance.
- Existing low-score, same-session, stale-evidence, and revision tests remain in place.
