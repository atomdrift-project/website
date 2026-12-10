---
title: "How it works"
---

Atomdrift Scan combines local static analysis with a routed ONNX model:

1. Known-good and known-bad bloom filters handle exact matches cheaply.
2. [cleave](/cleave/) unpacks the input and extracts capabilities from source,
   binaries, packages, archives, documents, and configuration.
3. The report is converted into the feature layout expected by
   [Azoth](/azoth/).
4. A general model and relevant format specialists produce a score and firing
   level.
5. The selected false-positive budget turns that evidence into a benign,
   suspicious, or hostile verdict.

## False-positive levels

`--fpr N` sets an exact budget: an expected `N` hostile false positives per 100
million benign files, from 0 to 32767. Lower budgets are quieter; higher ones
are more sensitive. The presets `-0` through `-9` are relative to the installed
model's recommended budget: `-5` is that budget, and each step halves or doubles
it. With neither, Scan uses the recommendation, currently 6000.

```bash
atomscan --fpr 0 ./release    # the model's strictest cut
atomscan -3 ./release         # a quarter of the recommended budget
atomscan ./release            # the recommended budget (-5)
atomscan -7 ./release         # four times the budget: more sensitive and noisier
```

## Reproducibility

Given the same bytes, installed bundles, options, fetched references, and
analysis tools, the findings and model decision are deterministic. Reports
contain timestamps and timing data, so serialized output is not byte-for-byte
identical between runs.

Run `atomscan version` to record the rule, bloom-filter, and model inventory
used for an analysis.

## Optional LLM pass

`--llm` sends extracted evidence—not the original file—to an
OpenAI-compatible endpoint for a second opinion. It is optional and not part of
the default deterministic path.

```bash
atomscan --llm http://model-host:8000/v1 ./release
```
