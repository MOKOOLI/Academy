# Batch 40 — Deep bilingual metabolism, glycolysis, and glycogen content

## Scope

Added original structured content for Lehninger chapters 13–15 and exposed it in the chapter-learning plan.

## Chapter 13 — Introduction to Metabolism

- catabolism, anabolism, amphibolic pathways, metabolic flux, reducing power, and metabolic control;
- free-energy coupling, redox-potential relationships, and actual-condition ΔG using ΔG = ΔG°′ + RT ln Q;
- feedback regulation and compartmentation;
- worked electron-transfer calculation and a concentration-versus-flux reasoning exercise.

## Chapter 14 — Glycolysis, Gluconeogenesis, and the Pentose Phosphate Pathway

- net glycolytic balance, substrate-level phosphorylation, and allosteric PFK-1 regulation;
- energy cost and bypass logic of gluconeogenesis;
- oxidative PPP production of NADPH and nonoxidative carbon rearrangements;
- worked ATP balance, actual-condition ΔG calculation, and oxidative PPP yield calculation (NADPH/CO₂).

## Chapter 15 — The Metabolism of Glycogen in Animals

- UDP-glucose, glycogen synthase, glycogenin primer, branching enzyme, phosphorylase, debranching, and glucose-6-phosphatase;
- glycogenesis, phosphorolysis, and reciprocal hormonal regulation;
- direct-product distinction between glucose-1-phosphate and free glucose;
- liver-versus-muscle glycogen fate.

## Product and QA

- All three extensions render in the chapter-learning plan.
- Unit tests validate bilingual structure, pathway balances, energy costs, and mechanistic caveats.
- Playwright tests cover Persian/English content and representative equations.

## Scientific status

These are original drafts pending independent review. The pathway balances are simplified overall representations; cellular context, compartmentation, and precursor choice affect actual flux and energetic cost. No expert approval is claimed.


## Batch 42 additive validation

- Added an actual-condition free-energy equation and worked calculation to clarify why ΔG°′ alone does not determine reaction direction in a cell.
- Added PFK-1 allosteric regulation with ATP/citrate inhibition and AMP/fructose-2,6-bisphosphate activation.
- Added a numerical oxidative PPP example: three glucose-6-phosphate molecules yield six NADPH and three CO₂ in the oxidative branch.
- Added glycogenin to the chapter glossary to make the primer requirement explicit.
- Added numerical unit assertions and browser coverage for these details.
