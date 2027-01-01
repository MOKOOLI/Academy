# BioAcademy release readiness — 1 January 2027

## Current repository and automation state

- Public source repository: `MOKOOLI/Academy`; default branch: `main`.
- Active development branch: `feat/deep-learning-evidence-engine`.
- PR #61 remains open, Draft, and unmerged.
- Latest verified branch commit before this release-readiness record: `dfe6355dabe483aaec55d13d31e4705a694df681`.
- Batch 104's final CI run `53161410296` passed on Node 20, 22, and 24.
- Batch 105 is a new code change and requires its own full CI matrix before it can be considered verified.
- The project is a static Vite application and the repository has no configured production deployment workflow.

## Hosting discovery

- The connected Vercel team is `AI Bio` on the Hobby plan.
- No Vercel project is linked to `MOKOOLI/Academy`.
- No public production URL or custom domain has been verified.
- The release preflight explicitly defers linking the Git repository until a reviewed release candidate is ready, because linking establishes automatic deployment behavior for pushes to the production branch.
- No Vercel project was created and no deployment was triggered by this readiness review.

## Release blockers

1. **Scientific review:** the 28 biochemistry lesson drafts have zero independently approved lessons. Qualified reviewers must assess scientific accuracy, source support, scope, mechanisms, quantitative claims, bilingual equivalence, and pedagogical simplification. Software tests cannot supply this approval.
2. **Privacy/legal publication:** the Persian/English privacy notice is still a draft. Add the official support contact, confirm actual hosting and processing providers, retention and deletion behavior, and obtain applicable legal review before presenting it as final.
3. **Production host and domain:** choose and approve the public host/domain, confirm free-plan limits and deployment protection, then deploy an isolated preview first.
4. **Live integrations:** test Europe PMC, PubMed, Crossref, OpenAlex, and ClinicalTrials.gov from the actual deployed browser origin, recording CORS, rate limits, timeouts, partial failures, and recovery.
5. **Manual QA:** complete keyboard, screen-reader, RTL/LTR, mobile/reflow, cross-browser, privacy deletion, and backup/restore checks against the deployed candidate.
6. **Operations:** document monitoring, support/incident response, and rehearse rollback to a known-good deployment.
7. **Release candidate:** freeze an exact commit, attach full CI evidence, list limitations, and verify the public privacy notice before production promotion.

## Safe publication sequence

1. Complete code-level work and pass the full CI matrix on the release branch.
2. Obtain independent scientific and bilingual editorial review; do not synthesize signatures or approval.
3. Complete privacy/legal review and confirm official support contact and hosting disclosures.
4. Create/link the Vercel project under the intended team only when the release candidate is approved.
5. Deploy a preview/staging candidate, not production.
6. Perform live provider, accessibility, data portability, deletion, and smoke tests.
7. Assign the approved public domain and deploy the exact reviewed commit.
8. Verify HTTPS, public privacy notice, production smoke tests, monitoring, and rollback readiness.

## Decision

**Production publication is not authorized by the current technical evidence alone.** The source repository is public, and CI is green through Batch 104, but this does not constitute a deployed academy or a scientifically/legal approved release. Do not link the repository to automatic production deployment or promote a deployment until the listed gates are closed.


## Latest development and preview deployment attempt

- Batch 105 code commit: `dfe6355dabe483aaec55d13d31e4705a694df681`.
- Batch 105 documentation/current branch head: `f7858e033cf1bed4a2f0b1c38c9df9b1b9efcc0c`.
- CI run `53162782651` passed on Node 20, 22, and 24 for the current branch head.
- A preview deployment was requested from the tested feature-branch commit using a manual Git source and without connecting the repository for automatic deployments.
- Vercel rejected the deployment request with HTTP 402, code `api-deployments-free-per-day`: the team's deployment API daily quota (more than 100 deployments) has been reached. Vercel advised retrying after 24 hours.
- No deployment was created, no production alias/domain was assigned, no repository auto-deployment connection was enabled, and no plan/billing setting was changed.
- The deployment can be retried after the quota window resets. Production release remains blocked by the independent scientific, privacy/legal, domain, live-provider, manual QA, and rollback gates above.


## Batch 106 development update

- Supported claims now require every direct/indirect evidence link to point to a currently verified source version; a single verified source can no longer mask another unverified, superseded, retracted, or withdrawn evidence link.
- The invariant is enforced both when a reviewer assesses a claim and when a saved/imported provenance ledger is validated.
- Regression coverage includes mixed verified/withdrawn source links.
- Code commit: `4028662354151faa2600ad0b44715a4a14a544c5`.
- Test commit: `c0d4521813373e22ff42dec1cb94b7606f59fe55`.
- Documentation and README commits follow on the same feature branch.
- CI run `53164098371` was in progress at the time of this update. Do not treat Batch 106 as verified until the exact latest branch head has a successful CI run.
- PR #61 remains open, Draft, and unmerged. Production deployment and scientific/privacy/legal release gates remain unchanged.


### Batch 106 follow-up — mutation safety

- A supported claim now rejects a newly attached `direct`/`indirect` link unless that exact source version is currently verified.
- A supported claim rejects a newly attached `contradicts` link until the claim is explicitly reassessed. This prevents ordinary UI actions from creating a ledger that the strict validator would then reject.
- Added regression tests for both mutation paths.
- Final code: `7f052f468e1d7f21ee9feca339e9a0fc80f542a3`; final tests: `bd97e96921623bb1ddc709f3d8bd09c872ac101d`.
- Final exact-head CI run `53164398988` is queued; verification remains pending.


## Batch 107 development update

- Provenance validation now binds each contradiction's stored state to its immutable lifecycle history.
- An opened contradiction must have exactly one matching opening event. Open contradictions cannot have terminal events; resolved and acknowledged contradictions must each have exactly one matching event of the correct type.
- Regression coverage includes missing opening/resolution events and mismatched terminal event types.
- Code commit: `aca1b4cc9de147362979298cbeaeb963941442ff`; test commit: `9521959228b047c9aeae2fd2c76f92283200deff`.
- Batch 107 code/test head passed Node 20/22/24 in CI run `53164761215`, including Chromium browser E2E, TypeScript, unit/regression tests, dependency audit, and production build. Documentation-only commits followed; the exact latest documentation head still needs a status check. Batch 106 exact code/test head passed all three Node versions in run `53164398988`.
- PR #61 remains open, Draft, and unmerged. Release gates and deployment status are unchanged.


## Batch 108 development update

- Contradiction lifecycle events are now bound to their stored actor, timestamp, and rationale/description fields.
- Tampering with opening description/reviewer or resolution rationale/reviewer/timestamp causes provenance validation to fail.
- Regression tests include whitespace-padded inputs to verify consistency with the event writer's normalization behavior.
- Code commit: `b8e8d9f5e79979160912258c70914350da997da0`; test commit: `ed2f974c88f6ace630dc13830dc22e16cbccd3c3`.
- Batch 108 exact code/test head passed Node 20/22/24 in CI run `53165098876`, including Chromium browser E2E, TypeScript, unit/regression tests, dependency audit, and production build. Documentation-only commits followed; exact latest documentation-head CI remains to be checked. Batch 107 exact code/test head passed all three Node versions in run `53164761215`.
- PR #61 remains open, Draft, and unmerged; production publication gates remain unchanged.


## Batch 109 development update

- Contradiction resolution/acknowledgement timestamps must not predate the opening timestamp.
- The transition function rejects earlier timestamps, and ledger validation independently rejects forged terminal records/events with a backwards timestamp.
- Regression tests cover both API-level rejection and imported-ledger tampering.
- Code commit: `d21c7df6b43b5eb7f691914eafd1318af8e26ba4`; test commit: `3b594199ac3395b9a5f29d85ea0ef0ff4c78ec94`.
- Batch 109 exact code/test head passed Node 20/22/24 in CI run `53165377544`, including Chromium browser E2E, TypeScript, unit/regression tests, dependency audit, and production build. Documentation-only commits followed; exact latest documentation-head CI remains to be checked. Batch 108 exact code/test head passed all three Node versions in run `53165098876`.
- PR #61 remains open, Draft, and unmerged.


## Batch 110 development update

- A source currently marked `verified` must have exactly one matching `source-verified` event.
- The event actor, timestamp, and rationale must exactly match the source's verification reviewer, timestamp, and note. Legacy flattened IDs are accepted only when unique; ambiguous history is not attributed.
- Regression tests cover tampering with reviewer identity, verification note, event timestamp, and event actor.
- Code commit: `5174f3306929194435a67a9c71fcf9d10a735182`; test commit: `5ea16f017dc8dc4230f9231c38dea02ff3d3127e`.
- Batch 110 exact code/test head passed Node 20/22/24 in CI run `53165705393`, including Chromium browser E2E, TypeScript, unit/regression tests, dependency audit, and production build. The latest documentation head also passed CI run `53165900399` on Node 20/22/24, including Chromium browser E2E, TypeScript, unit/regression tests, dependency audit, and production build. Batch 109 exact code/test head passed all three Node versions in run `53165377544`.
- PR #61 remains open, Draft, and unmerged.


## Batch 111 — claim assessment snapshot integrity

- The current claim assessment snapshot is now validated against its latest immutable `claim-assessed` or `claim-invalidated` event. Reviewer identity, timestamp, assessment, and rationale must match; an unreviewed claim cannot carry assessment events or non-pending state.
- Source-state invalidation now records the invalidating actor, timestamp, and exact rationale in the claim snapshot as well as the corresponding event. Lesson-revision invalidation and contradiction-opening events use the same normalized projection.
- Added regression coverage for forged reviewer, rationale, timestamp, stale-state mutation, and source-triggered invalidation metadata.
- Code changes are on `feat/deep-learning-evidence-engine`; final source commit: `5c7828ab5a2f5017dc13c4c7a58cc6666783604e`; test commit: `74fd1354a8b162027d04b78af574925a01ed4195`.
- CI run `53167106916` was started for an earlier PR head while the final normalization correction was still being committed. It does not verify the final source commit. A fresh exact-head CI run is required before Batch 111 can be marked verified.
- PR #61 remains open, Draft, and unmerged. No scientific approvals or deployment status have changed.


### Batch 111 CI correction note

- CI run `53167106916` failed the provenance regression suite on the source/test snapshot checked out by that run: six assertions failed in the new claim lifecycle checks and contradiction/source invalidation paths. This is not a passing verification.
- The failures exposed a mismatch between normalized audit-event payloads and the mutable claim snapshot in the source-invalidation and contradiction-opening paths. The final source correction was committed as `5c7828ab5a2f5017dc13c4c7a58cc6666783604e`; it aligns the invalidation event payload with the normalized stored rationale and aligns contradiction assessment event data with the claim assessment projection.
- The final source and test blobs have been confirmed on the feature branch. The failed run predates the final source correction; a fresh CI run against the exact final branch head is still required. Do not mark Batch 111 verified until that run passes Node 20/22/24 and the Node 22 browser E2E job.


## Batch 112 — terminal source-state lifecycle integrity

- Terminal source states (`superseded`, `retracted`, `withdrawn`) must now be backed by at least one exact source-version `source-state-changed` event, and the latest transition must name the currently stored terminal state.
- Source-state event notes now include the resulting state and normalized reason. This prevents a backup from changing a source to a retracted/withdrawn/superseded state without matching lifecycle history, or changing the history to a different terminal state.
- Regression tests cover missing transition events, forged terminal state, forged transition state, and a valid superseded-to-retracted sequence.
- Source commit: `3c1a1a378b5ee2bbc24c66c1926fc54cf6eb2d67`; test commit: `f465398c71e3c3227c1da80faa7e7e74895ae296`.
- Batch 111's first CI run `53167106916` completed with failures on the earlier checked-out snapshot. The source corrections after that run and Batch 112 have not yet received an exact-head CI result. Batch 111–112 remain unverified pending a fresh Node 20/22/24 matrix and Node 22 browser E2E.
- PR #61 remains open, Draft, and unmerged.


## Batch 113 — monotonic event chronology

- Event append now rejects a timestamp earlier than the most recent event for the same entity; equal timestamps remain valid for deterministic multi-event operations.
- Ledger validation independently checks per-entity event chronology so a tampered backup cannot reorder an entity's lifecycle history by backdating an event.
- Regression coverage includes rejection of a backdated source verification, acceptance of equal timestamps, and detection of a backdated event in an imported ledger.
- Source commit: `ce31a79e04e9eaa260a53ffd55cb796d24412443`; test implementation: `726b792b6914055310c3c5c24b9d1534ad8defdd`; import correction: `bc15e09c1f5a585c0e3314aa152ccd87c57021f2`.
- Batches 111–113 are not CI-verified yet. The earlier run `53167106916` failed on a prior snapshot; exact-head CI evidence is still required.


## Batch 114 — visual academy workspaces and bilingual navigation

- Added a dedicated visual workspace header to the faculties catalogue, learning pathways, reference library, learning/mastery center, research radar, and scientific review/provenance area.
- Each workspace header has a distinct visual identity, a concise purpose statement, and consistent shortcuts back to the dashboard, faculties, mastery, and scientific evidence spaces.
- Added responsive dark navy/teal styling with RTL/LTR-safe layout, mobile two-column shortcut controls, and keyboard-visible focus states.
- Reused the existing real learning, assessment, research, and scientific review components; this batch does not replace them with static mockups.
- Added Playwright coverage for Persian/English workspace titles, cross-space navigation, and the research/library entry points. Updated two existing pathway heading assertions to disambiguate the new page title from the existing catalogue heading.
- CI exposed a pre-existing error in Batch 113's chronology regression test: it attempted to register paper-b twice and then checked chronology on a source already verified by the base fixture. The test now registers a fresh paper-c source and checks the backdated/equal-time transitions on that exact unverified entity.
- UI commits: f3f9ec983bf5ac0dde1a4d95ee085fba88f1f1f7 (workspace wrappers), 49a41bd8424194f91ca1cd00cda9498af468f1d1 (responsive visual system), 4ed302ed0bb8fbd6ca28d8f8385e07ad60c69586 (E2E coverage).
- Verification corrections: a8e55ff7c7db68c6aa321c05fd5093524e6dca00, 4cd123f178511a8f05bd0ff5aaf46808628f284a, and 020b1dec0a5505af5d1682163cb70a45fd94ad0c.
- Final exact code/test head 5274a736614605f3eb4bf916b5ce5770fab02b55 passed CI run 53172772008 across Node 20, 22, and 24. Node 22 Chromium browser E2E, TypeScript, unit/regression tests, dependency security audit, and production build all passed. The later documentation-only update requires its own exact-head CI check.
- The failed earlier runs 53172002838, 53172079857, and 53172283483 are not passing verification; their logs exposed the duplicate-source test setup and the two old pathway-heading locator ambiguities, both corrected in later commits.
- PR #61 remains open, Draft, and unmerged. No production deployment, public URL, scientific approval, or privacy/legal release approval is implied by this UI work.


### Batch 114 verification follow-up

- CI run 53172383952 exposed two browser-test locator issues after the new visual navigation was introduced: one legacy test used an unscoped “Faculties” button selector that now matched both sidebar and workspace shortcuts, and the new bilingual test reused a Persian-labeled navigation locator after switching to English.
- Corrected the legacy selector to scope it to the primary navigation; rebound the English navigation locator after the language switch; and made the library title assertion exact to avoid matching both the new workspace title and existing catalogue heading.
- Final E2E correction commit: bb23ff106ac6d8978c51b888af22c66549f32af6; exact code/test head: 5274a736614605f3eb4bf916b5ce5770fab02b55.
- CI run 53172772008 passed all three Node jobs. This is the first fully green matrix for the visual workspace batch and its chronology-test correction.
- A documentation-only commit follows this verified code/test head. Keep PR #61 open, Draft, and unmerged.


## Batch 116 — Persistent daily study-time preference
- Added a validated local preference for supported study budgets (15, 25, 45, 60 minutes); selection survives reloads on the same browser only.
- Storage read/write failures safely fall back to the session default and are disclosed in the interface; no account, cloud sync, or remote tracking was introduced.
- Added unit coverage for invalid values, unavailable storage, and write failures. CI for the exact resulting head is required before this batch is considered verified.


## Batch 117 — Recent assessment evidence timeline
- The learning dashboard now exposes up to six most recent valid chapter assessments, ordered chronologically for reading and selected from validated per-chapter histories.
- Score, confidence, status, and assessment date are shown as distinct fields; confidence is not converted into a score and no missing values are estimated.
- Added bilingual responsive history cards and regression tests for ordering, bounded history, invalid records, and scale separation. Exact-head CI remains the verification gate.


## Batch 118 — evidence-backed reasoning dimension profile
- The learning dashboard now aggregates the five explicitly measured chapter-assessment dimensions: scientific accuracy, causal reasoning, mechanism reconstruction, transfer, and explanation clarity.
- Each chapter contributes only its latest valid assessment. Per-dimension averages remain on the authored 0–4 rubric scale; the panel also reports how many observed chapters scored 2/4 or below.
- No average is displayed when no valid assessment exists. Missing dimensions are not imputed, and no new dimensions or mastery thresholds are invented.
- Added regression tests for latest-attempt-only aggregation, low-rating counts, and empty-data behavior; added bilingual responsive UI and styling.
- This remains descriptive self-assessment evidence, not independent grading, psychometric calibration, or a generalized mastery verdict.
- Exact-head CI is the verification gate; do not mark Batch 118 complete until all Node 20/22/24 jobs and browser E2E pass.


## Batch 119 — chapter-specific longitudinal assessment trends
- Added per-chapter score trajectories based on the two latest valid assessments, ordered by actual assessment timestamps rather than assumed storage order.
- The dashboard displays up to six chapter trends, previous/latest scores, signed delta, and descriptive improving/stable/declining state.
- Different chapters are never combined into a single trend. Chapters with fewer than two valid attempts are omitted.
- Thresholds are explicitly descriptive (+5 or more, −5 or less, otherwise stable), not a validated learning-gain measure.
- Added tests for out-of-order histories, chapter isolation, score deltas, and insufficient history. Exact-head CI remains required.


## Batch 120 — explainable adaptive daily recommendations
- Reused the existing local-first study planner rather than introducing a parallel recommendation engine.
- Daily review tasks now distinguish overdue reviews from reviews due now and state the reason in the UI.
- Remediation tasks expose their evidence-based rationale: repair status, declining same-chapter trend, or identified weak rubric dimensions. Focus dimensions, latest self-assessment score, and assessment status are shown when available.
- Remediation priority is deterministic: repair status first, then more weak dimensions, then declining trend, then lower self-assessment score, with chapter ID as tie-breaker. Review/remediation interleaving and time budgets remain intact.
- Added tests for rationale transparency, dimension focus, and priority ordering. All displayed signals remain descriptive self-assessment/review records, not independently validated mastery.
- Exact-head CI is required before marking this batch verified.
