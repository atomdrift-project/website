// /compare/scores.json: the compare page's figures, for other sites to quote.
// atomdrift.com's plans pages read it in the browser, so their numbers follow
// every gauntlet cycle without that site being rebuilt.
//
// Every figure is the one the compare page prints, taken from scoreboard.js
// rather than recomputed, so the two sites cannot disagree. "detected" is
// hostile or suspicious, as the page's bars count it; rates are percentages at
// full precision, and rounding is the reader's call. Engines come ranked as the
// page ranks them, hidden providers left out.
module.exports = class {
  data() {
    return { permalink: "/compare/scores.json", eleventyExcludeFromCollections: true };
  }

  render({ battle, providers, scoreboard }) {
    const { all } = scoreboard;
    return JSON.stringify({
      generated_at: battle.generated_at,
      window: battle.window || null,
      malware: all.bad,
      known_good: all.good,
      median_hours: battle.malware_age?.median_hours ?? null,
      registries: providers.ascan?.registries?.length ?? 0,
      engines: all.rows.map((row) => ({
        key: row.key,
        name: row.name,
        detected: row.hostile + row.suspicious,
        false_positive: row.falsePositive,
      })),
    }, null, 2) + "\n";
  }
};
