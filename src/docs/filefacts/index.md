---
title: filefacts
tool: filefacts
---

filefacts is an open-source Rust library and CLI that turns files into
structured, security-relevant facts. It identifies formats and exposes lazy
views over text, symbols, sections, metrics, metadata, ASTs, and archive
members.

Latest release: [v3.6.0](https://github.com/atomdrift-project/filefacts/releases/tag/v3.6.0)
(2026-12-22).

Use it when building a classifier, triage pipeline, dataset, or any tool that
needs more than a MIME type. It is the extraction layer used by
[cleave](/cleave/), available independently.

## Why filefacts?

- **Parse once, inspect what you need.** Views are lazy and content-cached.
- **Broad coverage.** Source, executables, bytecode, packages, archives,
  documents, images, manifests, lockfiles, and deployment configuration.
- **Evidence-oriented output.** Facts retain kinds, offsets, and provenance.
- **Recoverable failures.** Damaged or unsupported structures produce
  diagnostics rather than collapsing the entire pipeline.
- **Library and CLI.** Embed the parsers in Rust or emit terminal/JSON output.

## Install

As a Rust library:

```toml
[dependencies]
filefacts = { git = "https://github.com/atomdrift-project/filefacts", tag = "v3.6.0" }
```

As a CLI on macOS or Linux:

```bash
brew install atomdrift-project/tap/filefacts
```

## Quick start

```bash
filefacts suspect.bin
filefacts --format json suspect.bin
filefacts metrics suspect.bin
filefacts imports suspect.bin
```

Control flow and symbols in PE, ELF, and Mach-O files are recovered in-process
by [binform](https://github.com/atomdrift-project/binform); no Rizin or radare2
needed.

Representative coverage includes PE, ELF, Mach-O, WebAssembly, DEX, Java class
files, Python bytecode, common archives and packages, OCI images, PDF, Office,
RTF, LNK, plist, images, structured data, manifests, lockfiles, and more than
20 source languages.

Source and issues live on
[GitHub](https://github.com/atomdrift-project/filefacts).
