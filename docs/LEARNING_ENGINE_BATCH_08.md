# Batch 08 — Bilingual learning foundation / زیرساخت یادگیری دوزبانه

## Delivered / تحویل‌شده

- Added a React locale provider with Persian (fa) and English (en) modes.
- Persists the language preference in browser storage under bioacademy.locale.v1.
- Updates document lang and dir attributes when the language changes; Persian uses RTL and English uses LTR.
- Added a visible language switch in the application header.
- Localized the core application shell, primary navigation, search placeholder, welcome area, course cards, and selected dashboard headings.
- Added a complete English counterpart for the original enzyme lesson: learning objectives, scientific explanations, equations, mechanism stages, worked example, misconceptions, laboratory case, quiz prompts, options, feedback, and references.
- Kept question IDs and answer keys identical between languages so quiz scoring and attempt history remain language-independent.
- Added a parity test covering translated lesson blocks and quiz answer-key alignment.
- Localized the review queue and selected labels in the chapter mastery and command-center workspaces.

## Verification / آزمون

- GitHub Actions run #174 passed on commit 556356b45793a4ca5496efb1c2ad568054a493ac.
- 13 test files; 138 tests passed.
- TypeScript typecheck passed.
- Production build passed.
- npm audit reported zero vulnerabilities.

## Honest scope boundary / مرز شفاف دامنه

This is the first delivery slice of bilingual support, not a claim that the entire product is translated. The lipid lesson's explanatory body, all legacy chapter prompts, the full book/chapter explorer, research catalog, and several secondary labels still need English equivalents. Until those are authored and checked, some screens may remain partially Persian in English mode. The English enzyme lesson is an original educational draft and still requires expert scientific review before publication.

The 1,000-task roadmap remains at 55 completed / 945 pending. Bilingual infrastructure does not count as completion of the 413 indexed chapter lessons.