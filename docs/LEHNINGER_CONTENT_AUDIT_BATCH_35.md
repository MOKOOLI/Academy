# Batch 35 — Structural content audit for the 28 Lehninger lesson drafts

## Scope

Added a dedicated automated audit for the 28 authored bilingual lesson packs mapped to the 28 Lehninger eighth-edition chapter drafts.

## Automated structural gates

The new test suite checks:
- exactly 28 unique lesson chapter IDs;
- at least three learning objectives with Persian/English parity for metabolic lesson packs;
- at least four structured sections with substantial bilingual body text and bilingual takeaways;
- at least four assessment questions with aligned bilingual prompts, option counts, answer indices, and explanatory feedback;
- at least two bibliographic references per pack;
- bilingual case/scenario text;
- for protein-chemistry packs, aligned Persian/English question IDs and answer keys, at least three bilingual misconception/correction pairs, and explanatory answers.

## What this audit establishes

It establishes structural coverage and minimum content-shape requirements for the authored draft packs. It does not establish scientific correctness, source-edition accuracy, DOI verification, independent subject-matter review, accessibility of every scientific diagram, or publication readiness.

## Content status

All 28 chapters remain `lesson-draft`. The other 385 indexed chapters remain `not-yet-authored`; 3,304 structured activity scaffolds are not represented as completed activities or lessons. No peer-review approvals are created by this batch.

## Validation

The new Vitest suite is part of the standard CI matrix. Any lesson that falls below the structural thresholds or loses bilingual assessment parity will fail CI.
