# Batch 82.1 — type-safe authored evidence validation

- Kept authored metadata structurally flexible at the content boundary while validating every dimension and mode against the evidence-engine enums at runtime.
- Evidence is emitted only after the dimension/mode pair matches the explicit contract; persisted events are cast only after that guard.
- Assessment rendering accepts both annotated synthetic cases and legacy transfer-case question shapes, since the renderer itself does not consume evidence metadata.
- Corrected TypeScript compatibility found by the first CI run. No test or production verification is claimed until the new exact-head CI completes.
