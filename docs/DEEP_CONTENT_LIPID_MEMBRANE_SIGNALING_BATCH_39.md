# Batch 39 — Deep bilingual lipid, membrane, and signaling content

## Scope

Added original Persian/English deep-content extensions for Lehninger chapters 10–12 and connected them to the existing chapter-learning experience.

## Chapter 10 — Lipids

- Amphipathic molecules, fatty-acid activation, beta oxidation, ketone bodies, lipoproteins, and eicosanoids.
- Repeating beta-oxidation chemistry, mobilization and transport of stored fat, and phospholipid self-assembly.
- Worked energy-yield estimate for stearate using explicitly stated P/O assumptions.
- Caveats for odd-chain, unsaturated, and branched fatty acids; mitochondrial versus peroxisomal oxidation; and context-dependent cholesterol effects.

## Chapter 11 — Biological Membranes and Transport

- Membrane fluidity and asymmetry, selective permeability, channels, carriers, and primary active pumps.
- Simple diffusion, alternating-access carrier cycles, and the sodium–potassium pump.
- Nernst estimate for potassium at 37°C, with the concentration-ratio and sign convention stated.
- Distinguishes passive facilitated transport from energy-coupled active transport and channel pores from carrier cycles.

## Chapter 12 — Biochemical Signaling

- GPCRs, heterotrimeric G proteins, RTKs, second messengers, scaffold proteins, and receptor desensitization.
- GPCR–Gs–cAMP–PKA, Gq–PLC–IP3/DAG, and RTK–Ras–MAPK mechanisms.
- Worked single-site receptor occupancy and phosphodiesterase-inhibition reasoning.
- Explicit caveats that receptor occupancy does not by itself predict response magnitude and that signal termination involves multiple mechanisms.

## Validation

- Structural bilingual unit tests require glossary, equations with assumptions, mechanisms, worked examples, misconceptions, and concept maps.
- Numerical checks cover the stated stearate ATP assumptions, potassium Nernst estimate, and receptor occupancy calculation.
- Playwright coverage checks all three chapter views and Persian/English rendering.
- CI remains the merge gate; results are recorded only after the workflow completes.

## Scientific status

The content is original instructional draft material and remains pending independent subject-matter review. The simplified equations are labeled with assumptions. No external data, DOI, or expert approval is claimed.
