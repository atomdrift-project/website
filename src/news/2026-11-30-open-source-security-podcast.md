---
title: "Atomdrift on the Open Source Security podcast"
date: 2026-11-30
summary: "Seven takeaways on why scanners keep missing supply-chain attacks"
---

Sendmail, OpenSSH, tcpdump, XZ Utils: each shipped a backdoor, and each was caught by a curious engineer. "None of these attacks were discovered by a malware scanner," Atomdrift founder Thomas Stromberg told Josh Bressers of the [Open Source Security](https://opensourcesecurity.io/2026/2026-11-thomas-atomdrift/) podcast. In an hour-long interview, Stromberg explained why he thinks that is, and what he built in response. The seven points worth your time:

- **The 3CX implant was never hidden.** Stromberg ran `strings` on the trojanized library and on a clean copy, then diffed the two. The result, he said, was "plain as fucking day." Nobody had looked.
- **Nobody looks, because looking isn't the default.** "If it isn't the default, it will not ever be done," Stromberg said. He was blunt about npm and GitHub, whose owner has "hundreds of billions of dollars of resources" and has not fixed the problem: "There is no incentive for them to do it."
- **One odd behavior is noise. The combination is the signal.** Atomdrift treats each program behavior as an atom. Diffing single atoms buried engineers in alerts, so the scanner now hunts for suspicious combinations, which Stromberg calls malecules.
- **Hand-written rules lost the race.** Supply-chain attacks went from "one or two" a week to "multiple a day." Atomdrift's ~175,000 rules are now maintained by a loop that follows the blogs, grabs the sample, tests detection, and lets LLMs repair what failed, behind "tons and tons of guardrails."
- **A unified XGBoost model stalled at 40%. A LightGBM ensemble reached 95-97%.** Stromberg's verdict on the single model: "Clearly this sucks." Nobody would ship that, he said, "but ClamAV does": it caught 17.8% of zero-day samples in Atomdrift's [live benchmark](/compare/) this week. The fix was [Azoth](/azoth/), a set of LightGBM models split by file type, which he said now detects 95 to 97% of ELF malware. Neural networks were tried and dropped; he had picked them "strictly because it sounds so cool."
- **It runs locally, on a Raspberry Pi.** No GPU, no cloud scanner: files are analyzed on your own CPU. Rather than ship users its 275TB corpus, Atomdrift ships Bloom filters ("a lossy collection of SHA-256 sums") so known files are skipped. An LLM second opinion is available, but off by default.
- **Attackers go where scanners don't.** "Almost all Go malware is not actually written in Go. It is written in Lua," Stromberg said, because nobody scans Lua. Atomdrift's own free rules feed runs a couple of days behind, so attackers can't tune against fresh signatures.

Next on Stromberg's list: an open-source VirusTotal.

Listen, or read the transcript: [Atomdrift malware scanner with Thomas Strömberg](https://opensourcesecurity.io/2026/2026-11-thomas-atomdrift/)

PS - Tomorrow is our big day.
