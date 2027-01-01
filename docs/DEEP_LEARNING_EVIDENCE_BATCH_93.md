# Deep Learning Evidence Engine — Batch 93

## Revision-aware evidence lineage

- The read-only integrity audit now builds a historical lineage grouped by the exact pair of lesson ID and lesson content revision.
- Each lineage entry reports event count, distinct item revision count, and first/last attempt timestamps.
- Different lesson revisions remain separate by design; a revision change is not mislabeled as corruption.
- The command-center integrity panel now surfaces the number of distinct lesson revisions represented in the inspected evidence.
- The report is deterministic and derived only from structurally valid evidence events. It does not merge scores across content revisions, rewrite historical attempts, or infer learning gain from revision changes.

## Tests

- Distinct lesson revisions produce distinct lineage entries.
- Multiple attempts on one lesson revision aggregate into one lineage entry while preserving item revision diversity.
- Existing integrity findings and read-only behavior remain unchanged.
