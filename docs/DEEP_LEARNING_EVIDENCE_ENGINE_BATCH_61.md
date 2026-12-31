# BioAcademy Deep Learning Evidence Engine — Batch 61

**Status:** engineering specification and acceptance contract; not a claim that every capability below is implemented.
**Scope:** local-first, bilingual scientific learning; first vertical is biochemistry.
**Non-goals:** automated expert certification, clinical decision support, cloud grading, or replacement of human scientific review.

## 1. Product outcome

A learner should demonstrate durable, transferable understanding rather than merely finish a lesson or recognize a familiar answer. The engine must keep separate evidence channels:

1. **Scored retrieval evidence:** responses to authored items with versioned answer keys and explicit scoring rules.
2. **Reasoning evidence:** structured explanation, causal chain, mechanism reconstruction, prediction, and transfer responses. Until a validated rubric or human review is applied, these remain ungraded artifacts.
3. **Metacognitive evidence:** confidence, perceived difficulty, and learner reflection. These are self-reports, never objective mastery scores.
4. **Temporal evidence:** independent retrievals separated in time, not repeated clicks in one session.
5. **Provenance evidence:** exact lesson revision, item revision, source record, and reviewer state used when the learner was assessed.

No single channel may silently substitute for another.

## 2. Evidence event contract

Every assessable attempt should be representable as an immutable event with:

- stable event ID and schema version;
- pseudonymous local learner key (no account identity);
- lesson ID + lesson content revision;
- item ID + item revision + assessment blueprint version;
- event timestamp and session boundary;
- response mode (single-choice, numeric, ordered mechanism, free response, teach-back);
- scoring method and score, only when a deterministic authored key or validated rubric exists;
- hint exposure and elapsed-time bucket where useful;
- confidence as a separate optional self-report;
- evidence references shown to the learner;
- explicit status: scored, unscored, invalidated, or superseded.

Do not persist raw free-text response by default unless the learner explicitly chooses to save it. Never send it to a model automatically. Keep local-only storage and backup behavior explicit and versioned.

## 3. Mastery is a multidimensional, decaying estimate

Track independent dimensions per concept:

- factual retrieval;
- causal explanation;
- mechanism reconstruction;
- quantitative reasoning;
- experimental/data interpretation;
- transfer to a novel context;
- uncertainty calibration.

A chapter-level aggregate is a navigation aid, not a scientific certificate. A high multiple-choice score cannot compensate for absent mechanism or transfer evidence. Confidence must be plotted beside performance, not folded into correctness.

A dimension may move to provisional only after at least two valid, non-identical retrieval events in separate sessions. A dimension may move to strong evidence only after three or more valid events, including at least one delayed retrieval and one transfer/data interpretation task. These are initial product thresholds and must be calibrated through pilot data; they are not validated psychometric cut scores.

Use states rather than false precision:
- not observed
- emerging
- provisional
- strong evidence
- needs recheck

Any content revision that changes a learning objective, answer key, mechanism, or quantitative claim invalidates affected evidence by item/lesson revision. Cosmetic changes need not invalidate it.

## 4. Adaptive decision policy

The next activity should be selected from transparent evidence:

1. safety/validity: exclude malformed, duplicate, superseded, or unscored attempts;
2. overdue retrieval: schedule concepts whose review interval has elapsed;
3. repeated misconception: prioritize a misconception only when the same concept-tagged pattern recurs;
4. weakest observed dimension: select an activity that directly elicits that dimension;
5. transfer: after basic retrieval is stable, present a novel context or dataset;
6. interleaving: mix related concepts only when prerequisite knowledge is sufficient;
7. learner choice: allow override and explain why the recommendation was made.

Every recommendation must state the evidence and rule that caused it. Never infer a misconception from a single wrong answer when distractor intent is ambiguous.

## 5. Content and item provenance

Every published assessment item must carry:
- learning objective and concept tags;
- difficulty rationale;
- item author and review state;
- answer key with explanation for each distractor;
- source-backed claims and exact source locator (DOI/PMID/book edition/chapter/page or stable URL);
- content license/rights note;
- Persian and English parity review;
- revision identifier and change history.

A bibliographic record alone is not evidence that a particular sentence or answer key is supported. Each scientific claim must map to the relevant passage, table, figure description, or primary paper result. Copyrighted textbook prose, figures, and question banks must not be copied.

## 6. Bilingual integrity

Persian and English variants share stable concept and item IDs but have separately reviewed wording. Verify:
- no meaning drift in qualifiers, directionality, units, or negation;
- equations, Greek letters, symbols, and gene/protein nomenclature remain consistent;
- right-to-left layout does not reorder formulas or identifiers;
- switching UI language does not silently change assessment difficulty or answer key;
- mixed-language queries can retrieve evidence without translating the source into a fabricated quotation.

## 7. Privacy and model boundary

- Local browser storage remains the default source of truth.
- No account, cloud sync, telemetry, paid API, or background model call.
- Local Ollama is optional and user-triggered only.
- Model output is an untrusted draft, not an authoritative grade.
- Retrieved excerpts are shown with their source IDs; the model may not invent source IDs.
- The user can inspect, export, and delete managed learning data.
- Backups validate schema and size before mutating stored state.

## 8. Acceptance gates

A feature is not accepted until all applicable gates pass:

- unit tests for valid, invalid, boundary, duplicate, stale-revision, and migration cases;
- bilingual content-parity tests;
- deterministic replay tests for adaptive decisions;
- browser E2E for learner journey, keyboard access, RTL/LTR, backup/restore, and privacy deletion;
- no-network assertions for default flows and no automatic Ollama calls;
- performance test against the full local lesson corpus;
- security/dependency audit;
- manual review of representative scientific items by qualified reviewers;
- release note clearly separating technical test results from scientific validation.

## 9. Pilot measurement plan

Before claiming learning efficacy, run a consented pilot with a pre-registered protocol:
- baseline and delayed post-test using parallel forms;
- transfer task scored by blinded human raters;
- inter-rater agreement and adjudication;
- retention interval stated in advance;
- completion/dropout and time-on-task;
- subgroup analysis only where sample size and privacy permit;
- report uncertainty and negative findings.

Do not claim efficacy from app engagement, lesson completion, satisfaction, or in-app self-assessment alone.

## 10. Explicit unresolved work

This specification does not implement event sourcing, calibrated mastery thresholds, validated free-response grading, blinded human rating, or a prospective pilot. Those require separate code, tests, human reviewers, and empirical evidence. Until then, keep the UI language conservative: “practice evidence” and “self-assessment,” not “certified mastery.”
