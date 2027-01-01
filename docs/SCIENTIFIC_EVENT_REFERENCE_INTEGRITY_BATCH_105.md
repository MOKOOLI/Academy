# Scientific provenance event-reference integrity — Batch 105

**Date:** 1 January 2027  
**Branch:** `feat/deep-learning-evidence-engine`

## Problem

The ledger validated event shape, timestamp, actor, event-ID uniqueness, and event-type membership, but it did not validate that an event's `entityId` referred to an existing entity of the correct kind. A syntactically valid event could therefore refer to a missing source, claim, or contradiction, or point a source event at a claim ID.

## Changes

- Source lifecycle events (`source-added`, `source-verified`, `source-state-changed`) must resolve to an exact structured source/version identity or a legacy flattened identity present in the source registry.
- Claim lifecycle and claim-associated events must reference an existing claim.
- Contradiction resolution/acknowledgement events must reference an existing contradiction.
- Cross-collection references and orphaned entity references are rejected by ledger validation.
- Ambiguous legacy source IDs remain valid historical records but are deliberately not attributable to a particular source/version pair in lesson exports.
- Added regression tests for missing source references, missing claim references, cross-typed references, and ambiguous legacy compatibility.

## Compatibility

The ledger schema version remains unchanged. Existing structured source IDs and unambiguous legacy IDs are accepted. Ambiguous legacy events are retained as history without unsafe attribution; this batch does not rewrite historical events.

## Scientific boundary

Referential integrity proves that an audit event points to a ledger entity. It does not prove that a source supports a scientific claim, that a source was independently verified, or that a lesson has passed expert review. No lesson approval status is changed by this batch.
