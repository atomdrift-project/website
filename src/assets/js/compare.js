(() => {
  const root = document.getElementById("compare-scoreboard");
  const data = JSON.parse(document.getElementById("compare-chart-data").textContent);
  const date = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  const percent = (value) => value == null ? "—" : (100 * value).toFixed(1) + "%";

  const ecosystem = root.querySelector("#compare-ecosystem");
  if (ecosystem) {
    const table = root.querySelector(".scores tbody");
    const templates = new Map(Array.from(root.querySelectorAll("template[data-cohort]"),
      (template) => [template.dataset.cohort, template]));
    ecosystem.addEventListener("change", () => {
      const template = templates.get(ecosystem.value);
      table.replaceChildren(...template.content.querySelector("tbody").cloneNode(true).childNodes);
    });
  }

  function mark(svg, tag, attributes, label) {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    if (label) element.textContent = label;
    svg.append(element);
    return element;
  }
  function graph(svg, height, draw) {
    const render = () => {
      const width = Math.round(svg.getBoundingClientRect().width);
      if (!width) return;
      svg.replaceChildren();
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      draw(width);
    };
    new ResizeObserver(render).observe(svg);
    render();
    return render;
  }
  function yTick(svg, left, right, y, label) {
    mark(svg, "line", { x1: left, y1: y, x2: right, y2: y, class: "grid" });
    mark(svg, "text", { x: left - 6, y: y + 4, "text-anchor": "end" }, label);
  }
  // Monotone cubic interpolation (Steffen's method, as in d3's curveMonotoneX):
  // the curve passes through every point without overshooting between them, so
  // flat stretches stay flat and rates never leave their axis. Points sharing an
  // x coordinate are joined by a straight line.
  function smooth(points) {
    const f = (n) => n.toFixed(1);
    const secant = points.slice(1).map(([x, y], i) => {
      const dx = x - points[i][0];
      return dx ? (y - points[i][1]) / dx : NaN;
    });
    const tangent = points.map((_, i) => {
      const a = secant[i - 1], b = secant[i];
      if (!Number.isFinite(a)) return Number.isFinite(b) ? b : 0;
      if (!Number.isFinite(b)) return a;
      const h0 = points[i][0] - points[i - 1][0], h1 = points[i + 1][0] - points[i][0];
      const p = (a * h1 + b * h0) / (h0 + h1);
      return (Math.sign(a) + Math.sign(b)) * Math.min(Math.abs(a), Math.abs(b), Math.abs(p) / 2);
    });
    let d = `M${f(points[0][0])},${f(points[0][1])}`;
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1], [x1, y1] = points[i], h = (x1 - x0) / 3;
      d += h ? `C${f(x0 + h)},${f(y0 + tangent[i - 1] * h)} ${f(x1 - h)},${f(y1 - tangent[i] * h)} ${f(x1)},${f(y1)}`
        : `L${f(x1)},${f(y1)}`;
    }
    return d;
  }

  const trend = root.querySelector(".trend-plot");
  if (trend) {
    const peer = root.querySelector("#compare-peer");
    const legend = root.querySelector(".peer-name");
    const own = ["ascan", "ascan-zero-day"].filter((key) => data.labels[key]);
    const drawTrend = graph(trend, 200, (width) => {
      const left = 38, right = width - 8, top = 10, bottom = 172;
      const x = (at) => left + (at - data.start) * (right - left) / (data.end - data.start);
      const y = (value) => bottom - value * (bottom - top);
      const peerName = data.labels[peer.value];
      legend.textContent = peerName;
      trend.setAttribute("aria-label", `Detection rate history for ${own.map((key) => data.labels[key]).join(", ")} and ${peerName}`);
      for (const value of [0, .25, .5, .75, 1]) yTick(trend, left, right, y(value), 100 * value + "%");
      const count = Math.max(2, Math.min(6, Math.floor((right - left) / 110)));
      for (let i = 0; i < count; i++) {
        const at = data.start + (data.end - data.start) * i / (count - 1);
        const anchor = i === 0 ? "start" : i === count - 1 ? "end" : "middle";
        mark(trend, "text", { x: x(at), y: bottom + 19, "text-anchor": anchor }, date.format(at));
      }
      // The peer is drawn first so Atomdrift's own lines sit on top of it.
      const engines = [[peer.value, "peer"], ...own.toReversed().map((key) => [key, key])];
      for (const [engine, style] of engines) {
        // A run without a result for this engine breaks the line rather than bridging it.
        const segments = [[]];
        for (const run of data.runs) {
          const value = run.values[engine];
          if (value != null) segments.at(-1).push([x(run.at), y(value)]);
          else if (segments.at(-1).length) segments.push([]);
        }
        for (const points of segments.filter((points) => points.length)) {
          mark(trend, "path", { d: smooth(points), class: `series ${style}` });
        }
        const last = segments.findLast((points) => points.length)?.at(-1);
        if (last) mark(trend, "circle", { cx: last[0], cy: last[1], r: 3, class: `end ${style}` });
      }
      // Hovering a run reveals a guide line and its value on every line.
      for (const [index, run] of data.runs.entries()) {
        const previous = data.runs[index - 1], next = data.runs[index + 1];
        const a = previous ? x((previous.at + run.at) / 2) : left;
        const b = next ? x((next.at + run.at) / 2) : right;
        const hit = mark(trend, "g", { class: "hit" });
        mark(hit, "rect", { x: a, y: top, width: b - a, height: bottom - top });
        mark(hit, "line", { x1: x(run.at), y1: top, x2: x(run.at), y2: bottom, class: "cursor" });
        const rates = [];
        for (const [engine, style] of engines.toReversed()) {
          const value = run.values[engine];
          if (value == null) continue;
          mark(hit, "circle", { cx: x(run.at), cy: y(value), r: 4, class: `cursor ${style}` });
          rates.push(`${data.labels[engine]} ${percent(value)}`);
        }
        mark(hit, "title", {}, [`${date.format(run.at)} ${time.format(run.at)} UTC`, `${run.n} samples`, ...rates].join(" · "));
      }
    });
    peer.addEventListener("change", drawTrend);
  }

  const sensitivity = root.querySelector(".sensitivity-plot");
  if (sensitivity) {
    const series = Array.from(root.querySelectorAll(".sensitivity-control"), (control) => ({
      key: control.dataset.engine,
      points: data.sensitivity[control.dataset.engine],
      range: control.querySelector("input"),
      readout: control.querySelector("output"),
      endpoints: control.querySelectorAll(".sensitivity-ends span"),
    }));
    function setting(key, name) {
      // Atomdrift levels are stored as L0–L9; show the CLI flag (-0 to -9) the page tells readers to use.
      return key === "ascan" ? name.replace(/^L/, "-") : name.slice(1) + (name === "n≥1" ? " engine" : " engines");
    }
    const selected = (engine) => engine.points[Number(engine.range.value)];
    function readout(engine) {
      const point = selected(engine);
      const level = setting(engine.key, point.setting) + (point.default ? " (default)" : "");
      const text = `${level} · ${percent(point.detected / point.n)} detected · ${percent(point.fp / point.good)} false positives`;
      engine.readout.textContent = text;
      engine.range.setAttribute("aria-valuetext", text);
    }
    for (const engine of series) {
      engine.range.max = String(engine.points.length - 1);
      engine.range.value = String(Math.max(0, engine.points.findIndex((point) => point.default)));
      engine.endpoints[0].textContent = setting(engine.key, engine.points[0].setting);
      engine.endpoints[1].textContent = setting(engine.key, engine.points.at(-1).setting);
      readout(engine);
    }
    const drawSensitivity = graph(sensitivity, 252, (width) => {
      const left = 38, right = width - 16, top = 30, bottom = 205;
      const max = Math.max(0, ...series.flatMap((engine) => engine.points.map((p) => p.fp / p.good)));
      const tick = max > .05 ? Math.ceil(max * 20) / 100 : max > .025 ? .01 : .005;
      const steps = Math.max(1, Math.ceil(max / tick));
      const x = (value) => left + value * (right - left);
      const y = (value) => bottom - value / (steps * tick) * (bottom - top);
      mark(sensitivity, "text", { x: 0, y: 13 }, "False positives");
      mark(sensitivity, "text", { x: (left + right) / 2, y: 248, "text-anchor": "middle" }, "Malware marked hostile");
      for (let step = 0; step <= steps; step++) {
        const value = step * tick;
        yTick(sensitivity, left, right, y(value), Number((100 * value).toFixed(1)) + "%");
      }
      for (const value of [0, .25, .5, .75, 1]) {
        mark(sensitivity, "line", { x1: x(value), y1: top, x2: x(value), y2: bottom, class: "grid minor" });
        mark(sensitivity, "text", { x: x(value), y: bottom + 19, "text-anchor": "middle" }, 100 * value + "%");
      }
      const coordinates = (point) => [x(point.detected / point.n), y(point.fp / point.good)];
      function drawPoint(engine, point, active, label) {
        const [cx, cy] = coordinates(point);
        const size = active ? 6 : 3;
        const cls = `${engine.key} ${active ? "selected" : "point"}`;
        if (active) mark(sensitivity, "circle", { cx, cy, r: 12, class: `${engine.key} halo` });
        const node = engine.key === "ascan"
          ? mark(sensitivity, "circle", { cx, cy, r: size, class: cls })
          : mark(sensitivity, "rect", { x: cx - size, y: cy - size, width: size * 2, height: size * 2, rx: 1, class: cls });
        mark(node, "title", {}, `${data.labels[engine.key]} · ${label}`);
      }
      for (const engine of series) {
        // Settings that land on the same spot share a marker and a tooltip.
        const grouped = new Map();
        for (const point of engine.points) {
          const key = coordinates(point).join(",");
          if (!grouped.has(key)) grouped.set(key, []);
          grouped.get(key).push(point);
        }
        const points = [...grouped.values()];
        mark(sensitivity, "path", { d: smooth(points.map((group) => coordinates(group[0]))), class: `series ${engine.key}` });
        for (const group of points) {
          drawPoint(engine, group[0], false, group.map((p) => setting(engine.key, p.setting)).join(", "));
        }
      }
      for (const engine of series) drawPoint(engine, selected(engine), true, engine.readout.textContent);
    });
    for (const engine of series) engine.range.addEventListener("input", () => {
      readout(engine);
      drawSensitivity();
    });
  }
})();
