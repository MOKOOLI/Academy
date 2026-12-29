# Batch 11 — Original bilingual protein lessons / بسته یازدهم: درس‌های تألیفی پروتئین

## Delivered

- Authored three original Persian/English lesson packs for Lehninger Principles of Biochemistry, 8th edition:
  - Chapter 3: Amino Acids, Peptides, and Proteins.
  - Chapter 4: The Three-Dimensional Structure of Proteins.
  - Chapter 5: Protein Function, ligand binding, and allosteric regulation.
- Each pack includes measurable objectives, five original explanatory sections, key takeaways, five bilingual retrieval questions with identical stable IDs and answer keys, misconception checks with corrective feedback, a research/laboratory transfer case, and bibliographic references.
- Added an interactive peptide net-charge estimator to the amino-acid lesson. It accepts validated one-letter sequences, counts ionizable residues, and estimates net charge over pH 0–14 using explicit reference pKa values.
- The estimator exposes positive and negative contributions and residue counts. It states its limitations: independent-group approximation, fixed reference pKa values, and no modeling of local structural shifts, coupled ionization, terminal modifications, or post-translational modifications.
- Added an interactive ligand-binding explorer comparing the independent single-site equation with an empirical Hill curve. The model limitation explicitly states that the Hill coefficient is not a direct site count and does not reproduce a full allosteric mechanism.
- Added a bilingual schematic of the four protein-structure levels and a simplified backbone hydrogen-bond comparison for alpha helices and beta sheets.
- Added a reusable bilingual lesson component with language-aware objectives, sections, case prompts, misconception checks, quiz feedback, and references.
- Integrated the lessons into the chapter learning plans for Lehninger chapters 3, 4, and 5.
- Updated the chapter registry to mark chapters 3, 4, and 5 as lesson drafts alongside the existing chapter 6 enzyme draft.
- Added bounded, validated per-chapter quiz attempt history (latest 20 attempts), best-score/attempt display, malformed/cross-chapter record rejection, and explicit storage-failure feedback.
- Connected quiz performance and learner confidence to the existing chapter spaced-review queue; the next review date is shown and saved in the same shared record used by the dashboard.
- Added unit tests for lesson completeness, bilingual parity, stable quiz identities and answer keys, sequence validation, pH bounds, charge directionality, binding equations, transparent assumptions, quiz scoring, invalid lesson structures, attempt-history bounds, spaced-review integration, and storage failures.
- Corrected the roadmap header totals to 55 completed / 945 pending. No new roadmap tasks were marked complete merely because lesson drafts were added.

## Scientific and product limitations

- All three lessons are original educational drafts, not expert-reviewed or peer-reviewed teaching material.
- The pKa values are representative approximations; actual residue pKa values depend on sequence, conformation, solvent exposure, and local electrostatics.
- The charge estimator is not a validated isoelectric-point predictor and does not calculate pI.
- The Hill curve is a phenomenological teaching model and should not be interpreted as a complete molecular mechanism.
- The chapter registry still distinguishes indexed chapters from authored lessons; the other chapters remain unauthored.
- Browser-local progress is not synchronized across devices.

## Verification

- GitHub Actions run #228 passed on final commit `cffdf9370558d96faae34bab1b1f5a09abcbb6bb`: 16 test files, 158 tests, TypeScript typecheck, production build, and npm audit with zero vulnerabilities.
- Two intermediate CI failures were caused by stale registry assertions and a literal newline typo in the quiz component; both were corrected. The final report will use only the run on the final commit.
