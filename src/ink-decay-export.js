/* Physical stamp export is intentionally separate from polyline routing.
   Artwork coordinates follow the machine origin and Flip Y; the ink station
   and purge tray always use absolute machine coordinates. */
import { inkDecayStatistics } from "./ink-decay-stats.js";

const finite = value => typeof value === "number" && Number.isFinite(value);
const EPS = 1e-8;
const MAX_OPERATIONS = 200000;
const comment = value => String(value).replace(/[\r\n]+/g, " ");
const rounded = value => Number(value.toFixed(4));
const fmt = value => String(rounded(value));

const inside = (x, y, radius, rect) => x - radius >= rect.x - EPS && y - radius >= rect.y - EPS
  && x + radius <= rect.x + rect.width + EPS && y + radius <= rect.y + rect.height + EPS;
const overlaps = (a, b) => a.x < b.x + b.width - EPS && a.x + a.width > b.x + EPS
  && a.y < b.y + b.height - EPS && a.y + a.height > b.y + EPS;
const diskRect = (x, y, radius, rect) => Math.hypot(x - Math.max(rect.x, Math.min(rect.x + rect.width, x)),
  y - Math.max(rect.y, Math.min(rect.y + rect.height, y))) < radius - EPS;

function validate(ps, ctx, prof) {
  const job = ps?.inkDecay;
  const fail = error => ({ error });
  if (job?.version !== 1) return fail("Select the Stamp / Ink Decay output directly.");
  if (job.error) return fail(job.error);
  if (!prof || (prof.workflow && prof.workflow !== "gcode")) return fail("Choose a G-code machine profile.");
  if (prof.zMode !== "bed" || prof.toolMode === "needle") return fail("Stamp export requires a Bed Z machine profile without Needle mode.");
  if (prof.rotOn || prof.dipOn || prof.maintOn || prof.canvasCheckOn)
    return fail("Disable brush rotation, dipping, maintenance and canvas check for stamp export.");
  if (![prof.workW, prof.workH].every(v => finite(v) && v > 0)) return fail("Set finite positive machine work-area dimensions.");
  const originX = prof.originX ?? 0, originY = prof.originY ?? 0;
  if (![originX, originY, ctx?.W, ctx?.H].every(finite) || ctx.W <= 0 || ctx.H <= 0)
    return fail("Canvas dimensions and machine origin must be finite.");
  const s = job.settings;
  if (!s || typeof s !== "object") return fail("Stamp mechanical settings are missing.");
  if (s.artworkWidth !== ctx.W || s.artworkHeight !== ctx.H)
    return fail("Stamp canvas dimensions changed after scheduling; select the original Stamp / Ink Decay output.");
  const required = ["diameter", "stampZ", "stampDepth", "stampDwell", "inkZ", "inkDepth", "inkDwell", "inkRepetitions",
    "loadWait", "travelZ", "travelSpeed", "zSpeed", "zMin", "zMax", "inkX", "inkY"];
  for (const key of required) if (!finite(s[key])) return fail(`Stamp setting ${key} must be a finite number.`);
  if (required.some(key => Math.abs(s[key]) >= 1e21)) return fail("Stamp settings exceed G-code numeric precision.");
  if (s.diameter <= 0 || s.stampDepth < 0 || s.inkDepth < 0) return fail("Stamp diameter must be positive and contact depths nonnegative.");
  if (rounded(s.travelSpeed) <= 0 || rounded(s.zSpeed) <= 0) return fail("Stamp travel and Z speeds must be positive after G-code rounding.");
  if (![s.stampDwell, s.inkDwell, s.loadWait].every(v => v >= 0 && v <= 60000))
    return fail("Stamp dwell and waiting times must be between 0 and 60000 ms.");
  if (!Number.isInteger(s.inkRepetitions) || s.inkRepetitions < 1 || s.inkRepetitions > 100)
    return fail("Ink loading repetitions must be an integer from 1 to 100.");
  const stampContact = s.stampZ - s.stampDepth, inkContact = s.inkZ - s.inkDepth;
  if (!(s.zMin < s.zMax) || ![s.travelZ, s.stampZ, s.inkZ, stampContact, inkContact].every(z => z >= s.zMin && z <= s.zMax))
    return fail("Stamp contact, ink contact and travel heights must lie within the configured Z limits.");
  if (rounded(s.travelZ) <= Math.max(s.stampZ, s.inkZ)) return fail("Travel Z must clear both the paper and ink-pad surfaces after G-code rounding.");
  if (![rounded(s.travelZ), rounded(stampContact), rounded(inkContact)].every(z => z >= s.zMin && z <= s.zMax))
    return fail("Rounded G-code contact and travel heights exceed the configured Z limits.");
  const radius = s.diameter / 2;
  const bed = { x: 0, y: 0, width: prof.workW, height: prof.workH };
  const artwork = { x: originX, y: originY, width: ctx.W, height: ctx.H };
  if (!inside(s.inkX, s.inkY, radius, bed)) return fail("The ink station, including the stamp footprint, exceeds the machine work area.");
  if (!inside(rounded(s.inkX), rounded(s.inkY), radius, bed)) return fail("Rounded ink-station coordinates exceed the machine work area.");
  if (diskRect(s.inkX, s.inkY, radius, artwork) || diskRect(rounded(s.inkX), rounded(s.inkY), radius, artwork))
    return fail("Move the ink station outside the artwork canvas.");
  const ops = job.operations;
  if (!Array.isArray(ops) || !ops.length || ops.length > MAX_OPERATIONS) return fail("Stamp operation sequence is empty or exceeds the export limit.");
  if (!Array.isArray(job.curve) || !job.curve.length || job.curve.length > 1000 || !job.curve.every(v => finite(v) && v >= 0 && v <= 1))
    return fail("The ink-density curve must contain finite values between 0 and 1.");
  const hasPurge = ops.some(op => op?.type === "STAMP_PURGE");
  let purge;
  if (hasPurge) {
    if (!["purgeX", "purgeY", "purgeWidth", "purgeHeight", "purgeSpacing", "purgeCapacity"].every(key => finite(s[key])))
      return fail("Purge-area dimensions, spacing and capacity must be finite.");
    if (s.purgeWidth < s.diameter || s.purgeHeight < s.diameter || s.purgeSpacing <= 0
      || !Number.isInteger(s.purgeCapacity) || s.purgeCapacity < 0)
      return fail("Purge area must fit the stamp footprint, spacing must be positive and capacity a nonnegative integer.");
    purge = { x: s.purgeX, y: s.purgeY, width: s.purgeWidth, height: s.purgeHeight };
    if (!inside(purge.x + purge.width / 2, purge.y + purge.height / 2, 0, bed)
      || purge.x < 0 || purge.y < 0 || purge.x + purge.width > bed.width || purge.y + purge.height > bed.height)
      return fail("The purge area exceeds the machine work area.");
    if (overlaps(purge, artwork)) return fail("The purge area must remain outside the entire artwork canvas.");
    if (diskRect(s.inkX, s.inkY, radius, purge)) return fail("The ink station overlaps the purge area.");
  }
  const mapped = [], occupied = new Map(), artworkOperations = new Map();
  let nextStep = 0, artworkStamps = 0, purgeStamps = 0, reloads = 0;
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    if (!op || !["LOAD_INK", "STAMP_ARTWORK", "STAMP_PURGE"].includes(op.type)) return fail(`Unknown stamp operation at index ${i + 1}.`);
    if (![op.x, op.y, op.density].every(finite) || op.density < 0 || op.density > 1 || !Number.isInteger(op.inkStep))
      return fail(`Invalid stamp coordinates, density or ink step at operation ${i + 1}.`);
    const art = op.type === "STAMP_ARTWORK";
    if (op.space !== (art ? "artwork" : "machine")) return fail(`Incorrect coordinate space at operation ${i + 1}.`);
    const x = art ? op.x + originX : op.x, y = art ? (prof.flipY ? ctx.H - op.y : op.y) + originY : op.y;
    if (![x, y].every(v => finite(v) && Math.abs(v) < 1e21)) return fail(`Operation ${i + 1} exceeds G-code numeric precision.`);
    if (!inside(x, y, radius, bed)) return fail(`Operation ${i + 1}, including the stamp footprint, exceeds the machine work area.`);
    if (!inside(rounded(x), rounded(y), radius, bed)) return fail(`Rounded operation ${i + 1} exceeds the machine work area.`);
    if (op.type === "LOAD_INK") {
      if (op.inkStep !== 1 || Math.abs(op.x - s.inkX) > EPS || Math.abs(op.y - s.inkY) > EPS)
        return fail(`Ink loading must use the configured station and reset the ink step to 1 (operation ${i + 1}).`);
      nextStep = 1;
      reloads++;
    } else {
      if (!nextStep || op.inkStep !== nextStep) return fail(`The ink-step sequence is inconsistent at operation ${i + 1}.`);
      if (art) {
        if (!Number.isInteger(op.pointId) || op.pointId < 0 || artworkOperations.has(op.pointId))
          return fail("Every artwork stamp must have a unique scheduled point identifier.");
        artworkOperations.set(op.pointId, op);
        if (!inside(op.x, op.y, radius, { x: 0, y: 0, width: ctx.W, height: ctx.H }))
          return fail(`Artwork stamp ${artworkStamps + 1} extends outside the canvas.`);
        if (!inside(rounded(x), rounded(y), radius, artwork)) return fail(`Rounded artwork stamp ${artworkStamps + 1} extends outside the canvas.`);
        artworkStamps++;
      } else {
        if (!s.purgeEnabled || !purge || !inside(x, y, radius, purge)) return fail(`Purge stamp ${purgeStamps + 1} lies outside the enabled purge area.`);
        if (!inside(rounded(x), rounded(y), radius, purge)) return fail(`Rounded purge stamp ${purgeStamps + 1} lies outside the enabled purge area.`);
        const actualX = rounded(x), actualY = rounded(y);
        if (diskRect(actualX, actualY, radius, artwork) || Math.hypot(actualX - rounded(s.inkX), actualY - rounded(s.inkY)) < s.diameter - EPS)
          return fail(`Purge stamp ${purgeStamps + 1} overlaps the artwork or ink station.`);
        const cx = Math.floor(actualX / s.diameter), cy = Math.floor(actualY / s.diameter);
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
          for (const prior of occupied.get(`${cx + dx}:${cy + dy}`) || [])
            if (Math.hypot(prior.x - actualX, prior.y - actualY) < s.diameter - EPS) return fail("Purge stamp footprints overlap; use a larger purge area.");
        }
        const key = `${cx}:${cy}`;
        if (!occupied.has(key)) occupied.set(key, []);
        occupied.get(key).push({ x: actualX, y: actualY });
        purgeStamps++;
        if (purgeStamps > s.purgeCapacity) return fail("The purge area has insufficient capacity for this job.");
      }
      nextStep++;
    }
    if (op.inkStep < 1 || op.inkStep > job.curve.length || Math.abs(op.density - job.curve[op.inkStep - 1]) > EPS)
      return fail(`Operation ${i + 1} does not match the calibrated or simulated ink curve.`);
    mapped.push({ ...op, x, y });
  }
  if (!artworkStamps) return fail("The stamp job contains no artwork stamps.");
  if (!Array.isArray(ps.paths) || ps.paths.length !== artworkStamps)
    return fail("Stamp preview geometry no longer matches the physical operations. Select Stamp / Ink Decay directly.");
  const matched = new Set();
  for (const path of ps.paths) {
    const marker = path?.__stamp, operation = marker && artworkOperations.get(marker.pointId);
    if (!operation || matched.has(marker.pointId) || !path.closed || !Array.isArray(path.pts) || path.pts.length !== 24
      || marker.x !== operation.x || marker.y !== operation.y || marker.inkStep !== operation.inkStep
      || marker.density !== operation.density || marker.diameter !== s.diameter
      || path.opacity !== operation.density || path.layer !== s.layer)
      return fail("Stamp geometry was changed after scheduling. Select Stamp / Ink Decay directly.");
    matched.add(marker.pointId);
    for (let i = 0; i < path.pts.length; i++) {
      const q = path.pts[i], angle = i / 24 * Math.PI * 2;
      if (!Array.isArray(q) || q.length !== 2 || !q.every(finite)
        || Math.abs(q[0] - operation.x - radius * Math.cos(angle)) > EPS
        || Math.abs(q[1] - operation.y - radius * Math.sin(angle)) > EPS)
        return fail("Stamp circles were transformed after scheduling. Set placement before Stamp / Ink Decay.");
    }
  }
  return { job, settings: s, mapped, stampContact, inkContact, artworkStamps, purgeStamps, reloads, nextStep };
}

export function inkDecayExportError(ps, ctx, prof) {
  return validate(ps, ctx, prof).error || "";
}

export function inkDecayGcode(ps, ctx, prof) {
  const v = validate(ps, ctx, prof);
  if (v.error) return `; MUUSIA: Stamp G-code export blocked.\n; ${comment(v.error)}\n`;
  const s = v.settings;
  const stats = inkDecayStatistics(v.job.operations, v.job.points, v.job.curve, s,
    { ...ctx, machine: { originX: prof.originX ?? 0, originY: prof.originY ?? 0, flipY: !!prof.flipY } });
  const lines = ["; MUUSIA Stamp / Ink Decay — ordered physical operations",
    `; Toolpath: ${comment(v.job.optimization?.mode || s.optimization || "Sequential")}`,
    `; Machine: ${comment(prof.name || "unnamed")}; work area ${fmt(prof.workW)} x ${fmt(prof.workH)} mm`,
    `; Artwork ${v.artworkStamps}; purge ${v.purgeStamps}; ink reloads ${v.reloads}; next ink step ${v.nextStep}`,
    `; XY travel ${fmt(stats.travelDistance)} mm; nominal lower-bound time ${fmt(stats.estimatedTimeSeconds)} s`,
    "; Estimate excludes unknown initial XY travel / Z lift, acceleration, homing and operator time.",
    "; Coordinates and surface zeros must already be calibrated. This file does not home the machine.",
    "; Ink station and purge positions are absolute machine coordinates; only artwork uses origin / Flip Y.",
    "G21 ; millimetres", "G90 ; absolute coordinates", `G1 Z${fmt(s.travelZ)} F${fmt(s.zSpeed)} ; safe initial lift`];
  const lift = () => lines.push(`G1 Z${fmt(s.travelZ)} F${fmt(s.zSpeed)}`);
  const press = (z, dwell) => {
    lines.push(`G1 Z${fmt(z)} F${fmt(s.zSpeed)}`);
    if (dwell > 0) lines.push(`G4 P${Math.round(dwell)}`);
    lift();
  };
  for (let i = 0; i < v.mapped.length; i++) {
    const op = v.mapped[i];
    lines.push(`; ${i + 1} ${op.type} inkStep=${op.inkStep} density=${fmt(op.density)}`);
    lines.push(`G1 X${fmt(op.x)} Y${fmt(op.y)} F${fmt(s.travelSpeed)}`);
    if (op.type === "LOAD_INK") {
      for (let rep = 0; rep < s.inkRepetitions; rep++) press(v.inkContact, s.inkDwell);
      if (s.loadWait > 0) lines.push(`G4 P${Math.round(s.loadWait)} ; wait after loading`);
    } else press(v.stampContact, s.stampDwell);
  }
  lines.push("M400 ; finish with stamp lifted");
  return lines.join("\n") + "\n";
}
