import assert from "node:assert/strict";
import { buildInkDecayJob, INK_DECAY_DEFAULTS } from "../src/ink-decay.js";
import { INK_OPTIMIZATION_MODES } from "../src/ink-decay-planner.js";
import { inkDecayGcode, inkDecayExportError } from "../src/ink-decay-export.js";
import { DEFAULT_STAMP_MACHINE, machineCtx } from "../src/machine.js";

const machine = { ...DEFAULT_STAMP_MACHINE, workW: 400, workH: 300, originX: 20, originY: 30, flipY: true };
const ctx = { W: 120, H: 100, machine: machineCtx(machine) };
const params = { ...INK_DECAY_DEFAULTS, diameter: 6, toneSteps: 4, minDensity: 0, whiteCutoff: 0,
  maxStampsPerLoad: 4, decayFactor: .5, inkX: 250, inkY: 20,
  purgeX: 250, purgeY: 50, purgeWidth: 96, purgeHeight: 160, purgeCapacity: 1000 };
const densities = [.125, 1, .25, .5];
const points = Array.from({ length: 32 }, (_, i) => ({ x: 12 + (i % 8) * 12, y: 12 + Math.floor(i / 8) * 12, density: densities[i % 4] }));
const make = (optimization, changes = {}, source = points) => buildInkDecayJob({ points: source, params: { ...params, optimization, ...changes }, ctx });
const sequential = make("Sequential");
assert.equal(sequential.inkDecay.error, "");
for (const mode of INK_OPTIMIZATION_MODES) {
  const output = make(mode), job = output.inkDecay;
  assert.equal(job.error, "", mode);
  assert.deepEqual(output, make(mode), `${mode}: deterministic plan and statistics`);
  assert.deepEqual(output.paths, sequential.paths, `${mode}: preview geometry and tones remain unchanged`);
  assert.deepEqual(job.points, sequential.inkDecay.points, `${mode}: original artwork order stays separate from physical execution`);
  assert.equal(job.stats.artworkStamps, points.length);
  assert.equal(job.stats.toneError, 0);
  assert.equal(job.stats.estimateAvailable, true);
  assert.ok(job.stats.estimatedTimeSeconds > 0);
  assert.ok(job.stats.travelDistance > 0);
  assert.equal(job.optimization.baseline.artworkStamps, points.length);
  assert.equal(job.optimization.baseline.purgeStamps, sequential.inkDecay.stats.purgeStamps);
  assert.equal(job.optimization.baseline.reloads, sequential.inkDecay.stats.reloads);
  assert.equal(inkDecayExportError(output, ctx, machine), "", mode);
  const code = inkDecayGcode(output, ctx, machine);
  assert.ok(!code.includes("export blocked"), mode);
  assert.equal((code.match(/ STAMP_ARTWORK inkStep=/g) || []).length, points.length);
  assert.equal((code.match(/ STAMP_PURGE inkStep=/g) || []).length, job.stats.purgeStamps);
  let z = params.travelZ, contacts = 0;
  for (const line of code.split("\n")) {
    const body = line.split(";")[0];
    if (/^G1 X/.test(body)) assert.equal(z, params.travelZ, "Every optimized XY move starts at the full travel height");
    const match = body.match(/^G1 Z(-?[\d.]+)/);
    if (match) { z = +match[1]; if (z < params.stampZ) contacts++; }
  }
  assert.equal(contacts, points.length + job.stats.purgeStamps + job.stats.reloads * params.inkRepetitions);
  assert.equal(z, params.travelZ);
}
const ink = make("Ink Priority");
assert.equal(ink.inkDecay.stats.purgeStamps, 0, "Matching artwork consumes the full physical curve without discard stamps");
assert.ok(ink.inkDecay.stats.reloads < sequential.inkDecay.stats.reloads);
assert.match(make("Sequential", { purgeCapacity: 0 }).inkDecay.error, /purge/);
const rescued = make("Ink Priority", { purgeCapacity: 0 });
assert.equal(rescued.inkDecay.error, "", "Reordering can make a capacity-blocked Sequential job feasible");
assert.equal(rescued.inkDecay.stats.purgeStamps, 0);
assert.equal(rescued.inkDecay.optimization.baseline.feasible, false);

// Preserve the physical overprinting order even when another ink step would
// otherwise provide an attractive candidate for optimization.
const overlaps = [{ x: 20, y: 20, density: .125 }, { x: 22, y: 20, density: 1 },
  { x: 24, y: 20, density: .5 }, { x: 70, y: 20, density: .25 }, { x: 20, y: 22, density: .25 }];
for (const mode of INK_OPTIMIZATION_MODES) {
  const job = make(mode, {}, overlaps).inkDecay;
  assert.equal(job.error, "", mode);
  const order = job.operations.filter(o => o.type === "STAMP_ARTWORK").map(o => o.pointId);
  for (let i = 0; i < overlaps.length; i++) for (let j = i + 1; j < overlaps.length; j++) {
    if (Math.hypot(overlaps[i].x - overlaps[j].x, overlaps[i].y - overlaps[j].y) < params.diameter)
      assert.ok(order.indexOf(i) < order.indexOf(j), `${mode}: original relative order of overlapping marks`);
  }
}
const calibrationParams = { ...params, mode: "Calibration", calibrationStamps: 4, calibrationColumns: 4, calibrationRepeats: 2 };
const calibration = mode => buildInkDecayJob({ params: { ...calibrationParams, optimization: mode }, ctx });
for (const mode of INK_OPTIMIZATION_MODES) {
  const job = calibration(mode).inkDecay;
  assert.equal(job.error, "");
  assert.equal(job.optimization.mode, "Sequential");
  assert.deepEqual(job.operations, calibration("Sequential").inkDecay.operations);
}
// Run an optically non-monotonic measured curve through the real core and
// exporter, not only through the standalone scheduling adapter.
const profile = { name: "Measured reversals", curve: [1, .4, .7, .2], metadata: {} };
const measuredPoints = points.map((point, i) => ({ ...point, density: profile.curve[(i * 3) % 4] }));
for (const mode of INK_OPTIMIZATION_MODES) {
  const output = buildInkDecayJob({ points: measuredPoints, profile,
    params: { ...params, optimization: mode, curveSource: "Calibration LUT" }, ctx });
  assert.equal(output.inkDecay.error, "");
  assert.deepEqual(output.inkDecay.curve, profile.curve);
  assert.equal(inkDecayExportError(output, ctx, machine), "");
  for (const operation of output.inkDecay.operations)
    assert.equal(operation.density, profile.curve[operation.inkStep - 1]);
}
console.log("Ink Decay optimization integration: four modes, immutable artwork, exact tones, capacity rescue, overlap precedence, calibration and safe real G-code passed.");
