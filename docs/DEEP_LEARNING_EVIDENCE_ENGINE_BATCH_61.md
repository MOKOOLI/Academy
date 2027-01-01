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

A dimension may move to provisional only after at least two valid, non-identical retrieval events in separate sessions. A dimension may move to strong evidence only after at least three valid events across at least three distinct sessions, a delayed interval between events from different sessions, an explicitly authored transfer item, and a mean scored performance of at least 0.8. Multiple attempts within one session cannot satisfy delayed retrieval. A low mean score routes the learner to review rather than stronger-evidence labeling. These are conservative initial product thresholds and must be calibrated through pilot data; they are not validated psychometric cut scores.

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

## 11. Current cumulative-assessment evidence pilot

The first learner-flow adapter is intentionally narrow. It maps only nine exact question/lesson-section pairs from the bundled bilingual lesson corpus:

| Question ID | Local lesson section | Evidence elicited |
|---|---|---|
| `lehninger-07:anomer` | `lehninger-07#stereochemistry` | carbohydrate stereochemistry recall |
| `lehninger-07:linkage` | `lehninger-07#linkages` | glycosidic linkage recall |
| `lehninger-07:cellulose` | `lehninger-07#polymers` | polysaccharide structure recall |
| `lehninger-07:glycan` | `lehninger-07#glycobiology` | glycan function recall |
| `lehninger-06:q1` | `lehninger-06#enzyme-0` | catalytic activation-energy concept |
| `lehninger-06:q2` | `lehninger-06#enzyme-1` | Michaelis–Menten half-maximal velocity |
| `lehninger-06:q3` | `lehninger-06#enzyme-3` | competitive inhibition pattern |
| `lehninger-06:q4` | `lehninger-06#enzyme-3` | uncompetitive inhibition pattern |
| `lehninger-06:q5` | `lehninger-06#enzyme-2` | catalytic efficiency at low substrate |

These are local section locators into the authored lesson pack, not external bibliographic page locators. The lesson packs carry their own reference lists; this mapping does not assert independent expert review of those references or claims. At runtime, the adapter verifies the exact authored question payload and computes content-derived lesson/item fingerprints. All other cumulative questions remain unmapped and are excluded from evidence aggregation until a reviewer verifies their exact passage and revision.

The current learner-facing dashboard reports only the retrieval dimension for this pilot. It does not imply that the other six dimensions have been assessed by these multiple-choice items.

## 12. Synthetic data-interpretation case pilot

The assessment studio includes two explicitly labeled synthetic datasets: an enzyme-inhibition kinetics case and a mitochondrial oxidative-phosphorylation perturbation case. Only authored multiple-choice outcomes with exact item IDs and answer keys are converted to scored events. They populate `data_interpretation` with mode `data_case`, `transfer=false`, and source IDs that identify the synthetic dataset and item. Dataset and item fingerprints are recorded so changed content can be filtered as stale. Synthetic disclosure is required in both Persian and English. These are instructional examples, not patient data or real experimental observations.

## 13. Cross-system transfer pilot and evidence semantics

Two separate bilingual tasks now ask learners to apply chemiosmotic principles in distinct contexts: proton-motive-force use by a bacterial flagellar motor, and ATP synthesis across the chloroplast thylakoid. Their explicitly keyed multiple-choice outcomes populate `transfer` with mode `transfer_case` and `transfer=true`, while retaining separate lesson and item revision fingerprints. These are narrow evidence of performance on the authored cross-system items, not proof of generalized transfer competence. Data-interpretation events no longer satisfy the transfer requirement by themselves: the evidence engine recognizes transfer only when the event is explicitly marked transfer or uses the transfer-case mode. The studio combines data-case and transfer-case outcomes into one atomic local evidence batch.

The transfer scenario and all displayed values are synthetic and are labeled as such in both languages. The task's assumptions and rationale are visible; stronger causal conclusions would require additional experimental controls and replication. No human free-text answer is automatically graded.

## 14. Transfer-case authoring validation

Before any transfer-case answer can produce a scored evidence event, the authored case definition is now checked for:
- non-empty identity, bilingual context, and explicit Persian/English synthetic-data disclosures;
- matching bilingual table columns and row widths, with non-empty cells and finite numeric values;
- unique, non-empty question IDs and topics;
- non-empty bilingual prompts, rationales, and choice labels with matching choice counts;
- an integer answer key that points to an existing choice.

Malformed case definitions throw before event construction; malformed learner answers continue to be skipped rather than scored. This is structural integrity checking, not independent scientific validation of the scenario or its answer key. Regression tests cover invalid answer-key indices, duplicate question IDs, and malformed table dimensions.

## 15. Structured reasoning and human-review boundary

The new reasoning-evidence adapter records a teach-back/structured-reasoning attempt as **unscored metadata**. It does not accept response text, save a learner's prose, send it to a model, or infer a score. The metadata retains lesson/item revision and prompt provenance plus the versioned rubric reference.

Conversion to a scored event requires all of the following:
- a rubric marked reviewed, with a stable version and review-record reference;
- unique criteria with bilingual labels and positive finite weights/score ranges;
- an explicit human reviewer reference and review timestamp;
- exactly one in-range rating for every rubric criterion.

The resulting score is the weighted normalized criterion score. The event records the reviewer and rubric provenance, but does not store the response text or claim that the rubric itself is psychometrically validated. This pathway is a technical boundary for future human-reviewed assessment, not an active automated grading feature.


## 16. Guarded human-review persistence transition

The human-review path now supports a single atomic state transition in the local evidence store:

1. A teach-back attempt is appended as an unscored metadata event.
2. A reviewer submits a complete criterion-rating set against the exact rubric ID, version, and review-record reference attached to that event.
3. The review timestamp must not predate the original attempt.
4. The store replaces that exact unscored event with its scored form in one storage write. Event ID, lesson/item identity and revisions, dimension, mode, session, transfer semantics, and original source IDs are immutable.
5. Re-review, review of a missing event, mismatched provenance, and writes to corrupt/rejected storage fail closed. No second scored event is appended and no partial update is written.

The store still contains metadata and criterion-score provenance only; it does not contain the learner's response text. This is a persistence/API foundation, not yet a learner-facing assessor queue, reviewer identity system, blinded multi-rater workflow, adjudication process, or validated rubric library. The lightweight rating fingerprint is an audit aid, not a cryptographic signature or tamper-proof proof of reviewer identity. Independent scientific and psychometric review remains necessary.


The storage boundary additionally requires explicit `human-review:` and `rubric-rating:` provenance markers on the scored event and rejects a review timestamp earlier than the original attempt. These markers are integrity checks within the local application, not authentication or cryptographic proof of reviewer identity.


A review does not overwrite the attempt's `occurredAt`: that timestamp remains the learner-attempt time. The review time is stored separately as a `human-reviewed-at:` provenance marker, validated as parseable and not earlier than the attempt. This keeps temporal evidence tied to the actual learning event.


## 17. Local structured-reasoning review queue pilot

The Socratic tutor now exposes a local-only workflow after all four reasoning stages are complete:

- The learner selects one primary reasoning dimension and submits an unscored teach-back metadata event.
- Submission requires a reference to a real, independently reviewed rubric record and a reference to a separately retained learner-response artifact. Raw response text and the free-form topic are not copied into the learning-evidence store.
- The evidence store retains the tutor prompt revision, selected dimension, attempt/session identifiers, rubric ID/version/review reference, and separate artifact reference.
- A local queue lists pending teach-back metadata. A reviewer opens the separately controlled artifact outside this queue, then records one rating per criterion using the pilot bilingual four-criterion rubric.
- The existing guarded transition verifies rubric provenance, reviewer reference, review timestamp, complete rating bounds, and one-time replacement. The original attempt timestamp remains unchanged.

The UI explicitly warns that rubric-review references and reviewer references are self-declared and not authenticated. It does not verify that an external artifact exists, that a reviewer accessed it, or that the reviewer is qualified. The four-criterion rubric is a pilot instrument and has no psychometric validation. No raw learner response is included in the evidence event; separately, the Socratic tutor's existing optional “Save reflection” action continues to store tutor responses locally in browser storage. This new pathway does not silently change that existing behavior. The queue is not multi-rater, blinded, adjudicated, or suitable for formal certification.


The assessor queue predicate now additionally requires the exact rubric ID/version, a non-empty independent rubric-review reference, and a non-empty separate response-artifact reference. Other teach-back events are not presented in this pilot queue. Regression tests cover rubric-version mismatch, missing artifact references, and already-scored events.


Human review is now retained as a structured, validated sub-record on the scored evidence event: reviewer reference, separate review timestamp, rubric ID/version/review reference, and every criterion's score, maximum score, weight, and optional feedback reference. The evidence event also retains the normalized aggregate score for dimension summaries. Loading validates the criterion records and their matching provenance markers; malformed or mismatched review records are rejected. The rating fingerprint remains an audit aid, not a cryptographic signature.


A scored `teach_back` event is now invalid unless it carries a complete human-review sub-record whose reviewer, timestamp, rubric, and review-reference fields agree with the event's provenance markers. This prevents an unreviewed or forged scored teach-back event from entering summaries as ordinary scored evidence. Unscored teach-back metadata remains valid without a human-review record.


The Socratic review panel also displays the five most recent completed human reviews from local evidence storage, including reviewer reference, review timestamp, normalized summary, and each criterion's recorded score/max score. This is an audit view of stored self-declared review metadata, not reviewer authentication or a public certification ledger.


## 12. Independent multi-rater review ledger — engineering pilot

A separate append-only local sidecar ledger now represents additional independent criterion-level reviews without overwriting the original attempt or its first review. Each record is linked to the exact attempt ID and exact reviewed rubric ID/version/review reference. Duplicate review IDs, duplicate reviewer references for one artifact, malformed scores, and mixed rubric versions are rejected. Corrupt or oversized local data blocks writes rather than silently discarding records.

The agreement summary includes the first embedded human review, when present, plus sidecar reviews. It removes duplicate reviewer references before comparison and requires at least three distinct reviewers and two shared criteria. It then reports only exploratory descriptive quantities: exact normalized-score agreement, proportion within one quarter of the criterion scale, and mean absolute normalized difference across reviewer pairs and criteria.

**Important limitations:** reviewer references remain self-declared and unauthenticated. The `blindnessAttestation` field records a self-declared assertion only; this data model does not technically enforce blinded assignment or prevent reviewers from seeing one another's scores. The descriptive summary is not Cohen/Fleiss kappa, ICC, a validated reliability coefficient, consensus, adjudication, or evidence of reviewer qualification. No aggregate is fed back into learner evidence or used to re-score the attempt. Formal reliability analysis requires a pre-specified study design, adequate sample size, appropriate ordinal/continuous-scale assumptions, reviewer training, and independent methodological review.


## 13. Independent-review controls in the Socratic tutor

The local tutor review panel now allows a completed first-reviewed teach-back artifact to receive separate follow-up reviews. Each additional reviewer must enter a distinct self-declared reference, rate all four rubric criteria, and explicitly attest that they reviewed independently without seeing other reviewers' scores. The UI labels this as an attestation, not a technical guarantee. Sidecar review records are kept separate from the learner evidence event and do not overwrite or average into its original score.

The panel displays a descriptive agreement summary only after the three-reviewer/two-criterion threshold is met. It also shows the limitations beside the control. The review queue and follow-up panel remain local-browser workflows; no raw learner response is copied, no external reviewer identity is authenticated, blind assignment is not enforced, and no validated reliability statistic is provided. Third-party adjudication is now recorded separately as described in section 15.

The independent-review sidecar is also included in the existing versioned local progress backup allowlist. Export and import validate the full record schema, duplicate review IDs, duplicate reviewer/event identities, and rubric-version consistency before restore; it remains local-only and subject to the existing 5 MB backup-file limit.


## 14. Verification record — multi-rater and backup batch

- CI run: [52943339997](https://github.com/MOKOOLI/Academy/actions/runs/52943339997).
- Tested PR head: `417e7f8cf3d08d531d90bcad95141558d2597527`.
- Node 20, Node 22, and Node 24 jobs completed successfully.
- Node 22 browser end-to-end tests passed; all three jobs passed TypeScript, unit/regression tests, dependency audit, and production build.
- This verifies engineering behavior only. It does not validate the pilot rubric, reviewer qualifications, blinded assignment, inter-rater reliability, learning efficacy, or scientific correctness of lesson content.


## 15. Third-party adjudication — append-only pilot

A bilingual adjudication workflow is now available in the Socratic tutor for artifacts with an initial human review and at least one independent follow-up review. The adjudicator must enter a distinct self-declared reference, a decision-record reference, and a timestamp generated by the local UI. A resolved decision records a score and rationale reference for every rubric criterion; an unresolved decision records no criterion scores and explicitly preserves the disagreement.

Adjudication records are stored separately from learner evidence and both reviewer ledgers. The record captures the exact original-review and sidecar-review references compared, rubric ID/version/review reference, adjudicator reference, outcome, and criterion-level rationale references. Duplicate adjudication IDs and repeat adjudicators for the same artifact are rejected. The adjudicator cannot be one of the compared reviewers, and the decision timestamp cannot predate any compared review.

The UI and data model never overwrite the learner's original score, the first human review, or any independent review. A resolved adjudication is an auditable human decision, not an objective truth, consensus statistic, credential, validated score, or automatic mastery update. Identity and qualifications remain unauthenticated; references are self-declared.

The adjudication sidecar is included in local progress backup. Export/import require the original scored teach-back event and independent-review sidecar, validate the complete comparison-reference chain and rubric consistency, and ensure resolved decisions cover the original rubric criteria. Dangling or mismatched adjudication records fail closed. The existing backup size limit remains 5 MB.


## 16. Verification record — adjudication pilot

- CI run: [52944962288](https://github.com/MOKOOLI/Academy/actions/runs/52944962288).
- Tested code head: `c23d74e4bf32c267412795c63d0af03fd73e707e`.
- Node 20, Node 22, and Node 24 completed successfully.
- Node 22 browser end-to-end tests passed; all three jobs passed TypeScript, unit/regression tests, dependency audit, and production build.
- The documentation-only clarification in section 15 follows this tested code head. The verification covers software behavior, not adjudicator qualifications, the validity of human decisions, rubric validity, psychometric reliability, or learning efficacy.


## Batch 62 — scientific claim provenance foundation

- Added a local, versioned provenance ledger for bilingual scientific claims and exact source versions.
- Source types distinguish primary research, secondary literature, textbooks, guidelines, and databases. Newly registered sources are always unverified; bibliographic metadata is not treated as proof that a source or its content was independently checked.
- Claim-to-source links require exact source versions, a locator (page, section, figure, table, or equivalent), a relationship type, and a rationale. Claim records preserve the lesson revision and both Persian and English claim text.
- A claim can be assessed as supported only after every linked source version is verified and at least one direct or indirect evidence link exists. Contested, uncertain, and rejected states remain explicit.
- Contradictions require two or more distinct source versions already linked to the same claim. Their open, resolved, or acknowledged state and human rationale are retained separately; resolution never silently changes the claim assessment.
- This is a data-contract foundation only. Existing lesson reference strings are not auto-converted into verified citations, no scientific references have been invented, and no lesson is promoted to approved or publishable by structural validation.
- Reviewer/source identities and verification remain self-declared. The ledger does not fetch or authenticate DOI records, verify full-text passage accuracy, establish evidence quality, or replace independent scientific peer review.
- Automated tests cover unverified defaults, exact version matching, missing locators, source-state gates, bilingual completeness, contradictions, dangling references, and audit-event uniqueness.


### Batch 62 UI integration — local claim provenance studio

- Added a bilingual Persian/English workflow to the existing scientific review workspace for registering exact source versions, recording claim text against lesson revisions, attaching passage-level locators, and recording reviewer assessments.
- Source verification is an explicit human action with a self-declared reviewer and a required note. The UI does not infer verification from DOI, URL, publisher metadata, or Research Radar results.
- Contradiction records are created only from two distinct source versions already linked to the same claim. Reviewers can acknowledge divergence without erasing it or implying consensus.
- The ledger is stored under `bioacademy.scientific-provenance.v1` and included in validated progress backups. Malformed stored records are not silently overwritten.
- Existing lesson bibliographies remain untouched and are not converted into claim-level evidence automatically. Claim creation and citation verification remain human-authored tasks.


## Batch 63 — authored lesson coverage and revision-aware claim maintenance

- Added a typed inventory of the 28 authored bilingual lesson packs, sourced directly from their lesson modules rather than a manually maintained list. Each inventory row reports lesson ID, Persian/English titles, section count, assessment-item count, bibliography entries, and a deterministic content fingerprint.
- The content fingerprint is a deterministic change detector only; it is not a cryptographic integrity signature or proof of authorship. It changes when serialized lesson content changes, allowing the review workspace to flag claim records tied to a previous content snapshot.
- Added a coverage audit in the scientific provenance studio. It distinguishes lessons with/without registered claims, linked/unlinked claims, pending/supported/stale states, legacy bibliography counts, and revision mismatches.
- Added an explicit action to mark an older-revision claim stale. The action requires a distinct current lesson revision, a reviewer identifier, a timestamp, and a rationale; it appends a `claim-invalidated` audit event. The UI separately permits copying the bilingual wording into a new pending claim tied to the current content revision. It never silently migrates or re-approves the old claim.
- Added a legacy bibliography migration queue that groups exact existing citation strings by lesson use after whitespace/case normalization. It preserves the original citation display text and shows lesson occurrences. These remain unreviewed candidates: no source identity, DOI, publication type, version, verification status, or claim linkage is inferred.
- Corrected bibliography counts to use the actual union of stored bibliography arrays rather than the maximum size of any one language field.
- Tests cover all 28 lesson identities, bilingual titles, content fingerprint stability/change detection, revision mismatch reporting, stale invalidation rules and audit events, duplicate-safe legacy bibliography grouping, and whitespace normalization.
- Software CI does not establish scientific validity. No legacy citation has been certified and no claim has been promoted based on the inventory alone.

### Verification — Batch 63

- Exact tested head before this documentation update: `612bedda857cc66a4a7b2cff26ba07547f81e2fb`.
- CI run [52956575822](https://github.com/MOKOOLI/Academy/actions/runs/52956575822) passed Node 20, Node 22, and Node 24. All three jobs passed TypeScript, unit/regression tests, dependency audit, and production build; Node 22 browser end-to-end tests also passed.
- The subsequent documentation-only commit is not part of that code-test head. The PR remains Draft pending independent scientific review.

## Batch 64 — deterministic scientific content audit queue
- Exposed authored bilingual lesson packs to audit tooling without modifying lesson content.
- Extracted paired Persian/English instructional text from scalar fields and parallel language arrays into revision-bound candidates with source paths and deterministic identities.
- Added per-lesson reports for all 28 authored lessons, including candidate counts by content kind.
- Detected possible missing/misaligned bilingual pairs and added lexical triage flags for quantitative, causal, absolute-scope, and mechanistic wording. These are human-review prompts, not scientific-error detectors.
- Integrated the queue into the Scientific Provenance Studio. Every candidate remains pending; no source or claim is auto-verified.
- Exact Batch 64 head 74d0a81d317f9133204601295a13aafc1aff6f64 passed CI run 52960138981 across Node 20/22/24, including browser E2E.

## Batch 65 — append-only human scientific-audit review ledger
- Added local append-only review events bound to candidate ID, lesson ID, and exact lesson content revision.
- Added three distinct outcomes: reviewed, needs revision, and not an independent scientific claim.
- A completed review requires all seven dimensions; a revision request requires at least one dimension and a rationale.
- Added reviewer self-declaration, review rationale, dimension checklist, corruption-safe storage, and visible review history in the bilingual audit panel.
- Added the review ledger to the strict progress-backup allowlist and validated it on import/restore.
- Added unit tests for schema validation, append-only behavior, incomplete reviews, corruption-safe storage, and backup/restore.
- Added browser E2E coverage for the seven-dimension gate and local review persistence.
- Exact current head e4391b3993ddf9e2c5208852701da5cf66ef1e73 passed CI run 52961368655 on Node 20/22/24, including Node 22 browser E2E, TypeScript, unit/regression tests, dependency audit, and production build.

### Cross-batch limitations
- Automated extraction, lexical flags, and software tests do not establish scientific correctness or citation validity.
- Reviewer identity and qualifications remain self-declared and unauthenticated.
- Human review events document the review process; they do not automatically promote scientific claims to supported or lessons to approved.

## Batch 66 — compound-passage triage
- Added a deterministic warning for paired passages with three or more sentence-like units or unusually long text.
- Added bilingual labels recommending atomic-claim decomposition before source-level review.
- The heuristic does not split passages, infer the number of claims, or approve content.

## Batch 67 — provenance-claim linkage
- Added an optional provenance claim ID to human audit review events.
- The UI checks exact claim ID, lesson ID, and content revision before recording a link.
- Backup import requires and cross-validates the provenance ledger for linked review events.
- Pre-linking review events remain valid as historical unlinked records.

## Batch 68 — descriptive reviewer agreement
- Summarizes the latest event per distinct, case-normalized self-declared reviewer and candidate.
- Displays single-reviewer, unanimous latest status, or divergent latest status outcomes.
- This is descriptive status agreement only; it is not a validated inter-rater reliability statistic.

## Batch 66–68 verification
- Exact code head 971bdb1ab95b0f538b8384ca0e6303a7a2ffadef passed GitHub Actions run 52963238217 across Node 20, Node 22, and Node 24.
- Node 22 browser E2E, TypeScript, unit/regression tests, dependency audit, and production build passed.
- Documentation commits for these batches follow the verified code head; their exact latest-head CI is pending.

### Continuing limitations
- Reviewer identity and qualifications remain self-declared and unauthenticated.
- Human agreement summaries do not prove correctness, reliability, or consensus truth.
- No review event automatically certifies a scientific claim or lesson.

## Batch 69 — per-lesson scientific audit export
- Added a revision-bound JSON report for each authored lesson.
- Exports bilingual titles, exact content revision, section and assessment counts, verbatim bibliography entries, current-revision audit candidates, possible bilingual gaps, and matching human review events.
- Added a local download action and browser E2E verification.
- Exports include explicit limitations and do not infer source verification or scientific correctness.
- Exact code head aa4bc2e977a338a01ae1284c15dbd28bf3ff43b8 passed CI run 52964115405 across Node 20/22/24, including browser E2E.

### Batch 69 verification notes
- The first export test fixture exposed a TypeScript literal-widening issue for reviewed dimensions; the fixture was narrowed with readonly tuples.
- The final exact code head passed TypeScript, unit/regression tests, dependency audit, browser E2E, and production build on all three Node versions.
- Documentation-only commits follow the verified code head; exact latest-head CI is pending.

## Batch 70 — claim-level provenance coverage and evidence trail in exports
- Per-lesson audit views and JSON exports now include provenance claim coverage counts.
- Exports include all claims for the lesson (including stale revisions), exact source records and versions referenced by claim links, related contradictions, and relevant provenance events.
- Current-revision support counts remain distinct from stale and revision-mismatched claims.
- Export and claim linking are disabled if the provenance ledger is malformed, preventing incomplete reports.
- Exact code head 2f989f821bd94a53e817b72e09fe6e39cd913da6 passed CI run 52964894991 across Node 20/22/24, including browser E2E, TypeScript, unit/regression tests, dependency audit, and production build.
- Documentation-only commits follow the verified code head; exact latest-head CI is pending.

### Batch 70 limitations
- Exported source verification metadata reflects the local ledger; it is not independently re-verified by the export process.
- Bibliography text is preserved verbatim and is not automatically mapped to source identities.
