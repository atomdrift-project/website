---
title: "How it works"
---

stng combines several extraction strategies:

1. Scans bytes for printable ASCII and UTF-16LE runs.
2. Recognizes Go and Rust runtime layouts, symbols, and x86/arm64 stack strings.
3. Decodes Base64, Base32, Base85, hexadecimal, URL, and Unicode-escape text.
4. Tests likely XOR keys and any key you supply.
5. Classifies likely IOCs, commands, paths, credentials, tokens, and other
   security-relevant text while filtering common compiler noise.

## What the filters mean

Default output aims to remain useful during triage. `--interesting` is more
selective; `--unfiltered` shows the raw/noisy candidates. Filtering changes
presentation, not the bytes being analyzed.

## Cache behavior

stng does not cache extracted strings; extraction reruns on every call, and
tools embedding the library cache results themselves.

Results depend on the stng version and options. Pin both when comparing runs across systems.
