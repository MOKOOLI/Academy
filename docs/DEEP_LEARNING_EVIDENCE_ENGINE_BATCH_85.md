# Batch 85 — prompt diversity in adaptive practice

- Added normalized token-set Jaccard similarity over recall and transfer prompts.
- When candidates have comparable priority (default 40-point window), the scheduler prefers lower similarity to the two most recently selected cards.
- Strong urgency/weakness priorities remain dominant; authored foundation order remains fixed.
- Added configurable, validated diversity window and regression tests.
- Limitation: lexical similarity is a sequencing heuristic, not semantic duplicate detection; paraphrases can evade it and shared technical vocabulary can inflate similarity.
