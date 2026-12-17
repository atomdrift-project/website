---
title: "This week at Atomdrift!"
date: 2026-12-17
summary: "Processing 1.8T of new content and 3.4M HTTP requests a day, Atomdrift Scan v3.0.0 GA, the OpenHash (sha256.is) launch, a 95% reduction in ML false positives, a new appeals system, 12,000 new rules, and a 30+ platform honeypot feed."
description: "Processing 1.8T of new content and 3.4M HTTP requests a day, Atomdrift Scan v3.0.0 GA, the OpenHash (sha256.is) launch, a 95% reduction in ML false positives, a new appeals system, 12,000 new rules, and a 30+ platform honeypot feed."
---

<aside class="listening-inlet" aria-label="Listening to this week">
  <img src="/assets/images/rust-in-peace.jpg" alt="Megadeth — Rust in Peace album cover" width="316" height="316" loading="lazy" data-no-thumb>
  <div class="listening-inlet-meta">
    <span class="listening-inlet-eyebrow">
      <svg class="listening-inlet-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
        <path d="M6 12.5V3.75l7-1.5v8.75"/>
        <circle cx="4.25" cy="12.5" r="1.75"/>
        <circle cx="11.25" cy="11" r="1.75"/>
      </svg>
      Listening to this week
    </span>
    <strong class="listening-inlet-album">Rust in Peace</strong>
    <span class="listening-inlet-artist">Megadeth <span class="listening-inlet-year">&middot; 1990</span></span>
  </div>
</aside>

This was a bonkers week for us at the Atomdrift Project; the biggest week since the inception of the project. We've hit the semi-big-time: we're processing 1.8T of new content and handling 3.4M HTTP requests a day, and now have a [shiny new release](/news/2026-12-16-scan-v3/) under our belt.

Now that we can breathe again, let's reflect:

## Atomdrift Scan v3.0.0 GA

After months of development, we shipped [Atomdrift Scan](/scan/) v3. The biggest improvements that aren't mentioned elsewhere in this update are:

- Integration with [OpenHash](https://sha256.is/); our new threat intelligence system
- 4&times; faster binary analysis thanks to our new [native Rust implementation](https://github.com/atomdrift-project/binform)
- Signature tamper detection for PE, macOS, APK, XPI, CRX3

## OpenHash launch!

We've long had a "labs" site that allowed you to examine samples and verdicts; but this last week we've finally decided to make it a first-class citizen and not a toy: [https://sha256.is/](https://sha256.is/)

Content is now filtered by confidence levels so you don't have to filter through undecided edge cases. We've also begun tagging which items we found ahead of any other threat feed with `[1st]`, so you can see just how far ahead of the competition we are. We have big plans here for 2027.

## 95% reduction in false positives

After training so hard to improve [recall](/compare/), we shifted [Azoth's](/azoth/) reinforcement learning system to focus on continuously lowering the false-positive rate. It's worked too — since December 6th, our ML false-positive rate has been reduced by 95%, down to a measly 0.000576%.

We aren't stopping there either. With our consensus-based verdict approach, the actual observed rate in the wild is even lower!

## New Appeals System

False-positives got you down? We now have two ways to fix them:

- **Interactive:** Visit [`https://sha256.is/<hash>`](https://sha256.is/) &rarr; click "Rescan" &rarr; "Report False Positive"
- **API:** See [`https://api.atomdrift.org/#appeal`](https://api.atomdrift.org/#appeal)

Appeals are triaged by a bot within 15 minutes; as well as a human eventually.

## More Static Reverse-Engineering & Unpacking

This past week we added [Go garble](https://github.com/burrowers/garble) recovery, MIPS, RISC-V, and ARM OABI syscalls, [pickle](https://docs.python.org/3/library/pickle.html) emulation, plus [GGUF](https://github.com/ggml-org/ggml/blob/master/docs/gguf.md), [Inno Setup](https://jrsoftware.org/isinfo.php), and better `.lnk` extraction.

## 12,000 more rules!

The supply-chain was busy this week. Major areas of investment for rule development were:

- Supply-chain worms & trojanized IDE extensions
- IIS / ASP&#46;NET webshells and exploits ([NemesIIS](https://nvd.nist.gov/vuln/detail/CVE-2026-142748))
- Blockchain and smart-contract C2
- MFA relays and lures
- Crypters, repeating-XOR payloads, and in-memory loaders
- Ransomware Lockers & Miners
- AI agent, [MCP](https://modelcontextprotocol.io/) & GGUF poisoning
- GitHub Actions Attacks ([Redis](https://redis.io/blog/security-incident-update-on-redis-development-systems-and-software-releases))
- Linux kTLS Exploits ([DirtyWrap](https://www.openwall.com/lists/oss-security/2026/12/16/1))

All of these [rules](https://github.com/atomdrift-project/traits) run [offline](/scan/) or [online](https://api.atomdrift.org/) — take your pick!

## Honeypot Data Feed

We haven't announced this anywhere yet, but we've begun hosting honeypots emulating 30+ platforms as a data collection source within Atomdrift. It's already allowed us to collect and analyze 20,000 new samples (such as new NemesIIS variations), most of which had not yet been published to any threat feeds.
