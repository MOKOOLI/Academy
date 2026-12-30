# Batch 46 — Deep bilingual DNA, RNA, protein, and gene-regulation content

## Scope

Adds original Persian/English deep-content extensions for Lehninger chapters 25–28 and connects them to the chapter-learning plan.

## Chapter 25 — DNA Metabolism

- Replication fork, helicase, primase, leading/lagging strands, Okazaki fragments, ligase, proofreading, repair, recombination, and telomerase.
- Distinguishes proofreading from mismatch repair and homologous recombination from other double-strand-break repair routes.
- Worked estimate of Okazaki-fragment count with system-dependent assumptions.

## Chapter 26 — RNA Metabolism

- RNA polymerase, promoter recognition, transcription phases, 5′ capping, spliceosome-mediated intron removal, alternative splicing, polyadenylation, and miRNA regulation.
- Worked intron-count and mRNA-half-life reasoning.
- Explicitly distinguishes RNA classes and their different processing routes.

## Chapter 27 — Protein Metabolism

- Aminoacyl-tRNA synthetase selection/editing, A/P/E sites, peptide-bond formation, GTP-dependent elongation, protein targeting, chaperones, ubiquitin, and proteasome.
- Worked energy accounting for tRNA charging and interpretation of stop-codon loss.
- Distinguishes peptide-bond energy stored in aminoacyl-tRNA from GTP use during translation.

## Chapter 28 — Regulation of Gene Expression

- Prokaryotic lac-operon logic, eukaryotic enhancers, activators/repressors, chromatin context, DNA methylation, miRNA, and combinatorial regulation.
- Hill occupancy model and a simple transcript-pool balance model with explicit assumptions.
- Worked lac-operon condition comparison and half-saturation calculation.

## Validation

- Structural bilingual unit tests for glossary, equations/assumptions, mechanisms, worked examples, misconceptions, and concept maps.
- Numerical checks for replication-fragment estimation, transcript splicing, tRNA-charging energy, and Hill occupancy.
- Dedicated Playwright coverage for chapters 25–28 and English rendering.
- CI remains the merge gate.

## Scientific status

These are original instructional drafts pending independent subject-matter review. Simplified models and pathway descriptions state assumptions; no expert approval is claimed.
