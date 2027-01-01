# Batch 81 — assessment studio case type compatibility

- Decoupled the shared assessment renderer's question input type from the enzyme-kinetics case's inferred question shape.
- This keeps the renderer compatible with all authored case packs, including the existing transfer-case question definitions, without forcing unrelated content packs to inherit one case's additional metadata.
- Runtime assessment selection, answer scoring, and evidence persistence are unchanged.
- CI must validate the exact commit.
