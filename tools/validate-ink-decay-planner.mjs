import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { planInkDecay, sequentialInkSummary, inkPurgeLayout, INK_OPTIMIZATION_MODES } from "../src/ink-decay-planner.js";
import { stampCycleSeconds } from "../src/ink-decay-stats.js";

const curve = [1, .7, .8, .2]; // Physical order deliberately is not optical order.
const settings = { diameter: 2, inkX: 120, inkY: 10, purgeEnabled: true,
  purgeX: 120, purgeY: 20, purgeWidth: 40, purgeHeight: 80, purgeSpacing: 3, purgeCapacity: 1000,
  travelSpeed: 1800, stampZ: 0, stampDepth: .2, stampDwell: 150, inkZ: 0, inkDepth: .2, inkDwell: 500,
  inkRepetitions: 1, loadWait: 200, travelZ: 3, zSpeed: 120, zMin: -2, zMax: 10,
  weightTravel: 1, weightReload: 1, weightPurge: 1 };
const ctx = { W: 100, H: 100, machine: { originX: 10, originY: 15, flipY: true } };
const point = (id, x, y, inkStep) => ({ id, x, y, inkStep, density: curve[inkStep - 1], desiredDensity: curve[inkStep - 1] });
const base = [point(20, 10, 10, 4), point(5, 30, 10, 3), point(80, 50, 10, 2), point(99, 70, 10, 1)];
const plan = (mode, points = base, changes = {}, c = curve) => planInkDecay(points, c, { ...settings, optimization: mode, ...changes }, ctx);
const ids = job => job.operations.filter(op => op.type === "STAMP_ARTWORK").map(op => op.pointId);
const assertPhysical = (job, points = base, c = curve) => {
  let step = null;
  const found = new Set(), byId = new Map(points.map(q => [q.id, q]));
  for (const op of job.operations) {
    assert.ok(op.type === "LOAD_INK" || op.type === "STAMP_ARTWORK" || op.type === "STAMP_PURGE");
    if (op.type === "LOAD_INK") { assert.equal(op.space, "machine"); assert.equal(op.inkStep, 1); step = 1; }
    else {
      assert.equal(op.inkStep, step);
      if (op.type === "STAMP_ARTWORK") {
        const original = byId.get(op.pointId); assert.ok(original); assert.ok(!found.has(op.pointId)); found.add(op.pointId);
        assert.equal(op.space, "artwork"); assert.equal(op.x, original.x); assert.equal(op.y, original.y);
        assert.equal(op.inkStep, original.inkStep); assert.equal(op.density, original.density);
      } else assert.equal(op.space, "machine");
      step++;
    }
    assert.equal(op.density, c[op.inkStep - 1]);
  }
  assert.equal(found.size, points.length);
  assert.equal(job.stats.currentInkStep, step ?? 1);
};
for (const mode of INK_OPTIMIZATION_MODES) {
  const job = plan(mode);
  assertPhysical(job);
  assert.deepEqual(job, plan(mode), `${mode} is deterministic`);
  assert.equal(job.optimization.requestedMode, mode);
}
const sequential = plan("Sequential"), ink = plan("Ink Priority");
assert.deepEqual(ids(sequential), base.map(q => q.id));
assert.equal(sequential.stats.purgeStamps, 6); assert.equal(sequential.stats.reloads, 4);
assert.deepEqual(ids(ink), [99, 80, 5, 20]);
assert.equal(ink.stats.purgeStamps, 0); assert.equal(ink.stats.reloads, 1);
assert.deepEqual(base.map(q => q.id), [20, 5, 80, 99], "Planning does not mutate geometry or source order");
assert.equal(ink.stats.toneError, 0);
assert.equal(ink.stats.maxToneError, 0);
assert.equal(ink.optimization.baseline.purgeStamps, 6);

// The optimized sequence can fit when the original ordering cannot.
const capacity = plan("Ink Priority", base, { purgeCapacity: 0, purgeEnabled: false });
assertPhysical(capacity);
assert.equal(capacity.optimization.baseline.feasible, false);
assert.equal(capacity.stats.purgeStamps, 0);
assert.throws(() => plan("Sequential", base, { purgeCapacity: 0 }), /purge area is full/);
const impossible = [point(0, 10, 10, 3)];
for (const mode of INK_OPTIMIZATION_MODES) assert.throws(() => plan(mode, impossible, { purgeCapacity: 0 }), /capacity|purge area is full/);

// Preserve every earlier overlapping disk, including duplicate points and
// transitive A→B→C chains where A and C are physically disjoint.
const overlapping = [point(19, 10, 10, 4), point(2, 11.5, 10, 2), point(7, 13, 10, 1),
  point(4, 11.5, 10, 3), point(81, 40, 10, 1)];
for (const mode of INK_OPTIMIZATION_MODES) {
  const job = plan(mode, overlapping); assertPhysical(job, overlapping);
  const order = ids(job);
  for (let i = 0; i < overlapping.length; i++) for (let j = i + 1; j < overlapping.length; j++) {
    if (Math.hypot(overlapping[i].x - overlapping[j].x, overlapping[i].y - overlapping[j].y) < settings.diameter)
      assert.ok(order.indexOf(overlapping[i].id) < order.indexOf(overlapping[j].id), `${mode} preserves wet overlap ${i}→${j}`);
  }
}
const tangent = [point(0, 10, 10, 2), point(1, 12, 10, 1)];
assert.deepEqual(ids(plan("Ink Priority", tangent)), [1, 0], "Exactly tangent disks can reorder");
const almostOverlap = [point(0, 10, 10, 2), point(1, 12 - 1e-10, 10, 1)];
assert.deepEqual(ids(plan("Ink Priority", almostOverlap)), [0, 1], "Any strictly overlapping footprint preserves order");
const roundedOverlap = [point(0, 10.00006, 10.00006, 2), point(1, 11.41428, 11.41428, 1)];
assert.ok(Math.hypot(roundedOverlap[0].x - roundedOverlap[1].x, roundedOverlap[0].y - roundedOverlap[1].y) > settings.diameter);
for (const machineContext of [{ W: 100, H: 100 }, ctx]) {
  for (const mode of INK_OPTIMIZATION_MODES) {
    const job = planInkDecay(roundedOverlap, curve, { ...settings, optimization: mode }, machineContext);
    assert.deepEqual(ids(job), [0, 1], `${mode} preserves disks that overlap only after machine-coordinate rounding`);
  }
}

// A deliberately dense cloud exceeds the dependency budget. The complete
// original sequence survives, with an explicit fallback reason.
const dense = Array.from({ length: 700 }, (_, i) => point(i, 20, 20, i % 4 + 1));
const denseJob = plan("Balanced", dense, { purgeCapacity: 100000, purgeWidth: 1000, purgeHeight: 1000 });
assert.equal(denseJob.optimization.mode, "Sequential");
assert.ok(denseJob.optimization.notes.some(note => /dense overlapping/.test(note)));
assert.deepEqual(ids(denseJob), dense.map(q => q.id));

// Identical-tone routes can reduce XY travel without changing ink consumption.
const route = [point(10, 90, 90, 1), point(11, 10, 10, 1), point(12, 85, 90, 1), point(13, 15, 10, 1)];
const seqRoute = plan("Sequential", route, {}, [1]);
const distanceRoute = plan("Distance Priority", route, {}, [1]);
assert.ok(distanceRoute.stats.travelDistance <= seqRoute.stats.travelDistance + 1e-8);
assertPhysical(distanceRoute, route, [1]);
const sparseSteps = [point(0, 10, 10, 1), point(1, 20, 10, 1), point(2, 30, 10, 4), point(3, 40, 10, 4)];
const filledLoads = plan("Ink Priority", sparseSteps);
assert.equal(filledLoads.stats.reloads, 2, "Ink Priority fills each load across unused intermediate physical steps before reloading");
assert.deepEqual(filledLoads.operations.filter(op => op.type === "STAMP_ARTWORK").map(op => op.inkStep), [1, 4, 1, 4]);

// Baseline comparison prevents a heuristic from worsening its own objective.
for (let trial = 0; trial < 20; trial++) {
  const fixture = Array.from({ length: 35 }, (_, i) => point(i, 4 + ((i * 37 + trial * 11) % 90), 4 + ((i * 23 + trial * 7) % 90), (i * 7 + trial) % 4 + 1));
  const original = plan("Sequential", fixture);
  const distanceJob = plan("Distance Priority", fixture);
  assert.ok(distanceJob.stats.travelDistance <= original.stats.travelDistance + 1e-8);
  const inkJob = plan("Ink Priority", fixture);
  assert.ok(inkJob.stats.reloads < original.stats.reloads ||
    (inkJob.stats.reloads === original.stats.reloads && inkJob.stats.purgeStamps <= original.stats.purgeStamps));
  const weights = { weightTravel: .7, weightReload: 4, weightPurge: 2 };
  const balanced = plan("Balanced", fixture, weights);
  const cost = stats => stats.travelDistance / settings.travelSpeed * 60 * weights.weightTravel
    + stats.reloads * stampCycleSeconds(settings, "LOAD_INK") * weights.weightReload
    + stats.purgeStamps * stampCycleSeconds(settings, "STAMP_PURGE") * weights.weightPurge;
  assert.ok(cost(balanced.stats) <= cost(original.stats) + 1e-8);
  assert.ok(cost(balanced.stats) <= cost(distanceJob.stats) + 1e-8, "Balanced can reuse a better Distance candidate");
  assert.ok(cost(balanced.stats) <= cost(inkJob.stats) + 1e-8, "Balanced can reuse a better Ink candidate");
  assertPhysical(balanced, fixture);
}

const allZero = plan("Balanced", base, { weightTravel: 0, weightReload: 0, weightPurge: 0 });
assert.equal(allZero.optimization.mode, "Sequential");
assert.deepEqual(ids(allZero), ids(sequential));
for (const weight of [-1, NaN, Infinity]) assert.throws(() => plan("Balanced", base, { weightTravel: weight }), /weights/);
assert.equal(plan("Distance Priority", base, { weightTravel: -1 }).optimization.requestedMode, "Distance Priority", "Hidden Balanced weights are unused by other modes");
const invalidTiming = plan("Balanced", base, { travelSpeed: 0 });
assert.equal(invalidTiming.optimization.mode, "Sequential"); assert.equal(invalidTiming.stats.estimateAvailable, false);
assert.ok(invalidTiming.optimization.notes.some(note => /timing is unavailable/.test(note)));

const calibration = Array.from({ length: 12 }, (_, i) => ({ ...point(i, 5 + (i % 4) * 10, 5 + Math.floor(i / 4) * 10, i % 4 + 1), repeat: Math.floor(i / 4) + 1 }));
const calJob = plan("Unsupported hidden choice", calibration, { mode: "Calibration", weightPurge: NaN, purgeCapacity: -1 });
assert.equal(calJob.optimization.mode, "Sequential"); assert.equal(calJob.stats.reloads, 3); assert.equal(calJob.stats.purgeStamps, 0);
assert.equal(calJob.stats.purgeCapacity, 0); assert.deepEqual(ids(calJob), calibration.map(q => q.id));
assertPhysical(calJob, calibration);

assert.equal(plan("Balanced", []).operations.length, 0);
assert.throws(() => plan("Other"), /supported/);
assert.throws(() => plan("Sequential", [base[0], base[0]]), /unique/);
assert.throws(() => plan("Sequential", [{ ...base[0], density: .123 }]), /assigned density/);
const summary = sequentialInkSummary(base, curve, { ...settings, purgeCapacity: 1 });
assert.equal(summary.feasible, false); assert.equal(summary.purgeStamps, 6); assert.equal(summary.reloads, 4);
assert.equal(summary.requiredOperations, 14);
// The operation guard admits the complete last legal job and throws before
// exposing any partial result for a job just over the same physical limit.
{
  const c = Array.from({ length: 199 }, (_, i) => 1 - i / 199);
  const fixture = Array.from({ length: 1001 }, (_, i) => ({ id: i, x: 4 + (i % 100) * 4, y: 4 + Math.floor(i / 100) * 4,
    inkStep: 199, density: c[198] }));
  const p = { ...settings, optimization: "Sequential", purgeWidth: 2000, purgeHeight: 2000, purgeCapacity: 250000 };
  const lastLegal = planInkDecay(fixture.slice(0, 1000), c, p, ctx);
  assert.equal(lastLegal.operations.length, 200000);
  assert.equal(lastLegal.stats.artworkStamps, 1000);
  const tooMany = sequentialInkSummary(fixture, c, p);
  assert.equal(tooMany.requiredOperations, 200200);
  assert.equal(tooMany.feasible, false);
  assert.match(tooMany.error, /operation limit/);
  assert.throws(() => planInkDecay(fixture, c, p, ctx), /operation limit/);
}
const grid = inkPurgeLayout({ ...settings, purgeSpacing: .1, purgeLayout: "Serpentine grid" });
assert.equal(grid.pitch, settings.diameter);
assert.ok(grid.point(grid.columns).x > grid.point(grid.columns - 1).x - 1e-8);

if (process.env.INK_PLANNER_BENCH) {
  for (const [count, steps] of [[25000, 20], [10000, 200]]) {
    const c = Array.from({ length: steps }, (_, i) => 1 - i / steps);
    const fixture = Array.from({ length: count }, (_, i) => ({ id: i, x: 4 + (i % 200) * 4, y: 4 + Math.floor(i / 200) * 4,
      inkStep: i % steps + 1, density: c[i % steps] }));
    for (const mode of INK_OPTIMIZATION_MODES) {
      const start = performance.now();
      const result = planInkDecay(fixture, c, { ...settings, diameter: 1, optimization: mode,
        purgeWidth: 2000, purgeHeight: 2000, purgeCapacity: 200000 }, { W: 1000, H: 1000 });
      const ms = performance.now() - start;
      console.log(`Planner benchmark: ${count} points / ${steps} steps / ${mode}: ${ms.toFixed(0)} ms, ${result.operations.length} operations, actual ${result.optimization.mode}`);
      assert.equal(result.stats.artworkStamps, count);
    }
  }
}
console.log("Ink planner: exact physical steps, deterministic routes, wet-overlap order, bounded fallbacks, capacity, objectives and calibration passed.");
