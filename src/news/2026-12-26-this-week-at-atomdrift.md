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

This attack was personally embarrassing, so I want to start here. A [backdoor in Debian's Anacron package](https://www.openwall.com/lists/oss-security/2026/12/24/12) was hiding in plain sight for over a year, and we didn't detect it — in fact, we trained on it as an example of a benign package!

TL;DR, this was a simple privesc backdoor hiding in the cron implementation used by [Ubuntu 26.10](https://ubuntu.com/security/notices/USN-9926-1), Debian testing, and Kali Linux. If the correct file existed in `/tmp`, it'd run it as root. The lack of obvious obfuscation or credential gathering played a role, but so did our lack of support for parsing [`.patch` files](https://salsa.debian.org/debian/anacron/-/commit/2ae4c0027845700e4ac8a9031c1804a0b318c8eb) (how the backdoor was distributed in source). We've since landed support for unified diff parsing. Our offline rules flagged the backdoor 14h51m after Google's disclosure email and blocked it after 25h37m.

We've been demoing differential analysis for months via the [isomer PoC](/isomer/), but this attack kicked the effort into high gear. Expect to see it land in the next release.

<strong class="sample-label">Examples:</strong> [Debian source package](https://sha256.is/file/376c5b2852a8791eef9bfaa893c670925ea8e857e538046f1dc0fc58defe5c34), [Ubuntu package](https://sha256.is/file/9c9892bd309f019c9146dfda9fedb0952c26981ddc6df718d1220ef6d6a6cad8)

### Eclipse Temurin — Enterprise Java pwned

With [over a billion downloads and Docker pulls](https://adoptium.net/), Eclipse Temurin is a widely deployed enterprise Java runtime. Attackers compromised the `eclipse-temurin-bot` GitHub account and [pushed malicious GitHub Actions workflows](https://github.com/adoptium/installer/commit/d72c3152033bfdc5ac60dd4e6406a6ceeff79dc5) to expose further CI/CD credentials. They even [changed the Linux x64 JDK 17 download link](https://github.com/adoptium/marketplace-data/commit/04da77a6724704f9558889340dc55a3bd1d74e36) to point at `93ymtz.dnslog[.]cn` for 4 minutes. The JDK itself was unchanged.

In replay, [Atomdrift Scan](/scan/) blocked [one of the installer workflows](https://github.com/adoptium/installer/commit/74ab97315c9d41113b0db4100d608d3365bd1c9f) with rules we had **33h50m before [SafeDep's report](https://github.com/adoptium/infrastructure/issues/4634)**. We missed the [Azure workflow](https://github.com/adoptium/infrastructure/commit/c4876e1cc2c680be74c7165f2bbb18308f851e44) they reported first.

<strong class="sample-label">Examples:</strong> [GitHub Actions workflow](https://sha256.is/file/ed64e4bfa915b79deb75e7007205f3ef9c2acb8728b0d15b8a1bf70154fac00b), [Signed download manifest](https://sha256.is/file/9347a6fa77bc4a6f17b6ca474a76043c3d0366368e132b60d43defcf9ec18222)

### AdalFlow — Not another AI framework compromise :(

AI frameworks continue to be popular targets for attackers. Is it because of poor security practices, poor code review, or just because their users are so careless about credential security? We'll never know here at Atomdrift.

[AdalFlow](https://github.com/SylphAI-Inc/AdalFlow) (~7,700 monthly downloads) shipped [nine compromised releases on PyPI](https://www.stepsecurity.io/blog/adalflow-pypi-supply-chain-attack). Importing any of them installed a credential stealer. Our first hostile rule match on 1.1.5 dates back to **62h57m before [StepSecurity's report](https://github.com/SylphAI-Inc/AdalFlow/issues/532)**. In replay, we could block 1.1.5 at least 14 hours before the report and all nine wheels by the next morning.

<strong class="sample-label">Examples:</strong> [AdalFlow 1.1.5 wheel](https://sha256.is/file/d6f8f40b74b74a3a1f79d7e69b073b9a7b93ba6992654eb495be37b8ca623459), [The credential stealer](https://sha256.is/file/f22605519aeca2d729e259a4683cde6e619f48acc2cd79f557362b1a181affaa)

### QuickFetch — Credit card skimming via 3rd-party JavaScript

You know how you have to track your list of subprocessors for compliance reasons? Well, here's why it matters. [QuickFetch](https://sansec.io/research/quickfetch-supply-chain-attacks) hit a number of 3rd-party JavaScript vendors, including [UserWay](https://www.reflectiz.com/blog/userway-widget-compromised-webrtc-skimmer/), [ArrowPOS](https://www.reflectiz.com/blog/arrowpos-supply-chain-skimmer/), Clarip, OneLink, NextBee, Queue-Fair, and SkyGlue. Their skimmers reached sites like Barnes & Noble, Musician's Friend, and DigiCert. Some 300,000 sites use UserWay alone.

Our first suspicious findings on the UserWay and ArrowPOS samples came December 23, **a day after Sansec's roundup**. Neither sample triggered an offline block. [OpenHash](https://sha256.is/) now flags UserWay's widget as hostile based on three threat feeds.

<strong class="sample-label">Examples:</strong> [UserWay widget](https://sha256.is/file/29dc89246a8c1037735d668a982816f4ca3524a5d24f73faa187ff5d0c610c5a), [ArrowPOS ordering bundle](https://sha256.is/file/1ba5b0ecd68107f0f82a99b6682e4ff20a2a39977111c587988395b618288860)

## What's Up at Atomdrift?

We've been cooking with gas this week!

- **Patch file parsing** — [Atomdrift Scan](/scan/) v3.4 adds support for unified diff files. This, uncoincidentally, is the format the Anacron attack used to distribute its source code.
- **[Kubernetes support](/scan/kubernetes/)** — Thanks to some help from our friends at Chainguard, we now distribute [container images](/scan/containers/) for Atomdrift Scan, optimized for air-gapped clusters. We publish new open-source images every day and new images for our [Zero-Day Feed](/compare/#zero-day-feed-note) users every 15 minutes.
- **Holy Optimization, Batman!** Users said v3 took up too many resources, and we listened. v3.4 is now 20× faster for offline scanning and requires 45% less memory.
- **21,500 more [rules](https://github.com/atomdrift-project/traits)!** Specific areas of investment include detection for pull requests that steal CI secrets, counterfeit LLM models, PyPI credential collectors, and fake agent skills that distribute infostealers.
- **[Hood](/hood/)**, our open-source developer firewall, recently graduated to stable after months of simmering in our repos. The latest release includes malware detection for Debian APT users.
- **Better Atom feeds** — After learning how you were using the [OpenHash Atom feeds](https://sha256.is/api), we've tuned them for threat intelligence pipelines. [Let us know how we did!](/support/)

## What's next?

- Differential analysis is landing via `scan drift`. Let us know if you're interested in being a [design partner](/isomer/#design-partners).
- Our 2027 Attack Predictions
