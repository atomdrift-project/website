---
title: "Atomdrift on the Open Source Security podcast"
date: 2026-11-30
summary: "How Atomdrift works, and why it was built"
---

The founder of the Atomdrift Project - Thomas Stromberg - sat down with Josh Bressers of the [Open Source Security](https://opensourcesecurity.io/2026/2026-11-thomas-atomdrift/) podcast to discuss how it works, and why it was built. Specific topics include:

- The inspiration: The 3CX attack - how a `strings` diff of the trojaned FFmpeg library made the implant "plain as fucking day"
- Atoms and malecules: one new behavior is noise, a suspicious combination is signal
- Why hand-written YARA rules stopped scaling: supply-chain attacks went from one or two a week to several a day
- XZ Utils: flagged as interesting, not hostile
- The self-improving loop: follow the blogs, grab the sample, test detection, let LLMs fix the rules - behind tons of guardrails
- [stng](/stng/): strings++ for Go and Rust binaries, with automatic XOR decoding
- [cleave](/cleave/): ~175,000 rules across regex, AST matching, and YARA - it reports behaviors, not verdicts
- [scan](/scan/): one model stalled at 40% detection; the [Azoth](/azoth/) ensemble of LightGBM models reaches 95-97% on ELF
- Scanning source and binaries: most scanners ignore C and Go
- Local first: no GPU required, runs on a Raspberry Pi; the LLM second opinion is optional
- Bloom filters: skip known files without shipping 275TB of data
- Evasion: most Go malware is written in Lua, because nobody scans Lua
- Open rules: the free feed runs a couple of days behind, so attackers can't tune against fresh signatures
- Tunable paranoia: like `gzip -9`, `-l` sets the false-positive rate per 100 million samples (default: 25)
- What's next: an open-source VirusTotal

Listen, or read the transcript: [Atomdrift malware scanner with Thomas Strömberg](https://opensourcesecurity.io/2026/2026-11-thomas-atomdrift/)

PS - Tomorrow is our big day.
