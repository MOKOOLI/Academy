# Production readiness gates — six-pillar implementation

**Status: not production-ready.** Passing automated CI is necessary but not sufficient.

## Implemented in this increment
- Local video preview, SRT/WebVTT parsing, transcript search, timestamp seeking, and local notes.
- Validated backup/restore for timestamped video notes.
- Prerequisite DAG validation, cycle rejection, topological ordering, and unlock eligibility.
- Adaptive multiple-choice assembly with topic/domain balancing and local topic-performance prioritization.
- Topic-level answer feedback and a bilingual synthetic enzyme-kinetics case.
- Socratic teacher focus selected from the learner's latest local chapter rubric; no generative AI inference.
- Bilingual route and privacy disclosures for the new features.

## Remaining product and release gates
1. **Video pipeline:** speech-to-text, slide extraction/OCR, generated summaries, large-file resilience, and browser/device compatibility remain unimplemented.
2. **AI teacher:** no generative model is connected. A local inference runtime or explicitly approved provider, model evaluation, prompt-injection boundaries, scientific retrieval/citation policy, and privacy review are required.
3. **Learning engine:** prerequisite graphs are validated and sequenced, but phase completion is not yet tied to a verified lesson/assessment evidence contract across every pathway.
4. **Assessment:** current adaptive exam draws from the authored lipid bank and one synthetic kinetics case. Larger expert-reviewed banks, calculation/free-response/graph items, psychometric analysis, and delayed transfer tests remain.
5. **Academic content:** the new dataset is synthetic and bilingual. Expert review, source-level claim verification, and content coverage beyond the current lesson drafts remain.
6. **Production:** confirm public domain and hosting, publish the reviewed privacy notice with a support contact, test live Research Radar provider access from the actual origin, complete keyboard/screen-reader/RTL/mobile manual QA, configure monitoring, and rehearse backup/restore and rollback.

## Safety and integrity boundaries
- No patient data or real clinical recommendation is part of the synthetic case.
- Video files and subtitles are processed in the browser; this feature does not upload them.
- Video notes are stored locally and included in the validated progress backup. Scientific-review records remain separate and are not included.
- No paid API, external AI API, analytics, account, or cloud synchronization is introduced.
- A quiz score or rubric score is not a claim of durable scientific mastery or expert-reviewed completion.
