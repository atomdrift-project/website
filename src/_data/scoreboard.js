const battle = require("./battle.json");
const history = require("./history.json");
const providers = require("./providers.json");
const latency = require("./latency.json");

const day = 24 * 60 * 60 * 1000;
const historyDays = 30; // the trend spans longer than the scoreboard's window

// scored counts the samples an engine returned any verdict on. It falls short of
// the cohort only for an engine added inside the window (it was not run on the
// older samples), which is scored on the samples it saw rather than charged a
// miss for runs it was never part of.
const scored = (row) => ["hostile", "suspicious", "benign", "nodata", "errored", "unsupported"]
  .reduce((n, tier) => n + (row[tier] || 0), 0);

// Milliseconds as a reader would say them: 340 ms, 4.2 s, 3m 10s.
function duration(ms) {
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)} s`;
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
}

// Nearest-rank 90th percentile: the smallest value at least 90% of them do not exceed.
function p90(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(0.9 * sorted.length) - 1];
}

// API latency, from hand-run measurements in latency.json: one horizontal bar
// per service for each call, scaled to the slower of the two so the gap reads
// at a glance.
function apiLatency(measured, names) {
  const services = [["atomdrift", "ascan"], ["virustotal", "virustotal"]];
  const calls = [["lookup", "Lookups that return a file"], ["upload", "Uploads, until the verdict"]];
  return calls.map(([call, title]) => {
    const found = services.map(([service, key]) => ({ key, name: names[key] || service,
      ms: measured[call]?.[service] || [] })).filter((row) => row.ms.length);
    const max = Math.max(...found.map((row) => p90(row.ms)), 1);
    const rows = found.map((row) => ({ key: row.key, name: row.name, n: row.ms.length,
      p90: duration(p90(row.ms)), width: 100 * p90(row.ms) / max }));
    return { call, title, rows };
  }).filter((chart) => chart.rows.length);
}

module.exports = function () {
  const labels = Object.fromEntries(Object.entries(providers)
    .filter(([, provider]) => !provider.hidden)
    .map(([key, provider]) => [key, provider.name]));
  const total = (rows) => rows[0]?.supported || 0;
  function cohort(detection, falsePositives, bad, good) {
    const knownGood = new Map(falsePositives.map((row) => [row.scanner, row]));
    const rows = detection.filter((row) => Object.hasOwn(labels, row.scanner))
      .map((row) => {
        const fp = knownGood.get(row.scanner);
        const of = Math.min(scored(row), bad) || bad;
        const goodOf = fp ? Math.min(scored(fp), good) || good : good;
        const breakdown = [[row.hostile, "hostile"], [row.suspicious, "suspicious"], [row.unsupported, "out of scope"],
          [row.nodata, "no record"], [row.errored, "errors"]].filter(([n]) => n).map(([n, label]) => n + " " + label);
        if (of < bad) breakdown.unshift(`newest ${of} of ${bad} samples`);
        return {
          key: row.scanner,
          name: labels[row.scanner],
          hostile: 100 * row.hostile / of,
          suspicious: 100 * row.suspicious / of,
          errors: 100 * (row.errored || 0) / of,
          breakdown: breakdown.join(" · "),
          falsePositive: goodOf ? 100 * (fp?.hostile ?? 0) / goodOf : 0,
        };
      }).sort((a, b) => (b.hostile + b.suspicious) - (a.hostile + a.suspicious)
        || b.hostile - a.hostile || a.name.localeCompare(b.name));
    return { bad, good, rows };
  }
  const detection = battle.detection;
  const falsePositives = battle.false_positive;
  const all = cohort(detection.leaderboard, falsePositives.leaderboard, detection.sample_count, falsePositives.sample_count);
  const ecosystems = Object.entries(detection.by_ecosystem || {}).map(([name, rows]) => {
    const good = falsePositives.by_ecosystem?.[name] || [];
    return { name, ...cohort(rows, good, total(rows), total(good)) };
  }).sort((a, b) => b.bad - a.bad || a.name.localeCompare(b.name));

  const end = Date.parse(battle.window?.to || battle.generated_at);
  const days = battle.window?.days || 0;

  // The trend reads history.json, one point per run, so it can reach further back
  // than the samples battle.json pools. "detected" is hostile or suspicious, the
  // measure the bars use.
  const runs = history.filter((point) => point.detected)
    .map((point) => ({
      at: Date.parse(point.at),
      n: point.bad,
      values: Object.fromEntries(Object.entries(point.detected).filter(([key]) => Object.hasOwn(labels, key))),
    }))
    .filter((run) => Number.isFinite(run.at))
    .sort((a, b) => a.at - b.at);
  const historyEnd = runs.at(-1)?.at ?? end;
  const historyStart = historyEnd - historyDays * day;
  const recent = runs.filter((run) => run.at >= historyStart);
  const sensitivity = {};
  for (const key of ["ascan", "virustotal"]) {
    sensitivity[key] = (battle.operating_points || [])
      .filter((p) => p.scanner === key && p.cohort_n > 0 && p.fp_cohort_n > 0)
      .map((p) => ({ setting: p.setting, default: !!p.default, n: p.cohort_n, detected: p.detected,
        good: p.fp_cohort_n, fp: p.false_positives }));
  }
  const dateOptions = { month: "short", day: "numeric", timeZone: "UTC" };
  const period = new Intl.DateTimeFormat("en-US", { ...dateOptions, year: "numeric" });
  const dateFrom = battle.window?.from ? Date.parse(battle.window.from) : end;
  return {
    all, ecosystems, days, historyDays,
    dateRange: period.formatRange(dateFrom, end),
    meanAge: battle.malware_age?.mean_hours,
    latency: apiLatency(latency, labels),
    latencyMeasured: latency.measured,
    chart: { labels, runs: recent, sensitivity, start: historyStart, end: historyEnd },
  };
};
