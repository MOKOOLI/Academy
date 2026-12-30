# Batch 39 — Deep bilingual lipid, membrane, and signaling content

## Scope

Added original structured content for Lehninger chapters 10–12 and connected it to the chapter-learning plan.

## Chapter 10 — Lipids

- fatty acids, triacylglycerols, phospholipids, sphingolipids, cholesterol, and β-oxidation;
- carnitine-dependent long-chain transport and the distinction between acyl-CoA activation cost and mitochondrial entry;
- fatty-acid activation, carnitine-dependent long-chain transport, and the four recurring β-oxidation reactions;
- palmitate cycle/acetyl-CoA counting and ATP-yield calculation;
- explicit P/O assumptions and caveats for unsaturated and odd-chain fatty acids.

## Chapter 11 — Biological membranes and transport

- amphipathic organization, bilayer structure, fluidity, membrane potential, and electrochemical gradients;
- Nernst, electrochemical free-energy, and Fick relationships;
- simple/facilitated diffusion, primary active transport, and secondary cotransport;
- worked Nernst-potential estimate with sign/transport convention stated.

## Chapter 12 — Biochemical signaling

- ligand/receptor, GPCR, G proteins, second messengers, RTKs, phosphorylation, and signal termination;
- GPCR activation, RTK autophosphorylation, and signal shutoff mechanisms;
- cAMP balance, receptor occupancy, phosphorylation stoichiometry, and Gq–PLC–IP₃/DAG examples;
- explicit note that phosphorylation does not invariably activate a protein, and that occupancy does not uniquely determine response magnitude.

## Product and QA

- Deep content is rendered in all three chapter pages.
- Unit tests validate bilingual structure and the scientific assumptions of the quantitative examples.
- Playwright tests cover Persian/English content and representative equations.

## Scientific status

These are original drafts pending independent expert review. Palmitate ATP yield is explicitly tied to stated P/O assumptions; the Nernst example states its sign convention; cAMP and phosphorylation examples use simplified balance/stoichiometric models. No peer-review approval is claimed.
