import { PENS, pathLength, mulberry32, fontStrokes } from "./helpers.js";
import {
  bounds,
  contourMap,
  guideBox,
  pointDistances,
  section,
  shift,
  splitEqual,
  trimEnds,
  weld,
  cutJumps,
  coverage,
} from "./study-geometry.js";
import { motionRanges } from "./motion-ranges.js";

// Optional experiments live on the node, outside the legacy parameter schema.
// Files without a study use the original compute function without a wrapper.
export const studies = {};
const amount = (label, value, min = 0, max = 100, step = 0.1) => ({ label, value, min, max, step });
const text = (label, value) => ({ label, value });
const xy = [amount("X · mm", 0, -200, 200), amount("Y · mm", 0, -200, 200)];
const threshold = amount("Minimum · mm", 0.4, 0, 30, 0.05);
const progress = amount("Progress · %", 50);
const len = (p) => pathLength(p.pts, p.closed);
const clamp = (t) => Math.max(0, Math.min(1, t));
const points = (paths) => paths.reduce((sum, q) => sum + q.pts.length, 0);
const inputTime = (ins, p) => (typeof ins[0] === "number" ? ins[0] : p.t);
const numbers = (s) =>
  s
    .split(/[ ,;]+/)
    .filter(Boolean)
    .map(Number);
function register(keys, label, fields, compute) {
  for (const key of keys.split(" ")) {
    if (studies[key] || !Object.hasOwn(motionRanges, key)) throw Error("Invalid study " + key);
    studies[key] = { label, fields, compute };
  }
}
function edit(keys, label, fields, fn) {
  register(keys, label, fields, (args) => {
    const result = args.run();
    const out = Array.isArray(result) ? result[0] : result;
    if (!out?.paths) return result;
    const updated = { ...out, paths: fn(out.paths, args) };
    return Array.isArray(result) ? [updated, ...result.slice(1)] : updated;
  });
}
export function runStudy(def, ins, p, ctx, node) {
  const spec = studies[def.key];
  const run = (params = p, inputs = ins, context = ctx) => def.compute(inputs, params, context, node);
  if (!spec || !node.study?.enabled) return run();
  if (
    ins.some(
      (v) =>
        v?.brushInk || v?.inkDecay || v?.needleJob || v?.paths?.some((q) => q.__service || q.__stop || q.__locked),
    )
  )
    throw Error("Run the study before service, routing locks and physical tool plans.");
  const values = spec.fields.map(({ value, min, max, step }, i) => {
    const raw = node.study.values?.[i];
    if (typeof value === "string") return typeof raw === "string" ? raw.slice(0, 500) : value;
    if (!Number.isFinite(raw)) return value;
    return Math.max(min, Math.min(max, step === 1 ? Math.round(raw) : raw));
  });
  const a = values[0],
    b = values[1],
    paths = ins[0]?.paths || [];
  const report = (msg) => ctx.report?.(msg);
  const t = (ctx.frameIdx || 0) / Math.max(1, (ctx.frameCount || 1) - 1);
  return spec.compute({ ins, p, ctx, node, run, a, b, values, paths, report, t, key: def.key });
}

register("adsr", "Curved release", [amount("Exponent", 2, 0.1, 8)], ({ ins, p, a, report, run }) => {
  const k = Math.max(1, p.a + p.d + p.r),
    r = p.r / k,
    u = clamp(inputTime(ins, p));
  report(
    "A / D / R · " +
      [p.a, p.d, p.r].map((x) => (x / k).toFixed(3)).join(" / ") +
      (p.a === 0 ? " · instant attack" : ""),
  );
  return r > 0 && u >= 1 - r ? p.min + (p.max - p.min) * p.s * ((1 - u) / r) ** a : run();
});
register(
  "arvo",
  "Named range",
  [text("Name & unit", "Angle °"), amount("At 0", 0, -10000, 10000), amount("At 1", 360, -10000, 10000)],
  ({ p, a, b, values, report }) => {
    const result = b + p.v * (values[2] - b);
    report(a + " · " + result.toFixed(3));
    return result;
  },
);
register("lfo", "Clock-locked cycles", [], ({ p, ctx, report, run }) => {
  const n = Math.max(1, ctx.frameCount);
  const at = (i) => run({ ...p, cycles: Math.max(1, Math.round(p.cycles)) }, [i / n]);
  report("Last to first Δ " + (at(0) - at(n - 1)).toFixed(4));
  return at(ctx.frameIdx || 0);
});
register(
  "satunnainen",
  "Hold until next pulse",
  [amount("Every N frames", 4, 1, 999, 1)],
  ({ p, ctx, a, run, report }) => {
    const event = Math.floor((ctx.frameIdx || 0) / a);
    report("Seed " + p.seed + " · event " + event);
    return run({ ...p, seed: p.seed + event });
  },
);
register("shaper", "Custom linear curve", [text("Values", "0 0.8 0.2 1")], ({ ins, p, a, report }) => {
  const v = numbers(a);
  if (v.length < 2 || !v.every(Number.isFinite)) throw Error("Enter at least two finite control values");
  const x = clamp(inputTime(ins, p)) * p.repeat,
    u = (x > 0 && Number.isInteger(x) ? 1 : x % 1) * (v.length - 1);
  const i = Math.min(v.length - 2, Math.floor(u));
  report("Range " + Math.min(...v) + "–" + Math.max(...v) + " · seam Δ " + (v[0] - v.at(-1)).toFixed(3));
  return v[i] + (u - i) * (v[i + 1] - v[i]);
});
register(
  "steps",
  "Weighted steps",
  [text("Values", "0 1 .25 .75"), text("Durations", "1 2 1 4")],
  ({ ins, p, a, b, report }) => {
    const v = numbers(a),
      d = numbers(b);
    if (
      !v.length ||
      v.length !== d.length ||
      !v.every(Number.isFinite) ||
      !d.every((x) => Number.isFinite(x) && x > 0)
    )
      throw Error("Provide one positive duration per step");
    let remaining = clamp(inputTime(ins, p)) * d.reduce((s, n) => s + n, 0);
    report("End " + v.at(-1) + " · restart " + v[0]);
    return v[d.findIndex((n) => (remaining -= n) < 0)] ?? v.at(-1);
  },
);
edit("array", "Centre copies & show bounds", [], (out, { paths, p, ctx, report }) => {
  const src = bounds(paths),
    dst = bounds(out);
  if (!src || !dst) return out;
  const centered = shift(out, (src.x + src.x2 - dst.x - dst.x2) / 2, (src.y + src.y2 - dst.y - dst.y2) / 2);
  report(p.count + " × " + points(paths) + " source points");
  for (let i = 0; i < centered.length; i += Math.max(1, paths.length))
    guideBox(ctx, bounds(centered.slice(i, i + paths.length)));
  return centered;
});
edit("cardsheet", "Show reverse side through sheet", [], (out, { run, p, ctx }) => {
  const other = run({ ...p, side: p.side.startsWith("Front") ? "Back (inside)" : "Front (outside)" });
  for (const q of other.paths.slice(0, 500)) ctx.guide?.(q.pts.map(([x, y]) => [ctx.W - x, y]));
  return out;
});
register("copypoints", "Shift motif anchor", xy, ({ a, b, run, p }) => run({ ...p, _anchorX: a, _anchorY: b }));
register("diffpens", "Ignore seam & orientation", [], ({ paths, p, ins, report }) => {
  const seen = new Set(contourMap(paths)),
    list = ins[1]?.paths || [],
    fingerprints = contourMap(list);
  let kept = 0;
  const out = list.map((q, i) => {
    if (seen.has(fingerprints[i])) {
      kept++;
      return p.recolorKept ? { ...q, layer: p.keptPen } : q;
    }
    return { ...q, layer: p.diffPen };
  });
  report(kept + " matched · " + (list.length - kept) + " changed");
  return { paths: out };
});
register("minicanvas", "Try rotated cells", [], ({ p, run, ctx, report }) => {
  const fits = (x, y) =>
    Math.floor((ctx.W - 2 * p.margin + p.gap) / (x + p.gap)) *
    Math.floor((ctx.H - 2 * p.margin + p.gap) / (y + p.gap));
  const n = fits(p.miniW, p.miniH),
    m = fits(p.miniH, p.miniW);
  report("Rectangular capacity " + n + " · rotated " + m);
  return run(m > n ? { ...p, miniW: p.miniH, miniH: p.miniW } : p);
});
register("morphlayers", "Single layer by phase", [progress], ({ p, a, run, ctx, ins }) =>
  run({ ...p, output: "Sheets" }, ins, { ...ctx, frameIdx: Math.round(((p.layers - 1) * a) / 100) }),
);
register(
  "sheets",
  "Named sheet sequence",
  [text("Name", "Edition"), text("Sheet numbers", "1 2 3 4")],
  ({ ins, a, b, ctx, p, report, run }) => {
    const sequence = numbers(b);
    if (!sequence.length || sequence.some((i) => !Number.isInteger(i) || i < 1 || i > p.count))
      throw Error("Sheet numbers must be within the input count");
    const manual = sequence[(ctx.frameIdx || 0) % sequence.length];
    report(a + " · sheet " + manual + (!ins[manual - 1]?.paths?.length ? " · missing or blank" : ""));
    return run({ ...p, manual, select: "Manual" });
  },
);
register("cull", "Length-weighted sample", [text("Output · keep / reject", "keep")], ({ paths, p, a, report }) => {
  const rng = mulberry32(p.seed),
    weights = paths.map((q) => -Math.log(Math.max(1e-12, rng())) / Math.max(0.00001, len(q)));
  const rank = paths.map((_, i) => i).sort((i, j) => weights[i] - weights[j]);
  const keep = new Set(rank.slice(0, Math.round(p.keep * paths.length)));
  report(keep.size + " kept / " + (paths.length - keep.size) + " rejected");
  return { paths: paths.filter((q, i) => keep.has(i) !== (a === "reject")) };
});
register(
  "pencycle setpen",
  "Pen slot sequence / mapping",
  [text("Slot numbers · 0–11", "0 2 1 3"), text("Series", "Proof")],
  ({ key, p, paths, a, b, report }) => {
    const pens = numbers(a);
    if (!pens.length || pens.some((i) => !Number.isInteger(i) || i < 0 || i >= PENS.length))
      throw Error("Enter valid 0-based pen slots");
    report(b + " · " + pens.map((i) => PENS[i].name).join(" → "));
    return {
      paths: paths.map((q, i) => ({
        ...q,
        layer:
          key === "setpen"
            ? (pens[q.layer] ?? q.layer)
            : pens[(Math.floor(i / Math.max(1, p.group)) + Math.round(p.start)) % pens.length],
      })),
    };
  },
);
edit("reverse", "Lock closed starts & show direction", [], (out, { paths, ctx }) =>
  out.map((q, i) => {
    const keep = paths[i]?.pts[0];
    const pts = q.closed && keep && q.pts.at(-1) === keep ? [keep, ...q.pts.slice(0, -1)] : q.pts;
    if (pts.length > 1) ctx.guide?.([pts[0], pts[1]]);
    return { ...q, pts };
  }),
);
register(
  "trimext",
  "Exact independent ends",
  [amount("Start mm", -0.25, -20, 20, 0.25), amount("End mm", 0, -20, 20, 0.25)],
  ({ paths, a, b }) => ({ paths: paths.flatMap((q) => trimEnds(q, a, b)) }),
);
register("chop", "Equal arc-length pieces", [amount("Pieces", 4, 1, 128, 1)], ({ paths, a, report }) => {
  const out = splitEqual(paths, a);
  report(out.length + " pieces");
  return { paths: out };
});
register("align", "Align each pen", xy, ({ paths, a, b, run, p, report }) => {
  const groups = new Map();
  for (const q of paths) {
    if (!groups.has(q.layer)) groups.set(q.layer, []);
    groups.get(q.layer).push(q);
  }
  report(groups.size + " pen groups · " + a + ", " + b + " mm");
  return { paths: [...groups.values()].flatMap((list) => shift(run(p, [{ paths: list }]).paths, a, b)) };
});
register("bitcrush", "Grid origin", xy, ({ p, a, b, paths, run, report }) => {
  const out = run(p, [{ paths: shift(paths, -a, -b) }]);
  report(paths.length - out.paths.length + " paths collapsed");
  return { paths: shift(out.paths, a, b) };
});
edit("jitter", "Pin open endpoints", [], (out, { paths }) =>
  out.map((q, i) => ({
    ...q,
    pts: q.pts.map((v, j) => {
      const old = paths[i].pts[j];
      return !q.closed && (j === 0 || j === q.pts.length - 1) ? old : [v[0], v[1], ...old.slice(2)];
    }),
  })),
);
edit("mirror8 symmetry", "Remove duplicate strokes", [], (out, { report }) => {
  const seen = new Set(),
    keys = contourMap(out);
  const unique = out.filter((q, i) => {
    const k = q.layer + "|" + keys[i];
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  report(out.length - unique.length + " coincident strokes removed");
  return unique;
});
edit(
  "topolar kaleidoscope hersheytext parallel_lines",
  "Join nearby endpoints",
  [amount("Maximum link mm", 0.25, 0, 50, 0.05)],
  (out, { a, report }) => {
    const joined = weld(out, a);
    report(
      out.length -
        joined.length +
        " lifts saved · " +
        (joined.reduce((t, p) => t + len(p), 0) - out.reduce((t, p) => t + len(p), 0)).toFixed(2) +
        " mm added",
    );
    return joined;
  },
);
register("kierto", "Reach final angle", [], ({ p, run }) => run({ ...p, grad: true, _includeEnd: true }));
register("raydrape", "Last hit", [], ({ p, run }) => run({ ...p, _lastHit: true }));
register("frame_split", "Split by estimated time", [], ({ p, run }) => run({ ...p, by: "Plot time" }));
register("conway", "Life rule", [text("Birth", "3"), text("Survival", "23")], ({ p, a, b, run }) => {
  if (!/^[0-8]*$/.test(a + b)) throw Error("Use neighbour numbers 0 to 8.");
  return run({ ...p, _rule: { birth: a, survive: b } });
});
register("turtle", "Step through commands", [amount("Commands", 40, 1, 40000, 1)], ({ p, a, run }) =>
  run({ ...p, _steps: a }),
);
register("sweep3d inflate3d solids polystudio", "Mesh / drawing resolution", [], ({ run, report, ctx }) => {
  const r = run(),
    out = Array.isArray(r) ? r : [r];
  const mesh = out.find((q) => q?.kind === "mesh");
  if (mesh) report(mesh.tri + " triangles · XYZ");
  for (const s of out) if (s?.paths?.length) pointDistances(s.paths, ctx);
  return r;
});
register("meshslice", "Open edge check", [], ({ run, report, ctx }) => {
  const out = run(),
    open = out.paths.filter((q) => !q.closed);
  report(open.length + " open / " + out.paths.length + " contours");
  for (const q of open.slice(0, 200)) guideBox(ctx, bounds([q]));
  return out;
});
register("skew", "Area-preserving shear", [], ({ run, p }) => run({ ...p, sky: 0 }));
register("handdrawn", "Independent handwriting per pen", [], ({ run, paths, p }) => {
  const pens = new Set(paths.map((q) => q.layer));
  return {
    paths: [...pens].flatMap(
      (layer) =>
        run({ ...p, seed: p.seed + layer * 32771 }, [{ paths: paths.filter((q) => q.layer === layer) }]).paths,
    ),
  };
});
register("lens", "Elliptical field", [amount("Width ×", 1.5, 0.1, 5, 0.05)], ({ run, paths, p, ctx, a }) => {
  const x0 = p.useCenter ? ctx.W / 2 : p.cx;
  const scale = (list, k) =>
    list.map((q) => ({ ...q, pts: q.pts.map(([x, ...rest]) => [x0 + (x - x0) * k, ...rest]) }));
  return { paths: scale(run(p, [{ paths: scale(paths, 1 / a) }]).paths, a) };
});
register("warp", "Guard crossed corners", [], ({ run, p, ctx }) => {
  const { W, H } = ctx;
  const corners = [
    [p.tlx, p.tly],
    [W + p.trx, p.trY],
    [W + p.brx, H + p.bry],
    [p.blx, H + p.bly],
  ];
  ctx.guide?.([...corners, corners[0]]);
  if (
    p.mode === "4 corners" &&
    corners.some(([x, y], i) => {
      const [u, v] = corners[(i + 1) % 4],
        [w, z] = corners[(i + 2) % 4];
      return (u - x) * (z - v) - (v - y) * (w - u) <= 0;
    })
  )
    throw Error("Folded or crossed corner order");
  return run();
});
register("displaceimg", "Gradient displacement", [], ({ run, p, ctx, paths }) => {
  const out = run({ ...p, mode: "Gradient (emboss)" });
  out.paths.slice(0, 200).forEach((q, i) => {
    if (q.pts.length && paths[i]?.pts.length) ctx.guide?.([paths[i].pts[0], q.pts[0]]);
  });
  return out;
});
register("fray", "Limit host arc", [amount("From %", 20), amount("To %", 80)], ({ p, paths, ins, run, a, b }) => {
  if (b <= a) throw Error("End of arc must follow its start");
  return run(p, [
    { paths: paths.flatMap((q) => section(q, (a * len(q)) / 100, (b * len(q)) / 100)) },
    ...ins.slice(1),
  ]);
});
register("wind", "Travelling gust", [], ({ p, run, t }) => run({ ...p, positionX: 100 * t }));
register(
  "view3d blobmesh spikes3d",
  "Camera orbit",
  [amount("Orbit °", 360, -720, 720, 1)],
  ({ p, ctx, a, run }) => {
    const key = ["yaw", "viewAz", "ry", "rotY"].find((k) => Number.isFinite(p[k]));
    if (!key) throw Error("No rotation axis in this mode");
    return run({ ...p, [key]: p[key] + (a * ctx.frameIdx) / ctx.frameCount });
  },
);
register("regmarks", "Repeat on all pens", [amount("Pen count", 2, 1, 12, 1)], ({ run, a }) => {
  const { paths } = run();
  return { paths: Array.from({ length: a }, (_, layer) => paths.map((q) => ({ ...q, layer }))).flat() };
});
edit(
  "singlemarker",
  "Relative second mark",
  [amount("X · mm", 25, -200, 200), xy[1]],
  (paths, { a, b, report }) => {
    report("Centre distance " + Math.hypot(a, b).toFixed(3) + " mm");
    return paths.concat(shift(paths, a, b));
  },
);
register("signature", "Number from frame", [], ({ p, ctx, run, report }) => {
  const num = p.num + ctx.frameIdx;
  if (num > p.total) report("Edition exceeds total · " + num + "/" + p.total);
  return run({ ...p, num, edMode: p.edMode === "None" ? "n/N" : p.edMode });
});
register("asciiart", "Order symbols by stroke length", [text("Ramp", " .-+*#@")], ({ p, a, run, report }) => {
  const ink = (c) => fontStrokes(c, 10).strokes.reduce((s, q) => s + pathLength(q, false), 0);
  const rampCustom = [...a].sort((x, y) => ink(x) - ink(y)).join("");
  report("Light → dark · " + rampCustom);
  return run({ ...p, ramp: "Custom", rampCustom });
});
edit("braille crossstitch stitchtype", "Centre / puncture guides", [], (out, { ctx, key, report }) => {
  const seen = new Set();
  for (const q of out.slice(0, 2000)) {
    const b = bounds([q]);
    if (!b) continue;
    const [x, y] = key === "stitchtype" ? q.pts[0] : [(b.x + b.x2) / 2, (b.y + b.y2) / 2];
    seen.add(x.toFixed(2) + "," + y.toFixed(2));
    ctx.guide?.([
      [x - 0.4, y],
      [x + 0.4, y],
    ]);
    ctx.guide?.([
      [x, y - 0.4],
      [x, y + 0.4],
    ]);
  }
  report(seen.size + " distinct mark positions · sampled first 2,000 paths");
  return out;
});
edit("lettering numerals glyphtone textpath", "Per-stroke ink check", [threshold], (out, { p, a, report, ctx }) => {
  const small = out.filter((q) => len(q) < a);
  for (const q of small.slice(0, 200)) guideBox(ctx, bounds([q]));
  report(
    (p.value != null ? "Value " + p.value + " · " : "") +
      small.length +
      " short marks / " +
      out.length +
      " strokes",
  );
  return out;
});
register("image_rasterise", "Screen angle check", [], ({ p, run, report }) => {
  const angles = [p.angC, p.angM, p.angY, p.angK].map((a) => ((a % 90) + 90) % 90);
  report(new Set(angles).size < 4 ? "Overlap · screen angles coincide modulo 90°" : "Distinct screen angles");
  return run();
});
register("image_underlay", "Corner residuals", [], ({ p, run, report }) => {
  const r = ["TL", "TR", "BR", "BL"]
    .filter((k) => p["use" + k])
    .map((k) => Math.hypot(p[k.toLowerCase() + "X"], p[k.toLowerCase() + "Y"]));
  report(
    r.length
      ? "RMS corner offset " + Math.sqrt(r.reduce((s, x) => s + x * x, 0) / r.length).toFixed(3) + " mm"
      : "No corners enabled",
  );
  return run();
});
register("circpack", "Order radius limits", [], ({ p, run }) =>
  run({ ...p, minR: Math.min(p.minR, p.maxR), maxR: Math.max(p.minR, p.maxR) }),
);
register("mesh", "Cell-local jitter", [], ({ p, run }) => run({ ...p, jit: Math.min(0.45, p.jit) }));
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
register("spiro lissajous", "Shortest integer period", [], ({ key, run, p, report }) => {
  const x = key === "spiro" ? p.R : p.fx,
    y = key === "spiro" ? p.r : p.fy;
  const d = gcd(Math.round(1000 * x), Math.round(1000 * y));
  const turns = (key === "spiro" ? Math.round(y * 1000) : 1000) / Math.max(1, d);
  if (turns > 120) throw Error("Period exceeds 120 turns");
  report(turns.toFixed(4) + " turns" + (p.damp > 0 ? " · damping keeps the curve open" : ""));
  return run({ ...p, turns });
});
register("julia", "Closed c orbit", [amount("Orbit radius", 0.08, 0, 1, 0.01)], ({ p, a, ctx, run }) => {
  const t = (2 * Math.PI * ctx.frameIdx) / ctx.frameCount;
  return run({ ...p, cre: p.cre + a * Math.cos(t), cim: p.cim + a * Math.sin(t) });
});
register("harmonograph", "Damping half-life", [], ({ p, run, report }) => {
  report("Half-life " + (Math.log(2) / Math.max(0.0005, p.damp)).toFixed(2) + " time units");
  return run();
});
register("pendulum", "Lock arm ratios", [amount("Denominator", 4, 1, 16, 1)], ({ p, a, run }) => {
  const snap = (v) => Math.round(v * a) / a;
  return run({ ...p, f1: snap(p.f1), f2: snap(p.f2), f3: snap(p.f3) });
});
register("phyllo pleat kolam flow_traces circuit", "Progressive strokes", [progress], ({ run, a, report }) => {
  const out = run(),
    n = Math.round((out.paths.length * a) / 100);
  report(n + " / " + out.paths.length + " strokes");
  return { ...out, paths: out.paths.slice(0, n) };
});
edit("videotest", "Frame identifier", [], (out, { ctx, p }) => {
  const text = fontStrokes("F" + String(ctx.frameIdx + 1).padStart(3, "0"), 3).strokes;
  return out.concat(
    shift(
      text.map((pts) => ({ pts, closed: false, layer: p.layer || 0 })),
      3,
      3,
    ),
  );
});
edit("ruler mm_paper", "Shift zero", xy, (out, { a, b }) => shift(out, a, b));
edit("map_import datachart", "Input and output counts", [], (out, { p, report, node }) => {
  const input = node.data?.svg;
  const count = Array.isArray(input?.features)
    ? input.features.length
    : typeof p.data === "string"
      ? p.data.split(/\r?\n/).length
      : null;
  report(
    (count == null ? "Parsed input" : count + " source records") +
      " · " +
      out.length +
      " paths · " +
      points(out) +
      " points",
  );
  return out;
});
edit("cracked_paint voronoi", "Small cell filter", [threshold], (out, { a, report }) => {
  const paths = out.filter((q) => {
    const b = bounds([q]);
    return !q.closed || (b && Math.min(b.w, b.h) >= a);
  });
  report(out.length - paths.length + " small closed cells omitted");
  return paths;
});
register(
  "fadeout",
  "Separate fade exponents",
  [amount("Start", 0.65, 0.1, 5, 0.05), amount("End", 2, 0.1, 5, 0.05)],
  ({ run, p, a, b }) => run({ ...p, _shape: [a, b] }),
);
register("seams", "Avoid initial arc", [amount("Excluded arc °", 60, 0, 350, 1)], ({ p, run, a, report }) => {
  const out = run({ ...p, _avoid: a });
  report("Overlap " + p.overlap + " mm · first " + a + "° of arc excluded");
  return out;
});
register("pointcloud", "Depth window", [amount("Near %", 20), amount("Far %", 80)], ({ p, a, b, run, report }) => {
  if (a > b) throw Error("Near depth must precede far depth");
  const out = run({ ...p, _window: [a / 100, b / 100] });
  report(out.paths.length + " marks and edges");
  return out;
});
register("aaltoilu", "Whole waves around closed paths", [], ({ p, run }) => run({ ...p, _fit: true }));
register("starfield", "Minimum link brightness", [amount("Threshold %", 75)], ({ p, run, a }) =>
  run({ ...p, _brightness: a / 100 }),
);
register("roundcanvas", "Inner cutout", [amount("Inner radius mm", 25, 0, 200)], ({ p, run, a, ctx }) => {
  ctx.guide?.([
    [ctx.W / 2 + p.ox, ctx.H / 2 + p.oy],
    [ctx.W / 2 + p.ox + a, ctx.H / 2 + p.oy],
  ]);
  return run({ ...p, _inner: a });
});
register("zine", "Preview opposite side", [], ({ p, run, ctx }) => {
  const side = p.side === "Front" ? "Back" : "Front";
  for (const q of run({ ...p, side }).paths.slice(0, 500)) ctx.guide?.(q.pts.map(([x, y]) => [ctx.W - x, y]));
  return run();
});
register("stamp", "Relative motif spacing", [amount("Spacing × size", 2, 0.1, 20)], ({ p, run, a, report }) => {
  const spacing = Math.max(2, Math.min(60, p.size * a));
  report("Pitch " + spacing.toFixed(2) + " mm");
  return run({ ...p, spacing });
});
register("soundline", "Snap start to nearby zero crossing", [], ({ p, run, node, report }) => {
  const v = node.data?.svg?.smp;
  if (!v?.length) return run();
  const start = Math.floor((v.length * p.start) / 100);
  let nearest = start,
    gap = Infinity;
  for (let i = Math.max(1, start - 2048); i < Math.min(v.length, start + 2049); i++) {
    if (v[i] * v[i - 1] <= 0 && Math.abs(start - i) < gap) {
      nearest = i;
      gap = Math.abs(start - i);
    }
  }
  report(Number.isFinite(gap) ? "Start sample " + nearest + " / " + v.length : "No adjacent zero crossing");
  return run({ ...p, start: (nearest * 100) / v.length });
});
edit("eraser smooth offset", "Compare with source", [], (out, { ctx, paths, report }) => {
  const before = paths.reduce((s, p) => s + len(p), 0),
    after = out.reduce((s, p) => s + len(p), 0);
  report(
    "Δ ink " +
      (after - before).toFixed(2) +
      " mm · Δ loops " +
      (out.filter((p) => p.closed).length - paths.filter((p) => p.closed).length),
  );
  for (const q of paths.slice(0, 500)) ctx.guide?.(q.closed ? [...q.pts, q.pts[0]] : q.pts);
  return out;
});
edit(
  "negspace empty_fill bg_fill rayfill portrait stipple halftone primitive_image",
  "Coverage & untouched cells",
  [amount("Grid", 20, 4, 32, 1)],
  (out, { ctx, a }) => {
    coverage(out, ctx, a);
    return out;
  },
);
edit(
  "patternfill granulate hyperbolic_truchet hairweb caustics woven_ribbon organicrings zigzag_path",
  "Minimum stroke length",
  [threshold],
  (out, { a, report }) => {
    const kept = out.filter((q) => len(q) >= a);
    report(kept.length + " strokes · " + (out.length - kept.length) + " short strokes removed");
    return kept;
  },
);
edit(
  "conformal cycloidm delaunay",
  "Break long edges",
  [amount("Maximum edge mm", 20, 0.1, 500)],
  (out, { a, report }) => {
    const list = out.flatMap((q) => cutJumps(q, a));
    report(out.length + " source paths → " + list.length + " runs");
    return list;
  },
);
edit("tileshuffle stencil mosaic belt", "Show closed islands", [], (out, { report, ctx }) => {
  const loops = out.filter((q) => q.closed);
  report(loops.length + " closed outlines");
  for (const q of loops.slice(0, 500)) guideBox(ctx, bounds([q]));
  return out;
});
edit("explosion ribbon arc_mounds windtunnel", "Check page boundary", [], (out, { ctx, report }) => {
  let crossed = 0;
  for (const q of out)
    if (q.pts.some(([x, y]) => x < 0 || y < 0 || x > ctx.W || y > ctx.H)) {
      if (crossed++ < 500) ctx.guide?.(q.pts);
    }
  report(crossed + " paths cross the page boundary");
  return out;
});
edit(
  "shade color_mesh shan_shui river",
  "Isolate pen layer",
  [amount("Pen slot", 0, 0, 11, 1)],
  (out, { a, report }) => {
    const selected = out.filter((q) => q.layer % PENS.length === a);
    report(
      "Selected " +
        selected.length +
        " / " +
        out.length +
        " paths · " +
        selected.reduce((s, p) => s + len(p), 0).toFixed(2) +
        " mm",
    );
    return selected;
  },
);
edit(
  "mathknot knottube truchet_multi",
  "Alternate pens per strand",
  [amount("Pens", 2, 1, 12, 1)],
  (out, { a, p, report }) => {
    if (p.fp) report("Common factor " + gcd(Math.round(p.fp), Math.round(p.fq)));
    return out.map((q, i) => ({ ...q, layer: (q.layer + (i % a)) % PENS.length }));
  },
);
edit(
  "truchet network diagram pcbtracks bridges",
  "Endpoint connectivity",
  [amount("Tolerance mm", 0.1, 0.01, 5, 0.01)],
  (out, { a, report, ctx }) => {
    const links = new Map();
    for (const q of out)
      if (!q.closed && q.pts.length > 1)
        for (const pt of [q.pts[0], q.pts.at(-1)]) {
          const id = Math.round(pt[0] / a) + "," + Math.round(pt[1] / a);
          const prev = links.get(id);
          links.set(id, { pt, count: (prev?.count || 0) + 1 });
        }
    let free = 0;
    for (const {
      pt: [x, y],
      count,
    } of links.values())
      if (count === 1 && free++ < 500)
        ctx.guide?.([
          [x - 0.5, y],
          [x + 0.5, y],
        ]);
    report(free + " free endpoints · " + links.size + " occupied grid cells");
    return out;
  },
);
register("ink_relief", "Hotspot count", [], ({ p, run, report }) => {
  const a = run({ ...p, showMarks: true }),
    b = run({ ...p, showMarks: false });
  report(a.paths.length - b.paths.length + " hotspot marks");
  return p.showMarks ? a : b;
});
register("echo", "Thin later echoes", [amount("Falloff", 1, 0.1, 5)], ({ run, a }) => {
  const r = run(),
    rng = mulberry32(715);
  return { ...r, paths: r.paths.filter((q, i) => rng() < (1 - i / r.paths.length) ** a) };
});
edit(
  "sdfcontours perfmesh coil outline endcaps cagewarp fold fourier stretch",
  "Inspect segment spacing",
  [],
  (out, { ctx }) => {
    pointDistances(out, ctx);
    return out;
  },
);
edit(
  "sand_painting mountains water wave_hatch fabric moving_lines followlines interference",
  "Depth-dependent drift",
  [amount("Travel mm", 10, -100, 100)],
  (out, { a, t, ctx }) =>
    out.map((q) => ({ ...q, pts: q.pts.map(([x, y, ...rest]) => [x + a * t * clamp(y / ctx.H), y, ...rest]) })),
);
edit("gyroid smoke_mesh lathe", "Browse section by path", [progress], (out, { a, report }) => {
  if (!out.length) return out;
  const i = Math.round(((out.length - 1) * a) / 100);
  report("Path " + (i + 1) + " / " + out.length);
  return [out[i]];
});
edit("diffgrowth coral growth", "Compare previous growth step", [], (out, { p, run, ctx, report }) => {
  const k = ["gens", "steps", "iters", "growth"].find((k) => typeof p[k] === "number");
  if (k && p[k] > 1) {
    const prev = run({ ...p, [k]: p[k] - 1 });
    report("Δ vertices " + (points(out) - points(prev.paths)));
    for (const q of prev.paths.slice(0, 500)) ctx.guide?.(q.pts);
  } else report(points(out) + " vertices");
  return out;
});
edit(
  "flow double_pendulum orbit_scribble gravity",
  "Stop after ink budget",
  [amount("Limit m", 5, 0.01, 500, 0.01)],
  (out, { a, report }) => {
    const paths = [];
    let left = a * 1000;
    for (const q of out) {
      const d = len(q);
      if (d > left) {
        paths.push(...section(q, 0, left));
        break;
      }
      paths.push(q);
      left -= d;
    }
    report(paths.length + " / " + out.length + " paths in budget");
    return paths;
  },
);
edit("aggregate drape persp_hall chrono", "Anchor at canvas point", xy, (out, { ctx, a, b }) => {
  const box = bounds(out);
  if (!box) return out;
  const x = ctx.W / 2 + a,
    y = ctx.H / 2 + b;
  ctx.guide?.([
    [x - 2, y],
    [x + 2, y],
  ]);
  return shift(out, x - (box.x + box.x2) / 2, y - box.y2);
});
register("iris", "Pupil pulse", [amount("Depth %", 20)], ({ p, a, run, t }) =>
  run({ ...p, pupil: p.pupil * (1 - (a / 100) * Math.sin(Math.PI * t) ** 2) }),
);
edit("moire_disc", "Second disc", [amount("X · mm", 25, -200, 200), xy[1]], (out, { a, b }) =>
  out.concat(shift(out, a, b)),
);
edit("radat polkadots superformula contour_field", "Measure closed contours", [], (out, { ctx, report }) => {
  const loops = out.filter((q) => q.closed),
    b = bounds(loops);
  report(loops.length + " closed contours" + (b ? " · " + b.w.toFixed(2) + " × " + b.h.toFixed(2) + " mm" : ""));
  guideBox(ctx, b);
  return out;
});
edit("sliderule", "Reference offset", xy, (out, { ctx, a, b }) => {
  for (const q of shift(out.slice(0, 500), a, b)) ctx.guide?.(q.pts);
  return out;
});
register("metaballs", "Orbit attraction centres", [amount("Orbit mm", 6, 0, 50)], ({ run, p, a, ctx }) =>
  run({ ...p, _orbit: a, _phase: (ctx.frameIdx / ctx.frameCount) * 2 * Math.PI }),
);
register(
  "avatar3d",
  "Pose A → B keyframes",
  [amount("Start %", 0), amount("End %", 100)],
  ({ run, p, t, a, b, report }) => {
    const poseBlend = (a + t * (b - a)) / 100;
    report("Pose blend " + Math.round(100 * poseBlend) + "% · " + p.posePreset + " → " + p.poseTarget);
    return run({ ...p, poseMode: "Pose transition", poseMotion: "Manual", poseBlend });
  },
);
register("murmuration", "Flock timeline", [amount("Cycles", 1, 1, 16, 1)], ({ p, ctx, run, a }) =>
  run({ ...p, clock: "Manual", time: ((a * ctx.frameIdx) / ctx.frameCount) % 1 }),
);
