---
title: "38 years later, Atomdrift meets the Morris Worm"
date: 2026-12-28
summary: "Is it still a zero-day if it takes 38 years to be published?"
description: "On its first look at the Morris Worm’s newly published source code, atomscan spotted a reverse shell in seconds. No LLM required."
---

Is it still [zero-day malware](/compare/) if it takes 38 years to be published?

It took Sebastian Garcia two years of detective work to track down the [Morris Worm’s original source code](https://archive.org/details/morris_worm_source_code_release). It took [atomscan](/scan/) seconds to flag it as hostile on its initial examination. No LLM or Internet connection required.

In [Hunting for the Worm](https://www.stratosphereips.org/blog/2026/12/26/hunting-for-the-worm), Garcia credits the worm with the first buffer overflow exploit seen in the wild. TIL!

How did Atomdrift Scan do it? First of all, it parses C code as well as binary files, decoding behaviors in either. It doesn't take a rocket scientist to put flag it when a socket and a shell are bound to the same file handle. Throw in a [dup2](https://www.man7.org/linux/man-pages/man2/dup.2.html) call, and that's Reverse Shell 101.

<figure class="scan-screenshot">
  <a href="/assets/images/atomscan-morris-worm.png" title="Open full-size screenshot"><img src="/assets/images/atomscan-morris-worm.png" alt="atomscan rates the Morris Worm archive Hostile 96% and highlights reverse shell behavior in l1.c. The scan took 4.9 seconds." width="1232" height="586"></a>
</figure>

One weird historical fact is how it discovered if another copy was running on the same machine. Even [in its sleep](https://www.d.umn.edu/~pahp/readings/internet-worm-MIT-1989.pdf#page=24), the worm listened on TCP port 23357. On execution, the worm would connect to that port on localhost, and if it connected, they'd negotiate a STONITH (shoot-the-other-node-in-the-head) protocol, where the loser set a `pleasequit` flag and died. 

In 2026, we use lock files or process tables instead. While I have no idea what was going on in Robert Morris's head; I do recall that sockets were well standardized, but code to navigate process tables was most definitely not back then.
