# BioAcademy — Batch 03: mastery evidence and cross-chapter intelligence

## Implemented
- A transparent five-dimension rubric for scientific accuracy, causal reasoning, mechanism reconstruction, transfer, and explanation quality.
- Weighted scoring, strict rubric/confidence validation, misconception signals, and an explicit overconfidence warning.
- Targeted remediation prompts selected from weak rubric dimensions; an attempt is never called a verified mastery result.
- Per-chapter assessment history with a bounded 20-attempt local record and trend analysis.
- A cross-chapter dashboard that aggregates activity completion, due reviews, risk flags, weakest recent mastery attempts, and recent assessment averages.
- Desktop navigation integration under "آزمون و تسلط".
- Defensive local-storage parsing and automated tests for scoring, remediation, persistence, trends, dashboard coverage, due queues, risk detection, and malformed data.

## Scope and limitations
- The rubric is currently self-assessed by the learner. There is no automatic semantic grading or expert validation of free-text scientific correctness yet.
- Data remains local to the current browser profile and is not synchronized across devices.
- The dashboard reflects only records actually saved by the learner; empty data is not evidence of mastery.

## Verification
The CI run for the final commit is being checked. Do not treat intermediate failed runs as final; several commits in the batch were pushed sequentially and CI ran against intermediate snapshots.
