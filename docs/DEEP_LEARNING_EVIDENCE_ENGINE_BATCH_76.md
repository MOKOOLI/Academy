# Batch 76 — human-reviewed calibration fixture correction

- Corrected the review-scheduler dimension mapping test to construct a valid, provenance-complete human-reviewed teach-back event for the calibration dimension.
- The test now exercises the existing evidence contract rather than bypassing it with an invalid fixture.
- No production scoring or evidence policy changed.
- CI must pass for this exact commit before the batch is verified.
