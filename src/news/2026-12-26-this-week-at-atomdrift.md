---
title: "This week at Atomdrift — Christmas edition"
date: 2026-12-26
summary: "Supply-chain shenanigans with Anacron, Eclipse Temurin, AdalFlow, and QuickFetch, plus a new high on our zero-day benchmark."
description: "This week at Atomdrift, we hit 97.8% on our zero-day benchmark, added unified diff parsing and Kubernetes support, and shipped 21,500 more rules."
---

<aside class="listening-inlet" aria-label="Listening to this week">
  <img src="/assets/images/my-arms-your-hearse.jpg" alt="Opeth — My Arms, Your Hearse album cover" width="316" height="316" loading="lazy" data-no-thumb>
  <div class="listening-inlet-meta">
    <span class="listening-inlet-eyebrow">
      <svg class="listening-inlet-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
        <path d="M6 12.5V3.75l7-1.5v8.75"/>
        <circle cx="4.25" cy="12.5" r="1.75"/>
        <circle cx="11.25" cy="11" r="1.75"/>
      </svg>
      Listening to this week
    </span>
    <strong class="listening-inlet-album">My Arms, Your Hearse</strong>
    <span class="listening-inlet-artist">Opeth <span class="listening-inlet-year">&middot; 1998</span></span>
  </div>
</aside>

We knew Christmas would be a wild week this year, but not quite like this! We took it easy over the holidays, but still detected over [1,500 supply-chain attacks](https://sha256.is/fallout) — mostly the usual typosquatting junk, but also some particularly wild ones. **On Christmas Eve, we also hit a new high in our [zero-day benchmark](/compare/), catching 97.8% of samples with 0% false positives.**

## This week in Supply-Chain Shenanigans

### Anacron — Playing the Long Game

This attack was personally embarrassing, so I want to start here. A [backdoor in Debian packages](https://www.openwall.com/lists/oss-security/2026/12/24/12) was hiding in plain sight for over a year, and we didn't detect it — in fact, we trained on it as an example of a benign package!

TL;DR, this was a simple privesc backdoor hiding in the cron implementation used by Ubuntu 26.10, Debian testing, and Kali Linux. If the correct file existed in `/tmp`, it'd run it as root. The lack of obvious obfuscation or credential gathering played a role, but so did our lack of support for parsing [`.patch` files](https://salsa.debian.org/debian/anacron/-/commit/2ae4c0027845700e4ac8a9031c1804a0b318c8eb) (how the backdoor was distributed in source). We've since landed support for unified diff parsing and added offline detections for this attack.

We've been demoing differential analysis capabilities for months via [isomer](https://github.com/atomdrift-project/isomer), but this attack has caused us to kick the effort into high gear, so expect to see it land in the next release.

<strong class="sample-label">Examples:</strong> [Debian source package](https://sha256.is/file/376c5b2852a8791eef9bfaa893c670925ea8e857e538046f1dc0fc58defe5c34), [Ubuntu package](https://sha256.is/file/9c9892bd309f019c9146dfda9fedb0952c26981ddc6df718d1220ef6d6a6cad8)

### Eclipse Temurin — Enterprise Java pwned

With over a billion downloads and Docker pulls, Eclipse Temurin is a widely deployed Java runtime used across the enterprise. Attackers compromised the GitHub account for their bot (`eclipse-temurin-bot`) and pushed malicious [GitHub Actions workflows](https://github.com/adoptium/installer/commit/d72c3152033bfdc5ac60dd4e6406a6ceeff79dc5) to expose further CI/CD credentials. They even redirected the [JDK 17 download link](https://github.com/adoptium/marketplace-data/commit/04da77a6724704f9558889340dc55a3bd1d74e36) for Linux x64 to `93ymtz.dnslog[.]cn` for 4 minutes.

Atomdrift Scan had the rules to block one of the malicious workflows 33h50m before disclosure.

<strong class="sample-label">Examples:</strong> [GitHub Actions workflow](https://sha256.is/file/ed64e4bfa915b79deb75e7007205f3ef9c2acb8728b0d15b8a1bf70154fac00b), [Signed download manifest](https://sha256.is/file/9347a6fa77bc4a6f17b6ca474a76043c3d0366368e132b60d43defcf9ec18222)

### AdalFlow — Not another AI framework compromise :(

AI frameworks continue to be popular targets for attackers. Is it because of their poor security practices, poor code review oversight, or just because their users are so careless about credential security? We'll never know here at Atomdrift, but we still have both of their backs.

Our rules caught the attack 62h57m before the the compromise was reported anywhere.

<strong class="sample-label">Examples:</strong> [AdalFlow 1.1.5 wheel](https://sha256.is/file/d6f8f40b74b74a3a1f79d7e69b073b9a7b93ba6992654eb495be37b8ca623459), [The credential stealer](https://sha256.is/file/f22605519aeca2d729e259a4683cde6e619f48acc2cd79f557362b1a181affaa)

### QuickFetch — Credit card skimming via 3rd-party JavaScript

You know how you have to track your list of subprocessors for compliance reasons? Well, here's why it matters. Attackers hit a number of 3rd-party JavaScript vendors like [UserWay](https://www.reflectiz.com/blog/userway-widget-compromised-webrtc-skimmer/), ArrowPOS, Clarip, OneLink, NextBee, Queue-Fair, and SkyGlue — and had their credit card skimmers distributed across sites like Barnes & Noble, Musician's Friend, and DigiCert. Some 300,000 sites use UserWay alone.

While I'd love to say we nailed this attack ahead of time, our rules didn't flag them until a day after [Sansec's QuickFetch report](https://sansec.io/research/quickfetch-supply-chain-attacks).

<strong class="sample-label">Examples:</strong> [UserWay widget](https://sha256.is/file/29dc89246a8c1037735d668a982816f4ca3524a5d24f73faa187ff5d0c610c5a), [ArrowPOS ordering bundle](https://sha256.is/file/1ba5b0ecd68107f0f82a99b6682e4ff20a2a39977111c587988395b618288860)

## What's Up at Atomdrift?

We've been cooking with gas this week!

- **[Kubernetes support](/scan/kubernetes/)** — Thanks to some help from our friends at Chainguard, we're now Kubernetes compatible! We publish new open-source airgap-friendly images every day and new images for our Zero-Day Feed users every 15 minutes.
- **Holy Optimization, Batman!** Users said v3 took up too many resources, and we listened. v3.4 is now 20× faster for offline scanning and requires 45% less memory.
- **21,500 more rules!** Specific areas of investment include detection for pull requests that steal CI secrets, counterfeit LLM models, PyPI credential collectors, and fake agent skills that distribute infostealers.
- **[Hood](/hood/)**, our under-the-radar open-source developer firewall, recently graduated to stable after months of simmering in our repos. The latest release includes malware detection for Debian APT users.
- **Patch file parsing** — Atomdrift Scan v3.4 adds support for unified diff files. This, uncoincidentally, is the format the Anacron attack used to distribute its source code.
- **Better Atom feeds** — After learning how you were using the OpenHash Atom feeds, we've tuned them for threat intelligence pipelines. Let us know how we did!

## What's next?

- Differential analysis is landing via `scan drift`. Let us know if you're interested in being a [design partner](/isomer/#design-partners).
- Our 2027 Attack Predictions
