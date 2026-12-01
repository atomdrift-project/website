---
title: "Atomdrift on the Open Source Security podcast"
date: 2026-11-30
summary: "Seven takeaways on why scanners keep missing supply-chain attacks"
---

Sendmail, OpenSSH, tcpdump, XZ Utils: each shipped a backdoor, and each was caught by a curious engineer. "None of these attacks were discovered by a malware scanner," Atomdrift founder Thomas Stromberg told Josh Bressers of the [Open Source Security](https://opensourcesecurity.io/2026/2026-11-thomas-atomdrift/) podcast. Seven takeaways from the interview:

- **The 3CX implant was never hidden.** Stromberg diffed the `strings` output of the trojanized library against a clean copy. The result was "plain as fucking day."
- **Nobody looks, because looking isn't the default.** "If it isn't the default, it will not ever be done." npm and GitHub have the resources to change that, he said, but "there is no incentive for them to do it."
- **One odd behavior is noise. The combination is the signal.** Each program behavior is an atom. Single atoms buried engineers in alerts, so Atomdrift hunts suspicious combinations: malecules.
- **Hand-written rules lost the race.** Supply-chain attacks went from "one or two" a week to "multiple a day." LLMs now maintain Atomdrift's ~175,000 rules, behind "tons and tons of guardrails."
- **A unified XGBoost model stalled at 40%. A LightGBM ensemble reached 95-97% on ELF.** Stromberg on the single model: "Clearly this sucks." Nobody would ship that, he said, "but ClamAV does": it caught 17.8% of zero-day samples in Atomdrift's [live benchmark](/compare/) this week. The fix was [Azoth](/azoth/), LightGBM models split by file type. Neural networks didn't work out.
- **It runs locally, on a Raspberry Pi.** No GPU, no cloud scanner: files are analyzed on your own CPU. Bloom filters ("a lossy collection of SHA-256 sums") skip known files without shipping the 275TB corpus. The LLM second opinion is optional.
- **Attackers go where scanners don't.** "Almost all Go malware is not actually written in Go. It is written in Lua." The free rules feed runs a couple of days behind, so attackers can't tune against fresh signatures.

Next: an open-source VirusTotal.

Listen, or read the transcript: [Atomdrift malware scanner with Thomas Strömberg](https://opensourcesecurity.io/2026/2026-11-thomas-atomdrift/)

PS - Tomorrow is our big day.
