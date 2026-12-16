import assert from "node:assert/strict";
import fs from "node:fs";
import { parseAst } from "rolldown/parseAst";
import stampNode from "../src/defs/nodes/inkdecay.js";
import mergeNode from "../src/defs/nodes/merge.js";
import { EMPTY, PENS, Pin } from "../src/defs/helpers.js";
import { INK_DECAY_DEFAULTS } from "../src/ink-decay.js";
import { inkDecayGcode } from "../src/ink-decay-export.js";
import { DEFAULT_STAMP_MACHINE, DEFAULT_MACHINE, DEFAULT_SVG_MACHINE, machineCtx,
  normalizeMachine, readMachineFile, writeMachineFile, gcodeRefusal, isGcodeWorkflow } from "../src/machine.js";

// Exercise the functions actually used by the app, without duplicating their
// implementation in a test adapter or importing the browser application.
const source = fs.readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");
const ast = parseAst(source, { lang: "jsx" });
const find = (root, predicate) => {
  if (!root || typeof root !== "object") return null;
  if (predicate(root)) return root;
  for (const value of Object.values(root)) {
    if (Array.isArray(value)) {
      for (const child of value) { const found = find(child, predicate); if (found) return found; }
    } else if (value && typeof value === "object") {
      const found = find(value, predicate); if (found) return found;
    }
  }
  return null;
};
const fn = name => {
  const declaration = ast.body.find(n => n.type === "FunctionDeclaration" && n.id.name === name);
  assert.ok(declaration, `App function ${name} exists`);
  return source.slice(declaration.start, declaration.end);
};
const routeOptimize = new Function(`${fn("routeOptimize")}; return routeOptimize;`)();
const toSVG = new Function("PENS", `${fn("toSVG")}; return toSVG;`)(PENS);
const gateDeclaration = find(ast, n => n.type === "VariableDeclarator" && n.id?.name === "toGcodeGated");
assert.ok(gateDeclaration?.init, "The app has one export dispatch gate");
const gateSource = source.slice(gateDeclaration.init.start, gateDeclaration.init.end);
const gateFor = (primaryPS, prof) => new Function("primaryPS", "prof", "gcodeProf", "gcodeRefusal", "inkDecayGcode", "toGcode",
  `return (${gateSource});`)(primaryPS, prof, isGcodeWorkflow(prof), gcodeRefusal, inkDecayGcode, () => "; legacy route selected");

const plainPath = { pts: [[25, 25], [35, 25]], closed: false, layer: 0 };
const passNode = { ins: [Pin("paths")], outs: [Pin("paths")], params: [], compute: ins => ins[0] };
const stripNode = { ...passNode, compute: ins => ({ paths: ins[0].paths.map(p => ({ pts: p.pts.map(q => [q[0] + 1, q[1]]), closed: p.closed, layer: p.layer })) }) };
const defs = { inkdecay: stampNode, merge: mergeNode, pass: passNode, strip: stripNode,
  line: { ins: [], outs: [Pin("paths")], params: [], compute: () => ({ paths: [plainPath] }) },
  group: { ins: node => node.data.bindings.map(() => Pin("paths")), outs: [Pin("paths")], params: [] } };
const evalLevel = new Function("DEFS", "EMPTY", "SOLID_STYLE",
  ["defIns", "defOuts", "numericParams", "groupPorts","groupPins","indexLevel","defaultFor","evalLevel"].map(fn).join("\n") + "; return evalLevel;")(defs, EMPTY, { mode: "Solid" });
const ctx = { W: 100, H: 100, machine: machineCtx({ ...DEFAULT_STAMP_MACHINE, workW: 400, workH: 300 }) };
const params = { ...INK_DECAY_DEFAULTS, source: "Points", pointMode: "Vertices", purgeWidth: 40, purgeX: 140,
  inkX: 180, inkY: 20, purgeY: 20, purgeHeight: 80, toneSteps: 3, maxStampsPerLoad: 4, minDensity: 0 };
const inputNode = { id: 1, type: "line", params: {} };
const stamp = { id: 2, type: "inkdecay", params, data: {} };
const level = { nodes: [inputNode, stamp], edges: [{ from: 1, fromPort: 0, to: 2, toPort: 0 }] };
const job = evalLevel(level, ctx).out[2][0];
assert.equal(job.inkDecay.error, "");
assert.equal(job.paths.length, 2);
for (const preserve of [false, true]) assert.equal(routeOptimize(job, preserve), job, "Routing retains the complete physical plan by identity");
assert.equal(routeOptimize({ paths: job.paths }, false).paths, job.paths, "Stamp markers alone prevent route mutation");
const sentinel = { paths: [plainPath], inkDecayInvalid: true };
assert.equal(routeOptimize(sentinel, false), sentinel);

// A generic downstream modifier must remain invalid even when it discards
// every stamp marker and the original job object.
const modifiedLevel = { nodes: [...level.nodes, { id: 3, type: "strip", params: {} }, { id: 4, type: "pass", params: {} }],
  edges: [...level.edges, { from: 2, to: 3, toPort: 0 }, { from: 3, to: 4, toPort: 0 }] };
const modified = evalLevel(modifiedLevel, ctx).out;
for (const id of [3, 4]) {
  assert.equal(modified[id][0].inkDecayInvalid, true);
  assert.equal(modified[id][0].inkDecay, undefined);
  assert.ok(modified[id][0].paths.every(path => !path.__stamp));
}
const merged = evalLevel({ nodes: [...level.nodes, { id: 3, type: "merge", params: { count: 2 } }],
  edges: [...level.edges, { from: 2, to: 3, toPort: 0 }, { from: 1, to: 3, toPort: 1 }] }, ctx).out[3][0];
assert.equal(merged.inkDecayInvalid, true, "Combining extra artwork invalidates a physical plan");
const passed = evalLevel({ nodes: [...level.nodes, { id: 3, type: "pass", params: {} }],
  edges: [...level.edges, { from: 2, to: 3, toPort: 0 }] }, ctx).out;
assert.equal(passed[3][0], passed[2][0], "Unchanged pass-through retains its plan");

// Group bindings may pass a job through unchanged, and a group may produce its
// own fresh stamp plan. Neither boundary should discard it.
const groupData = { nodes: [{ id: 10, type: "pass", params: {} }], edges: [], bindings: [{ nodeId: 10, port: 0 }], outputId: 10 };
const groupLevel = { nodes: [...level.nodes, { id: 3, type: "group", params: {}, data: groupData }],
  edges: [...level.edges, { from: 2, to: 3, toPort: 0 }] };
const grouped = evalLevel(groupLevel, ctx).out;
assert.equal(grouped[3][0], grouped[2][0]);
const internalStamp = evalLevel({ nodes: [{ id: 1, type: "group", params: {},
  data: { ...level, bindings: [], outputId: 2 } }], edges: [] }, ctx).out[1][0];
assert.equal(internalStamp.inkDecay.error, "");
assert.equal(internalStamp.inkDecayInvalid, undefined);

// The real app dispatches stamp jobs to the dedicated exporter, refuses lost
// metadata before legacy export, and retains ordinary and external workflows.
const prof = { ...DEFAULT_STAMP_MACHINE, workW: 400, workH: 300 };
const gate = gateFor(job, prof);
assert.equal(gate(job, ctx), inkDecayGcode(job, ctx, prof));
assert.ok(!gate(job, ctx).includes("blocked"));
for (const lost of [modified[3][0], modified[4][0], merged, { paths: job.paths }, { paths: [plainPath] }]) {
  const refusal = gate(lost, ctx);
  assert.ok(refusal.includes("Stamp G-code export blocked"));
  assert.ok(refusal.trim().split("\n").every(line => line.startsWith(";")), "Rejections contain comments only");
}
const ordinary = { paths: [plainPath] };
assert.equal(gateFor(ordinary, DEFAULT_MACHINE)(ordinary, ctx), "; legacy route selected");
assert.ok(gateFor(ordinary, prof)(ordinary, ctx).includes("Stamp G-code export blocked"));
assert.equal(gateFor(job, DEFAULT_SVG_MACHINE)(job, ctx), gcodeRefusal(DEFAULT_SVG_MACHINE));

// SVG shares the expected physical shades, with fixed circles and readable
// sample labels; labels are artwork proof annotations, never stamp operations.
const calibrationParams = { ...params, mode: "Calibration", calibrationStamps: 5, calibrationColumns: 5, calibrationRepeats: 2 };
const calibration = stampNode.compute([], calibrationParams, ctx, { data: {} });
assert.equal(calibration.inkDecay.error, "");
const svg = toSVG(calibration, ctx);
assert.equal((svg.match(/stroke="none" opacity=/g) || []).length, 10);
assert.ok(svg.includes(`fill="${PENS[0].c}" stroke="none" opacity="0.82"`));
for (const label of calibration.inkDecay.calibration.labels) assert.ok(svg.includes(`>${label.text}</text>`));
assert.equal((svg.match(/<text /g) || []).length, 12);
assert.ok(!calibration.inkDecay.operations.some(operation => operation.type === "TEXT"));
const escaped = toSVG({ paths: [], inkDecay: { calibration: { labels: [{ x: 1, y: 1, text: "A<&>" }] } } }, ctx);
assert.ok(escaped.includes("A&lt;&amp;&gt;"));
assert.ok(toSVG(ordinary, ctx).includes('fill="none" stroke='), "Ordinary lines retain pen styling");

// Machine files retain the explicit stamp mode and a minimum compatible app.
const normalized = normalizeMachine(DEFAULT_STAMP_MACHINE).prof;
assert.equal(normalized.toolMode, "stamp");
assert.equal(normalized.zMode, "bed");
assert.equal(normalized.rotOn, false);
assert.equal(normalized.dipOn, false);
assert.equal(normalized.maintOn, false);
const machineFile = JSON.parse(writeMachineFile(normalized));
assert.equal(machineFile.minApp, "2.215");
assert.deepEqual(readMachineFile(machineFile).prof, normalized);
console.log("Ink Decay integration: actual app evaluation, groups, immutable routing, export dispatch/refusals, SVG proof and machine-profile roundtrip passed.");

// Even specialized legacy callers (such as Direction Passes) cannot turn a
// physical sequence or its invalidated geometry into ordinary pen motion.
const legacyStampGate = new Function(`${fn("toGcode")}; return toGcode;`)();
for (const ps of [job, modified[3][0], { paths: job.paths }]) {
  const rejected = legacyStampGate(ps, ctx, DEFAULT_MACHINE);
  assert.ok(rejected.includes("export blocked"));
  assert.ok(rejected.trim().split("\n").every(line => line.startsWith(";")));
}
assert.ok(legacyStampGate({ paths: [plainPath] }, ctx, DEFAULT_STAMP_MACHINE).includes("export blocked"));

// A physical plan in a collected frame must taint a transformed collector even
// when the ordinary current-frame input contains no stamp metadata.
defs.varying = { ins: [], outs: [Pin("paths")], params: [], compute: (_i, _p, c) => c.frameIdx === 1 ? job : { paths: [plainPath] } };
defs.collect = { ins: [Pin("paths")], outs: [Pin("paths")], params: [], frameFan: () => 2,
  compute: ins => ({ paths: ins.flatMap(v => (v?.paths || []).map(p => ({ pts: p.pts, closed: p.closed, layer: p.layer }))) }) };
const collected = evalLevel({ nodes: [{ id: 11, type: "varying", params: {} }, { id: 12, type: "collect", params: {} }],
  edges: [{ from: 11, to: 12, toPort: 0 }] }, { ...ctx, frameIdx: 0, frameCount: 2 }).out[12][0];
assert.equal(collected.inkDecayInvalid, true);
assert.ok(gateFor(collected, DEFAULT_MACHINE)(collected, ctx).includes("export blocked"));
