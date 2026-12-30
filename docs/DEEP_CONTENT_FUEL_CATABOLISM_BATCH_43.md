# Batch 43 — Deep bilingual fuel-catabolism content

## Scope

Adds original Persian/English deep-content extensions for Lehninger chapters 16–18 and connects them to the existing chapter-learning experience.

## Chapter 16 — The Citric Acid Cycle

- Reaction sequence, NADH/FADH₂/GTP output, regulatory control points, and anaplerotic/cataplerotic balance.
- Worked accounting for three cycle turns and reasoning about oxaloacetate withdrawal.
- Clarifies that oxygen is not a direct cycle substrate and that first-turn CO₂ does not necessarily contain incoming acetyl-CoA carbons.

## Chapter 17 — Fatty Acid Catabolism

- Long-chain fatty-acid activation and carnitine-shuttle transport (CPT-I, translocase, CPT-II).
- Four-step β-oxidation cycle, even-chain accounting, odd-chain propionyl-CoA conversion, and unsaturated-fatty-acid caveats.
- Worked stearate energy estimate and C17 odd-chain carbon accounting.
- Explicitly states the biotin and vitamin B₁₂ dependencies of propionyl-CoA conversion.

## Chapter 18 — Amino Acid Oxidation and Urea Production

- PLP-dependent transamination, glutamate dehydrogenase, nitrogen transport, CPS-I, OTC, and compartmentalized urea-cycle steps.
- Connects nitrogen disposal to fumarate and carbon-skeleton entry into central metabolism.
- Worked tracing of urea nitrogen sources and the distinction between three ATP molecules and four high-energy phosphate-bond equivalents.

## Validation

- Structural bilingual unit tests for glossary, equations and assumptions, mechanisms, worked examples, misconceptions, and concept maps.
- Numerical checks for cycle stoichiometry, ATP equivalents, even/odd fatty-acid carbon accounting, and urea-cycle energy cost.
- Dedicated Playwright flow for chapters 16–18 and English rendering.
- CI remains the merge gate.

## Scientific status

These are original instructional drafts pending independent subject-matter review. Condensed equations and energy-yield estimates state their assumptions; no expert approval or experimental-data validation is claimed.
