# BioAcademy — batch 02: adaptive chapter review

## Implemented
- Added a chapter-level spaced-retrieval scheduler with a 0–4 recall grade, confidence calibration, hint penalty, lapse tracking, bounded intervals, and due-date selection.
- Connected the scheduler to each chapter learning plan; learners can record recall quality and confidence, note hint use, and see the next review date and repair/stability status.
- Added automated tests for new learning, failure reset, partial recall, hint use, interval cap, invalid confidence, due ordering, and mastery stability.
- Corrected stale registry tests: the chapter count is now checked against indexed chapter records, and the verified-TOC count matches the current registry.
## Integrity note
A chapter title and a generated activity plan are not a fully authored lesson. Mastery is not awarded for checking boxes; the review engine only schedules retrieval practice and flags when repair is needed.
