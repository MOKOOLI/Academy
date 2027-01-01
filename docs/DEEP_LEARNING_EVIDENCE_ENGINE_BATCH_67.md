# Batch 67 — exact provenance-claim links for audit reviews

## Implemented
- Added an optional provenance claim ID to each human audit review event.
- The bilingual review form checks that a supplied claim exists in the scientific provenance ledger and matches the selected candidate's exact lesson ID and content revision.
- Progress-backup validation now requires the provenance ledger whenever an audit review carries a claim link.
- Backup import verifies the linked claim ID, lesson ID, and lesson revision as one consistent relationship.
- Older review events created before claim linking remain valid as unlinked historical records.

## Safeguards
- Linking does not alter the provenance claim's assessment state, source verification, or support status.
- A linked claim may remain pending; the review event records process linkage, not scientific approval.
- Backup validation fails closed on missing or mismatched provenance links.
