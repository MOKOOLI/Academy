# Evidence-grounded local teacher — Batch 55

## What changed
- Added an offline retrieval module over the bundled bilingual lipid-metabolism lesson and foundational biochemistry lesson sections.
- The retrieval layer performs deterministic token-overlap matching in the browser. It has no network access and returns only passages already shipped with the app.
- Retrieved passages carry stable IDs, bilingual titles, draft status, and the bibliographic leads attached to their lesson.
- The local Ollama request now includes the retrieved passages and instructs the model to use only those passages for scientific claims, cite only the supplied `[E1]`-style identifiers, and admit when the local course content does not support a factual answer.
- The tutor UI displays exactly which local passages were retrieved and their attached reference leads. It also flags citation markers that do not match the evidence IDs supplied to that request, and warns when the model provides no evidence marker.
- Added unit coverage for bilingual retrieval, no-match behavior, evidence formatting, unsafe links, bounded result sizes, and prompt inclusion.

## Trust boundaries
- This is retrieval grounding, not proof that model output is correct. Prompt instructions cannot guarantee that a generative model will obey citation constraints.
- Lesson passages are current course drafts. They have not thereby become independently expert-reviewed.
- Bibliographic links or labels attached to a lesson are discovery leads; they do not establish passage-level source verification.
- A generated citation marker must be checked against the evidence list shown beside the answer.
- No external source is fetched during tutor interaction. No cloud AI API, paid service, account, telemetry, or background request was added.
- Only an explicit click to ask the local teacher sends the current topic, learner answer, remediation focus, and retrieved passage text to the user's local Ollama runtime. The privacy notice and in-app privacy center disclose this exact boundary.

## Current coverage and next gates
- The first retrieval corpus includes the lipid-metabolism lesson and foundational biochemistry lesson sections. It does not yet index every course, all 28 lesson drafts, uploaded PDFs, or research papers.
- The local model remains optional and user-managed. Model availability, CORS, and local resource use depend on the user's Ollama installation.
- Expand corpus coverage only with traceable content metadata and a separate review state; do not label drafts as expert-approved.
- A future evaluator should test citation validity, unsupported-claim refusal, bilingual parity, and misconception handling across multiple local model families.

## Full-course corpus expansion — follow-up batch

- The teacher now reuses the same cumulative bilingual lesson registry as the app's interleaved review engine, rather than maintaining a separate two-lesson allowlist.
- Every lesson pack registered in `cumulativeLessonPacks` contributes its bilingual section bodies and takeaways to local retrieval.
- Where a lesson has a matching deep extension, retrieval also indexes its glossary entries, equations with assumptions, mechanisms, worked examples, misconception corrections, and concept-map relationships.
- A coverage function reports chapter IDs and passage counts without returning lesson text. Tests check bilingual parity and broad chapter coverage, plus representative DNA technology, signaling, urea-cycle, photosynthesis, and foundational deep-content retrieval.
- Retrieval remains bounded to at most eight passages per explicit tutor request. The corpus is bundled in the app; no remote search or file upload was introduced.
- All indexed material remains marked `lesson-draft`. Registry coverage is not the same as expert review, source verification, or scientific validation. This expansion does not convert drafts into approved teaching material.


## Chapter mastery reflection follow-up
- The final Socratic stage now offers an optional bilingual self-assessment across scientific accuracy, causal reasoning, mechanism reconstruction, transfer, and explanation clarity.
- Learners must complete all four reasoning stages, select a chapter, rate each dimension, and record confidence before a chapter-specific attempt can be stored.
- The resulting weighted score, repair/developing/provisional state, misconception flags, and trend are derived from the learner's own rubric selections. The UI explicitly labels them as self-reported and not an objective grade, AI judgment, expert certification, or proof of mastery.
- A weak self-rated dimension becomes a transparent remediation hint for the optional local teacher. It is not presented as a verified diagnosis of a knowledge gap.
- Attempts use the existing chapter-scoped local mastery history and are included in the existing validated progress backup. Backup import now validates the complete mastery schema, chapter identity, allowed misconception codes, and the 20-attempt bound.
- No new network request or cloud processor is introduced. The existing local Ollama boundary remains explicit and opt-in.

- Follow-up retrieval improvement: query matching now indexes both Persian and English variants of each bundled passage, so mixed-language scientific terms can match across locales while the displayed/sent passage remains in the selected interface language. This remains deterministic and fully local.

## Local learning-insights follow-up
- The Socratic tutor now summarizes validated chapter self-assessment histories into a local learning overview: tracked chapters, attempt count, mean of each chapter's latest self-rating, and counts of chapters marked repair/developing.
- Up to three highest-priority chapters are shown with their latest learner-reported status, score, attempt count, weakest self-rated dimension, and chronological trend.
- Corrupt, invalid, cross-chapter, unrelated, or inaccessible storage entries are ignored. The overview is computed from existing local history and does not create a new record or network request.
- Every panel labels these as learner self-ratings; it must not be interpreted as objective grading, scientific correctness, or expert review.

- The learning overview also reads the existing cumulative authored-quiz history as a separate evidence stream. It reports attempted questions, correct answers, per-chapter accuracy, weak-chapter flags, and a cautious trend separately from learner self-ratings. Multiple-choice correctness is objective relative to the authored answer key, but it measures only sampled items and is not proof of broad or durable mastery.


## Question-level formative diagnostics (follow-up)
- New cumulative retrieval attempts retain one minimal outcome per authored question: stable question ID, chapter ID, and whether the selected answer matched the authored key. They do not retain the selected option, typed response, or free-text explanation.
- Existing saved attempts without question-level outcomes remain valid and readable; they simply do not contribute to per-question recurrence analytics.
- The local teacher aggregates repeated misses and displays the corresponding bundled bilingual prompt and authored feedback in the selected UI language. This is deterministic retrieval from the bundled lesson bank, not generated scientific advice.
- Question recurrence is a formative signal. A multiple-choice item samples a narrow fact or relationship and cannot establish mechanism-level mastery by itself.
- Question-level outcome records remain inside the existing cumulative-assessment local-storage key and its existing validated backup/deletion flow.

- The next cumulative retrieval set reserves a slot for the highest-priority recurring missed authored question in each eligible chapter. Question focus is recency-weighted over the last five saved attempts; a later correct retrieval cools the priority. Chapter-level focus remains separate. Legacy attempts without question outcomes continue to contribute only chapter-level signals.
- Selecting “Explore this gap with the Socratic tutor” transfers the authored prompt and chapter to the four-stage local-first tutor, clears stale answers/feedback, and makes no network request. The learner must still explicitly choose whether to use their local Ollama model.

- Recurring question-level misses now receive a recency-weighted priority, and the next cumulative retrieval set reserves a question slot for the highest-priority missed authored item in each affected chapter. A correct later retrieval cools down that question's priority. The selected set remains bounded and duplicate-free.
