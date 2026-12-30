# Batch 45 — Deep bilingual biosynthesis, hormonal integration, and chromosome content

## Scope

Adds original Persian/English deep-content extensions for Lehninger chapters 22–24 and connects them to the chapter-learning plan.

## Chapter 22 — Biosynthesis of Amino Acids, Nucleotides, and Related Molecules

- Glutamine synthetase/GOGAT, PRPP, purine and pyrimidine de novo synthesis, salvage, ribonucleotide reductase, and dTMP production.
- Distinguishes purine-ring assembly on PRPP from pyrimidine-ring assembly before PRPP attachment.
- Worked reasoning for pathway organization and the energetic value of salvage.
- Notes the role of folate-derived one-carbon units and balanced dNTP pools.

## Chapter 23 — Hormonal Regulation and Integration of Mammalian Metabolism

- Insulin receptor–IRS–PI3K–Akt and glucagon–Gs–cAMP–PKA signaling.
- AMPK and mTORC1 as context-dependent energy/nutrient regulators.
- Fed/fasted state integration across liver, muscle, and adipose tissue.
- Cori and glucose–alanine cycles, including the six-ATP-equivalent hepatic cost of glucose regeneration from lactate.

## Chapter 24 — Genes and Chromosomes

- Nucleosome core DNA, histone octamer, linker DNA, euchromatin/heterochromatin, chromatin remodeling, centromeres, and telomeres.
- Explicitly bounded nucleosome repeat-length assumptions.
- Worked estimate of nucleosome number and interpretation of chromatin accessibility versus transcriptional activity.

## Validation

- Structural bilingual unit tests for glossary, equations/assumptions, mechanisms, worked examples, misconceptions, and concept maps.
- Numerical checks for nucleotide pathway distinctions, Cori-cycle cost, and nucleosome-count assumptions.
- Dedicated Playwright coverage for chapters 22–24 and English rendering.
- CI remains the merge gate.

## Scientific status

These are original instructional drafts pending independent subject-matter review. Simplified pathways and structural estimates state their assumptions; no expert approval is claimed.
