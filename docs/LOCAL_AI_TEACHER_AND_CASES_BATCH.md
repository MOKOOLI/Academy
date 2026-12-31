# Batch 53 — local generative teacher and academic case expansion

## Local AI teacher
- Added an opt-in Ollama adapter targeting `http://127.0.0.1:11434`.
- Model discovery and prompt submission happen only after explicit user action.
- The prompt includes the current concept, the learner's current-stage answer, language, and optional locally recorded remediation focus.
- The system prompt asks for one strength, one possible gap, and one next Socratic question; it forbids fabricated references and clinical advice.
- No cloud AI API, paid provider, or background request is used.
- The browser origin must be permitted by the user's Ollama `OLLAMA_ORIGINS` configuration. The model's output is unverified and must be checked against reliable sources.
- The user must install and run Ollama and a model locally; BioAcademy does not download or manage models.

## Academic case expansion
- Added a second bilingual, synthetic data-interpretation case covering oxidative phosphorylation perturbations.
- The case contrasts oxygen consumption and ATP production under control, ATP-synthase inhibition, proton-gradient uncoupling, and electron-transport inhibition.
- The adaptive assessment now balances authored questions across lipid metabolism, enzyme kinetics, and oxidative phosphorylation.

## Privacy and release boundary
- Only an explicit local-teacher submission sends the current topic, answer, language, and remediation hint to the user's local Ollama runtime.
- The runtime may retain data in local memory/logs according to its own configuration.
- No tutor prompt is sent to Research Radar providers or a cloud AI service.
- Automatic speech transcription, slide OCR, generated video summaries, expert review, public legal notice, and production deployment remain separate gates.


## Evidence-grounding follow-up (Batch 55)
- See `TEACHER_EVIDENCE_GROUNDING_BATCH.md` for the first offline retrieval corpus, prompt boundary, UI evidence display, tests, and limitations.
- The local teacher now receives matched sections from the cumulative bilingual lesson registry and available deep lesson extensions. It does not search uploaded files, arbitrary PDFs, or external research databases.
