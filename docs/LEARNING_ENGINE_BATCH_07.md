# Learning Engine Batch 07 — durable quiz evidence

**Date:** 2026-12-29  
**Verified commit:** `b01f46907d993cc21235fc0b0a5aff7f242f8984`

## Implemented

- Added a typed quiz-attempt record tied to the exact chapter.
- Validates score bounds, question count, pass threshold, answer indexes and timestamps before accepting history.
- Stores up to 20 valid attempts per chapter in browser-local storage.
- Ignores malformed JSON, invalid records and attempts belonging to another chapter.
- Saves a learner's enzyme quiz result after all questions are answered.
- Shows the number of saved attempts and the best recorded percentage.
- Surfaces a visible error if the browser refuses to persist the quiz history; the UI does not silently claim the attempt was saved.
- Added regression coverage for successful persistence, incomplete answers, storage quota failures, history limits and corrupted/cross-chapter records.

## Verification

GitHub Actions run **166** passed:
- Node.js 24.24.0 / npm 11.21.3
- npm audit: **0 vulnerabilities**
- TypeScript typecheck: passed
- Vitest: **12 test files, 134 tests passed**
- Vite production build: passed

## Boundaries

- Quiz history is local to the current browser profile; it does not sync across devices.
- Only the original enzyme chapter lesson currently uses this quiz-history feature.
- Quiz scoring applies only to fixed multiple-choice questions; it is not free-text semantic grading.
- No external API, cloud service, telemetry or paid dependency was added.
