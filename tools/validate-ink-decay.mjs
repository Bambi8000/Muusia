import assert from "node:assert/strict";
import { buildInkDecayJob, INK_DECAY_DEFAULTS, simulatedInkCurve, selectInkTones } from "../src/ink-decay.js";

const ctx = { W: 100, H: 100, machine: { originX: 20, originY: 30, workW: 400, workH: 300, flipY: true } };
const params = { ...INK_DECAY_DEFAULTS, diameter: 6, spacing: 10, margin: 10,
  maxStampsPerLoad: 4, toneSteps: 4, decayFactor: .5, minDensity: 0, whiteCutoff: 0,
  purgeX: 140, purgeY: 30, purgeWidth: 40, purgeHeight: 40, purgeSpacing: 8 };
const points = [1, .125, .5, 1, 0].map((density, index) => ({ x: 10 + index * 10, y: 10, density }));
const make = changes => buildInkDecayJob({ points, params: { ...params, ...changes }, ctx });
const first = make({});
assert.equal(first.inkDecay.error, "");
assert.deepEqual(first, make({}), "Identical inputs generate identical geometry, tones, operations and statistics");
assert.deepEqual(first.inkDecay.curve, [1, .5, .25, .125]);
assert.equal(first.inkDecay.points.length, 4, "White source point is skipped");
assert.deepEqual(first.inkDecay.points.map(p => p.inkStep), [1, 4, 2, 1]);
assert.deepEqual(first.inkDecay.operations.map(o => o.type), [
  "LOAD_INK", "STAMP_ARTWORK", "STAMP_PURGE", "STAMP_PURGE", "STAMP_ARTWORK",
  "LOAD_INK", "STAMP_PURGE", "STAMP_ARTWORK", "LOAD_INK", "STAMP_ARTWORK",
]);
assert.equal(first.inkDecay.stats.artworkStamps, 4);
assert.equal(first.inkDecay.stats.purgeStamps, 3);
assert.equal(first.inkDecay.stats.reloads, 3);
assert.equal(first.inkDecay.stats.currentInkStep, 2, "Current step always identifies the next impression");
assert.equal(first.inkDecay.stats.currentDensity, .5);
assert.equal(first.inkDecay.stats.inkUtilization, 4 / 7);
let step = null;
for (const operation of first.inkDecay.operations) {
  if (operation.type === "LOAD_INK") {
    step = 1;
    assert.equal(operation.space, "machine");
    assert.equal(operation.x, params.inkX, "Ink station stays in machine space");
  } else {
    assert.equal(operation.inkStep, step);
    assert.equal(operation.density, first.inkDecay.curve[step - 1]);
    if (operation.type === "STAMP_ARTWORK") assert.equal(operation.space, "artwork");
    else {
      assert.equal(operation.space, "machine");
      assert.ok(operation.x - params.diameter / 2 >= params.purgeX);
      assert.ok(operation.x + params.diameter / 2 <= params.purgeX + params.purgeWidth);
      assert.ok(operation.y - params.diameter / 2 >= params.purgeY);
      assert.ok(operation.y + params.diameter / 2 <= params.purgeY + params.purgeHeight);
    }
    step++;
  }
}
for (const path of first.paths) {
  assert.equal(path.__stamp.diameter, 6);
  assert.equal(path.opacity, path.__stamp.density);
  assert.equal(path.pts.length, 24);
  assert.ok(Math.abs(Math.hypot(path.pts[0][0] - path.__stamp.x, path.pts[0][1] - path.__stamp.y) - 3) < 1e-9);
}
const failed = changes => {
  const job = make(changes);
  assert.ok(job.inkDecay.error, JSON.stringify(changes));
  assert.deepEqual(job.inkDecay.operations, [], "Refusals never expose a partially runnable operation sequence");
  return job;
};
assert.match(failed({ purgeCapacity: 2 }).inkDecay.error, /purge area is full/i);
assert.match(failed({ purgeEnabled: false }).inkDecay.error, /needs purge/i);
assert.match(failed({ purgeX: 30, purgeY: 40 }).inkDecay.error, /overlaps/i);
for (const bad of [{ diameter: NaN }, { toneSteps: Infinity }, { toneSteps: 2.3 }, { minDensity: .9, maxDensity: .1 },
  { spacing: 0 }, { gamma: -1 }, { purgeCapacity: -1 }, { mode: "Balanced" }, { curveSource: "Other" }]) failed(bad);
const smallPurge = make({ purgeWidth: 5 });
assert.match(smallPurge.inkDecay.error, /purge area is full/i);

// Measured reversals stay at their original physical indexes.
const measured = { name: "Non-monotonic sample", curve: [1, .4, .7, .2], metadata: {} };
const lut = buildInkDecayJob({ points: [{ x: 10, y: 10, density: .7 }, { x: 20, y: 10, density: .4 }],
  params: { ...params, curveSource: "Calibration LUT" }, ctx, profile: measured });
assert.equal(lut.inkDecay.error, "");
assert.deepEqual(lut.inkDecay.curve, measured.curve);
assert.deepEqual(lut.inkDecay.points.map(p => p.inkStep), [3, 2]);
assert.equal(lut.inkDecay.stats.reloads, 2, "Physical step reversals need reloading even if the density gets lighter");
assert.deepEqual(measured.curve, [1, .4, .7, .2], "The profile is never sorted or mutated");
assert.equal(buildInkDecayJob({ points, params: { ...params, curveSource: "Calibration LUT" }, ctx }).inkDecay.operations.length, 0);
assert.deepEqual(simulatedInkCurve(3, .8), [1, .8, .8 ** 2]);
assert.deepEqual(selectInkTones([1, .5, .5, .2], 4, 0, 1).map(t => t.inkStep), [1, 2, 4]);
assert.deepEqual(selectInkTones([1, .4, .7, .2], 3, 0, 1).map(t => t.inkStep), [1, 3, 4]);
assert.deepEqual(selectInkTones([1, 1, 1], 8, 0, 1), [{ inkStep: 1, density: 1 }]);

// Source raster darkness uses the established Muusia representation: 0 white, 1 black.
const image = { w: 2, h: 1, g: [1, 0] };
const imageParams = { ...params, diameter: 10, spacing: 10, margin: 10, toneSteps: 2 };
const raster = buildInkDecayJob({ image, params: imageParams, ctx });
assert.equal(raster.inkDecay.error, "");
assert.equal(raster.inkDecay.points.length, 16, "The white half is omitted, leaving four columns and four rows");
assert.ok(raster.inkDecay.points.every(p => p.x < 50));
const inverse = buildInkDecayJob({ image, params: { ...imageParams, invert: true }, ctx });
assert.equal(inverse.inkDecay.points.length, 16);
assert.ok(inverse.inkDecay.points.every(p => p.x > 50));
assert.equal(buildInkDecayJob({ image: { w: 2, h: 1, g: [NaN, 0] }, params: imageParams, ctx }).inkDecay.operations.length, 0);
assert.match(buildInkDecayJob({ params, ctx }).inkDecay.error, /load.*image/i);
assert.match(buildInkDecayJob({ image, params: { ...imageParams, diameter: .1, spacing: .1 }, ctx }).inkDecay.error, /increase point spacing/);
const outOfBounds = buildInkDecayJob({ points: [[1, 1, 1]], params, ctx });
assert.match(outOfBounds.inkDecay.error, /footprint.*outside/);
const empty = buildInkDecayJob({ points: [], params, ctx });
assert.equal(empty.inkDecay.error, "");
assert.equal(empty.paths.length, 0);
assert.equal(empty.inkDecay.operations.length, 0);

// Each calibration repeat starts with fresh ink, then exhausts the entire series.
const calibrationCtx = { W: 297, H: 210 };
const calibration = buildInkDecayJob({ params: { ...params, mode: "Calibration", calibrationStamps: 24,
  calibrationColumns: 12, calibrationRepeats: 3 }, ctx: calibrationCtx });
assert.equal(calibration.inkDecay.error, "");
assert.equal(calibration.inkDecay.curve.length, 24, "Calibration count is independent of artwork's stamps-per-load limit");
assert.equal(calibration.inkDecay.operations.length, 75);
assert.equal(calibration.inkDecay.stats.artworkStamps, 72);
assert.equal(calibration.inkDecay.stats.purgeStamps, 0);
assert.equal(calibration.inkDecay.stats.reloads, 3);
assert.equal(calibration.inkDecay.stats.currentInkStep, 25);
assert.equal(calibration.inkDecay.stats.currentDensity, null, "Exhausted curves never extrapolate measured densities");
for (let i = 0; i < 3; i++) {
  assert.equal(calibration.inkDecay.operations[i * 25].type, "LOAD_INK");
  assert.deepEqual(calibration.inkDecay.operations.slice(i * 25 + 1, i * 25 + 25).map(o => o.inkStep), Array.from({ length: 24 }, (_, j) => j + 1));
}
assert.equal(calibration.inkDecay.calibration.labels.filter(l => /^\d+$/.test(l.text)).length, 72);
const independentCalibration = buildInkDecayJob({ params: { ...params, mode: "Calibration", calibrationStamps: 4,
  minDensity: .99, maxDensity: .95, toneSteps: .1, gamma: -2, whiteCutoff: 2, maxStampsPerLoad: -1,
  purgeWidth: -1, purgeCapacity: -1 }, ctx: calibrationCtx });
assert.equal(independentCalibration.inkDecay.error, "", "Hidden artwork-only settings never block physical calibration");
assert.deepEqual(independentCalibration.inkDecay.tones.map(t => t.inkStep), [1, 2, 3, 4]);
assert.equal(independentCalibration.inkDecay.stats.artworkStamps, 12);
assert.equal(independentCalibration.inkDecay.stats.purgeCapacity, 0, "Calibration never reserves an unused purge area");
const blankLut = buildInkDecayJob({ params: { ...params, mode: "Calibration", calibrationStamps: 4,
  curveSource: "Calibration LUT" }, ctx: calibrationCtx, profile: { name: "Blank material test", curve: [0, 0, 0, 0] } });
assert.equal(blankLut.inkDecay.error, "", "Calibration can test a physically white or repeated measured curve");
assert.equal(blankLut.inkDecay.operations.filter(o => o.type === "STAMP_ARTWORK").length, 12);
const tooSmall = buildInkDecayJob({ params: { ...params, mode: "Calibration", calibrationStamps: 200 }, ctx });
assert.match(tooSmall.inkDecay.error, /complete calibration grid does not fit/);

// Dense purges remain distinct and obey at least the full stamp diameter.
const dense = buildInkDecayJob({ points: [[20, 20, .125], [30, 20, .125]],
  params: { ...params, purgeSpacing: .1, purgeLayout: "Serpentine grid" }, ctx });
assert.equal(dense.inkDecay.error, "");
const purges = dense.inkDecay.operations.filter(o => o.type === "STAMP_PURGE");
assert.equal(purges.length, 6);
for (let i = 0; i < purges.length; i++) for (let j = i + 1; j < purges.length; j++) {
  assert.ok(Math.hypot(purges[i].x - purges[j].x, purges[i].y - purges[j].y) >= params.diameter - 1e-9);
}
console.log("Ink Decay: deterministic raster tones, measured LUT indexes, state scheduling, purge capacity, footprints and calibration checks passed.");
