---
title: "38 years later, Atomdrift meets the Morris Worm"
date: 2026-12-28
summary: "Is it still a zero-day if it takes 38 years to be published?"
description: "On its first look at the Morris Worm’s newly published source code, atomscan spotted a reverse shell in seconds. No LLM required."
---

Is it still [zero-day malware](/compare/) if it takes 38 years to be published? 

For decades after Robert Tappan Morris unleashed the [granddaddy of Internet worms](https://www.fbi.gov/history/cases-and-criminals/morris-worm) in 1988, researchers had to make do with a decompiled copy. It took Sebastian Garcia [two years of detective work](https://www.stratosphereips.org/blog/2026/12/26/hunting-for-the-worm) to track down the [original source code](https://archive.org/details/morris_worm_source_code_release) - and it was just posted today! 

In contrast, it took [atomscan](/scan/) just seconds to detect it as hostile - no LLM or network connection required.

<figure class="scan-screenshot">
  <a href="/assets/images/atomscan-morris-worm.png" title="Open full-size screenshot"><img src="/assets/images/atomscan-morris-worm.png" alt="atomscan rates the Morris Worm archive Hostile 96% and highlights reverse shell behavior in l1.c. The scan took 4.9 seconds." width="800" height="386"></a>
</figure>

How did atomscan spot the payload in a worm it had never seen before? It read the C code in `l1.c` and put 1 + 1 together. The worm opened a network connection and gave whoever was on the other end a command shell. That’s **Reverse Shell 101**. Atomdrift Scan parses extracts behaviors equally from either source or binary form.

My favorite detail is that even [in its sleep](https://www.d.umn.edu/~pahp/readings/internet-worm-MIT-1989.pdf#page=24), the Morris Worm listened on TCP port 23357 for other copies of itself on the same machine. When two met, they flipped a virtual coin and the loser set a flag named `pleasequit`. By Garcia’s estimate, it took about 23 minutes to oblige.

What would a 2027 port of the Morris Worm would look like? I'd bet it'd be vibe-coded in [Zig](https://ziglang.org/). With any luck, we'd still detect it too out of the box.
