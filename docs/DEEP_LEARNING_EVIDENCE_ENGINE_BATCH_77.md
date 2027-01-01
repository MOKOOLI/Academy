# Batch 77 — dashboard diagnostics assertion alignment

- Corrected the dashboard integration test to assert that malformed and duplicate records are counted by the storage loader, before sanitized events reach the review scheduler.
- The scheduler's own rejected-event count correctly remains zero because it receives only validated records from the adapter.
- No runtime behavior changed; the test now matches the intentional two-stage validation boundary.
- CI must pass for the exact head commit.
