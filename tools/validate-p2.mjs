import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { parseAst } from "rolldown/parseAst";
import { definitions as defs, checkDefinition } from "./validate-registry.mjs";
import { motionRanges } from "../src/defs/motion-ranges.js";
import { motionValue, motionPreset } from "../src/defs/motion.js";
import { studies, runStudy } from "../src/defs/node-studies.js";
import { openStudioRecipe, TYPE_STUDIO_STYLES } from "../src/defs/type-studio.js";
import { meshIssue, readSTL } from "../src/defs/mesh-contract.js";
import { Pin, EMPTY, PENS, pathLength } from "../src/defs/helpers.js";
import { registerPaths } from "../src/pen-measurements.js";
import { DEFAULT_MACHINE, machineCtx } from "../src/machine.js";
import { orderPaths, printMetrics, travelDistance } from "../src/travel-plan.js";
import { finishPenPasses } from "../src/frame-export.js";

const source = fs.readFileSync("src/App.jsx", "utf8");
const { body } = parseAst(source, { lang: "jsx" });
const declaration = body.flatMap((n) => n.declarations || []).find((d) => d.id.name === "DEFS");
const group = declaration.init.properties.find((p) => p.key?.name === "group").value;
const engine = source.slice(
  source.indexOf("function bindingType("),
  source.indexOf("/* ============================================================\n   G-CODE"),
);
const env = {
  defs,
  EMPTY,
  PENS,
  Pin,
  runStudy,
  motionValue,
  registerPaths,
  SOLID_STYLE: { kind: "style", mode: "Solid" },
};
const { evalLevel, evaluateAt, indexLevel } = Function(
  ...Object.keys(env),
  "const DEFS={...defs,group:" +
    source.slice(group.start, group.end) +
    "};" +
    engine +
    ";return {evalLevel,evaluateAt,indexLevel};",
)(...Object.values(env));
const ctx = { W: 297, H: 210, frameIdx: 4, frameCount: 12, machine: machineCtx(DEFAULT_MACHINE) };
const settings = (d) => Object.fromEntries(d.params.map((q) => [q.key, q.def]));
const hash = (v) =>
  createHash("sha256")
    .update(JSON.stringify(v) ?? "null")
    .digest("hex");
const line = (pts, layer = 0, closed = false) => ({ pts, closed, layer });
const open = line(
  [
    [35, 60],
    [120, 120],
    [240, 70],
  ],
  3,
);
const closed = line(
  [
    [60, 50],
    [180, 50],
    [180, 140],
    [60, 140],
  ],
  2,
  true,
);
const depth = line(
  [
    [1, 0, 0.2],
    [5, 0, 0.6],
    [10, 0, 1],
  ],
  1,
);
const fixture = { paths: [open, closed] };
const edge = (from, to, toPort = 0, fromPort = 0) => ({ from, to, toPort, fromPort });
const node = (id, type, params = {}, more = {}) => ({
  id,
  type,
  params: { ...settings(defs[type]), ...params },
  ...more,
});
const study = { enabled: true };
const palette = Object.keys(defs);
const original = fs.readFileSync("docs/MUUSIA-NODE-AUDIT.md", "utf8");
const audit = [...original.matchAll(/^#### .*?· `(.*?)` · P2/gm)].map((m) => m[1]);
assert.deepEqual(Object.keys(motionRanges).sort(), audit.sort());
const builtin = ["frame", "ctrl", "traceimg", "type_studio", "testcard", "cmyk_registration"];
assert.deepEqual([...Object.keys(studies), ...builtin].sort(), audit);
assert.throws(() => checkDefinition(defs.grid, defs), /Duplicate/);
assert.throws(() => checkDefinition({ ...defs.grid, group: "bad" }, {}), /Unknown group/);
assert.throws(() => checkDefinition({ ...defs.sheets, desc: "" }, {}), /Missing card/);

const base = {
  nodes: [node(1, "frame"), node(2, "grid"), node(3, "collect_frames"), node(4, "arvo")],
  edges: [edge(1, 2, "p:margin"), edge(2, 3)],
};
const indexes = new WeakMap();
assert.equal(indexLevel(base, indexes), indexLevel(base, indexes));
const frames = evaluateAt(base, [], ctx, 3, indexes);
assert.deepEqual(frames.errors, {});
assert.equal(frames.out[3].length, 6);
assert.ok(!Object.hasOwn(frames.pvals, 4));
assert.notEqual(hash(frames.out[3][0]), hash(frames.out[3][5]));
const g = {
  id: 11,
  type: "group",
  params: {},
  data: {
    nodes: [node(1, "frame"), node(2, "arvo")],
    edges: [],
    bindings: [{ nodeId: 2, port: "p:v" }],
    outputId: 1,
    outputs: [
      { id: 1, port: 4, name: "angle" },
      { id: 2, port: 0, name: "bound" },
    ],
  },
};
const nested = { nodes: [node(10, "arvo", { v: 7 }), g], edges: [edge(10, 11)] };
assert.deepEqual(evalLevel(nested, ctx).out[11], [120, 7]);
assert.equal(evaluateAt(nested, [11], ctx, 2).out[2][0], 7);
const legacy = structuredClone(nested);
delete legacy.nodes[1].data.outputs;
assert.deepEqual(evalLevel(legacy, ctx).out[11], [4 / 11]);
const malformed = structuredClone(nested);
malformed.nodes[1].data.outputs[0].port = 55;
assert.match(evalLevel(malformed, ctx).errors[11], /Missing group output/);

const channels = node(
  1,
  "ctrl",
  { count: 2 },
  {
    take: {
      layout: "Channels:2",
      play: true,
      frames: [
        [0, 1],
        [0.2, 0.7],
        [1, 0.3],
      ],
    },
  },
);
const take = { nodes: [channels, node(2, "grid")], edges: [edge(1, 2, "p:margin", 1)] };
const render = (t) =>
  Array.from({ length: 12 }, (_, frameIdx) => evaluateAt(t, [], { ...ctx, frameIdx }, 2).out[2]);
const recorded = render(take);
channels.params.v2 = 0.685;
assert.deepEqual(render(JSON.parse(JSON.stringify(take))), recorded);
assert.notEqual(hash(recorded[0]), hash(recorded[1]));
assert.deepEqual(evalLevel(take, ctx).out[1], [0.2, 0.7]);
assert.ok(
  evalLevel({ ...take, nodes: [{ ...channels, params: { ...channels.params, count: 4 } }] }, ctx).errors[1],
);
const delayed = node(1, "frame", { bangRate: "1/2" }, { clock: { cycles: 2, phase: 90, pulse: 1 } });
const pulse = (idx) => evalLevel({ nodes: [delayed], edges: [] }, { ...ctx, frameIdx: idx }).out[1];
assert.equal(pulse(0)[5], 0);
assert.equal(pulse(2)[5], 1);
assert.equal(pulse(0)[4], 90);
assert.equal(pulse(11)[0], 1);
const wireMotion = node(2, "arvo", {}, { motion: { key: "v", from: 0, to: 10, curve: "End" } });
assert.equal(evalLevel({ nodes: [wireMotion], edges: [] }, { ...ctx, frameIdx: 11 }).out[2][0], 10);
assert.equal(
  evalLevel({ nodes: [node(1, "arvo", { v: 5 }), wireMotion], edges: [edge(1, 2, "p:v")] }, ctx).out[2][0],
  5,
);
const pass = finishPenPasses([], { frameCount: 3, W: 297, H: 210, pens: PENS, kind: "svg", outputPort: 2 });
assert.deepEqual(JSON.parse(pass.at(-1).text).sourceFrameIndices, [0, 1, 2]);

const cases = [[], [open], [closed], [open, closed], [depth]];
for (const list of cases) {
  const before = hash(list),
    m = printMetrics({ paths: list }, DEFAULT_MACHINE, PENS);
  assert.equal(
    m.reduce((s, p) => s + p.lifts, 0),
    list.length,
  );
  assert.ok(Math.abs(travelDistance(list) - m.reduce((s, p) => s + p.travel, 0)) < 1e-8);
  assert.ok(m.every((p) => Number.isFinite(p.seconds)));
  const ordered = orderPaths(list, { bypen: true, reverse: true });
  assert.equal(ordered.length, list.length);
  assert.equal(hash(list), before);
  for (const key of ["kierto", "reverse", "trimext", "chop", "bitcrush", "jitter", "diffpens"]) {
    const n = node(1, key, {}, { study });
    const result = runStudy(defs[key], [{ paths: list }, { paths: list }], n.params, ctx, n);
    assert.ok(result.paths.every((q) => q.pts.every((pt) => pt.every(Number.isFinite))));
    assert.equal(hash(list), before);
  }
}
const trimmed = runStudy(defs.trimext, [{ paths: [depth] }], {}, ctx, {
  study: { enabled: true, values: [-0.25, -0.25] },
});
assert.deepEqual(trimmed.paths[0].pts[0], [1.25, 0, 0.225]);
assert.equal(trimmed.paths[0].pts.at(-1)[0], 9.75);
const large = Array.from({ length: 3001 }, (_, i) =>
  line([
    [i + 1, 0],
    [i, 0],
  ]),
);
const report = [];
assert.deepEqual(orderPaths(large, { bypen: true, reverse: true }, { report: (s) => report.push(s) }), large);
assert.match(report[0], /3000/);
const correction = { 1: { gap: 0.2, tone: 55, dx: 0.1, dy: -0.2 } };
assert.deepEqual(registerPaths({ paths: [depth] }, correction, 12).paths[0].pts[0], [0.9, 0.2, 0.2]);
assert.throws(() => registerPaths({ paths: [depth], needleJob: true }, correction, 12));
assert.equal(printMetrics({ paths: [closed] }, DEFAULT_MACHINE, PENS)[0].longest, pathLength(closed.pts, true));

const img = { w: 64, h: 48, g: Array.from({ length: 3072 }, (_, i) => (i % 64) / 63) };
const audio = Array.from({ length: 600 }, (_, j) => Math.sin(j * 0.1));
for (const invert of [true, false])
  for (const low of [0.1, 0.25, 0.7]) {
    const p = { ...settings(defs.traceimg), low, invert };
    const n = { data: { img } };
    assert.deepEqual(
      defs.traceimg.compute([], p, ctx, n),
      defs.image.compute([], { ...settings(defs.image), ...p, mode: "Contours (trace)" }, ctx, n),
    );
  }
const meshes = [];
for (const key of palette) {
  const d = defs[key];
  if (!Array.isArray(d.outs)) continue;
  const pin = d.outs.findIndex((o) => o.type === "mesh");
  if (pin === -1) continue;
  const n = node(1, key, {}, { data: { img } });
  const v = d.compute(
    (d.ins || []).map((o) => (o.type === "paths" ? fixture : undefined)),
    n.params,
    ctx,
    n,
  )[pin];
  assert.ok(v?.tri, key + " mesh");
  assert.equal(meshIssue(v), "", key);
  assert.ok(
    defs.meshslice.compute([undefined, v], { ...settings(defs.meshslice), slice: 12 }, ctx, {}).paths.length,
    key + " slice",
  );
  meshes.push(v);
}
assert.equal(meshes.length, 11);
assert.match(meshIssue({ kind: "mesh", tri: 2, v: Array(9).fill(0) }), /mismatch/);
assert.match(meshIssue({ kind: "mesh", tri: 1, v: Array(9).fill(NaN) }), /coordinate/);
assert.throws(() => readSTL("data:;base64,AAAA"));
for (const mode of TYPE_STUDIO_STYLES) {
  const n = node(1, "type_studio", { mode, text: "ÄÖ||A?" });
  let next = 1;
  const level = { nodes: [n], edges: [] };
  const recipe = openStudioRecipe(n, level, () => ++next, n.params);
  const baseline = evalLevel(level, ctx),
    r = evalLevel(recipe, ctx);
  assert.deepEqual(baseline.errors, {}, mode);
  assert.deepEqual(r.errors, {}, mode);
  assert.equal(hash(r.out[recipe.nodes.at(-1).id]), hash(baseline.out[1]), mode);
}
console.log("Graph, groups, legacy ports, recording, plot checks, contours, 11 mesh sources, 10 recipes OK");
let tested = 0;
for (const k of audit) {
  const def = defs[k],
    n = node(1, k, {}, { study, data: {} }),
    p = n.params;
  const m = motionPreset(def, p);
  if (m) assert.ok(Number.isFinite(motionValue(def, m, ctx)), k);
  if (!studies[k]) continue;
  if (def.fileImage) n.data.img = img;
  if (k === "soundline") n.data.svg = { kind: "audio", dur: 2, smp: audio, lo: audio, hi: audio };
  const ins = (typeof def.ins === "function" ? def.ins(n) : def.ins || []).map((o) =>
    o.type === "paths" ? fixture : o.type === "mesh" ? meshes[0] : o.type === "value" ? 0.35 : undefined,
  );
  const run = () => runStudy(def, ins, p, { ...ctx, report: () => {}, guide: () => {} }, n);
  const out = run();
  assert.equal(hash(out), hash(run()), k + " reproducibility");
  for (const r of Array.isArray(out) ? out : [out]) {
    if (typeof r === "number") assert.ok(Number.isFinite(r), k);
    if (r?.paths)
      assert.ok(
        r.paths.every((q) => Number.isInteger(q.layer) && q.pts.every((pt) => pt.every(Number.isFinite))),
        k,
      );
  }
  tested++;
}
console.log(tested + " optional studies OK · " + audit.length + " P2 definitions checked");
