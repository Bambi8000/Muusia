/* Ink Residue is a proof of impressions already present in the source job.
   It does not schedule impressions or provide a second physical print job. */

const EPS = 1e-8, MAX_OPERATIONS = 200000;
const finite = value => typeof value === "number" && Number.isFinite(value);
const rounded = value => Number(value.toFixed(4));
const emptyBounds = () => ({ x: 0, y: 0, width: 0, height: 0 });
const emptyStats = () => ({ artworkStamps: 0, purgeStamps: 0, reloads: 0, sourceOperationCount: 0 });
const label = value => typeof value === "string" ? value.slice(0, 160) : null;
// JSON.stringify has already escaped the other forbidden XML control bytes.
const xml = value => String(value).replace(/[\uFFFE\uFFFF]/g, "�")
  .replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);

function sourceJob(value) {
  return value?.inkDecay || value;
}

function boundedFootprint(x, y, radius, width, height) {
  return x - radius >= -EPS && y - radius >= -EPS && x + radius <= width + EPS && y + radius <= height + EPS;
}

function checkedResidue(value) {
  const job = sourceJob(value);
  if (!job || job.version !== 1 || !job.settings || !Array.isArray(job.operations))
    throw new TypeError("Ink Residue needs a complete Stamp / Ink Decay job.");
  if (job.error) throw new TypeError("Ink Residue is unavailable because the source stamp job has an error.");
  if (job.operations.length > MAX_OPERATIONS) throw new TypeError("The source job exceeds the operation limit.");
  const curve = job.curve, s = job.settings;
  if (!Array.isArray(curve) || !curve.length || curve.length > 200 || curve.some(v => !finite(v) || v < 0 || v > 1))
    throw new TypeError("The source job has an invalid ink-density curve.");
  if (!finite(s.diameter) || s.diameter < .1 || s.diameter > 1000)
    throw new TypeError("Ink Residue needs a valid physical stamp diameter.");
  const hasPurge = job.operations.some(op => op?.type === "STAMP_PURGE");
  const radius = s.diameter / 2, stats = emptyStats(), stamps = [], seenArtwork = new Set();
  let bounds = emptyBounds(), origin = null;
  if ([s.purgeX, s.purgeY, s.purgeWidth, s.purgeHeight].every(finite)
    && s.purgeWidth > 0 && s.purgeHeight > 0) {
    bounds = { x: 0, y: 0, width: s.purgeWidth, height: s.purgeHeight };
    origin = { x: s.purgeX, y: s.purgeY, space: "machine" };
  }
  if (hasPurge && (!s.purgeEnabled || s.mode === "Calibration" || !origin
    || s.purgeWidth < s.diameter || s.purgeHeight < s.diameter
    || Math.abs(s.purgeX) > 100000 || Math.abs(s.purgeY) > 100000 || s.purgeWidth > 100000 || s.purgeHeight > 100000
    || !Number.isInteger(s.purgeCapacity) || s.purgeCapacity < 0))
    throw new TypeError("The source job has no valid enabled purge area.");
  if (hasPurge && ["Random", "Phyllotaxis"].includes(s.purgeLayout) && !Number.isSafeInteger(s.purgeSeed ?? 17))
    throw new TypeError("The source generative purge layout has an invalid random seed.");
  const occupied = new Map(), cell = s.diameter + .0002;
  let nextStep = 0;
  for (let opIndex = 0; opIndex < job.operations.length; opIndex++) {
    const op = job.operations[opIndex];
    if (!op || !["LOAD_INK", "STAMP_ARTWORK", "STAMP_PURGE"].includes(op.type)
      || ![op.x, op.y, op.density].every(v => finite(v) && Math.abs(v) < 1e21)
      || op.density < 0 || op.density > 1
      || !Number.isInteger(op.inkStep) || op.inkStep < 1 || op.inkStep > curve.length
      || Math.abs(op.density - curve[op.inkStep - 1]) > EPS)
      throw new TypeError(`The source job has an invalid operation at index ${opIndex}.`);
    const art = op.type === "STAMP_ARTWORK";
    if (op.space !== (art ? "artwork" : "machine")) throw new TypeError(`Incorrect coordinate space at source operation ${opIndex}.`);
    if (op.type === "LOAD_INK") {
      if (![s.inkX, s.inkY].every(finite) || op.inkStep !== 1 || Math.abs(op.x - s.inkX) > EPS || Math.abs(op.y - s.inkY) > EPS)
        throw new TypeError(`Invalid ink reload at source operation ${opIndex}.`);
      nextStep = 1; stats.reloads++;
      continue;
    }
    if (!nextStep || op.inkStep !== nextStep) throw new TypeError(`Inconsistent ink state at source operation ${opIndex}.`);
    nextStep++;
    if (art) {
      if (![s.artworkWidth, s.artworkHeight].every(v => finite(v) && v > 0)
        || !boundedFootprint(op.x, op.y, radius, s.artworkWidth, s.artworkHeight)
        || !Number.isInteger(op.pointId) || op.pointId < 0 || seenArtwork.has(op.pointId))
        throw new TypeError(`Invalid artwork stamp at source operation ${opIndex}.`);
      seenArtwork.add(op.pointId); stats.artworkStamps++;
      continue;
    }
    const x = op.x - origin.x, y = op.y - origin.y, machineX = rounded(op.x), machineY = rounded(op.y);
    if (!boundedFootprint(x, y, radius, bounds.width, bounds.height)
      || !boundedFootprint(machineX - origin.x, machineY - origin.y, radius, bounds.width, bounds.height))
      throw new TypeError(`Purge stamp ${stamps.length + 1} extends outside the purge area.`);
    const cx = Math.floor(op.x / cell), cy = Math.floor(op.y / cell);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      for (const prior of occupied.get(`${cx + dx}:${cy + dy}`) || []) {
        if (Math.hypot(prior.x - op.x, prior.y - op.y) < s.diameter - EPS
          || Math.hypot(prior.machineX - machineX, prior.machineY - machineY) < s.diameter - EPS)
          throw new TypeError("The source purge stamp footprints overlap.");
      }
    }
    const key = `${cx}:${cy}`;
    if (!occupied.has(key)) occupied.set(key, []);
    occupied.get(key).push({ x: op.x, y: op.y, machineX, machineY });
    stamps.push({ x, y, machineX: op.x, machineY: op.y, diameter: s.diameter, density: op.density, inkStep: op.inkStep, opIndex });
    if (stamps.length > s.purgeCapacity) throw new TypeError("The source job exceeds its configured purge capacity.");
  }
  stats.purgeStamps = stamps.length;
  stats.sourceOperationCount = job.operations.length;
  const paths = stamps.map(stamp => ({
    pts: Array.from({ length: 24 }, (_, i) => {
      const angle = i / 24 * Math.PI * 2;
      return [stamp.x + radius * Math.cos(angle), stamp.y + radius * Math.sin(angle)];
    }),
    closed: true, layer: 0, opacity: stamp.density, __inkResidue: true,
    __stamp: { x: stamp.x, y: stamp.y, diameter: stamp.diameter, density: stamp.density, inkStep: stamp.inkStep, pointId: stamp.opIndex },
  }));
  return { paths, stamps, bounds, origin, stats, empty: stamps.length === 0, error: "" };
}

export function buildInkResidue(job) {
  try { return checkedResidue(job); }
  catch (error) {
    return { paths: [], stamps: [], bounds: emptyBounds(), origin: null, stats: emptyStats(), empty: true, error: error.message };
  }
}

function manifest(job, residue) {
  const s = job.settings;
  return {
    app: "muusia-ink-residue", version: 1, units: "mm", coordinateSpace: "purge-local",
    origin: residue.origin, bounds: residue.bounds,
    physicalOutput: "Already included in the source stamp job; this proof adds no physical operations.",
    counts: { ...residue.stats },
    ink: { source: job.simulated === false || s.curveSource === "Calibration LUT" ? "calibrated" : "simulated",
      profileName: label(job.profile?.name), curve: job.curve.slice() },
    layout: { mode: label(s.purgeLayout) || "Sequential grid", seed: Number.isSafeInteger(s.purgeSeed ?? 17) ? s.purgeSeed ?? 17 : null },
    optimization: { requestedMode: label(job.optimization?.requestedMode || s.optimization) || "Sequential",
      mode: label(job.optimization?.mode || s.optimization) || "Sequential",
      selectedStrategy: label(job.optimization?.selectedStrategy) },
    operationIndexBase: 0,
    stamps: residue.stamps.map(stamp => ({ ...stamp })),
  };
}

export function inkResidueJSON(value) {
  const job = sourceJob(value), residue = checkedResidue(job);
  return JSON.stringify(manifest(job, residue), null, 2);
}

export function inkResidueSVG(value, { color = "#000000" } = {}) {
  if (typeof color !== "string" || !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color))
    throw new TypeError("Ink Residue proof color must use #RGB or #RRGGBB.");
  const job = sourceJob(value), residue = checkedResidue(job);
  if (residue.empty) throw new TypeError("This stamp job contains no purge stamps for an Ink Residue SVG.");
  const { width, height } = residue.bounds;
  const circles = residue.stamps.map(stamp => `  <circle cx="${stamp.x}" cy="${stamp.y}" r="${stamp.diameter / 2}" fill-opacity="${stamp.density}" data-ink-step="${stamp.inkStep}" data-op-index="${stamp.opIndex}" data-machine-x="${stamp.machineX}" data-machine-y="${stamp.machineY}" />`);
  // Avoid duplicating every stamp in SVG metadata: the circles already carry
  // the ordered coordinates, density, ink step and complete-job operation index.
  const { stamps: _stamps, ...summary } = manifest(job, residue);
  return [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}mm" height="${height}mm" viewBox="0 0 ${width} ${height}">`,
    "<title>Ink Residue</title>",
    "<desc>Expected tones of purge impressions already included in the source stamp job. This proof does not add printing operations.</desc>",
    `<metadata>${xml(JSON.stringify(summary))}</metadata>`, `<g fill="${color}">`, ...circles, "</g>", "</svg>"].join("\n");
}
