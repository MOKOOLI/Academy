# Batch 18 — Biochemical signaling and on-demand lesson delivery

## Scientific lesson
Adds an original bilingual draft for Lehninger Principles of Biochemistry, 8th edition, chapter 12, *Biochemical Signaling*. The draft contains:
- Four measurable objectives in Persian and English.
- Four substantive explanatory sections: signaling architecture; GPCR/Gs/Gi/Gq; receptor tyrosine kinases and kinase cascades; amplification, specificity, and termination.
- Four bilingual multiple-choice retrieval questions with corrective feedback.
- A simulated transfer case and references.
- Explicit draft status pending independent expert review.

## Interactive pathway explorer
The new explorer compares four pathway families:
- Gs → adenylyl cyclase → cAMP → PKA.
- Gi → reduced adenylyl-cyclase/cAMP signaling.
- Gq → PLC-β → IP₃/DAG → Ca²⁺/PKC.
- RTK → phosphotyrosine docking → Ras/MAPK and PI3K/Akt.

Learners can change relative ligand availability, receptor abundance, amplification, and signal termination/negative feedback. The outputs are bounded conceptual indices, not measured biological units. The model is not a kinetic simulation, fitted dose-response, experimental dataset, or clinical predictor.

## Learning engine integration
- Chapter 12 is rendered inside the chapter learning plan.
- Its questions are part of cumulative retrieval.
- Cumulative retrieval increases from 42 items across 21 authored chapters to 44 items across 22 authored chapters.
- Chapter registry and automated assertions now recognize chapter 12 as a lesson draft.
- Existing authored chapter lessons are switched to React lazy loading and a shared Suspense fallback, so the chapter lesson module is downloaded when needed rather than statically included in the chapter-plan entry bundle.

## Quality checks added
- Bilingual lesson structure and objective alignment.
- Four-option question integrity and answer-key bounds.
- Distinct signaling signatures for Gs, Gi, Gq, and RTK.
- Directionality for ligand/receptor abundance, amplification, and signal termination.
- Input range and finite-number validation.
- Bounded outputs and zero-ligand behavior.
- Registry and cumulative retrieval coverage.

## Boundaries
All educational content is original synthesis; no textbook prose, figures, scans, or commercial test-bank items are copied. The case is simulated and not patient or laboratory evidence. No paid service, cloud dependency, telemetry, or cross-device synchronization is added. No roadmap item is marked complete without task-specific evidence.
