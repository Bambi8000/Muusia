import assert from "node:assert/strict";
import { inkDecayStatistics, machineStampPoint, stampCycleSeconds } from "../src/ink-decay-stats.js";
import { buildInkDecayJob, INK_DECAY_DEFAULTS } from "../src/ink-decay.js";
import { inkDecayGcode } from "../src/ink-decay-export.js";

const close = (actual, expected, note = "") => assert.ok(Math.abs(actual - expected) < 1e-8, `${note}: ${actual} != ${expected}`);
const settings = { ...INK_DECAY_DEFAULTS, diameter: 2, stampZ: 1, stampDepth: .5, stampDwell: 200,
  inkZ: 2, inkDepth: .25, inkDwell: 500, inkRepetitions: 2, loadWait: 300,
  travelZ: 5, travelSpeed: 600, zSpeed: 120, zMin: -2, zMax: 10,
  inkX: 120, inkY: 10, purgeX: 120, purgeY: 30, purgeWidth: 20, purgeHeight: 20,
  purgeSpacing: 4, purgeCapacity: 1000, artworkWidth: 100, artworkHeight: 80 };
const ctx = { W: 100, H: 80, machine: { originX: 10, originY: 20, flipY: false } };
const curve = [1, .7, .4];
const points = [{ id: 7, x: 20, y: 30, desiredDensity: .9, density: 1 }, { id: 8, x: 40, y: 30, desiredDensity: .5, density: .4 }];
const operations = [
  { type: "LOAD_INK", x: 120, y: 10, space: "machine", inkStep: 1, density: 1 },
  { type: "STAMP_ARTWORK", x: 20, y: 30, space: "artwork", inkStep: 1, density: 1, pointId: 7 },
  { type: "STAMP_PURGE", x: 121, y: 31, space: "machine", inkStep: 2, density: .7 },
  { type: "STAMP_ARTWORK", x: 40, y: 30, space: "artwork", inkStep: 3, density: .4, pointId: 8 },
];

assert.deepEqual(machineStampPoint(operations[1], settings, ctx), [30, 50]);
assert.deepEqual(machineStampPoint(operations[1], settings, { ...ctx, machine: { ...ctx.machine, flipY: true } }), [30, 70]);
assert.deepEqual(machineStampPoint(operations[0], settings, { ...ctx, machine: { originX: 500, originY: 900, flipY: true } }), [120, 10]);
assert.deepEqual(machineStampPoint({ ...operations[1], x: 20.123456 }, settings, ctx), [30.1235, 50]);
assert.equal(machineStampPoint({ ...operations[1], x: NaN }, settings, ctx), null);
assert.equal(machineStampPoint({ ...operations[1], space: "unknown" }, settings, ctx), null);
assert.equal(machineStampPoint(operations[1], {}, { machine: { flipY: true } }), null);
assert.deepEqual(machineStampPoint(operations[1], settings, { machine: { flipY: true } }), [20, 50]);
close(stampCycleSeconds(settings, "STAMP_ARTWORK"), 4.7);
close(stampCycleSeconds(settings, "STAMP_PURGE"), 4.7);
close(stampCycleSeconds(settings, "LOAD_INK"), 7.8);
assert.ok(Number.isFinite(stampCycleSeconds({}, "LOAD_INK")), "Standalone helpers have defaults");
assert.equal(stampCycleSeconds(settings, "MOVE"), null);

const stats = inkDecayStatistics(operations, points, curve, settings, ctx);
const distance = Math.hypot(90, 40) + Math.hypot(91, 19) + Math.hypot(71, 19);
close(stats.travelDistance, distance);
close(stats.timeBreakdown.travelSeconds, distance / 10);
close(stats.timeBreakdown.zSeconds, 6.5 + 13.5);
close(stats.timeBreakdown.dwellSeconds, 1 + .6);
close(stats.timeBreakdown.loadWaitSeconds, .3);
close(stats.estimatedTimeSeconds, distance / 10 + 21.9);
assert.equal(stats.estimateAvailable, true);
assert.equal(stats.estimateError, "");
assert.equal(stats.breakdown, stats.timeBreakdown);
assert.equal(stats.artworkStamps, 2);
assert.equal(stats.purgeStamps, 1);
assert.equal(stats.reloads, 1);
assert.equal(stats.currentInkStep, 4);
assert.equal(stats.currentDensity, null);
assert.equal(stats.nextDensity, null);
assert.equal(stats.purgeCapacity, 25);
close(stats.purgeUtilization, 1 / 25);
close(stats.inkUtilization, 2 / 3);
close(stats.toneError, .1);
close(stats.maxToneError, .1);
assert.deepEqual(stats.toneDistribution, [{ inkStep: 1, density: 1, count: 1 }, { inkStep: 3, density: .4, count: 1 }]);
assert.deepEqual(inkDecayStatistics(operations, points, curve, settings, ctx), stats, "Identical data gives identical statistics");
assert.equal(inkDecayStatistics(operations.slice(0, 2), points, curve, settings, ctx).currentDensity, .7);
assert.equal(inkDecayStatistics(operations.slice(0, 1), points, curve, settings, ctx).currentDensity, 1);
const empty = inkDecayStatistics([], [], curve, settings, ctx);
assert.equal(empty.currentInkStep, 1);
assert.equal(empty.currentDensity, null);
assert.equal(empty.travelDistance, 0);
assert.equal(empty.estimatedTimeSeconds, 0);
assert.equal(empty.inkUtilization, 0);
assert.equal(inkDecayStatistics(operations, points, curve, { ...settings, purgeEnabled: false }, ctx).purgeCapacity, 0);
assert.equal(inkDecayStatistics(operations, points, curve, { ...settings, mode: "Calibration" }, ctx).purgeCapacity, 0);
assert.equal(inkDecayStatistics(operations, points, curve, { ...settings, purgeCapacity: 3 }, ctx).purgeCapacity, 3);
for (const invalid of [{ travelSpeed: 0 }, { zSpeed: NaN }, { zSpeed: .000001 }, { travelSpeed: .000001 },
  { stampDepth: -1 }, { inkRepetitions: 1.5 }, { inkDwell: Infinity }, { loadWait: -1 },
  { travelZ: 1 }, { zMin: 2 }, { zMax: 4 }, { stampZ: "1" }]) {
  const s = { ...settings, ...invalid }, result = inkDecayStatistics(operations, points, curve, s, ctx);
  assert.equal(result.estimateAvailable, false);
  assert.equal(result.estimatedTimeSeconds, null);
  assert.equal(result.timeBreakdown, null);
  assert.ok(result.estimateError);
  assert.equal(result.artworkStamps, 2, "Invalid mechanics preserve useful digital counts");
  assert.equal(stampCycleSeconds(s, "LOAD_INK"), null);
}
{
  const actual = inkDecayStatistics(operations, points, curve, settings, { ...ctx, machine: { ...ctx.machine, flipY: true } });
  const expected = Math.hypot(90, 60) + Math.hypot(91, 39) + Math.hypot(71, 39);
  close(actual.travelDistance, expected, "Flip Y changes artwork/station travel in machine space");
}
{
  const point = { id: 1, desiredDensity: .55, density: .4 };
  const ops = [operations[0], { ...operations[1], pointId: 1, density: .7, inkStep: 2 }];
  const result = inkDecayStatistics(ops, [point], curve, settings, ctx);
  close(result.toneError, .15, "Tone tolerance is evaluated against actual scheduled density");
}

// Replay the emitted file independently. Initial lift and the unknown first XY
// segment are deliberately excluded, as they are from the displayed estimate.
function gcodeTiming(text) {
  let previousXY = null, z = null, seconds = 0, feed = 0, distance = 0;
  for (const line of text.split("\n")) {
    const command = line.split(";")[0].trim();
    const word = key => { const match = command.match(new RegExp(`(?:^|\\s)${key}(-?[\\d.]+)`)); return match ? +match[1] : undefined; };
    if (/^G4\s/.test(command)) seconds += (word("P") || 0) / 1000;
    if (!/^G[01]\s/.test(command)) continue;
    feed = word("F") ?? feed;
    const x = word("X"), y = word("Y"), nz = word("Z");
    if (x !== undefined && y !== undefined) {
      if (previousXY) {
        const travel = Math.hypot(x - previousXY[0], y - previousXY[1]);
        distance += travel; seconds += travel / feed * 60;
      }
      previousXY = [x, y];
    }
    if (nz !== undefined) { if (z !== null) seconds += Math.abs(nz - z) / feed * 60; z = nz; }
  }
  return { seconds, distance };
}
{
  const parameters = { ...settings, mode: "Calibration", calibrationStamps: 5, calibrationRepeats: 2, calibrationColumns: 5,
    stampDwell: 123.6, inkDwell: 456.2, loadWait: 78.8, stampDepth: .234567, inkDepth: .345678,
    travelZ: 5.123456, travelSpeed: 1234.567891, zSpeed: 234.567891, spacing: 8.123456 };
  const job = buildInkDecayJob({ params: parameters, ctx });
  assert.equal(job.inkDecay.error, "");
  const profile = { zMode: "bed", originX: 10.123456, originY: 20.654321, flipY: true, workW: 200, workH: 160 };
  const physicalCtx = { ...ctx, machine: profile };
  const result = inkDecayStatistics(job.inkDecay.operations, job.inkDecay.points, job.inkDecay.curve, job.inkDecay.settings, physicalCtx);
  job.inkDecay.stats = { travelDistance: 999999, estimatedTimeSeconds: 999999 };
  job.inkDecay.optimization = { mode: "Balanced" };
  const code = inkDecayGcode(job, ctx, profile);
  assert.ok(!code.includes("blocked"), code);
  const replay = gcodeTiming(code);
  close(result.travelDistance, replay.distance, "Distance matches rounded emitted coordinates");
  close(result.estimatedTimeSeconds, replay.seconds, "Time matches actual rounded coordinates, feed rates, contacts and dwell commands");
  assert.match(code, /; Toolpath: Balanced/);
  const header = code.match(/; XY travel ([\d.]+) mm; nominal lower-bound time ([\d.]+) s/);
  assert.ok(header, "Header includes the physical travel and nominal time");
  close(+header[1], +result.travelDistance.toFixed(4), "Header recomputes distance at the exported placement");
  close(+header[2], +result.estimatedTimeSeconds.toFixed(4), "Header ignores stale saved statistics");
  assert.match(code, /Estimate excludes unknown initial XY travel \/ Z lift, acceleration/);
  for (const invalid of [{ travelSpeed: .000001 }, { zSpeed: .000001 }]) {
    const refused = inkDecayGcode({ ...job, inkDecay: { ...job.inkDecay, settings: { ...job.inkDecay.settings, ...invalid } } }, ctx, profile);
    assert.ok(refused.trim().split("\n").every(line => line.startsWith(";")), "Feeds rounded to zero never produce commands");
  }
}
console.log("Ink Decay statistics: physical travel, exact G-code timing, tone error, utilization and invalid-setting handling passed.");
