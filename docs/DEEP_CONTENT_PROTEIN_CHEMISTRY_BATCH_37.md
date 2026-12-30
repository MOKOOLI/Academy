# Batch 37 — Deep bilingual protein chemistry content

## Scope

Added substantial original bilingual extensions for Lehninger chapters 3–5 and connected them to the existing protein lesson pages.

## Chapter 3 — Amino acids, peptides, and proteins

- acid/base ionization and zwitterion chemistry;
- pKa, pI, net charge, and the limits of fixed reference pKa values;
- peptide-bond resonance, restricted rotation, and N-to-C directionality;
- ribosomal peptide-bond formation through aminoacyl-tRNA and peptidyl-tRNA;
- worked pI and ionization calculations.

## Chapter 4 — The three-dimensional structure of proteins

- primary through quaternary structure;
- φ/ψ backbone geometry and Ramachandran constraints;
- hydrophobic packing, hydrogen bonding, disulfide stabilization, and chaperone roles;
- two-state folding equilibrium and free-energy calculations;
- explicit caveats that two-state folding models simplify real protein ensembles.

## Chapter 5 — Protein function

- ligand occupancy, Kd, cooperativity, allostery, Hill coefficient, and Bohr effect;
- independent-site and empirical Hill equations with model assumptions;
- mechanisms for cooperative oxygen binding and pH-dependent oxygen release;
- worked binding calculations cross-checked against the existing interactive binding functions.

## Product integration and validation

- Deep content renderer is now used by the protein-chemistry chapter pages.
- Unit tests validate bilingual structure, equations, assumptions, mechanisms, examples, misconceptions, and calculations.
- Playwright tests cover the three chapter pages and a Persian-to-English language switch.

## Scientific status and limitations

All three chapters remain drafts pending independent expert review. The Hill equation is treated as phenomenological, Kd comparisons require matched conditions, fixed pKa estimates are approximate, and folding examples use an explicitly simplified two-state model. No new external source or peer-review approval is claimed.
