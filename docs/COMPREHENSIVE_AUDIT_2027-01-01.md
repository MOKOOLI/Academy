# BioAcademy — comprehensive product, engineering, and release audit

**Audit date:** 1 January 2027  
**Repository:** `MOKOOLI/Academy`  
**Audited branch:** `feat/deep-learning-evidence-engine`  
**Baseline commit:** `a3e0cd35a2943a19353b83d35af43ce68bac6fcd`  
**Pull request:** #61 — open, Draft, not merged  
**Purpose:** consolidate the current state, identify genuine gaps, correct code-level integrity issues, and distinguish work that can be completed in-repository from work requiring external validation or a qualified human.

## Executive decision

**The application is an advanced bilingual, local-first learning prototype; it is not yet a production-ready academy or a fully validated scientific-learning product.** The branch has a substantial learning and evidence architecture, and its latest baseline CI is green. The remaining work is not one undifferentiated coding backlog: it separates into (1) code and product improvements, (2) scientific/editorial work requiring qualified human review, and (3) deployment, legal, and operational gates requiring real-world decisions and tests.

Do not describe the 413-chapter catalogue or 3,304 activity scaffolds as completed courses. Do not describe learner self-assessment as automated scientific grading. Do not claim durable mastery from one quiz, an internal score, or a green CI run.

## Verified implementation inventory

### Learning and assessment
- Persian-first bilingual interface with real document-level RTL/LTR direction and persisted language choice.
- 28 bilingual original lesson drafts aligned to the Lehninger biochemistry pathway; these remain drafts.
- Retrieval practice, spaced review, staged/interleaved practice, adaptive question selection, chapter-level mastery history, confidence self-assessment, targeted remediation, cumulative retrieval, synthetic data cases, and cross-system transfer tasks.
- A revision-aware evidence engine with seven evidence dimensions: retrieval, causal reasoning, mechanism, quantitative reasoning, data interpretation, transfer, and calibration.
- Evidence events are version-bound to lesson and item revisions; malformed, duplicate, stale, unscored, invalidated, and future-dated evidence is excluded by the relevant planner/store paths.
- Evidence study planning and review scheduling are explainable and local-first. They are scheduling and evidence-support mechanisms, not psychometric validation or a guarantee of mastery.
- A learning command center, review queue, mechanism-map workspace, Socratic reasoning scaffold, and scientific review/provenance workspaces are present.
- The optional local-model path depends on the learner installing and running a compatible local runtime/model; model output is not independently verified scientific truth.

### Curriculum and content
- 12 bilingual pathway blueprints exist; biochemistry is the active pathway connected to the current authored lesson drafts. The other pathways are blueprints, not complete released courses.
- The library contains 19 bibliographic records, 413 chapter records, and 3,304 activity scaffolds. These are catalogue and activity structures, not 413 full lessons or 3,304 expert-validated exercises.
- The scientific review protocol defines eight review dimensions. The current ledger records **zero independently approved lessons** and keeps the 28 lesson drafts in draft status.
- Synthetic teaching cases must remain visibly labelled as synthetic and must not be represented as clinical evidence or patient data.

### Research, video, and local data
- Research Radar has provider adapters for Europe PMC, PubMed, Crossref, OpenAlex, and ClinicalTrials.gov, with local caching, aggregation, deduplication, and partial-failure handling. Live behavior, CORS, rate limits, and recovery from the actual deployed origin have not been verified.
- Video learning currently supports local preview, subtitle/transcript import and navigation, search, and timestamped notes. Automated speech-to-text, slide extraction/OCR, and reliable generated summaries are not complete.
- Core learning progress is browser-local. There is no account system, backend, cloud sync, or multi-device synchronization.
- Versioned backup/restore and local data governance exist. Scientific-review records are deliberately stored separately from ordinary learning-progress backup.
- The privacy notice is a repository draft, not a published and legally approved public policy.

## Correctness findings addressed in this audit batch

1. **Future-dated evidence in direct summaries:** the evidence planner and review scheduler already excluded future-dated records, but the lower-level dimension summarizer did not. A future-dated event could therefore inflate a direct summary or leak into recommendation provenance. The engine now filters evidence against the supplied evaluation clock, and recommendation IDs use the same cutoff.
2. **Ledger-order dependence in evidence references:** non-primary study-plan references and review-schedule references could depend on input array order. Both now use a shared chronological comparator with a deterministic original-timestamp and event-ID tie-breaker.
3. **Delimiter collisions in task identities:** study and review task IDs used delimiter concatenation, which can collide when identifiers contain the delimiter. Both now use JSON tuple identities.
4. Regression tests cover future-event exclusion, future recommendation provenance, reversed-ledger equivalence, equal-instant timestamps with different UTC representations, and delimiter-collision resistance.

## Remaining work — consolidated register

| Area | Current state | What remains | Can code alone close it? |
|---|---|---|---|
| Learning evidence validity | Core engine and planners exist; this audit hardens chronology | Continue adversarial tests, validate event provenance at all public entry points, and assess calibration with actual confidence/outcome pairs | Partly |
| Durable learning measurement | Delayed retrieval and transfer are represented in the evidence model | Longitudinal learner studies, validated item banks, retention intervals, and independent outcome analysis | No |
| Free-response evaluation | Learner responses can be retained; teach-back scored evidence requires human review | No automatic semantic grading is claimed; any future grader needs an evaluated rubric, human comparison, bias/error analysis, and clear uncertainty | No |
| Confidence calibration | Confidence self-report and a calibration evidence dimension exist | Capture confidence and correctness as paired observations; evaluate calibration with adequate sample sizes before making claims | Partly |
| Content completeness | 28 bilingual lesson drafts and 12 pathway blueprints | Author and review full lessons, assessments, worked examples, diagrams, and projects for additional pathways/books | No |
| Scientific approval | Review workflow and ledger exist; 0 approved lessons | Qualified independent review of every lesson revision, with claim-level sources, calculations, bilingual parity, issue resolution, and genuine sign-off | No |
| Research Radar | Five provider adapters and local resilience logic | Test live provider access from staging/production origin and record CORS, timeouts, quotas, partial failure, and recovery | No |
| Video pipeline | Local preview, subtitle import, search, timestamp notes | Speech-to-text, slide extraction/OCR, summaries, file-size resilience, browser compatibility, and evaluation | Partly |
| Local AI tutor | Optional local inference path; offline Socratic scaffold | Model-specific evaluation, provenance/citation constraints, prompt-injection boundaries, safe failure modes, and privacy review | Partly |
| Pathway completion | Prerequisite graph and sequencing exist | Bind every pathway phase to verified lesson, assessment, project, and review evidence; test unlock and completion invariants end-to-end | Yes, with content |
| Bilingual quality | UI and lesson drafts are bilingual | Full terminology glossary, translation parity checks across every new screen/content unit, native editorial review, and manual RTL/LTR review | Partly |
| Accessibility and responsive behavior | Automated axe and browser tests exist; product is desktop-first | Manual keyboard and screen-reader QA, zoom/reflow, mobile-browser checks, and visual review | No |
| Privacy and data portability | Local storage, privacy controls, and validated backups exist | Publish final privacy notice after host/support details and legal review; test restore and deletion in real browsers | No |
| Production operations | CI and static build exist | Select host/domain, staging deployment, HTTPS, production smoke tests, monitoring, incident handling, and rollback rehearsal | No |
| Release and support | No verified public production URL in the prior release preflight | Support contact, user guide, issue reporting, release notes, and a frozen reviewed release candidate | No |

## Task ledger reconciliation

The canonical execution overlay `data/task_execution_index.json` declares 1,000 tasks, 15 completed, and 985 remaining, with 15 task records carrying completion evidence. The older `docs/STATUS_REPORT.md` contains a historical 70/1,000 statement; it is not consistent with the canonical execution overlay and must not be used as the current count. The 15/1,000 figure is a task-ledger count only, not a percentage of product, curriculum, scientific validation, or release completion. Do not silently mark tasks complete based on a related file merely existing; each task needs its own acceptance evidence.

## Release gates that remain open

1. Independent scientific and bilingual editorial sign-off for the 28 current lesson drafts.
2. Completion and review of the privacy notice, including the actual public host, official support contact, retention/deletion behavior, and applicable legal review.
3. Staging and production host/domain selection, HTTPS, deployment, and verified public URLs.
4. Live testing of all five Research Radar providers from the deployed origin.
5. Manual keyboard, screen-reader, RTL/LTR, responsive, and cross-browser QA.
6. Real-browser backup/restore and privacy-deletion verification.
7. Monitoring, incident response, and rollback rehearsal.
8. A release candidate frozen to an exact reviewed commit, with known limitations and support documentation.

## Recommended single integrated execution sequence

1. Finish code-level correctness and regression coverage in one coherent batch; run the complete CI matrix.
2. Run a single structured content audit across all 28 lesson drafts and the bilingual assessment keys; produce a prioritized issue register without inventing reviewer approval.
3. Obtain qualified independent review and resolve all critical/major scientific issues before changing any lesson out of draft.
4. Close pathway completion contracts and connect actual authored content/assessment evidence, not catalogue placeholders.
5. Complete live-provider, video, and local-model evaluations on a staging origin.
6. Complete privacy/legal, accessibility, backup/restore, deployment, monitoring, and rollback gates.
7. Freeze and verify a release candidate; only then decide whether to mark PR #61 ready or merge it.

## Constraints preserved

- Persian-first bilingual learning and genuine RTL/LTR.
- Deep, durable understanding rather than rote memorization.
- Free-first, local-first, privacy-preserving operation.
- No paid APIs, paid infrastructure, cloud accounts, analytics, subscriptions, or external services introduced by this audit.
- No synthetic expert identity, review date, evidence, or sign-off.
- PR #61 remains open and Draft; this audit does not merge it.

## Verification record

The audited baseline commit was `a3e0cd35a2943a19353b83d35af43ce68bac6fcd`. Its latest CI run at audit time was Run `53154539346`, completed successfully on Node.js 20, 22, and 24; the Node 22 browser E2E job passed. This is the baseline result, not a test result for the changes in this audit batch. The new changes require their own CI run before they can be marked verified.
