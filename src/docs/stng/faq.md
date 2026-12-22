---
title: "FAQ"
---

## Does stng need network access?

No. It reads local bytes. It has no account,
telemetry, model download, or cloud-scoring requirement.

## Do I need Rizin or radare2?

No. stng stopped using them in 3.0; everything runs in-process.

## Why is a string missing?

Default filters remove likely noise. Try `--unfiltered`, reduce
`--min-length`, or use `--xorscan` if the file is a Go
binary, which the XOR scan otherwise skips.

## Why is the output large?

Use `--interesting` for a focused triage view or `--simple` when only the text
matters. Compiler metadata and encoded payloads can produce many candidates.

## Is the output deterministic?

Yes. With the same file, stng version, and options, extraction is
deterministic.

## Can stng tell me whether a file is malware?

No. It extracts and classifies strings; it does not issue a malware verdict.
Use the findings as evidence or run [Atomdrift Scan](/scan/) for a complete
static-analysis and model verdict.
