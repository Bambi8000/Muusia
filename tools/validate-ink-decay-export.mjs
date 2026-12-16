import assert from "node:assert/strict";
import { inkDecayGcode, inkDecayExportError } from "../src/ink-decay-export.js";
import { buildInkDecayJob } from "../src/ink-decay.js";
import inkDecayNode from "../src/defs/nodes/inkdecay.js";

const ctx = { W: 100, H: 80 };
const prof = { name: "Stamp test", workflow: "gcode", zMode: "bed", workW: 200, workH: 160,
  originX: 10, originY: 20, flipY: false, rotOn: false, dipOn: false, maintOn: false, canvasCheckOn: false,
  startG: "G28\nG1 Z-100", endG: "G1 X99999" };
const settings = { diameter: 6, stampZ: 0, stampDepth: .2, stampDwell: 150, inkZ: 1, inkDepth: .3,
  inkDwell: 500, inkRepetitions: 2, loadWait: 200, travelZ: 3, travelSpeed: 1800, zSpeed: 120,
  zMin: -2, zMax: 10, inkX: 150, inkY: 15, purgeEnabled: true, purgeX: 140, purgeY: 40,
  purgeWidth: 48, purgeHeight: 100, purgeSpacing: 8, purgeCapacity: 100,
  layer: 0, artworkWidth: ctx.W, artworkHeight: ctx.H };
const curve = [1, .8, .6, .4];
const op = (type, x, y, inkStep) => ({ type, x, y, inkStep, density: curve[inkStep - 1],
  space: type === "STAMP_ARTWORK" ? "artwork" : "machine" });
const operations = [op("LOAD_INK", 150, 15, 1), op("STAMP_ARTWORK", 20, 30, 1),
  op("STAMP_PURGE", 143, 43, 2), op("STAMP_ARTWORK", 40, 50, 3),
  op("LOAD_INK", 150, 15, 1), op("STAMP_ARTWORK", 60, 30, 1)];
let pointId = 0;
for (const operation of operations) if (operation.type === "STAMP_ARTWORK") operation.pointId = pointId++;
const make = (changes = {}) => {
  const job = { version: 1, settings: { ...settings }, curve: [...curve], operations: operations.map(o => ({ ...o })), ...changes };
  return { inkDecay: job, paths: job.operations.filter(o => o.type === "STAMP_ARTWORK").map(o => ({
    pts: Array.from({ length: 24 }, (_, i) => [o.x + job.settings.diameter / 2 * Math.cos(i / 24 * Math.PI * 2),
      o.y + job.settings.diameter / 2 * Math.sin(i / 24 * Math.PI * 2)]),
    closed: true, layer: job.settings.layer, opacity: o.density,
    __stamp: { x: o.x, y: o.y, diameter: job.settings.diameter, density: o.density, inkStep: o.inkStep, pointId: o.pointId },
  })) };
};
const blocked = (ps, profile = prof, context = ctx) => {
  const code = inkDecayGcode(ps, context, profile);
  assert.match(code, /export blocked/);
  assert.ok(code.trim().split("\n").every(line => line.startsWith(";")), "Refused files contain only comments");
  assert.ok(inkDecayExportError(ps, context, profile));
};

const code = inkDecayGcode(make(), ctx, prof);
assert.equal(inkDecayExportError(make(), ctx, prof), "");
assert.match(code, /Artwork 3; purge 1; ink reloads 2; next ink step 2/);
assert.match(code, /G1 X30 Y50 F1800/);
assert.match(code, /G1 X150 Y15 F1800/);
assert.match(code, /G1 X143 Y43 F1800/);
assert.ok(!/G28|Z-100|X99999|SET_SERVO|PEN_DOWN/.test(code), "Line exporter startup and macros never enter a stamp file");
assert.equal((code.match(/^G1 Z0.7 F120$/gm) || []).length, 4, "Each ink load performs the configured contact repetitions");
assert.equal((code.match(/^G1 Z-0.2 F120$/gm) || []).length, 4, "Artwork and purge both physically stamp");
assert.equal((code.match(/^G4 P200/gm) || []).length, 2, "Waiting occurs once after each complete load");
const flipped = inkDecayGcode(make(), ctx, { ...prof, flipY: true });
assert.match(flipped, /G1 X30 Y70 F1800/);
assert.match(flipped, /G1 X150 Y15 F1800/);
assert.match(flipped, /G1 X143 Y43 F1800/);
assert.equal(inkDecayGcode(make(), ctx, prof), code, "Export is deterministic");

// Independently replay real movement commands, checking the safe travel invariant.
let x = 0, y = 0, z = 3, contacts = 0;
for (const line of code.split("\n")) {
  const command = line.split(";")[0].trim();
  if (!/^G[01] /.test(command)) continue;
  const word = key => { const m = command.match(new RegExp(`(?:^|\\s)${key}(-?[\\d.]+)`)); return m ? +m[1] : undefined; };
  const nx = word("X") ?? x, ny = word("Y") ?? y, nz = word("Z") ?? z;
  if (nx !== x || ny !== y) assert.ok(z === 3 && nz === 3, "All XY movement occurs at full lift");
  assert.ok(nz >= settings.zMin && nz <= settings.zMax);
  if (nz < 3 && z === 3) contacts++;
  [x, y, z] = [nx, ny, nz];
}
assert.equal(contacts, 8);
assert.equal(z, 3);

for (const profile of [{ ...prof, workflow: "svg-external" }, { ...prof, zMode: "servo" },
  { ...prof, toolMode: "needle" }, { ...prof, rotOn: true }, { ...prof, dipOn: true },
  { ...prof, maintOn: true }, { ...prof, canvasCheckOn: true }, { ...prof, workW: NaN },
  { ...prof, workH: 0 }, { ...prof, originX: Infinity }, { ...prof, originY: 120 }]) blocked(make(), profile);
for (const context of [{ W: NaN, H: 80 }, { W: 100, H: 0 }]) blocked(make(), prof, context);
blocked({});
blocked(make({ version: 2 }));
blocked(make({ error: "Purge overflow\nG28" }));
assert.ok(!/^G28$/m.test(inkDecayGcode(make({ error: "Purge overflow\nG28" }), ctx, prof)), "Errors cannot inject G-code");
for (const changes of [{ stampDepth: NaN }, { inkDepth: -1 }, { stampDwell: Infinity }, { inkRepetitions: 0 },
  { inkRepetitions: 1.5 }, { travelZ: 1 }, { zMin: 0 }, { zMax: 2 }, { travelSpeed: 0 }, { zSpeed: -1 },
  { inkX: 198 }, { inkX: 50, inkY: 50 }, { purgeX: 90 }, { purgeWidth: 70 }, { purgeSpacing: 0 },
  { purgeCapacity: 0 }, { purgeEnabled: false }, { inkY: 43, inkX: 143 }])
  blocked(make({ settings: { ...settings, ...changes } }));
for (const curveValues of [[], [1, NaN], [1, 1.1], [1, -.1]]) blocked(make({ curve: curveValues }));
blocked(make({ operations: [] }));
blocked(make({ operations: operations.slice(1) }));
for (const changes of [{ type: "MOVE" }, { space: "machine" }, { inkStep: 2 }, { density: .5 },
  { x: NaN }, { x: 1 }, { x: 300 }]) {
  const sequence = operations.map(o => ({ ...o }));
  Object.assign(sequence[1], changes);
  blocked(make({ operations: sequence }));
}
{
  const sequence = operations.map(o => ({ ...o }));
  sequence[4].x++;
  blocked(make({ operations: sequence }));
}
{
  const sequence = operations.map(o => ({ ...o }));
  sequence[3] = op("STAMP_PURGE", 144, 43, 3);
  blocked(make({ operations: sequence }));
}
{
  // A measured curve need not darken monotonically: physical step order still rules.
  const nonMonotonic = [.9, .6, .7, .4];
  const ps = make({ curve: nonMonotonic, operations: operations.map(o => ({ ...o, density: nonMonotonic[o.inkStep - 1] })) });
  assert.equal(inkDecayExportError(ps, ctx, prof), "");
}
for (const mutate of [ps => ps.paths.pop(), ps => ps.paths.push(ps.paths[0]),
  ps => { ps.paths[0].pts[0][0]++; }, ps => { ps.paths[0].__stamp.x++; },
  ps => { ps.paths[0].opacity = .2; }, ps => { ps.paths[0].layer = 1; },
  ps => { ps.paths[0].__stamp.pointId = ps.paths[1].__stamp.pointId; }]) {
  const ps = make(); mutate(ps); blocked(ps);
}

// Exercise the real scheduler and its 24-vertex preview geometry together.
{
  const image = { w: 4, h: 1, g: [1, .8, .6, .4] };
  const ps = buildInkDecayJob({ image, points: [[15, 40], [35, 40], [65, 40], [85, 40]],
    params: { ...settings, maxStampsPerLoad: 4, toneSteps: 4, decayFactor: .8, margin: 0 }, ctx });
  assert.equal(ps.inkDecay.error, "");
  assert.equal(inkDecayExportError(ps, ctx, prof), "");
  assert.equal((inkDecayGcode(ps, ctx, prof).match(/ STAMP_ARTWORK /g) || []).length, ps.paths.length);
}
{
  const context = { W: 100, H: 100 };
  const ps = buildInkDecayJob({ params: { ...settings, mode: "Calibration", calibrationStamps: 6,
    calibrationColumns: 3, calibrationRepeats: 2, spacing: 8, purgeX: -9999, purgeWidth: 0 }, ctx: context });
  assert.equal(ps.inkDecay.error, "");
  assert.equal(ps.inkDecay.stats.purgeStamps, 0);
  assert.equal(inkDecayExportError(ps, context, prof), "", "Unused purge geometry never blocks a calibration sequence");
  assert.equal((inkDecayGcode(ps, context, prof).match(/ LOAD_INK /g) || []).length, 2);
  assert.equal((inkDecayGcode(ps, context, prof).match(/ STAMP_ARTWORK /g) || []).length, 12);
}
{
  const defaults = Object.fromEntries(inkDecayNode.params.map(p => [p.key, p.def]));
  const params = { ...defaults, ...settings, source: "Tone ramp", spacing: 20, toneSteps: 4, maxStampsPerLoad: 4 };
  const ps = inkDecayNode.compute([], params, ctx, {});
  assert.equal(ps.inkDecay.error, "");
  assert.ok(ps.paths.length > 0);
  assert.equal(inkDecayExportError(ps, ctx, prof), "", "Registry node output exports directly without a preview conversion");
  assert.equal((inkDecayGcode(ps, ctx, prof).match(/ STAMP_ARTWORK /g) || []).length, ps.paths.length);
  const corrupted = structuredClone(ps);
  corrupted.paths[0].pts[0][0] += 2;
  blocked(corrupted);
}
console.log("Ink Decay export: coordinate spaces, reload/purge state, safe travel, repetitions, limits and refusal checks passed.");
