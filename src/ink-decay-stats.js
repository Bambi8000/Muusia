/* Nominal timing for explicit stamp operations. Unknown initial XY position,
   initial Z lift, acceleration, homing and operator time are not estimated. */

const finite = value => typeof value === "number" && Number.isFinite(value);
const rounded = value => Number(value.toFixed(4));
// Standalone helpers also work before a node has supplied its default values.
// Explicit invalid values remain invalid rather than being silently corrected.
const DEFAULTS = Object.freeze({
  stampZ: 0, stampDepth: .2, stampDwell: 150, inkZ: 0, inkDepth: .2,
  inkDwell: 500, inkRepetitions: 1, loadWait: 200, travelZ: 3,
  travelSpeed: 1800, zSpeed: 120, zMin: -2, zMax: 10,
  diameter: 6, purgeEnabled: true, purgeWidth: 12, purgeHeight: 160, purgeSpacing: 8, purgeCapacity: 1000,
});

function mechanics(settings = {}) {
  const s = { ...DEFAULTS, ...settings };
  const numeric = ["stampZ", "stampDepth", "stampDwell", "inkZ", "inkDepth", "inkDwell", "inkRepetitions",
    "loadWait", "travelZ", "travelSpeed", "zSpeed", "zMin", "zMax"];
  if (numeric.some(key => !finite(s[key]) || Math.abs(s[key]) >= 1e21))
    return { error: "Time estimate needs finite stamp heights, depths, speeds and dwell settings." };
  if (s.stampDepth < 0 || s.inkDepth < 0 || s.zMin >= s.zMax)
    return { error: "Time estimate needs nonnegative contact depths and ordered Z limits." };
  if (![s.stampDwell, s.inkDwell, s.loadWait].every(value => value >= 0 && value <= 60000)
    || !Number.isInteger(s.inkRepetitions) || s.inkRepetitions < 1 || s.inkRepetitions > 100)
    return { error: "Time estimate needs valid dwell times and ink-loading repetitions." };
  const travelZ = rounded(s.travelZ), stampZ = rounded(s.stampZ - s.stampDepth), inkZ = rounded(s.inkZ - s.inkDepth);
  const travelSpeed = rounded(s.travelSpeed), zSpeed = rounded(s.zSpeed);
  if (travelSpeed <= 0 || zSpeed <= 0) return { error: "Time estimate needs positive travel and Z speeds after G-code rounding." };
  if (travelZ <= Math.max(s.stampZ, s.inkZ)
    || ![s.travelZ, s.stampZ, s.inkZ, s.stampZ - s.stampDepth, s.inkZ - s.inkDepth, travelZ, stampZ, inkZ]
      .every(z => z >= s.zMin && z <= s.zMax))
    return { error: "Time estimate needs safe contact and travel heights within the configured Z limits." };
  return {
    settings: s, travelSpeed,
    stamp: { zSeconds: 2 * (travelZ - stampZ) / zSpeed * 60, dwellSeconds: Math.round(s.stampDwell) / 1000, loadWaitSeconds: 0 },
    load: { zSeconds: s.inkRepetitions * 2 * (travelZ - inkZ) / zSpeed * 60,
      dwellSeconds: s.inkRepetitions * Math.round(s.inkDwell) / 1000, loadWaitSeconds: Math.round(s.loadWait) / 1000 },
  };
}

/* Return machine millimetres at the same precision as exported commands.
   The ink station and purge tray never receive an artwork transform. */
export function machineStampPoint(operation, settings = {}, ctx = {}) {
  if (!operation || !finite(operation.x) || !finite(operation.y)) return null;
  let { x, y } = operation;
  if (operation.space === "artwork") {
    const machine = ctx.machine || {}, originX = machine.originX ?? 0, originY = machine.originY ?? 0;
    const height = ctx.H ?? settings.artworkHeight;
    if (!finite(originX) || !finite(originY) || (machine.flipY && !finite(height))) return null;
    x += originX;
    y = (machine.flipY ? height - y : y) + originY;
  } else if (operation.space !== "machine") return null;
  if (![x, y].every(value => finite(value) && Math.abs(value) < 1e21)) return null;
  return [rounded(x), rounded(y)];
}

/* LOAD_INK includes all repeated contacts and one post-load wait. Artwork and
   purge both consume one identical physical stamp cycle. Invalid mechanics
   return null so digital planners can use their explicit fallback scoring. */
export function stampCycleSeconds(settings = {}, type = "STAMP_ARTWORK") {
  if (!["LOAD_INK", "STAMP_ARTWORK", "STAMP_PURGE"].includes(type)) return null;
  const timing = mechanics(settings);
  if (timing.error) return null;
  const cycle = type === "LOAD_INK" ? timing.load : timing.stamp;
  return cycle.zSeconds + cycle.dwellSeconds + cycle.loadWaitSeconds;
}

function purgeCapacity(settings) {
  const s = { ...DEFAULTS, ...settings };
  if (!s.purgeEnabled || s.mode === "Calibration") return 0;
  if (![s.diameter, s.purgeWidth, s.purgeHeight, s.purgeSpacing, s.purgeCapacity].every(finite)
    || s.diameter <= 0 || s.purgeSpacing <= 0 || s.purgeCapacity < 0) return 0;
  const pitch = Math.max(s.purgeSpacing, s.diameter);
  const columns = Math.max(0, Math.floor((s.purgeWidth - s.diameter) / pitch + 1 + 1e-9));
  const rows = Math.max(0, Math.floor((s.purgeHeight - s.diameter) / pitch + 1 + 1e-9));
  return Math.min(columns * rows, Math.floor(s.purgeCapacity));
}

export function inkDecayStatistics(operations = [], points = [], curve = [], settings = {}, ctx = {}) {
  const stats = { artworkStamps: 0, purgeStamps: 0, reloads: 0, currentInkStep: 1,
    currentDensity: null, nextDensity: null, purgeCapacity: purgeCapacity(settings), purgeUtilization: 0,
    inkUtilization: 0, toneError: 0, maxToneError: 0, toneDistribution: [], travelDistance: 0,
    estimatedTimeSeconds: null, estimateAvailable: false, estimateError: "", timeBreakdown: null };
  const timing = mechanics(settings), distribution = new Map();
  const targets = new Map((Array.isArray(points) ? points : []).map((point, index) => [point.id ?? index, point]));
  let previous = null, loaded = false, geometryError = "", toneCount = 0;
  if (!Array.isArray(operations)) operations = [];
  for (const operation of operations) {
    const position = machineStampPoint(operation, settings, ctx);
    if (!position) geometryError ||= "Time estimate needs valid machine coordinates for every operation.";
    if (previous && position) stats.travelDistance += Math.hypot(position[0] - previous[0], position[1] - previous[1]);
    previous = position;
    if (operation?.type === "LOAD_INK") {
      stats.reloads++;
      stats.currentInkStep = 1;
      loaded = true;
    } else if (operation?.type === "STAMP_ARTWORK" || operation?.type === "STAMP_PURGE") {
      if (operation.type === "STAMP_PURGE") stats.purgeStamps++;
      else {
        stats.artworkStamps++;
        const target = targets.get(operation.pointId);
        const desired = target?.desiredDensity ?? target?.density;
        if (finite(desired) && finite(operation.density)) {
          const error = Math.abs(operation.density - desired);
          stats.toneError += error;
          stats.maxToneError = Math.max(stats.maxToneError, error);
          toneCount++;
        }
        if (Number.isInteger(operation.inkStep)) {
          const sample = distribution.get(operation.inkStep) || { inkStep: operation.inkStep, density: operation.density, count: 0 };
          sample.count++;
          distribution.set(operation.inkStep, sample);
        }
      }
      if (Number.isInteger(operation.inkStep)) stats.currentInkStep = operation.inkStep + 1;
    } else geometryError ||= "Time estimate encountered an unsupported operation.";
  }
  if (loaded && finite(curve?.[stats.currentInkStep - 1])) stats.currentDensity = curve[stats.currentInkStep - 1];
  stats.nextDensity = stats.currentDensity;
  stats.toneError = toneCount ? stats.toneError / toneCount : 0;
  stats.toneDistribution = [...distribution.values()].sort((a, b) => a.inkStep - b.inkStep);
  stats.purgeUtilization = stats.purgeCapacity ? stats.purgeStamps / stats.purgeCapacity : 0;
  stats.inkUtilization = stats.artworkStamps ? stats.artworkStamps / (stats.artworkStamps + stats.purgeStamps) : 0;
  stats.estimateError = timing.error || geometryError;
  if (geometryError) stats.travelDistance = null;
  if (!stats.estimateError) {
    stats.timeBreakdown = {
      travelSeconds: stats.travelDistance / timing.travelSpeed * 60,
      zSeconds: stats.reloads * timing.load.zSeconds + (stats.artworkStamps + stats.purgeStamps) * timing.stamp.zSeconds,
      dwellSeconds: stats.reloads * timing.load.dwellSeconds + (stats.artworkStamps + stats.purgeStamps) * timing.stamp.dwellSeconds,
      loadWaitSeconds: stats.reloads * timing.load.loadWaitSeconds,
    };
    stats.estimatedTimeSeconds = Object.values(stats.timeBreakdown).reduce((sum, seconds) => sum + seconds, 0);
    stats.estimateAvailable = true;
  }
  stats.breakdown = stats.timeBreakdown;
  return stats;
}
