# Batch 91 — Backup coverage, restore preview, and transactional verification

## What changed
- Added a value-free backup coverage inspection: recognized, included, invalid recognized, and excluded key counts; cross-ledger relationship failures are surfaced before export.
- Added a restore plan that classifies incoming keys as added or overwritten and identifies recognized local keys that the backup does not contain.
- Restore is explicitly merge-only: absent keys are preserved and no localStorage key is deleted.
- Every write is read back and compared with its intended value. A failed or silently dropped write triggers best-effort rollback of every target key, including the key whose write failed.
- Replaced immediate import confirmation with a bilingual preview and a separate confirmation action.
- UI states the limits honestly: browser-local data, no cloud sync, 5 MB limit, and best-effort rollback subject to browser storage behavior.

## Safety boundaries
The coverage report never returns stored values. Invalid recognized records are counted and named by storage key; unrelated keys are counted but never inspected for values. A structurally inconsistent cross-ledger backup blocks export. The restore preview is advisory and does not write. Restore only starts after explicit confirmation.

Rollback is best-effort because browser storage can itself fail during rollback (for example, quota or browser shutdown). A successful read-back verifies storage visibility in the current context, not long-term durability or cross-device synchronization.


## Batch 92 — Restore verification report

- Restore now returns counts for added and overwritten records, the exact keys whose writes were read-back verified, and a post-restore coverage/integrity inspection.
- The report contains key names and counts only; it never returns stored values. Unrelated browser storage remains outside the report and restore scope.
- A post-restore relationship warning is reported as data rather than throwing after a successful write. This avoids falsely presenting a committed restore as a failed operation.
- The restore remains merge-only. Failed writes still trigger best-effort rollback; the report is emitted only after successful writes and post-restore inspection.
