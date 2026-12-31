# Scientific content review protocol

**Status:** release gate defined; no lesson is represented as expert-reviewed by this document.  
**Scope:** the 28 original Lehninger-aligned lesson drafts currently registered in the application.  
**Owner:** academic/editorial review required before public educational release.

## 1. Review states

Use only these states in future review records:

- `not-started`: no documented scientific review has been completed.
- `in-review`: a named reviewer is checking the lesson against the evidence.
- `revision-required`: one or more material issues remain unresolved.
- `reviewed`: the scientific reviewer has approved the factual content and supplied a review date and evidence record.
- `re-review-required`: the lesson changed materially after review.

A lesson must not be marked `reviewed` merely because its TypeScript validator, unit tests, translation checks, or CI workflow passes. Software checks verify structure and behavior; they do not establish scientific correctness.

## 2. Required review dimensions

Review every lesson in both languages and record findings separately for each dimension.

| Dimension | Required check | Evidence to retain |
| --- | --- | --- |
| Core claims | Definitions, mechanisms, causal statements, and exceptions are accurate and appropriately qualified. | Claim-level notes and authoritative source locations. |
| Quantitative content | Units, magnitudes, constants, equations, stoichiometry, pH calculations, and physiological ranges are correct and contextualized. | Recalculation or independent verification, with source. |
| Mechanistic reasoning | Pathway direction, compartment, enzyme regulation, energetic coupling, and molecular interactions are not oversimplified. | Mechanism-level review notes. |
| Assessment keys | Each keyed answer is uniquely defensible; distractors are plausible but clearly incorrect; feedback explains the underlying principle. | Question ID, answer rationale, and source. |
| Clinical framing | Clinical examples distinguish established evidence from hypotheses and avoid implying diagnosis or treatment advice. | Source and scope/limitation note. |
| Persian/English parity | Meaning, uncertainty, units, symbols, and technical terminology match across languages. | Paired-language sign-off. |
| Learning design | Objectives align with explanations, retrieval questions, cases, and transfer tasks. | Objective-to-assessment mapping. |
| Rights and attribution | Explanations are original; citations identify sources; no protected textbook prose, figures, or question-bank material is reproduced. | Bibliography and originality check. |

## 3. Source hierarchy and citation rules

Prefer, in order, current peer-reviewed primary research for specific findings; authoritative reviews and consensus statements for synthesis; recognized academic textbooks for foundational explanations; and institutional references for standard definitions or methods.

For each material or potentially disputed claim, retain a traceable reference (DOI, PMID, stable publisher/institution URL, or complete bibliographic citation) and identify the claim it supports. Verify that the source actually supports the statement, not merely that the source exists. Do not invent DOIs, PMIDs, page numbers, quotations, or citations. Record publication year and access date when relevant. If sources disagree, state the scope and uncertainty rather than silently selecting one.

Textbook references in lesson files establish the intended curriculum alignment; they do not prove that every sentence or answer has been checked against that edition.

## 4. Review workflow

1. Freeze the exact lesson revision being reviewed and record its commit SHA.
2. Extract factual claims, numerical values, equations, pathway steps, and assessment answer keys.
3. Check each material item against traceable sources; independently recalculate quantitative items.
4. Review each question for one defensible key, plausible distractors, and explanatory feedback.
5. Compare Persian and English meaning, including negation, qualifiers, units, symbols, and named entities.
6. Record issues with lesson ID, section/question ID, severity, evidence, correction, and reviewer.
7. Re-run automated tests after corrections, then obtain reviewer sign-off on the final commit.
8. Any material post-review edit returns the lesson to `re-review-required`.

## 5. Severity definitions

- **Critical:** wrong answer key, materially false mechanism, unsafe clinical implication, or error likely to teach a harmful misconception. Block release.
- **Major:** incorrect quantitative value, missing essential condition, misleading causal claim, or translation that changes scientific meaning. Block approval until corrected.
- **Moderate:** important omission, ambiguous wording, weak distractor, or incomplete source traceability. Correct before marking reviewed.
- **Minor:** stylistic or terminology consistency issue that does not change meaning. Record and resolve during editorial pass.

## 6. Current review baseline

- Registered lesson drafts: **28**.
- Lessons declared expert-reviewed by this protocol: **0**.
- Lessons still requiring documented scientific review: **28**.
- Automated tests and CI are necessary quality controls, but are not expert sign-off.
- The application must continue to label these materials as drafts until the review record is complete.

Do not publish an aggregate completion percentage based solely on the number of files opened or tests passed. A review is complete only when all required dimensions have evidence, all blocking issues are closed, and a reviewer signs off against the exact reviewed commit.

## 7. Minimal review record template

Copy one record per lesson into a future review ledger:

```yaml
lesson_id: lehninger-XX
review_status: not-started
reviewed_commit: null
reviewer: null
review_date: null
dimensions:
  core_claims: pending
  quantitative_content: pending
  mechanistic_reasoning: pending
  assessment_keys: pending
  clinical_framing: pending
  bilingual_parity: pending
  learning_design: pending
  rights_and_attribution: pending
issues: []
evidence:
  - claim_or_question_id: null
    source: null
    verification_note: null
sign_off: null
```

Never populate reviewer identity, review dates, evidence, or sign-off unless the work was actually completed.


## In-app review workbench
The application now exposes a bilingual Scientific Review workspace for the 28 registered lessons. It operates on the existing local scientific-review state machine and provides:
- a per-chapter review ledger and status counts;
- source/evidence attachment before submission;
- named reviewer assignment and the eight mandatory review dimensions;
- issue severity, resolution notes, revision requests, and an audit event history;
- an approval control gated by all dimensions passing, traceable evidence, resolved issues, and a non-empty sign-off note;
- explicit revision creation after approval, with prior sign-off retained only for the old revision.

The workbench stores records in `bioacademy.scientific-review.v1` in the current browser. These records are intentionally not part of the learning-progress backup; they are included in the local privacy deletion controls. The application does not verify reviewer identity, credentials, or independence. The workflow UI does not itself confer expert status: only a real qualified reviewer can truthfully enter the review and sign-off. Automated tests exercise the state machine using isolated test data and do not approve any production lesson.

**Current editorial state remains unchanged:** no real reviewer sign-off has been entered by this implementation. All lessons without a genuine review record remain draft/not-started.
