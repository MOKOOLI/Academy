# Batch 80 — map authored case questions to the learning evidence engine

## Implemented
- Every question in the enzyme kinetics, oxidative phosphorylation, and integrated fasting/refeeding teaching cases now declares an evidence dimension and an elicitation mode.
- The mapping distinguishes retrieval, causal reasoning, mechanism explanation, data interpretation, and transfer.
- The case integrity audit rejects unknown dimensions and modes that do not match the dimension-to-elicitation contract.
- Added regression tests for invalid dimensions and mismatched modes.

## Learning design boundary
- A question's declared dimension describes the evidence it is intended to elicit; it does not itself create a scored learner event or prove mastery.
- Existing scoring and human-review requirements remain unchanged.
- No automatic grading of free text or unreviewed teach-back was introduced.

## Verification
- CI must validate this exact commit before the batch is considered verified.
