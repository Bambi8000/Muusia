import assert from "node:assert/strict";
import {
  parseInkMeasurements, summarizeInkMeasurements, normalizeInkProfile,
  writeInkProfile, readInkProfile,
} from "../src/ink-decay-profile.js";

const parsed = parseInkMeasurements("100%, 60%, 65%; 20%\r\n80 40 55 10", { percent: true });
assert.deepEqual(parsed.measurements, [[1, .6, .65, .2], [.8, .4, .55, .1]]);
const summary = summarizeInkMeasurements(parsed.measurements);
assert.deepEqual(summary.curve, [.9, .5, .6000000000000001, .15000000000000002]);
assert.ok(summary.curve[2] > summary.curve[1], "Non-monotonic physical indices survive averaging");
assert.equal(summary.repeatCount, 2);
assert.equal(summary.assessed, true);
assert.ok(Math.abs(summary.spread[0].stdDev - Math.sqrt(.02)) < 1e-12, "Repeatability uses sample standard deviation");
assert.equal(summary.spread[0].min, .8);
assert.equal(summary.spread[0].max, 1);
const single = summarizeInkMeasurements([[1, .5, 0]]);
assert.equal(single.assessed, false);
assert.equal(single.maxStdDev, 0);
assert.equal(single.spread[2].coefficientOfVariation, null);
assert.throws(() => summarizeInkMeasurements([[1, .8], [.5]]), /every repeat/);

for (const text of ["", "NaN", "Infinity", "0x1", "1e999", "1 2", "100%", "1 .5\n.8", "-0.1", ".1 nope"])
  assert.ok(parseInkMeasurements(text).error, `Invalid measurements rejected: ${text}`);
assert.ok(parseInkMeasurements("101", { percent: true }).error);
assert.ok(parseInkMeasurements(Array(51).fill(".5").join("\n")).error);
assert.ok(parseInkMeasurements(Array(201).fill(".5").join(" ")).error);
assert.deepEqual(parseInkMeasurements("\n 1; .5  0 \n").measurements, [[1, .5, 0]]);

const metadata = { stampMaterial: "Pencil eraser", diameter: 6, dwell: 300, ink: "Water based", material: "Paper", conditions: { repeats: 2 } };
const normalized = normalizeInkProfile({ name: " Eraser test ", measurements: parsed.measurements, metadata });
assert.equal(normalized.profile.name, "Eraser test");
assert.deepEqual(normalized.profile.curve, summary.curve);
const roundtrip = readInkProfile(writeInkProfile(normalized.profile));
assert.deepEqual(roundtrip.profile, normalized.profile);
assert.notEqual(roundtrip.profile, normalized.profile, "Roundtrip does not share mutable profile data");
normalized.profile.metadata.conditions.repeats = 99;
assert.equal(metadata.conditions.repeats, 2, "Metadata is deeply copied");
assert.equal(parsed.measurements[0][0], 1);
normalized.profile.measurements[0][0] = 0;
assert.equal(parsed.measurements[0][0], 1, "Measurement repeats are copied");

assert.ok(normalizeInkProfile({ name: "test", measurements: [[1, .5]], curve: [1, .6] }).error);
assert.ok(normalizeInkProfile({ name: "test", measurements: [[1]], curve: [1, .5] }).error);
assert.ok(normalizeInkProfile({ name: "test", curve: ["1"] }).error);
assert.ok(normalizeInkProfile({ name: "test", curve: [NaN] }).error);
assert.ok(normalizeInkProfile({ name: "test", curve: [1.01] }).error);
assert.ok(normalizeInkProfile({ name: "", curve: [1] }).error);
assert.ok(normalizeInkProfile({ name: "test", curve: [1], metadata: [] }).error);
assert.ok(normalizeInkProfile({ name: "test", curve: [1], metadata: { invalid: NaN } }).error);
assert.ok(readInkProfile("broken").error);
assert.ok(readInkProfile({ app: "muusia-ink-decay-profile", version: 2, profile: {} }).error);
assert.throws(() => writeInkProfile({ name: "test", curve: [] }), /stamp values/);
console.log("Ink calibration profile: parsing, physical order, sample variation, validation and roundtrip passed.");
