/* Deterministic, bounded physical stamp planning. Optical assignments never
   change here: only independent artwork impressions may change order. */
import { inkDecayStatistics, machineStampPoint, stampCycleSeconds } from "./ink-decay-stats.js";

export const INK_OPTIMIZATION_MODES = Object.freeze(["Sequential", "Distance Priority", "Ink Priority", "Balanced"]);
const MAX_POINTS = 25000, MAX_OPERATIONS = 200000, MAX_OVERLAP_CHECKS = 500000, MAX_OVERLAP_EDGES = 200000;
const KD_VISITS = 48, EPS = 1e-9;
const defaults = { mode: "Artwork", optimization: "Sequential", weightTravel: 1, weightReload: 1, weightPurge: 1,
  diameter: 6, inkX: 310, inkY: 20, purgeEnabled: true, purgeX: 310, purgeY: 40,
  purgeWidth: 12, purgeHeight: 160, purgeSpacing: 8, purgeCapacity: 1000, purgeLayout: "Sequential grid", travelSpeed: 1800 };
const finite = v => typeof v === "number" && Number.isFinite(v);
const distance = (a, b) => a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0;

function normalizePoints(points, curve) {
  if (!Array.isArray(curve) || !curve.length || curve.length > 200 || curve.some(v => !finite(v) || v < 0 || v > 1))
    throw new Error("Ink planning needs 1–200 finite curve densities between 0 and 1.");
  if (!Array.isArray(points) || points.length > MAX_POINTS) throw new Error(`Use at most ${MAX_POINTS} stamp points.`);
  const ids = new Set();
  return points.map((point, index) => {
    const id = point?.id ?? index, step = point?.inkStep;
    if (!finite(point?.x) || !finite(point?.y) || !Number.isInteger(id) || id < 0 || ids.has(id)
      || !Number.isInteger(step) || step < 1 || step > curve.length)
      throw new Error("Every stamp point needs finite coordinates, a unique nonnegative integer id and an ink step inside the curve.");
    ids.add(id);
    const density = point.density ?? curve[step - 1];
    if (!finite(density) || Math.abs(density - curve[step - 1]) > EPS) throw new Error("A stamp point's assigned density does not match its physical ink step.");
    return { ...point, id, density, desiredDensity: point.desiredDensity ?? density };
  });
}

export function inkPurgeLayout(settings = {}) {
  const p = { ...defaults, ...settings };
  if (p.mode === "Calibration" || !p.purgeEnabled) return { columns: 0, rows: 0, pitch: 0, capacity: 0,
    point() { throw new Error("This job does not use a purge area."); } };
  if (![p.diameter, p.purgeX, p.purgeY, p.purgeWidth, p.purgeHeight, p.purgeSpacing, p.purgeCapacity].every(finite)
    || p.diameter <= 0 || p.purgeWidth < 0 || p.purgeHeight < 0 || p.purgeSpacing <= 0
    || !Number.isInteger(p.purgeCapacity) || p.purgeCapacity < 0)
    throw new Error("Purge coordinates, dimensions, spacing and capacity must be valid finite numbers.");
  const pitch = Math.max(p.purgeSpacing, p.diameter);
  const columns = Math.max(0, Math.floor((p.purgeWidth - p.diameter) / pitch + 1 + 1e-9));
  const rows = Math.max(0, Math.floor((p.purgeHeight - p.diameter) / pitch + 1 + 1e-9));
  const capacity = Math.min(columns * rows, p.purgeCapacity);
  return { columns, rows, pitch, capacity, point(index) {
    if (!Number.isInteger(index) || index < 0 || index >= capacity) throw new Error("The purge area is full; no partial stamp job was generated.");
    let col = index % columns;
    const row = Math.floor(index / columns);
    if (p.purgeLayout === "Serpentine grid" && row % 2) col = columns - 1 - col;
    return { x: p.purgeX + p.diameter / 2 + col * pitch, y: p.purgeY + p.diameter / 2 + row * pitch };
  } };
}

export function sequentialInkSummary(inputPoints, curve, settings = {}) {
  const p = { ...defaults, ...settings }, points = normalizePoints(inputPoints, curve);
  const layout = inkPurgeLayout(p);
  let loaded = false, step = 1, repeat = null, reloads = 0, purges = 0;
  for (const point of points) {
    if (!loaded || step > curve.length || point.inkStep < step || (p.mode === "Calibration" && point.repeat !== repeat)) {
      reloads++; step = 1; loaded = true;
    }
    purges += point.inkStep - step;
    step = point.inkStep + 1; repeat = point.repeat;
  }
  const requiredOperations = points.length + purges + reloads;
  const error = purges && !p.purgeEnabled ? "The sequential sequence needs purge stamps; enable the purge area."
    : purges > layout.capacity ? "The sequential sequence exceeds purge-area capacity."
      : requiredOperations > MAX_OPERATIONS ? "The sequential sequence exceeds the operation limit." : "";
  return { artworkStamps: points.length, purgeStamps: purges, reloads, requiredOperations, currentInkStep: step,
    purgeCapacity: layout.capacity, feasible: !error, error };
}

function overlapDependencies(points, diameter, settings, ctx) {
  const cells = new Map(), outgoing = Array.from({ length: points.length }, () => []), pending = new Uint32Array(points.length);
  const machinePoints = points.map(point => machineStampPoint({ ...point, space: "artwork" }, settings, ctx));
  // Rounding each machine axis to four decimals can close a gap by less
  // than 0.0002 mm. Hash the wider neighbourhood, then test actual disks.
  const cellPitch = diameter + .0002;
  let checks = 0, edges = 0;
  for (let i = 0; i < points.length; i++) {
    const point = points[i], cx = Math.floor(point.x / cellPitch), cy = Math.floor(point.y / cellPitch);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      for (const earlier of cells.get(`${cx + dx}:${cy + dy}`) || []) {
        if (++checks > MAX_OVERLAP_CHECKS) return null;
        const a = points[earlier];
        const machineA = machinePoints[earlier], machineB = machinePoints[i];
        const physicalOverlap = machineA && machineB && distance(machineA, machineB) < diameter;
        if (Math.hypot(point.x - a.x, point.y - a.y) < diameter || physicalOverlap) {
          if (++edges > MAX_OVERLAP_EDGES) return null;
          outgoing[earlier].push(i); pending[i]++;
        }
      }
    }
    const key = `${cx}:${cy}`;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(i);
  }
  return { outgoing, pending, checks, edges };
}

// A static kd-tree keeps a dynamic count of dependency-ready points in every
// branch. Queries inspect at most KD_VISITS nodes and always have a ready seed.
function makeReadyBucket(indices, positions, ready) {
  const byIndex = new Map(), heap = [];
  function build(list, depth, parent = null) {
    if (!list.length) return null;
    const axis = depth % 2;
    list.sort((a, b) => positions[a][axis] - positions[b][axis] || a - b);
    const middle = list.length >> 1, index = list[middle], pos = positions[index];
    const node = { index, parent, count: 0, x0: pos[0], y0: pos[1], x1: pos[0], y1: pos[1] };
    byIndex.set(index, node);
    node.left = build(list.slice(0, middle), depth + 1, node);
    node.right = build(list.slice(middle + 1), depth + 1, node);
    for (const child of [node.left, node.right]) if (child) {
      node.x0 = Math.min(node.x0, child.x0); node.y0 = Math.min(node.y0, child.y0);
      node.x1 = Math.max(node.x1, child.x1); node.y1 = Math.max(node.y1, child.y1);
    }
    return node;
  }
  const root = build(indices.slice(), 0);
  const lower = (node, x, y) => Math.max(node.x0 - x, 0, x - node.x1) ** 2 + Math.max(node.y0 - y, 0, y - node.y1) ** 2;
  const push = index => {
    let i = heap.length; heap.push(index);
    while (i) { const parent = (i - 1) >> 1; if (heap[parent] <= index) break; heap[i] = heap[parent]; i = parent; }
    heap[i] = index;
  };
  const pop = () => {
    const last = heap.pop(); if (!heap.length) return;
    let i = 0;
    while (true) {
      const left = i * 2 + 1; if (left >= heap.length) break;
      const right = left + 1, child = right < heap.length && heap[right] < heap[left] ? right : left;
      if (heap[child] >= last) break;
      heap[i] = heap[child]; i = child;
    }
    heap[i] = last;
  };
  return { root,
    update(index, delta) { for (let node = byIndex.get(index); node; node = node.parent) node.count += delta; if (delta > 0) push(index); },
    nearest(position) {
      if (!root?.count) return null;
      while (heap.length && !ready[heap[0]]) pop();
      let best = heap[0], bestDistance = (positions[best][0] - position[0]) ** 2 + (positions[best][1] - position[1]) ** 2;
      const stack = [root]; let visited = 0;
      while (stack.length && visited++ < KD_VISITS) {
        const node = stack.pop(); if (!node.count || lower(node, ...position) > bestDistance + EPS) continue;
        const index = node.index;
        if (ready[index]) {
          const d = (positions[index][0] - position[0]) ** 2 + (positions[index][1] - position[1]) ** 2;
          if (d < bestDistance - EPS || (Math.abs(d - bestDistance) <= EPS && index < best)) { best = index; bestDistance = d; }
        }
        const a = node.left, b = node.right;
        const da = a?.count ? lower(a, ...position) : Infinity, db = b?.count ? lower(b, ...position) : Infinity;
        if (da < db) { if (db <= bestDistance + EPS) stack.push(b); if (da <= bestDistance + EPS) stack.push(a); }
        else { if (da <= bestDistance + EPS) stack.push(a); if (db <= bestDistance + EPS) stack.push(b); }
      }
      return best;
    } };
}

function scheduleInOrder(points, curve, p, order, layout) {
  const operations = [];
  let loaded = false, step = 1, repeat = null, purgeIndex = 0;
  const append = operation => {
    if (operations.length >= MAX_OPERATIONS) throw new Error("The job exceeds the operation limit; no partial stamp job was generated.");
    operations.push(operation);
  };
  for (const index of order) {
    const point = points[index];
    if (!loaded || step > curve.length || point.inkStep < step || (p.mode === "Calibration" && point.repeat !== repeat)) {
      append({ type: "LOAD_INK", x: p.inkX, y: p.inkY, space: "machine", inkStep: 1, density: curve[0] });
      loaded = true; step = 1;
    }
    repeat = point.repeat;
    while (step < point.inkStep) {
      if (!p.purgeEnabled) throw new Error("This tone sequence needs purge stamps; enable the purge area.");
      append({ type: "STAMP_PURGE", ...layout.point(purgeIndex++), space: "machine", inkStep: step, density: curve[step - 1] });
      step++;
    }
    append({ type: "STAMP_ARTWORK", x: point.x, y: point.y, space: "artwork", inkStep: step,
      density: curve[step - 1], pointId: point.id, ...(point.repeat != null ? { repeat: point.repeat } : {}) });
    step++;
  }
  return operations;
}

function compare(a, b, mode) {
  const keys = mode === "Ink Priority" ? ["reloads", "purges", "travel"] : ["score", "travel", "purges", "reloads"];
  for (const key of keys) {
    const delta = a[key] - b[key];
    if (Math.abs(delta) > EPS) return delta;
  }
  return (a.index ?? 0) - (b.index ?? 0);
}

function optimizedOrder(points, curve, p, ctx, graph, layout, mode, timing) {
  const positions = points.map(point => machineStampPoint({ ...point, space: "artwork" }, p, ctx));
  const station = machineStampPoint({ x: p.inkX, y: p.inkY, space: "machine" }, p, ctx);
  if (!station || positions.some(position => !position)) throw new Error("Optimization needs valid machine coordinates.");
  const pending = graph.pending.slice(), ready = new Uint8Array(points.length);
  const byStep = Array.from({ length: curve.length + 1 }, () => []);
  points.forEach((point, index) => byStep[point.inkStep].push(index));
  const buckets = byStep.map(indices => makeReadyBucket(indices, positions, ready));
  const enable = index => { ready[index] = 1; buckets[points[index].inkStep].update(index, 1); };
  points.forEach((_, index) => { if (!pending[index]) enable(index); });
  const purgePositions = [], prefix = [0];
  const purgePoint = index => {
    while (purgePositions.length <= index) {
      const q = layout.point(purgePositions.length), position = machineStampPoint({ ...q, space: "machine" }, p, ctx);
      if (!position) throw new Error("Optimization needs valid purge coordinates.");
      prefix.push(prefix[prefix.length - 1] + (purgePositions.length ? distance(purgePositions[purgePositions.length - 1], position) : 0));
      purgePositions.push(position);
    }
    return purgePositions[index];
  };
  let loaded = false, nextStep = 1, purgeCount = 0, operationCount = 0, position = null;
  const order = [];
  while (order.length < points.length) {
    let best = null;
    // Ink Priority fills the current physical load before returning to the
    // station. A fresh dark step must not beat a reachable light step merely
    // because reloading happens to avoid one immediate purge impression.
    const start = mode === "Ink Priority" && loaded && nextStep <= curve.length ? nextStep : 1;
    for (let offset = 0; offset < curve.length; offset++) {
      const step = mode === "Ink Priority" ? (start - 1 + offset) % curve.length + 1 : offset + 1;
      if (!buckets[step].root?.count) continue;
      const reloads = !loaded || nextStep > curve.length || step < nextStep ? 1 : 0;
      const startStep = reloads ? 1 : nextStep, purges = step - startStep;
      if ((purges && !p.purgeEnabled) || purgeCount + purges > layout.capacity || operationCount + reloads + purges + 1 > MAX_OPERATIONS) continue;
      let exit = reloads ? station : position, travel = reloads ? distance(position, station) : 0;
      if (purges) {
        const first = purgePoint(purgeCount), last = purgePoint(purgeCount + purges - 1);
        travel += distance(exit, first) + prefix[purgeCount + purges] - prefix[purgeCount + 1];
        exit = last;
      }
      const index = buckets[step].nearest(exit || station);
      travel += distance(exit, positions[index]);
      const score = mode === "Balanced" ? travel * timing.travelPerMm * p.weightTravel
        + reloads * timing.reload * p.weightReload + purges * timing.purge * p.weightPurge : travel;
      const candidate = { index, travel, purges, reloads, score };
      if (!best || compare(candidate, best, mode) < 0) best = candidate;
      if (mode === "Ink Priority") break;
    }
    if (!best) throw new Error("No bounded optimization candidate fits the remaining purge capacity and operation limit.");
    const index = best.index;
    order.push(index); ready[index] = 0; buckets[points[index].inkStep].update(index, -1);
    for (const successor of graph.outgoing[index]) if (--pending[successor] === 0) enable(successor);
    purgeCount += best.purges; operationCount += best.reloads + best.purges + 1;
    nextStep = points[index].inkStep + 1; loaded = true; position = positions[index];
  }
  return order;
}

function objective(stats, p, mode, timing) {
  const travel = stats.travelDistance ?? Infinity;
  return { purges: stats.purgeStamps, reloads: stats.reloads, travel,
    score: mode === "Balanced" ? travel * timing.travelPerMm * p.weightTravel
      + stats.reloads * timing.reload * p.weightReload + stats.purgeStamps * timing.purge * p.weightPurge : travel };
}

export function planInkDecay(inputPoints, curve, settings = {}, ctx = {}) {
  const p = { ...defaults, ...settings }, points = normalizePoints(inputPoints, curve);
  if (!finite(p.diameter) || p.diameter <= 0) throw new Error("Stamp diameter must be a finite positive number.");
  const requestedMode = p.optimization, calibration = p.mode === "Calibration";
  if (!calibration && !INK_OPTIMIZATION_MODES.includes(requestedMode)) throw new Error("Choose a supported ink optimization mode.");
  if (!calibration && requestedMode === "Balanced" && [p.weightTravel, p.weightReload, p.weightPurge].some(v => !finite(v) || v < 0 || v > 1000000))
    throw new Error("Balanced weights must be finite numbers between 0 and 1000000.");
  const layout = inkPurgeLayout(p), baseline = sequentialInkSummary(points, curve, p), notes = [];
  let mode = calibration ? "Sequential" : requestedMode;
  if (calibration && requestedMode !== "Sequential") notes.push("Calibration keeps its original physical sample order and ignores optimization weights.");
  const timing = { reload: stampCycleSeconds(p, "LOAD_INK"), purge: stampCycleSeconds(p, "STAMP_PURGE"),
    travelPerMm: finite(p.travelSpeed) && Number(p.travelSpeed.toFixed(4)) > 0 ? 60 / Number(p.travelSpeed.toFixed(4)) : null };
  if (mode === "Balanced" && [timing.reload, timing.purge, timing.travelPerMm].some(v => v === null)) {
    mode = "Sequential"; notes.push("Balanced timing is unavailable for these mechanical settings; using Sequential.");
  }
  if (mode === "Balanced" && p.weightTravel === 0 && p.weightReload === 0 && p.weightPurge === 0) {
    mode = "Sequential"; notes.push("All Balanced weights are zero; retaining Sequential order.");
  }
  let graph = null;
  if (mode !== "Sequential") {
    graph = overlapDependencies(points, p.diameter, p, ctx);
    if (!graph) { mode = "Sequential"; notes.push("Very dense overlapping stamp footprints retain their original Sequential order."); }
  }
  const sequentialOrder = points.map((_, index) => index);
  const run = selectedMode => {
    const order = selectedMode === "Sequential" ? sequentialOrder : optimizedOrder(points, curve, p, ctx, graph, layout, selectedMode, timing);
    const operations = scheduleInOrder(points, curve, p, order, layout);
    const stats = inkDecayStatistics(operations, points, curve, p, ctx);
    if (calibration) { stats.purgeCapacity = 0; stats.purgeUtilization = 0; }
    return { operations, stats };
  };
  let planned, selectedStrategy = mode;
  const candidates = [];
  // Balanced compares three bounded constructions under one physical-time
  // objective. A useful route found by either specialised mode remains
  // available even when the weighted one-step greedy choice is shortsighted.
  if (mode === "Balanced") {
    let lastError;
    for (const candidateMode of ["Balanced", "Ink Priority", "Distance Priority", ...(baseline.feasible ? ["Sequential"] : [])]) {
      try {
        const candidate = run(candidateMode), cost = objective(candidate.stats, p, "Balanced", timing);
        candidates.push({ mode: candidateMode, score: cost.score, feasible: true });
        if (!planned || compare(cost, objective(planned.stats, p, "Balanced", timing), "Balanced") < 0) {
          planned = candidate; selectedStrategy = candidateMode;
        }
      } catch (error) { lastError = error; candidates.push({ mode: candidateMode, feasible: false }); }
    }
    if (!planned) throw lastError;
    if (selectedStrategy === "Sequential") { mode = "Sequential"; notes.push("No bounded candidate improved the Balanced objective over Sequential; retaining the Sequential plan."); }
    else if (selectedStrategy !== "Balanced") notes.push(`Balanced selected the ${selectedStrategy} candidate with the lowest weighted physical cost.`);
  }
  if (!planned) {
  try { planned = run(mode); }
  catch (error) {
    if (mode === "Sequential") throw error;
    if (baseline.feasible) {
      notes.push(`${mode} could not complete within capacity; using the feasible Sequential plan.`);
      mode = "Sequential"; planned = run(mode);
    } else if (mode !== "Ink Priority") {
      try {
        planned = run("Ink Priority"); mode = "Ink Priority";
        notes.push("The requested search could not complete within capacity; a deterministic Ink Priority plan fits.");
      } catch { throw error; }
    } else throw error;
  }
  }
  if (mode !== "Sequential" && mode !== "Balanced" && baseline.feasible) {
    const sequential = run("Sequential");
    if (compare(objective(planned.stats, p, mode, timing), objective(sequential.stats, p, mode, timing), mode) > EPS) {
      notes.push(`${mode} did not improve its objective over Sequential; retaining the Sequential plan.`);
      planned = sequential; mode = "Sequential";
    }
  }
  if (mode !== "Balanced") selectedStrategy = mode;
  if (mode !== "Sequential") notes.push("Optimization uses a limited local search; a better route may exist.");
  return { ...planned, optimization: { mode, requestedMode, notes, baseline,
    selectedStrategy, candidates,
    overlapPairs: graph?.edges ?? null, candidateSearch: { physicalSteps: curve.length, maxTreeVisits: KD_VISITS },
    objective: mode === "Ink Priority" ? "Ink reloads first, purge stamps next, travel distance last."
      : mode === "Balanced" ? "Travel seconds × travel weight + loading cycle seconds × reload weight + purge cycle seconds × purge weight."
        : mode === "Distance Priority" ? "Total XY travel including ink loading and purge visits." : "Original point order." } };
}
