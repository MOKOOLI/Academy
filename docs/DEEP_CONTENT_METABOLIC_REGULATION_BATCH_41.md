# Batch 41 — Deep bilingual metabolic regulation content

## Scope

Added original Persian/English deep-content extensions for Lehninger chapters 13–15 and connected them to the existing chapter-learning plan.

## Chapter 13 — Introduction to Metabolism

- Catabolism, anabolism, amphibolic pathways, metabolic flux, committed steps, and energy coupling.
- Distinguishes ΔG, reaction rate, and pathway flux.
- Covers the distinct roles of ATP, NADH, and NADPH.
- Worked calculations for actual-condition ΔG and the sum of mechanistically coupled reactions.

## Chapter 14 — Glycolysis, Gluconeogenesis, and the Pentose Phosphate Pathway

- PFK-1 regulation, glycolytic ATP/NADH bookkeeping, gluconeogenic bypasses, and oxidative PPP.
- Mechanisms for reciprocal pathway regulation, gluconeogenic bypass reactions, and NADPH generation.
- Worked accounting for net glycolytic yield and NADPH/CO₂ from oxidative PPP.
- Explicitly distinguishes gluconeogenesis from reversal of glycolysis and clarifies that PPP does not directly yield ATP.

## Chapter 15 — The Metabolism of Glycogen in Animals

- Glycogen phosphorylase, debranching enzyme, glycogen synthase, branching enzyme, glycogenin, and glucose-6-phosphatase.
- Phosphorolysis, UDP-glucose activation, branch-point processing, and reciprocal hormonal regulation.
- Worked interpretation of glycogen phosphorylase products and liver-versus-muscle glycogen roles.
- Distinguishes phosphorolysis from hydrolysis and tissue-specific glycogen function.

## Validation

- Structural bilingual unit tests for glossary, equations/assumptions, mechanisms, worked examples, misconceptions, and concept maps.
- Numerical checks for the stated ΔG examples and oxidative PPP stoichiometry.
- Playwright coverage for the three chapter pages and Persian/English rendering.
- CI remains the merge gate.

## Scientific status

These are original instructional drafts pending independent subject-matter review. Equations are presented with assumptions and simplified-model boundaries. No expert approval or external-data validation is claimed.
