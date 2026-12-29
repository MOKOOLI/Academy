# Bilingual content and interface standard / استاندارد محتوای دوزبانه

BioAcademy is a Persian-and-English learning product. Bilingual support is a product requirement across the interface and the educational experience, not a decorative language switch.

## Required coverage

Every released learning unit should provide both languages for:
- Title, summary, measurable objectives, explanations, and key takeaways.
- Equations, symbol definitions, units, figure labels, diagram alt text, and mechanism steps.
- Worked examples, laboratory and clinical scenarios, prompts, quiz options, answer explanations, and corrective feedback.
- Review instructions, mastery rubrics, remediation steps, navigation labels, empty states, errors, and accessibility text.

## Scientific parity

- Both language versions must preserve the same scientific meaning, assumptions, caveats, identifiers, question IDs, and correct-answer keys.
- Translation must not simplify away model assumptions, uncertainty, units, or limitations.
- References remain bibliographically canonical; do not invent translated titles or publication details.
- A translation is not expert-reviewed merely because it passes a structural test. Record scientific and language review separately.
- Do not silently mark a chapter as fully authored when only its table-of-contents record or activity scaffold exists.

## Interface behavior

- Persian uses lang=fa and RTL direction.
- English uses lang=en and LTR direction.
- The language preference is stored locally; no account or cloud service is required.
- Language changes must not reset progress, quiz attempts, review schedules, or chapter identity.
- Missing translations must be tracked as incomplete; mixed-language screens must not be advertised as fully localized.

## Copyright and provenance

Write original explanations and examples. Do not copy publisher prose, scans, diagrams, or commercial test-bank questions into the public repository. Keep source references and content-review status with each authored lesson.