/* Physical ink calibration data. Densities use darkness: 0 = paper, 1 = black.
   The curve stays in physical stamp order, including non-monotonic samples. */
export const INK_PROFILE_APP = "muusia-ink-decay-profile";
export const INK_PROFILE_VERSION = 1;
export const INK_PROFILE_MAX_STEPS = 200;
export const INK_PROFILE_MAX_REPEATS = 50;

const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const fail = error => ({ error });

function densityError(values, label) {
  if (!Array.isArray(values) || values.length < 1 || values.length > INK_PROFILE_MAX_STEPS)
    return `${label} needs 1–${INK_PROFILE_MAX_STEPS} stamp values.`;
  for (let index = 0; index < values.length; index++) {
    if (typeof values[index] !== "number" || !Number.isFinite(values[index]) || values[index] < 0 || values[index] > 1)
      return `${label}, stamp ${index + 1}: darkness must be a number from 0 to 1.`;
  }
  return "";
}

function measurementsError(measurements) {
  if (!Array.isArray(measurements) || measurements.length < 1 || measurements.length > INK_PROFILE_MAX_REPEATS)
    return `Enter 1–${INK_PROFILE_MAX_REPEATS} measurement repeats.`;
  const count = measurements[0]?.length;
  for (let repeat = 0; repeat < measurements.length; repeat++) {
    const error = densityError(measurements[repeat], `Repeat ${repeat + 1}`);
    if (error) return error;
    if (measurements[repeat].length !== count)
      return `Repeat ${repeat + 1} has ${measurements[repeat].length} stamps; every repeat must have ${count}.`;
  }
  return "";
}

/* Each nonempty line is one repeat; values use decimal points. */
export function parseInkMeasurements(text, { percent = false } = {}) {
  if (typeof text !== "string" || !text.trim()) return fail("Enter at least one row of stamp measurements.");
  if (text.length > 250000) return fail("The measurement text is too large.");
  const rows = text.split(/\r?\n/).map(row => row.trim()).filter(Boolean);
  if (rows.length > INK_PROFILE_MAX_REPEATS) return fail(`Use at most ${INK_PROFILE_MAX_REPEATS} repeats.`);
  const measurements = [];
  for (let row = 0; row < rows.length; row++) {
    const tokens = rows[row].split(/[\s,;]+/);
    const values = [];
    for (let column = 0; column < tokens.length; column++) {
      const token = tokens[column];
      const numberText = percent ? token.replace(/%$/, "") : token;
      if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(numberText))
        return fail(`Repeat ${row + 1}, stamp ${column + 1}: enter a number using a decimal point${percent ? " (0–100%)" : " (0–1)"}.`);
      const value = Number(numberText) / (percent ? 100 : 1);
      if (!Number.isFinite(value) || value < 0 || value > 1)
        return fail(`Repeat ${row + 1}, stamp ${column + 1}: darkness must be ${percent ? "0–100%" : "0–1"}.`);
      values.push(value);
    }
    measurements.push(values);
  }
  const error = measurementsError(measurements);
  return error ? fail(error) : { measurements };
}

/* Sample standard deviation describes variation between physical repeats.
   A single repeat provides a curve, but cannot assess repeatability. */
export function summarizeInkMeasurements(measurements) {
  const error = measurementsError(measurements);
  if (error) throw new TypeError(error);
  const repeatCount = measurements.length;
  const spread = measurements[0].map((_, stamp) => {
    const values = measurements.map(row => row[stamp]);
    const mean = values.reduce((sum, value) => sum + value, 0) / repeatCount;
    const variance = repeatCount < 2 ? 0 : values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (repeatCount - 1);
    const stdDev = Math.sqrt(variance);
    return {
      mean, stdDev, min: Math.min(...values), max: Math.max(...values),
      coefficientOfVariation: mean > 0 ? stdDev / mean : null,
    };
  });
  return {
    curve: spread.map(sample => sample.mean), spread, repeatCount,
    assessed: repeatCount >= 2,
    maxStdDev: Math.max(...spread.map(sample => sample.stdDev)),
    meanStdDev: spread.reduce((sum, sample) => sum + sample.stdDev, 0) / spread.length,
  };
}

function cloneMetadata(value, depth = 0) {
  if (depth > 5) throw new TypeError("Calibration metadata is nested too deeply.");
  if (value === null || typeof value === "boolean") return value;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.length <= 4000) return value;
  if (Array.isArray(value) && value.length <= 200) return value.map(item => cloneMetadata(item, depth + 1));
  if (object(value) && Object.keys(value).length <= 200) {
    const entries = Object.entries(value);
    if (entries.some(([key]) => key.length > 100)) throw new TypeError("A calibration metadata key is too long.");
    return Object.fromEntries(entries.map(([key, item]) => [key, cloneMetadata(item, depth + 1)]));
  }
  throw new TypeError("Calibration metadata must contain ordinary JSON values.");
}

/* Never sort a measured curve: index 1 is the first stamp after loading ink.
   When measurements exist, their mean must agree with the supplied LUT. */
export function normalizeInkProfile(raw) {
  if (!object(raw)) return fail("Calibration profile must be an object.");
  if (typeof raw.name !== "string" || !raw.name.trim() || raw.name.trim().length > 120)
    return fail("Give the calibration profile a name of 1–120 characters.");
  let summary;
  if (raw.measurements !== undefined) {
    const error = measurementsError(raw.measurements);
    if (error) return fail(error);
    summary = summarizeInkMeasurements(raw.measurements);
  }
  const curve = raw.curve === undefined ? summary?.curve : raw.curve;
  const error = densityError(curve, "Calibration curve");
  if (error) return fail(error);
  if (summary && (curve.length !== summary.curve.length || curve.some((value, index) => Math.abs(value - summary.curve[index]) > 1e-9)))
    return fail("Calibration curve must match the mean of the measurement repeats. Recalculate the LUT from the measurements.");
  let metadata;
  try {
    if (raw.metadata !== undefined && !object(raw.metadata)) return fail("Calibration metadata must be an object.");
    metadata = cloneMetadata(raw.metadata || {});
    if (JSON.stringify(metadata).length > 40000) return fail("Calibration metadata is too large.");
  } catch (exception) {
    return fail(exception.message);
  }
  const profile = { name: raw.name.trim(), curve: curve.slice(), metadata };
  if (summary) profile.measurements = raw.measurements.map(row => row.slice());
  return { profile };
}

export function writeInkProfile(profile) {
  const normalized = normalizeInkProfile(profile);
  if (normalized.error) throw new TypeError(normalized.error);
  return JSON.stringify({ app: INK_PROFILE_APP, version: INK_PROFILE_VERSION, profile: normalized.profile }, null, 2);
}

export function readInkProfile(textOrObject) {
  let data = textOrObject;
  if (typeof data === "string") {
    if (data.length > 500000) return fail("Calibration profile file is too large.");
    try { data = JSON.parse(data); } catch { return fail("Calibration profile is not valid JSON."); }
  }
  if (!object(data) || data.app !== INK_PROFILE_APP || data.version !== INK_PROFILE_VERSION)
    return fail(`Expected a Muusia ink calibration profile, version ${INK_PROFILE_VERSION}.`);
  return normalizeInkProfile(data.profile);
}
