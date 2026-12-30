# Batch 44 — Deep bilingual oxidative phosphorylation, photosynthesis, and lipid biosynthesis

## Scope

Adds original Persian/English deep-content extensions for Lehninger chapters 19–21 and connects them to the chapter-learning plan.

## Chapter 19 — Oxidative Phosphorylation

- Electron entry from NADH and FADH₂, complexes I–IV, coenzyme Q, cytochrome c, oxygen reduction, and proton pumping.
- Proton-motive force, F₀F₁ ATP synthase, rotational catalysis, inhibitors, uncouplers, and bounded P/O estimates.
- Worked comparison of NADH/FADH₂ yields and prediction of uncoupling effects.
- Explicit distinction between complex II and proton-pumping complexes.

## Chapter 20 — Photosynthesis and Carbohydrate Synthesis in Plants

- PSII water oxidation, linear electron flow, cytochrome b₆f, PSI, ferredoxin/FNR, and cyclic PSI flow.
- Calvin–Benson carbon fixation, Rubisco, RuBP regeneration, and photorespiration.
- Worked ATP/NADPH cost for net G3P production and comparison of linear versus cyclic flow.
- Explicit statement that photosynthetic O₂ is derived from water, not CO₂.

## Chapter 21 — Lipid Biosynthesis

- Citrate shuttle, acetyl-CoA carboxylase, malonyl-CoA, fatty-acid synthase, NADPH supply, and reciprocal control of synthesis and oxidation.
- FAS condensation/reduction/dehydration/reduction cycle and palmitate building-block requirements.
- Worked ACC/malonyl-CoA control prediction and palmitate synthesis stoichiometry.
- Explicitly distinguishes cytosolic fatty-acid synthesis from mitochondrial β-oxidation.

## Validation

- Structural bilingual unit tests for glossary, equations and assumptions, mechanisms, worked examples, misconceptions, and concept maps.
- Numerical checks for P/O values, Calvin-cycle ATP/NADPH cost, and palmitate synthesis building blocks.
- Dedicated Playwright coverage for chapters 19–21 and English rendering.
- CI remains the merge gate.

## Scientific status

These are original instructional drafts pending independent subject-matter review. Simplified balances and yield estimates state assumptions; no expert approval or external experimental-data validation is claimed.
