import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { INK_PURGE_LAYOUTS, inkPurgeLayout } from "../src/ink-decay-layout.js";
import { inkPurgeLayout as plannerLayout, planInkDecay } from "../src/ink-decay-planner.js";
import { inkDecayStatistics } from "../src/ink-decay-stats.js";

const settings = { diameter: 6, purgeX: 310, purgeY: 40, purgeWidth: 96, purgeHeight: 160,
  purgeSpacing: 8, purgeCapacity: 1000, purgeEnabled: true, purgeSeed: 17, inkX: 310, inkY: 20 };
const rounded = value => +value.toFixed(4), EPS = 1e-8;
const coordinates = layout => Array.from({ length: layout.capacity }, (_, i) => layout.point(i));

function checkGeometry(layout, p) {
  const cells = new Map(), minDistance = p.purgeLayout === "Phyllotaxis" ? Math.max(p.diameter, p.purgeSpacing) : p.diameter;
  for (let index = 0; index < layout.capacity; index++) {
    const raw = layout.point(index), x = rounded(raw.x), y = rounded(raw.y), radius = p.diameter / 2;
    assert.ok(Number.isFinite(x) && Number.isFinite(y));
    for (const point of [raw, { x, y }]) {
      assert.ok(point.x - radius >= p.purgeX - EPS && point.x + radius <= p.purgeX + p.purgeWidth + EPS, `${p.purgeLayout}: full X footprint inside`);
      assert.ok(point.y - radius >= p.purgeY - EPS && point.y + radius <= p.purgeY + p.purgeHeight + EPS, `${p.purgeLayout}: full Y footprint inside`);
    }
    const col = Math.floor(x / minDistance), row = Math.floor(y / minDistance);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      for (const previous of cells.get(`${col + dx}:${row + dy}`) || []) {
        assert.ok(Math.hypot(previous.x - x, previous.y - y) >= minDistance - EPS, `${p.purgeLayout}: physical footprints/spacing cannot overlap`);
      }
    }
    const key = `${col}:${row}`;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push({ x, y });
  }
}

assert.deepEqual(INK_PURGE_LAYOUTS, ["Sequential grid", "Serpentine grid", "Spiral", "Random", "Phyllotaxis"]);
assert.equal(plannerLayout, inkPurgeLayout, "Planner reexports the shared layout contract");
for (const purgeLayout of INK_PURGE_LAYOUTS) {
  for (const variation of [{}, { purgeSpacing: .000001 }, { purgeX: 310.12345, purgeY: 40.45678, purgeWidth: 96.98765, purgeHeight: 160.54321, diameter: 5.00003, purgeSpacing: 8.00001 }]) {
    const p = { ...settings, ...variation, purgeLayout }, layout = inkPurgeLayout(p);
    assert.ok(layout.capacity > 0 && layout.capacity <= settings.purgeCapacity);
    assert.equal(layout.pitch, Math.max(p.diameter, p.purgeSpacing));
    assert.deepEqual(coordinates(layout), coordinates(inkPurgeLayout(p)), `${purgeLayout}: deterministic coordinates and order`);
    checkGeometry(layout, p);
    assert.throws(() => layout.point(-1), /full/);
    assert.throws(() => layout.point(layout.capacity), /full/);
    assert.throws(() => layout.point(.5), /full/);
    const first = layout.point(0); first.x = -999;
    assert.notEqual(layout.point(0).x, first.x, "Point objects do not expose cached arrays");
    assert.ok(Object.isFrozen(layout) && Object.isFrozen(layout.bounds), "Cached layout metadata cannot be changed by a caller");
    assert.equal(inkDecayStatistics([], [], [], p).purgeCapacity, layout.capacity, `${purgeLayout}: statistics use exact layout capacity`);
  }
}

// Exact parity with the former rectangular layouts, including their empty
// dimensions and shortened capacities; valid legacy points never shift.
for (const purgeLayout of INK_PURGE_LAYOUTS.slice(0, 2)) {
  for (const [diameter, purgeSpacing, purgeWidth, purgeHeight, purgeCapacity] of [
    [6, 8, 96, 160, 1000], [1.2, .4, 12.5, 9.8, 100], [.5, .5, 3.3, 2.9, 0], [8, 3, 3, 40, 8], [2, 4, 60, 40, 19],
  ]) {
    const p = { ...settings, purgeX: -10.25, purgeY: 12.125, diameter, purgeSpacing, purgeWidth, purgeHeight, purgeCapacity, purgeLayout };
    const pitch = Math.max(purgeSpacing, diameter), columns = Math.max(0, Math.floor((purgeWidth - diameter) / pitch + 1 + 1e-9));
    const rows = Math.max(0, Math.floor((purgeHeight - diameter) / pitch + 1 + 1e-9));
    const layout = inkPurgeLayout(p);
    assert.deepEqual([layout.columns, layout.rows, layout.capacity], [columns, rows, Math.min(columns * rows, purgeCapacity)]);
    for (let i = 0; i < layout.capacity; i++) {
      const row = Math.floor(i / columns), column = i % columns, col = purgeLayout === "Serpentine grid" && row % 2 ? columns - 1 - column : column;
      assert.deepEqual(layout.point(i), { x: p.purgeX + diameter / 2 + col * pitch, y: p.purgeY + diameter / 2 + row * pitch });
    }
  }
}

const spiral = inkPurgeLayout({ ...settings, purgeX: 0, purgeY: 0, diameter: 2, purgeSpacing: 4, purgeWidth: 18, purgeHeight: 18, purgeLayout: "Spiral" });
assert.deepEqual(coordinates(spiral).slice(0, 9), [
  { x: 9, y: 9 }, { x: 13, y: 9 }, { x: 13, y: 13 }, { x: 9, y: 13 }, { x: 5, y: 13 },
  { x: 5, y: 9 }, { x: 5, y: 5 }, { x: 9, y: 5 }, { x: 13, y: 5 },
], "Square spiral starts at its centre and follows successive rings");

for (const purgeLayout of INK_PURGE_LAYOUTS) {
  const p = { ...settings, purgeLayout }, original = inkPurgeLayout(p), changed = inkPurgeLayout({ ...p, purgeSeed: -123456 });
  if (purgeLayout === "Random" || purgeLayout === "Phyllotaxis") {
    assert.notDeepEqual(coordinates(original), coordinates(changed), `${purgeLayout}: seed changes geometry or order`);
    assert.throws(() => inkPurgeLayout({ ...p, purgeSeed: NaN }), /seed/);
    assert.throws(() => inkPurgeLayout({ ...p, purgeSeed: .5 }), /seed/);
  } else assert.deepEqual(coordinates(original), coordinates(inkPurgeLayout({ ...p, purgeSeed: NaN })), "Unused seeds never affect a fixed layout");
  for (const unused of [{ mode: "Calibration" }, { purgeEnabled: false }]) {
    const zero = inkPurgeLayout({ ...p, ...unused, purgeLayout: "Unknown unused mode", purgeSeed: NaN, purgeWidth: NaN });
    assert.equal(zero.capacity, 0);
    assert.equal(inkDecayStatistics([], [], [], { ...p, ...unused }).purgeCapacity, 0);
  }
  assert.equal(inkPurgeLayout({ ...p, purgeWidth: 0 }).capacity, 0);
  assert.equal(inkPurgeLayout({ ...p, purgeHeight: 1 }).capacity, 0);
  assert.equal(inkPurgeLayout({ ...p, purgeCapacity: 0 }).capacity, 0);
}
assert.throws(() => inkPurgeLayout({ ...settings, purgeLayout: "Unknown" }), /supported/);
assert.throws(() => inkPurgeLayout({ ...settings, purgeSpacing: 0 }), /valid finite/);
assert.throws(() => inkPurgeLayout({ ...settings, purgeCapacity: 1.5 }), /valid finite/);
assert.throws(() => inkPurgeLayout({ ...settings, diameter: 1.00005, purgeSpacing: 1.00005,
  purgeX: .000075, purgeY: .000075, purgeWidth: 20, purgeHeight: 20, purgeCapacity: 4 }), /rounding/);
assert.throws(() => inkPurgeLayout({ ...settings, purgeX: .00006, purgeY: .00006, purgeWidth: 6.00001, purgeHeight: 6.00001 }), /rounding/);
for (const purgeLayout of INK_PURGE_LAYOUTS.slice(2)) {
  const p = { ...settings, purgeLayout, diameter: 1.00005, purgeSpacing: 1.00005,
    purgeX: .000075, purgeY: .000075, purgeWidth: 20, purgeHeight: 20, purgeCapacity: 80 };
  const layout = inkPurgeLayout(p); checkGeometry(layout, p);
}
const sunflower = inkPurgeLayout({ ...settings, purgeLayout: "Phyllotaxis" });
assert.ok(sunflower.capacity < inkPurgeLayout(settings).capacity, "Sunflower capacity is measured from the actual clipped packing");
assert.ok(sunflower.candidatesTested <= sunflower.candidateBudget && sunflower.candidateBudget <= 2000000);
const randomAcrossArea = inkPurgeLayout({ ...settings, purgeCapacity: 8, purgeLayout: "Random" });
assert.ok(coordinates(randomAcrossArea).some(p => p.y > settings.purgeY + settings.purgeHeight / 2), "A short random sequence samples the full area instead of a rectangular prefix");

// Exercise each layout through real scheduling, statistics and total failure.
const curve = [1, .7, .4, .2], points = [{ id: 10, x: 10, y: 10, inkStep: 3, density: .4 }, { id: 20, x: 20, y: 10, inkStep: 4, density: .2 }];
for (const purgeLayout of INK_PURGE_LAYOUTS) {
  const p = { ...settings, purgeLayout, optimization: "Sequential" }, layout = inkPurgeLayout(p);
  const job = planInkDecay(points, curve, p, { W: 100, H: 100 });
  const purges = job.operations.filter(op => op.type === "STAMP_PURGE");
  assert.equal(purges.length, 2);
  purges.forEach((op, index) => assert.deepEqual({ x: op.x, y: op.y }, layout.point(index)));
  assert.equal(job.stats.purgeCapacity, layout.capacity);
  assert.equal(job.stats.purgeUtilization, 2 / layout.capacity);
  assert.equal(job.stats.artworkStamps, points.length);
  for (const optimization of ["Sequential", "Distance Priority", "Ink Priority", "Balanced"])
    assert.throws(() => planInkDecay([points[0]], curve, { ...p, optimization, purgeCapacity: 1 }, { W: 100, H: 100 }), /full|capacity/);
  const calibration = [1, 2, 3, 4].map((inkStep, i) => ({ id: i, x: 10 + i * 10, y: 10, inkStep, density: curve[i], repeat: 1 }));
  const cal = planInkDecay(calibration, curve, { ...p, mode: "Calibration", purgeSeed: NaN, purgeLayout: "Unused", purgeWidth: NaN }, {});
  assert.equal(cal.stats.purgeCapacity, 0); assert.equal(cal.stats.purgeStamps, 0); assert.equal(cal.stats.reloads, 1);
}

if (process.env.INK_LAYOUT_BENCH) {
  for (const purgeLayout of INK_PURGE_LAYOUTS) {
    const p = { ...settings, diameter: 1, purgeSpacing: 1.25, purgeWidth: 1000, purgeHeight: 1000,
      purgeCapacity: 250000, purgeLayout, purgeSeed: 123 };
    const start = performance.now(), layout = inkPurgeLayout(p), elapsed = performance.now() - start;
    console.log(`Purge layout ${purgeLayout}: ${layout.capacity} positions, ${elapsed.toFixed(0)} ms`);
    assert.ok(layout.capacity > 0 && layout.capacity <= 250000);
    checkGeometry(layout, p);
    const cachedAt = performance.now(); assert.equal(inkPurgeLayout(p), layout);
    assert.ok(performance.now() - cachedAt < 100, "Identical stats/planner passes reuse bounded cached geometry");
  }
  const thin = inkPurgeLayout({ ...settings, diameter: 1, purgeSpacing: 1, purgeWidth: 100000, purgeHeight: 1,
    purgeCapacity: 250000, purgeLayout: "Spiral" });
  assert.equal(thin.capacity, 100000, "Long narrow spiral work remains bounded by real positions");
}
console.log("Ink purge layouts: legacy parity, deterministic spiral/random/sunflower, physical rounding, bounds, spacing, actual capacity, planner failures and stats consistency passed.");
