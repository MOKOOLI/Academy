# Batch 11 — Original bilingual protein lessons / بسته یازدهم: درس‌های تألیفی پروتئین

## Delivered

- Authored two original Persian/English lesson packs for Lehninger Principles of Biochemistry, 8th edition:
  - Chapter 3: Amino Acids, Peptides, and Proteins.
  - Chapter 4: The Three-Dimensional Structure of Proteins.
- Each pack includes measurable objectives, five original explanatory sections, key takeaways, five bilingual retrieval questions with identical stable IDs and answer keys, misconception checks with corrective feedback, a research/laboratory transfer case, and bibliographic references.
- Added an interactive peptide net-charge estimator to the amino-acid lesson. It accepts validated one-letter sequences, counts ionizable residues, and estimates net charge over pH 0–14 using explicit reference pKa values.
- The estimator exposes positive and negative contributions and residue counts. It states its limitations: independent-group approximation, fixed reference pKa values, and no modeling of local structural shifts, coupled ionization, terminal modifications, or post-translational modifications.
- Added a reusable bilingual lesson component with language-aware objectives, sections, case prompts, misconception checks, quiz feedback, and references.
- Integrated the lessons into the chapter learning plans for Lehninger chapters 3 and 4.
- Updated the chapter registry to mark only chapters 3 and 4 as lesson drafts alongside the existing chapter 6 enzyme draft.
- Added unit tests for lesson completeness, bilingual parity, stable quiz identities and answer keys, sequence validation, pH bounds, charge directionality, transparent assumptions, quiz scoring, and invalid lesson structures.
- Corrected the roadmap header totals to 55 completed / 945 pending. No new roadmap tasks were marked complete merely because a lesson draft was added.

## Scientific and product limitations

- Both lessons are original educational drafts, not expert-reviewed or peer-reviewed teaching material.
- The pKa values are representative approximations; actual residue pKa values depend on sequence, conformation, solvent exposure, and local electrostatics.
- The charge estimator is not a validated isoelectric-point predictor and does not calculate pI.
- The chapter registry still distinguishes indexed chapters from authored lessons; the other chapters remain unauthored.
- Browser-local progress is not synchronized across devices.

## Verification

- GitHub Actions is expected to run on the latest main commit after this batch. Do not treat earlier CI runs as verification of subsequent commits.
