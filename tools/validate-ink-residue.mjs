import assert from "node:assert/strict";
import { buildInkDecayJob, INK_DECAY_DEFAULTS } from "../src/ink-decay.js";
import { inkDecayGcode } from "../src/ink-decay-export.js";
import * as residueAPI from "../src/ink-residue.js";

const { buildInkResidue, inkResidueSVG, inkResidueJSON } = residueAPI;
const ctx = { W: 100, H: 100, machine: { originX: 20, originY: 30, workW: 400, workH: 300, flipY: true } };
const params = { ...INK_DECAY_DEFAULTS, diameter: 6, spacing: 10, margin: 10,
  maxStampsPerLoad: 4, toneSteps: 4, minDensity: 0, whiteCutoff: 0, curveSource: "Calibration LUT",
  purgeX: 140, purgeY: 30, purgeWidth: 40, purgeHeight: 40, purgeSpacing: 8, purgeSeed: 123 };
const points = [1, .125, .5, 1, 0].map((density, index) => ({ x: 10 + index * 10, y: 10, density }));
const profile = { name: 'Measured <&" stamp>', curve: [1, .5, .25, .125], metadata: { notes: "private-profile-notes" } };
const make = changes => buildInkDecayJob({ points, params: { ...params, ...changes }, ctx, profile });
const source = make({});
assert.equal(source.inkDecay.error, "");
const job = source.inkDecay;
const before = JSON.stringify(source);
const proof = buildInkResidue(job);
assert.equal(proof.error, "");
assert.equal(proof.empty, false);
assert.deepEqual(proof.bounds, { x: 0, y: 0, width: 40, height: 40 });
assert.deepEqual(proof.origin, { x: 140, y: 30, space: "machine" });
assert.deepEqual(proof.stats, { artworkStamps: 4, purgeStamps: 3, reloads: 3, sourceOperationCount: 10 });
const actual = job.operations.flatMap((op, opIndex) => op.type === "STAMP_PURGE" ? [{
  x: op.x - params.purgeX, y: op.y - params.purgeY, machineX: op.x, machineY: op.y,
  diameter: params.diameter, density: op.density, inkStep: op.inkStep, opIndex,
}] : []);
assert.deepEqual(proof.stamps, actual, "Residue is exactly the ordered existing purge operations");
assert.deepEqual(proof.stamps.map(s => s.opIndex), [2, 3, 6]);
assert.deepEqual(proof.stamps.map(s => s.density), [.5, .25, 1]);
assert.deepEqual(proof.stamps.map(s => s.inkStep), [2, 3, 1]);
assert.deepEqual(buildInkResidue(source), proof, "The full path set is accepted as a convenience");
assert.deepEqual(buildInkResidue(job), proof, "Repeated proofs are deterministic");
assert.equal(proof.paths.length, 3);
for (let i = 0; i < proof.paths.length; i++) {
  const path = proof.paths[i], stamp = proof.stamps[i];
  assert.equal(path.pts.length, 24);
  assert.equal(path.closed, true);
  assert.equal(path.opacity, stamp.density);
  assert.equal(path.__inkResidue, true);
  assert.equal(path.__stamp.pointId, stamp.opIndex);
  assert.ok(Math.abs(path.pts[0][0] - stamp.x - 3) < 1e-9);
}
{
  const movedCtx = { ...ctx, machine: { ...ctx.machine, originX: 5, originY: 15, flipY: false } };
  const moved = buildInkDecayJob({ points, params, ctx: movedCtx, profile });
  assert.equal(moved.inkDecay.error, "");
  assert.deepEqual(buildInkResidue(moved).stamps, proof.stamps, "Machine purge coordinates never follow artwork origin or Flip Y");
}

const svg = inkResidueSVG(job, { color: "#ABC" });
assert.match(svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="40mm" height="40mm" viewBox="0 0 40 40">/);
assert.match(svg, /<g fill="#ABC">/);
assert.ok(svg.includes("Measured &lt;&amp;\\&quot; stamp&gt;"), "Profile text is XML escaped");
assert.ok(!/<path|<rect|<script|<foreignObject/i.test(svg), "The proof contains only the existing stamp circles");
const circles = [...svg.matchAll(/<circle\s+([^>]+)\/>/g)].map(match => Object.fromEntries([...match[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]])));
assert.equal(circles.length, actual.length);
circles.forEach((circle, i) => {
  const stamp = actual[i];
  assert.equal(+circle.cx, stamp.x); assert.equal(+circle.cy, stamp.y); assert.equal(+circle.r, 3);
  assert.equal(+circle["fill-opacity"], stamp.density);
  assert.equal(+circle["data-ink-step"], stamp.inkStep);
  assert.equal(+circle["data-op-index"], stamp.opIndex);
  assert.equal(+circle["data-machine-x"], stamp.machineX); assert.equal(+circle["data-machine-y"], stamp.machineY);
});
for (const color of ['#000000" onload="alert(1)', "url(https://example.com/image)", "red;filter:url(x)", "#12345", null])
  assert.throws(() => inkResidueSVG(job, { color }), /color/);

const manifest = JSON.parse(inkResidueJSON(job));
assert.equal(manifest.app, "muusia-ink-residue"); assert.equal(manifest.version, 1);
assert.equal(manifest.coordinateSpace, "purge-local"); assert.equal(manifest.operationIndexBase, 0);
assert.deepEqual(manifest.stamps, actual);
assert.deepEqual(manifest.ink.curve, profile.curve);
assert.equal(manifest.ink.source, "calibrated"); assert.equal(manifest.ink.profileName, profile.name);
assert.deepEqual(manifest.layout, { mode: "Sequential grid", seed: 123 });
assert.deepEqual(manifest.counts, proof.stats);
assert.ok(!inkResidueJSON(job).includes("private-profile-notes"));
{
  const extra = structuredClone(job);
  extra.settings.moonrakerUrl = "ws://private-machine-url/";
  extra.image = "private-full-source-image";
  extra.points = [{ personal: "unused-source-point-data" }];
  const text = inkResidueJSON(extra);
  for (const value of ["private-machine-url", "private-full-source-image", "unused-source-point-data", "private-profile-notes"])
    assert.ok(!text.includes(value), `Export excludes unrelated data: ${value}`);
  extra.profile.name = '</metadata><script>alert("x")</script>';
  assert.ok(!inkResidueSVG(extra).includes("<script>"), "Metadata cannot inject XML elements");
}

const invalid = mutation => {
  const changed = structuredClone(job); mutation(changed);
  const result = buildInkResidue(changed);
  assert.ok(result.error, "Malformed jobs refuse the entire proof");
  assert.deepEqual(result.paths, []); assert.deepEqual(result.stamps, []); assert.equal(result.stats.purgeStamps, 0);
  assert.throws(() => inkResidueSVG(changed)); assert.throws(() => inkResidueJSON(changed));
};
for (const mutate of [j => { j.version = 2; }, j => { j.error = "Purge overflow"; },
  j => { j.settings.diameter = NaN; }, j => { j.curve[1] = Infinity; }, j => { j.operations[2].x = Infinity; },
  j => { j.operations[2].x = params.purgeX; }, j => { j.operations[2].space = "artwork"; },
  j => { j.operations[2].inkStep = 1; }, j => { j.operations[2].density = .4; },
  j => { j.operations[1].x = 1; }, j => { j.operations[0].x++; },
  j => { j.operations[3].x = j.operations[2].x; j.operations[3].y = j.operations[2].y; },
  j => { j.operations[3].x = j.operations[2].x + params.diameter - .1; },
  j => { j.settings.purgeEnabled = false; }, j => { j.settings.purgeCapacity = 1; },
  j => { j.settings.purgeWidth = NaN; }, j => { j.settings.mode = "Calibration"; },
  j => { j.operations = Array(200001).fill(j.operations[0]); },
  j => { j.settings.purgeLayout = "Random"; j.settings.purgeSeed = .5; }]) invalid(mutate);
{
  // Raw coordinates are disjoint, but the physical 4-decimal commands overlap.
  invalid(j => {
    j.settings.diameter = 2;
    Object.assign(j.operations[2], { x: 150.00006, y: 40.00006 });
    Object.assign(j.operations[3], { x: 151.41428, y: 41.41428 });
  });
}
for (const layout of ["Spiral", "Random", "Phyllotaxis"]) {
  const concrete = structuredClone(job);
  concrete.settings.purgeLayout = layout; concrete.settings.purgeSeed = -7;
  assert.deepEqual(buildInkResidue(concrete).stamps, proof.stamps, "Proof never reconstructs or changes the chosen layout");
  assert.deepEqual(JSON.parse(inkResidueJSON(concrete)).layout, { mode: layout, seed: -7 });
}
{
  const empty = buildInkDecayJob({ points: [{ x: 20, y: 20, density: 0 }], params, ctx, profile });
  assert.equal(empty.inkDecay.error, "");
  const result = buildInkResidue(empty);
  assert.equal(result.error, ""); assert.equal(result.empty, true); assert.equal(result.stats.purgeStamps, 0);
  assert.deepEqual(result.paths, []); assert.deepEqual(result.stamps, []);
  assert.equal(JSON.parse(inkResidueJSON(empty)).stamps.length, 0);
  assert.throws(() => inkResidueSVG(empty), /no purge stamps/);
  const calibration = buildInkDecayJob({ params: { ...params, mode: "Calibration", calibrationStamps: 3,
    calibrationColumns: 3, calibrationRepeats: 2, purgeWidth: -5, purgeSeed: NaN }, ctx, profile });
  assert.equal(calibration.inkDecay.error, "");
  assert.equal(buildInkResidue(calibration).empty, true);
  assert.equal(buildInkResidue(calibration).error, "", "Unused invalid purge settings do not block an empty calibration proof");
}
{
  const zeroCurve = { name: "Includes a white physical step", curve: [1, 0, .4] };
  const zero = buildInkDecayJob({ points: [{ x: 20, y: 20, density: .4 }], params: { ...params, maxStampsPerLoad: 3 }, ctx, profile: zeroCurve });
  assert.equal(zero.inkDecay.error, "");
  assert.deepEqual(buildInkResidue(zero).stamps.map(s => s.density), [1, 0]);
  assert.match(inkResidueSVG(zero), /fill-opacity="0"/);
}
assert.equal(JSON.stringify(source), before, "All proof formats leave the original job immutable");
assert.deepEqual(Object.keys(residueAPI).sort(), ["buildInkResidue", "inkResidueJSON", "inkResidueSVG"], "Residue has no standalone G-code generator");
const prof = { zMode: "bed", workW: 400, workH: 300, originX: 20, originY: 30, flipY: true };
const physicalCode = inkDecayGcode(source, ctx, prof);
assert.ok(!physicalCode.includes("blocked"));
buildInkResidue(source); inkResidueSVG(source); inkResidueJSON(source);
assert.equal(inkDecayGcode(source, ctx, prof), physicalCode, "Viewing/exporting residue adds no operations to the physical job");
console.log("Ink Residue: exact ordered source purges, tones, coordinate spaces, mm SVG, private-data exclusions, whole-proof refusal and zero-stamp cases passed.");
