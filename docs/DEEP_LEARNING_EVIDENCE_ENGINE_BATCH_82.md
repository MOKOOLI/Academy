# Batch 82 — question-level evidence fidelity and integrated metabolism case

## Implemented
- Replaced the synthetic-case evidence adapter's hard-coded `data_interpretation/data_case` labels with each authored question's `evidenceDimension` and `evidenceMode`.
- Added a strict dimension-to-elicitation contract. Mismatched metadata is rejected instead of being stored as plausible evidence.
- Transfer-labelled questions now set the transfer flag and retain the transfer-case mode.
- Added the bilingual fasting/refeeding teaching case to the adaptive assessment bank, case display, and evidence persistence path.
- Updated Persian and English assessment copy to describe the expanded three-case evidence pipeline.
- Added regression coverage for retrieval, mechanism, causal, data interpretation, transfer, invalid mode mappings, revision changes, duplicate/unknown answers, and atomic persistence.

## Boundaries
- A scored multiple-choice item is evidence only for its authored elicitation task; it is not proof of durable mastery.
- Transfer-labelled case questions are narrow task-level transfer practice, not generalized transfer competence.
- Synthetic case values remain illustrative, not clinical or experimental observations.

## Verification
- CI is required on the exact commit across Node 20, 22, and 24 before this batch is treated as complete.
