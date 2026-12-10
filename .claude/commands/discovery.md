Write a new malware-discovery article for the Atomdrift site from the sample at: $1

$1 is a path to a package/binary sample (often an npm `.tgz` or PyPI `.whl`). If no path is given, ask for one.

## 1. Analyze the sample (gather facts, never guess)

- Find every version/sample first — they may live in separate directories: `find <corpus-root> -name '<pkg>-*.tgz'` (or `*.whl`). Don't rely on the one directory you were handed.
- Extract and read every shipped file (source, README, manifest). Quote operator-language artifacts (Russian comments, internal labels, bragging READMEs) **verbatim** — never translate or editorialize them.
- Run cleave on every independently-analyzable artifact (the shipped tarball AND any decrypted/fetched stage written to disk):
  - Human view: `cleave analyze <dir-or-file>` (decompress archives first — cleave won't read inside a `.tgz`).
  - For trait IDs + sort keys: `cleave --format=json analyze <file>` → iterate `fs[].ts[]`, each trait has `i` (id), `l` (criticality: 5=hostile, 4=suspicious, 3=notable), `c` (confidence 0–1). Aggregate by parent path (strip the `::local-id` suffix), taking max `l`/`c`.
- Compute SHA-256 for the tarball and each notable file (`shasum -a 256`). State per-file, per-version provenance explicitly; verify byte-identical claims with sha256/diff, don't assume. Flag orphan files (shipped but imported by nothing) as opsec leakage, distinct from the payload.
- Verdict gate: hostile = ≥3 hostile traits (ideally across subdirs); suspicious = ≥2 suspicious; benign = ≤1 suspicious.

## 2. Write the article → `src/discoveries/YYYY-MM-DD-<pkg>-<slug>.md`

Frontmatter: `title`, `date`, `summary`, `packageName`, `ecosystem`. (Use today's date; convert any relative dates to absolute.)

### Voice
Fun, readable, informative — no bullshit. Evidentiary but not dry; enjoyable for someone who already knows the domain. State what is **observed**, not what it "might" do — concrete strings, paths, hashes, offsets, not adjectives. Lean into dry, punchy, slightly-anthropomorphic humor ("npm does the fetching, npm does the detonating") — but the jokes ride on accurate facts; never invent a detail to land a bit. One earned interpretive sentence per stage is fine; more reads as inflation. Voice target: between Wietse Venema (precise, understated) and KrebsOnSecurity (narrative, stakes-first).

**Never** write the cleave-version / "read statically / detonated safely in a VM" boilerplate. Start on the finding.

### Title — HARD CAP ≤10 words (count `pkgname:` too)
Short, punchy, funny, meme-worthy. Land a joke or reversal; push mechanism detail into the body/summary. Format that works: `pkgname: <Funny Coinage> — <precise plain-English mechanism>`. If you coin a phrase, echo it in the body (ideally the closing payoff) so it doesn't dangle. The plain-English half MUST match the body exactly.

### Summary (frontmatter `summary:`) — ONE sentence, ≤40 words
The listing/feed hook; renders on the `/discoveries/` card and RSS, NOT in the body — must stand alone. Reveal something the title does NOT (a mechanism, twist, or kicker), tantalizing AND informative, slightly irreverent, zero bullshit. No backticks, no hashes. Where possible, position the sample against the rest of the corpus so each card reads as distinct.

### Prose budget — WHOLE-ARTICLE cap on a diminishing scale by stage count
Counts EVERYTHING that is prose (intro + every stage section + closing). Tables, code blocks, image alt text, and verb-less captions do NOT count.

| Stages | Max prose sentences |
| --- | --- |
| 1 | 7 |
| 2 | 12 |
| 3 | 15 |
| 4 | 16 |

(5+: ~+1 per extra stage.) Deeper chains lean HARDER on tables/code, prose stays lean narrative. If over budget, cut the weakest sentence or move it into a table cell.

### Structure follows the payload — don't force stages
Use `## Stage 1 / Stage 2 …` only for a genuine multi-stage chain (fetch → eval → drop → run), where each stage is an independently cleave-able artifact (run cleave on each, give each its own trait rows). A loader that just downloads a runtime folds into the stage it serves. A single-file linear payload is ONE section titled by what it does — splitting it inflates a trivial sample.

### Backticks / code
- **One** `` `code fragment` `` per sentence, max. More → push into a table (rows sharing a kind) or a list (parallel enumeration). Only exception: short natural pairings like "`X` imports `Y`".
- **≤4 backticked strings per paragraph**, on top of the per-sentence rule.
- Each stage carries a short representative code sample so prose doesn't narrate fragment-by-fragment: name the move in plain words, let the block prove it.
- Code blocks MUST use `<pre class="lang-js">…</pre>` to colorize (the CSS only styles `pre.lang-js .tok-*`; wrap even non-JS in it). Tokens: `tok-com tok-kw tok-str tok-fn tok-builtin tok-num tok-tmpl tok-tmpl-expr tok-punc`.

### Tables carry the density
- **Package metadata** table = ONLY fields literally uploaded to the registry (npm: `package.json` fields + publisher; PyPI: METADATA/WHEEL/entry_points fields). Raw values only — no parentheticals, no editorial, no derived rows ("Install vector", "Exfil", "First seen", …).
- **Traits observed** table: pick 3–6 highest-signal rows (never the full dump). Columns: severity dot, file, trait, evidence. Severity dot = `<span class="sev-dot hostile|suspicious|notable" title="…"></span>`. Trait IDs are the category path only (drop the `::local-id` suffix). **Sort rows by descending criticality × confidence** (`l × c` from cleave's JSON; in practice = criticality bucket desc, then confidence desc). Don't dress a heuristic/string-match hit up as confirmed capability — say so in the evidence cell.
- **Indicators** table = ONLY automation-matchable IOCs: SHA-256 sums, artifact filenames, network indicators (URLs/domains/IPs/webhooks). No editorial verdicts, and nothing that repeats a metadata-table row. Every full SHA-256 is a markdown link: `[<full-hash>](https://lab.atomdrift.org/file/<full-hash>)` (full hash in both text and URL). Other hash types aren't linked.
- Hashes appear ONLY in the Indicators table — never in prose or the summary.
- Every table needs a coherent subject (every row the same kind of thing). No grab-bag tables.

### Mask live secrets
If the sample contains a real, still-plausibly-valid secret (password, API key, private token, session cookie), mask it EVERYWHERE (summary, prose, code, Indicators) showing only a short non-recoverable prefix (`So•••••••`), and say in prose that you masked it. Keep hostnames, emails, usernames, and crypto wallet *addresses* verbatim — those are attribution IOCs, not secrets. A masked secret is NOT an Indicators row.

### Meme image (optional, common)
Opens the article right after frontmatter: `<img src="/assets/images/<pkg>-<slug>.jpg" alt="<states the joke + ties it to the finding>" style="width: 60%; height: auto;">`. The user usually supplies the image — ask for it (prefer the smaller file when offered). Alt text states the joke and the finding.

### Reproducing a long foreign document (e.g. an attacker's README)
Use the `<figure class="embed-doc">` treatment so it reads as clearly-someone-else's content: a top `<span class="embed-doc-src">` attribution and a closing `<span class="embed-doc-end">`. Write the inner content as HTML (markdown isn't reparsed inside a block-HTML element) and — critically — put **no blank lines anywhere inside the figure**, or markdown-it will split the block. Frame it with a lead-in that primes the wall ("reproduced in full because…") and bridge out of it in the next section so it doesn't jar.

### Zero bullshit / zero inflation
Security pros will check the hashes and re-run the analysis — one inflated claim costs more trust than ten cautious ones gain. No runtime evidence → say what was statically observed and stop. Don't pad trait tables with redundant rows.

## 3. Verify
Run `npx @11ty/eleventy` (or `npm run build`) and confirm the article builds with no errors and any `<figure class="embed-doc">` / raw-HTML block survived intact (grep the rendered `_site/.../index.html`). Then re-count total prose sentences against the diminishing scale, and reread title + summary + body to confirm every named actor/payload/technique matches the body exactly.

After writing, give a 2-sentence verdict: how you reached it, and — if malicious — whether it's novel enough to merit the article.
