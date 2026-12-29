# Batch 13 — DNA technologies, lipids, membranes, and portable learning progress

## Delivered
- Added three original Persian/English lesson packs for Lehninger 8th edition chapters 9, 10, and 11.
- Each lesson contains aligned objectives, four original explanatory sections, bilingual takeaways, four bilingual retrieval questions with stable shared answer keys, corrective feedback, a transfer case, and references.
- Integrated all three lessons into chapter learning plans and updated only those three chapter records to lesson-draft.
- Added a PCR amplification estimator with adjustable cycle count and per-cycle efficiency.
- Added a conceptual fatty-acid packing tendency explorer with explicit non-predictive caveats.
- Added a signed passive-flux calculator for a simplified neutral-solute diffusion model.
- Added a versioned local progress backup and restore module, validation tests, and a bilingual dashboard panel.


- Added a balanced 12-question cumulative challenge that interleaves two questions from each of six authored lessons (chapters 7–11 and 14), with per-chapter diagnostics and bilingual feedback.
- Added tests for balanced coverage, deterministic question rotation, grading, and weak-chapter identification.

## Backup and privacy behavior
- Export includes only recognized BioAcademy keys: chapter activity completion, chapter review schedule, locale preference, mastery histories, mechanism maps, and supported protein/enzyme quiz histories.
- Import validates schema version, key allowlist, JSON structure, duplicate keys, per-record shape, and a 5 MiB size limit before writing.
- Restore overwrites matching recognized keys only; unrelated browser storage is not deleted.
- A best-effort rollback is attempted if a storage write fails.
- Data remains local to the browser. No cloud sync, telemetry, or remote storage was introduced.
- This is a browser-local backup, not encrypted archival storage; exported JSON should be kept private.

## Scientific scope and caveats
- PCR estimator assumes constant efficiency and no plateau, reagent depletion, inhibition, or measurement noise.
- Fatty-acid packing index is a pedagogical heuristic, not an experimentally calibrated melting-point or membrane-fluidity predictor.
- Membrane flux tool models neutral-solute passive diffusion with constant permeability and concentration difference only; it omits electrical potential, carrier saturation, and active transport.
- All lessons are original educational synthesis and have not undergone independent expert review.

## Verification
- New tests cover bilingual parity, lesson completeness, PCR efficiency math, bounded packing heuristic, signed flux, and backup validation/restore.
- The batch must not be called complete until CI passes on the final pull-request head and the merged main commit.
- Roadmap count intentionally remains 55 complete / 945 pending. The batch does not justify checking unrelated roadmap items.
