/* Ink tones and physical stamp plans are pure data. Machine coordinates are
   deliberately left untouched; the exporter places artwork on the machine. */
import { normalizeInkProfile } from "./ink-decay-profile.js";
import { planInkDecay } from "./ink-decay-planner.js";
import { INK_PURGE_LAYOUTS } from "./ink-decay-layout.js";
export { inkPurgeLayout } from "./ink-decay-planner.js";

export const INK_DECAY_LIMITS = Object.freeze({ points: 25000, operations: 200000, steps: 200, repeats: 50 });
export const INK_DECAY_DEFAULTS = Object.freeze({
  mode: "Artwork", diameter: 6, spacing: 8, margin: 12,
  optimization: "Sequential", weightTravel: 1, weightReload: 1, weightPurge: 1,
  toneSteps: 8, maxStampsPerLoad: 20, decayFactor: .82,
  minDensity: .08, maxDensity: 1, gamma: 1, contrast: 1, invert: false, whiteCutoff: .03,
  curveSource: "Simulated", calibrationStamps: 20, calibrationRepeats: 3, calibrationColumns: 20,
  inkX: 310, inkY: 20, purgeEnabled: true, purgeX: 310, purgeY: 40,
  purgeWidth: 12, purgeHeight: 160, purgeSpacing: 8,
  purgeLayout: "Sequential grid", purgeSeed: 17, purgeCapacity: 1000, layer: 0,
  stampZ: 0, stampDepth: .2, stampDwell: 150, inkZ: 0, inkDepth: .2,
  inkDwell: 500, inkRepetitions: 1, loadWait: 200, travelZ: 3,
  travelSpeed: 1800, zSpeed: 120, zMin: -2, zMax: 10,
});

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = v => typeof v === "number" && Number.isFinite(v);
const range = (value, key, lo, hi, integer = false) => {
  if (!finite(value) || value < lo || value > hi || (integer && !Number.isInteger(value)))
    throw new Error(`${key} must be ${integer ? "an integer " : ""}between ${lo} and ${hi}.`);
  return value;
};
const zeroStats = () => ({ artworkStamps: 0, purgeStamps: 0, reloads: 0, currentInkStep: 1,
  currentDensity: null, nextDensity: null, purgeCapacity: 0, purgeUtilization: 0,
  inkUtilization: 0, toneError: 0, toneDistribution: [], travelDistance: 0 });

export function simulatedInkCurve(count = 20, factor = .82) {
  range(count, "Stamps per load", 1, INK_DECAY_LIMITS.steps, true);
  range(factor, "Ink decay factor", 0, 1);
  return Array.from({ length: count }, (_, i) => factor ** i);
}

/* Select actual physical steps nearest equally spaced optical densities.
   Never sort the LUT itself: a measured curve may get darker again. */
export function selectInkTones(curve, count = 8, minimum = .08, maximum = 1) {
  range(count, "Tone steps", 1, INK_DECAY_LIMITS.steps, true);
  range(minimum, "Minimum density", 0, 1);
  range(maximum, "Maximum density", 0, 1);
  if (minimum > maximum) throw new Error("Minimum density exceeds maximum density.");
  if (!Array.isArray(curve) || !curve.length || curve.length > INK_DECAY_LIMITS.steps || curve.some(v => !finite(v) || v < 0 || v > 1))
    throw new Error("Ink curve must contain densities between 0 and 1.");
  const seen = new Set(), candidates = [];
  curve.forEach((density, i) => {
    if (density > 0 && density >= minimum && density <= maximum && !seen.has(density)) {
      candidates.push({ inkStep: i + 1, density }); seen.add(density);
    }
  });
  if (!candidates.length) throw new Error("No nonwhite ink steps fall inside the density limits.");
  const n = Math.min(count, candidates.length), chosen = [];
  const lo = Math.min(...candidates.map(t => t.density)), hi = Math.max(...candidates.map(t => t.density));
  for (let i = 0; i < n; i++) {
    const target = n === 1 ? hi : hi - (hi - lo) * i / (n - 1);
    let best = null;
    for (const candidate of candidates) {
      if (chosen.includes(candidate)) continue;
      if (!best || Math.abs(candidate.density - target) < Math.abs(best.density - target) - 1e-12) best = candidate;
    }
    chosen.push(best);
  }
  return chosen.sort((a, b) => b.density - a.density || a.inkStep - b.inkStep);
}

function imageFrame(image, p, ctx) {
  if (!image || !Number.isInteger(image.w) || !Number.isInteger(image.h) || image.w < 1 || image.h < 1 ||
      image.w * image.h > 2560000 || !image.g || image.g.length !== image.w * image.h)
    throw new Error("Load a valid grayscale image or connect stamp points.");
  const width = ctx.W - 2 * p.margin, height = ctx.H - 2 * p.margin;
  if (width < p.diameter || height < p.diameter) throw new Error("The stamp does not fit inside the artwork margins.");
  const scale = Math.min(width / image.w, height / image.h);
  return { x: (ctx.W - image.w * scale) / 2, y: (ctx.H - image.h * scale) / 2,
    width: image.w * scale, height: image.h * scale };
}

function sampleImage(image, frame, x, y) {
  if (x < frame.x || y < frame.y || x > frame.x + frame.width || y > frame.y + frame.height) return 0;
  const ix = clamp(Math.floor((x - frame.x) / frame.width * image.w), 0, image.w - 1);
  const iy = clamp(Math.floor((y - frame.y) / frame.height * image.h), 0, image.h - 1);
  const value = image.g[iy * image.w + ix];
  if (!finite(value) || value < 0 || value > 1) throw new Error("Image darkness values must be between 0 and 1.");
  return value;
}

function assignTone(density, tones, p) {
  if (!finite(density) || density < 0 || density > 1) throw new Error("Point densities must be between 0 and 1.");
  const inverted = p.invert ? 1 - density : density;
  const desiredDensity = clamp((inverted - .5) * p.contrast + .5, 0, 1) ** p.gamma;
  if (desiredDensity <= p.whiteCutoff || desiredDensity === 0) return null;
  let best = tones[0];
  for (const tone of tones) if (Math.abs(tone.density - desiredDensity) < Math.abs(best.density - desiredDensity) - 1e-12) best = tone;
  return { ...best, desiredDensity };
}

function artworkPoints(image, input, p, ctx, tones) {
  const frame = image ? imageFrame(image, p, ctx) : null, radius = p.diameter / 2;
  const raw = [];
  if (input != null) {
    if (!Array.isArray(input) || input.length > INK_DECAY_LIMITS.points) throw new Error(`Use at most ${INK_DECAY_LIMITS.points} stamp points.`);
    for (const q of input) {
      const [x, y, density] = Array.isArray(q) ? q : [q?.x, q?.y, q?.density];
      if (!finite(x) || !finite(y)) throw new Error("Stamp point coordinates must be finite numbers.");
      if (x - radius < 0 || y - radius < 0 || x + radius > ctx.W || y + radius > ctx.H)
        throw new Error("A stamp footprint lies outside the artwork canvas.");
      raw.push({ x, y, density: density ?? (image ? sampleImage(image, frame, x, y) : 1) });
    }
  } else {
    if (!image) throw new Error("Load a grayscale image or connect stamp points.");
    const cols = Math.floor((frame.width - p.diameter) / p.spacing + 1 + 1e-9);
    const rows = Math.floor((frame.height - p.diameter) / p.spacing + 1 + 1e-9);
    if (cols * rows > INK_DECAY_LIMITS.points) throw new Error(`The image creates more than ${INK_DECAY_LIMITS.points} points; increase point spacing.`);
    if (cols < 1 || rows < 1) throw new Error("The stamp does not fit inside the image area.");
    const left = frame.x + (frame.width - (cols - 1) * p.spacing) / 2;
    const top = frame.y + (frame.height - (rows - 1) * p.spacing) / 2;
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
      const x = left + col * p.spacing, y = top + row * p.spacing;
      raw.push({ x, y, density: sampleImage(image, frame, x, y) });
    }
  }
  const points = [];
  raw.forEach((point, sourceIndex) => {
    const tone = assignTone(point.density, tones, p);
    if (tone) points.push({ x: point.x, y: point.y, ...tone, id: points.length, sourceIndex });
  });
  return points;
}

function calibrationPoints(p, ctx, curve) {
  const count = p.calibrationStamps, columns = Math.min(count, p.calibrationColumns);
  const rowsPerRepeat = Math.ceil(count / columns), pitch = Math.max(p.spacing, p.diameter + 3);
  const radius = p.diameter / 2, left = p.margin + radius, top = p.margin + radius + 4;
  const rowPitch = pitch + 4, blockPitch = rowsPerRepeat * rowPitch + 6;
  const width = (columns - 1) * pitch + p.diameter + 2 * p.margin;
  const height = top + (p.calibrationRepeats - 1) * blockPitch + (rowsPerRepeat - 1) * rowPitch + radius + 5 + p.margin;
  if (width > ctx.W || height > ctx.H) throw new Error("The complete calibration grid does not fit; enlarge the canvas or reduce columns, repeats or spacing.");
  const points = [], labels = [];
  for (let repeat = 1; repeat <= p.calibrationRepeats; repeat++) {
    const y0 = top + (repeat - 1) * blockPitch;
    labels.push({ x: left - radius, y: y0 - radius - 1, text: `Series ${repeat}`, size: 2.1 });
    for (let i = 0; i < count; i++) {
      const x = left + (i % columns) * pitch, y = y0 + Math.floor(i / columns) * rowPitch;
      points.push({ x, y, density: curve[i], desiredDensity: curve[i], inkStep: i + 1,
        id: points.length, repeat, sampleIndex: i + 1 });
      labels.push({ x: x - 1, y: y + radius + 2.7, text: `${i + 1}`, size: 2 });
    }
  }
  return { points, labels, stampsPerRepeat: count, repeats: p.calibrationRepeats };
}

function machineAreaError(p, ctx) {
  // A canvas position has meaning on the machine only when origin and flip are known.
  if (!ctx.machine || !p.purgeEnabled) return "";
  const m = ctx.machine, x = m.originX ?? 0, y = m.originY ?? 0;
  // Flip Y reverses artwork within its own canvas; its paper rectangle is unchanged.
  const overlap = p.purgeX < x + ctx.W && p.purgeX + p.purgeWidth > x &&
    p.purgeY < y + ctx.H && p.purgeY + p.purgeHeight > y;
  return overlap ? "The purge area overlaps the artwork canvas in machine coordinates." : "";
}

function stampPaths(points, p) {
  const radius = p.diameter / 2;
  return points.map(point => ({
    pts: Array.from({ length: 24 }, (_, i) => {
      const angle = i / 24 * Math.PI * 2;
      return [point.x + radius * Math.cos(angle), point.y + radius * Math.sin(angle)];
    }),
    closed: true, layer: p.layer, opacity: point.density,
    __stamp: { x: point.x, y: point.y, diameter: p.diameter, density: point.density, inkStep: point.inkStep, pointId: point.id },
  }));
}

function validateSettings(p, ctx) {
  if (!["Artwork", "Calibration"].includes(p.mode)) throw new Error("Choose Artwork or Calibration mode.");
  range(ctx.W, "Artwork width", 1, 100000); range(ctx.H, "Artwork height", 1, 100000);
  range(p.diameter, "Stamp diameter", .1, 1000); range(p.spacing, "Point spacing", .1, 10000);
  range(p.margin, "Margin", 0, 50000); range(p.layer, "Pen", 0, 11, true);
  for (const key of ["inkX", "inkY"]) range(p[key], key, -100000, 100000);
  if (p.mode === "Calibration") {
    range(p.calibrationStamps, "Calibration stamps", 1, 200, true);
    range(p.calibrationRepeats, "Calibration repeats", 1, 50, true);
    range(p.calibrationColumns, "Calibration columns", 1, 200, true);
  } else {
    range(p.toneSteps, "Tone steps", 1, 200, true);
    range(p.maxStampsPerLoad, "Maximum stamps per load", 1, 200, true);
    range(p.gamma, "Gamma", .01, 20); range(p.contrast, "Contrast", 0, 20);
    range(p.whiteCutoff, "White cutoff", 0, 1);
    if (p.purgeEnabled) {
      for (const key of ["purgeX", "purgeY"]) range(p[key], key, -100000, 100000);
      range(p.purgeWidth, "Purge width", 0, 100000); range(p.purgeHeight, "Purge height", 0, 100000);
      range(p.purgeSpacing, "Purge spacing", .1, 10000); range(p.purgeCapacity, "Purge capacity", 0, 250000, true);
      if (!INK_PURGE_LAYOUTS.includes(p.purgeLayout)) throw new Error("Choose a supported purge layout.");
    }
  }
  if (!["Simulated", "Calibration LUT"].includes(p.curveSource)) throw new Error("Choose Simulated or Calibration LUT for the ink curve.");
}

export function buildInkDecayJob({ image = null, points: inputPoints = null, params = {}, ctx = {}, profile = null } = {}) {
  const p = { ...INK_DECAY_DEFAULTS, ...params };
  const inkDecay = { version: 1, operations: [], curve: [], tones: [], points: [], stats: zeroStats(), error: "",
    settings: { ...p, artworkWidth: ctx.W, artworkHeight: ctx.H },
    artworkBounds: { x: 0, y: 0, width: ctx.W, height: ctx.H }, simulated: p.curveSource !== "Calibration LUT" };
  const result = { paths: [], inkDecay };
  try {
    validateSettings(p, ctx);
    const count = p.mode === "Calibration" ? p.calibrationStamps : p.maxStampsPerLoad;
    let curve;
    if (p.curveSource === "Calibration LUT") {
      const normalized = normalizeInkProfile(profile);
      if (normalized.error) throw new Error(`Calibration profile: ${normalized.error}`);
      inkDecay.profile = normalized.profile;
      curve = normalized.profile.curve.slice(0, count);
      if (p.mode === "Calibration" && curve.length < count) throw new Error("The LUT has fewer steps than the calibration grid; select Simulated for a longer new calibration.");
    } else curve = simulatedInkCurve(count, p.decayFactor);
    inkDecay.curve = curve;
    // Calibration must exercise every physical step, even white or repeated
    // densities. Hidden artwork tone filters cannot remove physical samples.
    const tones = p.mode === "Calibration" ? curve.map((density, i) => ({ inkStep: i + 1, density }))
      : selectInkTones(curve, p.toneSteps, p.minDensity, p.maxDensity);
    inkDecay.tones = tones;
    let points;
    if (p.mode === "Calibration") {
      inkDecay.calibration = calibrationPoints(p, ctx, curve);
      points = inkDecay.calibration.points;
    } else points = artworkPoints(image, inputPoints, p, ctx, tones);
    inkDecay.points = points;
    result.paths = stampPaths(points, p);
    const scheduled = planInkDecay(points, curve, p, ctx);
    if (scheduled.stats.purgeStamps) {
      const areaError = machineAreaError(p, ctx);
      if (areaError) throw new Error(areaError);
    }
    inkDecay.operations = scheduled.operations;
    inkDecay.stats = scheduled.stats;
    inkDecay.optimization = scheduled.optimization;
    const baseline = inkDecay.optimization.baseline;
    if (baseline.feasible && p.mode !== "Calibration") {
      try {
        const areaError = baseline.purgeStamps ? machineAreaError(p, ctx) : "";
        if (areaError) throw new Error(areaError);
        baseline.stats = scheduled.optimization.mode === "Sequential" ? scheduled.stats
          : planInkDecay(points, curve, { ...p, optimization: "Sequential" }, ctx).stats;
      } catch (error) {
        baseline.feasible = false;
        baseline.error = error instanceof Error ? error.message : String(error);
      }
    }
  } catch (error) {
    inkDecay.error = error instanceof Error ? error.message : String(error);
    inkDecay.operations = [];
  }
  return result;
}
