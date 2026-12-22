---
title: "Getting started"
---

## Install

On macOS or Linux:

```bash
brew install atomdrift-project/tap/stng
```

Or install with Rust 1.97 or newer:

```bash
cargo install --git https://github.com/atomdrift-project/stng
```

## First extraction

```bash
stng --version
stng malware.bin
```

The default report includes ordinary and decoded strings, their offsets and
extraction methods, and security-oriented classifications.

## Reduce or structure the output

```bash
stng --interesting malware.bin   # focus on structured/useful strings
stng --simple malware.bin        # one string per line
stng --json malware.bin          # machine-readable output
```

## Work with XOR

```bash
stng --xor 0xAB malware.bin
stng --xor secretkey malware.bin
stng --xorscan malware.bin       # XOR-scan Go binaries too
```

XOR detection is on by default, except for Go binaries. Add `--xorscan` to
include them, or `--no-xor` to turn XOR detection off.
