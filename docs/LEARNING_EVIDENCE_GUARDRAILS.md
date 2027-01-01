# BioAcademy learning evidence guardrails

This note translates a Consensus literature synthesis into conservative product rules. It is a design guide, not a claim that BioAcademy itself has been validated in a controlled trial.

## Evidence-informed rules

- Keep retrieval practice low-stakes, repeated during learning, and followed by corrective explanations. Do not reduce learning quality to the number of questions attempted.
- Use spaced retrieval, but treat intervals as tunable heuristics. Evidence supports distributed practice overall, while course-specific STEM results and the optimal interval remain heterogeneous.
- Keep spacing and interleaving as separate mechanisms. Spacing creates recovery between efforts; interleaving supports discrimination between similar categories.
- Start unfamiliar material with coherent, blocked foundations. Introduce moderate interleaving when learners can distinguish similar mechanisms; do not randomly mix every topic.
- Use objective performance as one completion signal. Session counts, time-on-page, and self-reported confidence are not proof of mastery.
- Treat teach-back, confidence calibration, and complex-diagram accessibility as promising design hypotheses that require local evaluation, not established guarantees.

## Product acceptance rules

1. A formative lesson completion gate must require every assessment item to be answered and checked.
2. The default completion threshold remains explicit and configurable; the current lipid lesson uses 80%. A single quiz result is not a certification or proof of durable mastery.
3. Incorrect or partially correct responses must receive concept-specific corrective feedback before the learner retries.
4. After an answer is revealed, the learner cannot silently change that answer in the same attempt; a deliberate retry starts a fresh attempt.
5. The scheduler must not present one interval ladder as universally optimal. Preserve the basis for each due date and allow future local validation against delayed retention.
6. Interleaving must be limited to concept pairs or groups where discrimination is pedagogically meaningful; preserve blocked practice for first exposure.
7. Evaluate learning outcomes with delayed and transfer-oriented assessments. Treat usage metrics only as operational diagnostics.

## Evidence base

- Yang et al. (2021), classroom testing meta-analysis, *Psychological Bulletin*. https://doi.org/10.1037/bul0000309
- Agarwal et al. (2021), applied retrieval-practice systematic review, *Educational Psychology Review*. https://doi.org/10.1007/s10648-021-09595-9
- Trumble et al. (2023), distributed and retrieval practice in health-professions education, *Advances in Health Sciences Education*. https://doi.org/10.1007/s10459-023-10274-3
- Green et al. (2018), test-enhanced learning in health-professions education, *Medical Teacher*. https://doi.org/10.1080/0142159x.2018.1430354
- Bego et al. (2024), spaced retrieval across nine introductory STEM courses, *International Journal of STEM Education*. https://doi.org/10.1186/s40594-024-00468-5
- Brunmair & Richter (2019), interleaved learning and moderators, *Psychological Bulletin*. https://doi.org/10.1037/bul0000209
- Chen et al. (2021), distinct theoretical bases for spacing and interleaving, *Educational Psychology Review*. https://doi.org/10.1007/s10648-021-09613-w
- Fraundorf et al. (2023), testing to maintain physicians' expertise, *Cognitive Research: Principles and Implications*. https://doi.org/10.1186/s41235-023-00508-8
- Donoghue & Hattie (2021), meta-analysis of learning techniques and moderators, *Frontiers in Education*. https://doi.org/10.3389/feduc.2021.581216

## Limitations

Evidence is not uniform across subjects, question formats, or delayed intervals. Direct controlled evidence for automated teach-back scoring, confidence-calibration UI, and diagram accessibility in this exact product context is limited. BioAcademy should not claim causal efficacy without prospective evaluation.

## Dimension-specific evidence thresholds — Batch 83

- A dimension can reach `strong_evidence` after at least three distinct sessions, delayed retrieval across sessions, and mean scored performance of at least 0.8.
- The additional transfer-elicitation requirement applies specifically to the `transfer` dimension. Transfer is not required to be embedded in retrieval, causal, mechanism, quantitative, data-interpretation, or calibration evidence.
- This is a per-dimension evidence state, not a global mastery verdict. The dashboard must continue to display the dimensions separately and avoid collapsing them into a single mastery score.
- A transfer-dimension event must actually carry transfer provenance (`transfer: true` or `mode: transfer_case`) to satisfy that dimension's transfer requirement.

## Item diversity and practice mode — Batch 84

Strong evidence requires at least two distinct item revisions in addition to repeated delayed performance. This prevents the exact same item revision from being mistaken for breadth of evidence. Distinct identifiers do not prove semantic novelty; near-duplicate detection remains an explicit future capability. Study-plan tasks expose the elicitation mode required by each dimension so downstream UI can launch a fitting practice activity.

## Prompt diversity in adaptive sequencing — Batch 85

When scheduling priorities are close, the adaptive practice queue uses a deterministic lexical Jaccard similarity check over normalized recall and transfer prompts to spread similar cards apart. The default priority comparison window is 40 points and can be configured (0–500). Strongly overdue or weak topics remain ahead of diversity preferences. This is a spacing heuristic, not semantic understanding: paraphrases with different vocabulary may not be detected, and shared scientific terminology can produce false similarity. Authored foundation order remains unchanged.
