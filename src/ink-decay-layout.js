/* Purge positions are absolute machine millimetres. Every generated position
   is checked at the four-decimal precision used by physical G-code. */
export const INK_PURGE_LAYOUTS = Object.freeze(["Sequential grid", "Serpentine grid", "Spiral", "Random", "Phyllotaxis"]);
const MAX_CAPACITY = 250000, MAX_CANDIDATES = 2000000, EPS = 1e-8;
const DEFAULTS = { mode: "Artwork", diameter: 6, purgeEnabled: true, purgeX: 310, purgeY: 40,
  purgeWidth: 12, purgeHeight: 160, purgeSpacing: 8, purgeCapacity: 1000,
  purgeLayout: "Sequential grid", purgeSeed: 17 };
const finite = value => typeof value === "number" && Number.isFinite(value);
const rounded = value => Number(value.toFixed(4));
const ceilPhysical = value => rounded(Math.ceil((value - EPS) * 10000) / 10000);
const floorPhysical = value => rounded(Math.floor((value + EPS) * 10000) / 10000);
const fullError = () => new Error("The purge area is full; no partial stamp job was generated.");
const cache = new Map();
let cachedPoints = 0;

function randomSource(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function empty(p, pitch = 0) {
  return { columns: 0, rows: 0, pitch, capacity: 0, layout: p.purgeLayout,
    bounds: { x: p.purgeX, y: p.purgeY, width: p.purgeWidth, height: p.purgeHeight },
    point() { throw fullError(); } };
}

function gridDimensions(width, height, diameter, pitch) {
  const columns = Math.max(0, Math.floor((width - diameter) / pitch + 1 + 1e-9));
  const rows = Math.max(0, Math.floor((height - diameter) / pitch + 1 + 1e-9));
  if (![columns, rows].every(Number.isSafeInteger)) throw new Error("The purge grid is too fine; increase spacing or reduce the area.");
  return { columns, rows };
}

function validIndex(index, capacity) {
  if (!Number.isInteger(index) || index < 0 || index >= capacity) throw fullError();
}

function inside(x, y, radius, p) {
  return x - radius >= p.purgeX - EPS && x + radius <= p.purgeX + p.purgeWidth + EPS
    && y - radius >= p.purgeY - EPS && y + radius <= p.purgeY + p.purgeHeight + EPS;
}

function legacyGrid(p, pitch, bounds) {
  const { columns, rows } = gridDimensions(p.purgeWidth, p.purgeHeight, p.diameter, pitch);
  const capacity = Math.min(columns * rows, p.purgeCapacity, MAX_CAPACITY), radius = p.diameter / 2;
  if (!capacity) return { ...empty(p, pitch), columns, rows };
  const usedColumns = Math.min(columns, capacity), usedRows = Math.ceil(capacity / columns);
  // Preserve the old coordinates exactly when they are physically valid.
  // Decimal settings that cannot survive G-code rounding fail as a whole.
  for (const [origin, count, size] of [[p.purgeX, usedColumns, p.purgeWidth], [p.purgeY, usedRows, p.purgeHeight]]) {
    const first = origin + radius, last = first + (count - 1) * pitch;
    if (first - radius < origin - EPS || last + radius > origin + size + EPS
      || rounded(first) - radius < origin - EPS || rounded(last) + radius > origin + size + EPS)
      throw new Error("The purge grid does not fit after G-code rounding; adjust its origin, dimensions or spacing.");
    if (pitch < p.diameter + .0001 && count > 1) {
      let previous = rounded(first);
      for (let i = 1; i < count; i++) {
        const next = rounded(first + i * pitch);
        if (next - previous < p.diameter - EPS) throw new Error("Purge grid footprints overlap after G-code rounding; increase spacing.");
        previous = next;
      }
    }
  }
  return { columns, rows, pitch, capacity, bounds, layout: p.purgeLayout, point(index) {
    validIndex(index, capacity);
    let col = index % columns;
    const row = Math.floor(index / columns);
    if (p.purgeLayout === "Serpentine grid" && row % 2) col = columns - 1 - col;
    return { x: p.purgeX + radius + col * pitch, y: p.purgeY + radius + row * pitch };
  } };
}

function physicalGrid(p, pitch) {
  const radius = p.diameter / 2;
  const x = ceilPhysical(p.purgeX + radius), y = ceilPhysical(p.purgeY + radius);
  const right = floorPhysical(p.purgeX + p.purgeWidth - radius), bottom = floorPhysical(p.purgeY + p.purgeHeight - radius);
  const cellPitch = ceilPhysical(pitch);
  if (cellPitch <= 0) throw new Error("Purge spacing is too small for G-code precision.");
  const columns = right < x - EPS ? 0 : Math.max(0, Math.floor((right - x) / cellPitch + 1 + 1e-9));
  const rows = bottom < y - EPS ? 0 : Math.max(0, Math.floor((bottom - y) / cellPitch + 1 + 1e-9));
  if (![columns, rows].every(Number.isSafeInteger)) throw new Error("The purge grid is too fine; increase spacing or reduce the area.");
  return { x, y, right, bottom, columns, rows, cellPitch };
}

function arrayLayout(p, pitch, grid, bounds, values, count, extra = {}) {
  return { columns: grid.columns, rows: grid.rows, pitch, capacity: count, bounds, layout: p.purgeLayout, ...extra,
    point(index) { validIndex(index, count); return { x: values[index * 2], y: values[index * 2 + 1] }; } };
}

function spiral(p, pitch, grid, bounds, capacity) {
  const values = new Float64Array(capacity * 2);
  const cx = Math.floor((grid.columns - 1) / 2), cy = Math.floor((grid.rows - 1) / 2);
  let count = 0;
  const add = (col, row) => {
    if (count >= capacity || col < 0 || row < 0 || col >= grid.columns || row >= grid.rows) return;
    values[count * 2] = rounded(grid.x + col * grid.cellPitch);
    values[count * 2 + 1] = rounded(grid.y + row * grid.cellPitch); count++;
  };
  add(cx, cy);
  // Clip each ring edge before iterating: a long, one-cell-wide area costs
  // O(capacity), rather than walking an unbounded square outside the rectangle.
  for (let ring = 1; count < capacity; ring++) {
    const left = cx - ring, right = cx + ring, top = cy - ring, bottom = cy + ring;
    if (right < grid.columns) for (let row = Math.max(0, top + 1); row <= Math.min(grid.rows - 1, bottom) && count < capacity; row++) add(right, row);
    if (bottom < grid.rows) for (let col = Math.min(grid.columns - 1, right - 1); col >= Math.max(0, left) && count < capacity; col--) add(col, bottom);
    if (left >= 0) for (let row = Math.min(grid.rows - 1, bottom - 1); row >= Math.max(0, top) && count < capacity; row--) add(left, row);
    if (top >= 0) for (let col = Math.max(0, left + 1); col <= Math.min(grid.columns - 1, right) && count < capacity; col++) add(col, top);
  }
  return arrayLayout(p, pitch, grid, bounds, values, count);
}

function randomCells(p, pitch, grid, bounds, capacity) {
  const total = grid.columns * grid.rows;
  if (!Number.isSafeInteger(total)) throw new Error("The random purge grid is too fine; increase spacing or reduce the area.");
  const rng = randomSource(p.purgeSeed), selected = new Set();
  // Sample across the entire rectangle without allocating every possible cell.
  for (let j = total - capacity; j < total; j++) {
    const candidate = Math.floor(rng() * (j + 1));
    selected.add(selected.has(candidate) ? j : candidate);
  }
  const indices = [...selected];
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1)); [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const values = new Float64Array(capacity * 2), radius = p.diameter / 2;
  // Jitter uses only the spare gap around a full stamp. Even two neighbouring
  // cells moving towards each other retain a rounding-safe separation.
  const amplitude = Math.max(0, (grid.cellPitch - p.diameter - .0002) / 4);
  for (let i = 0; i < capacity; i++) {
    const col = indices[i] % grid.columns, row = Math.floor(indices[i] / grid.columns);
    const x = grid.x + col * grid.cellPitch, y = grid.y + row * grid.cellPitch;
    const px = rounded(Math.max(grid.x, Math.min(grid.right, x + (rng() * 2 - 1) * amplitude)));
    const py = rounded(Math.max(grid.y, Math.min(grid.bottom, y + (rng() * 2 - 1) * amplitude)));
    if (!inside(px, py, radius, p)) throw new Error("Random purge footprints do not fit at G-code precision.");
    values[i * 2] = px; values[i * 2 + 1] = py;
  }
  return arrayLayout(p, pitch, grid, bounds, values, capacity, { seed: p.purgeSeed });
}

function phyllotaxis(p, pitch, grid, bounds, target) {
  const values = new Float64Array(target * 2), cells = new Map(), rng = randomSource(p.purgeSeed);
  const phase = rng() * Math.PI * 2, angle = Math.PI * (3 - Math.sqrt(5));
  const cx = p.purgeX + p.purgeWidth / 2, cy = p.purgeY + p.purgeHeight / 2, radius = p.diameter / 2;
  const budget = Math.min(MAX_CANDIDATES, Math.max(2048, target * 16));
  let count = 0, candidatesTested = 0;
  for (let i = 0; i < budget && count < target; i++) {
    candidatesTested++;
    const r = pitch * .62 * Math.sqrt(i), theta = phase + i * angle;
    const x = rounded(cx + Math.cos(theta) * r), y = rounded(cy + Math.sin(theta) * r);
    if (!inside(x, y, radius, p)) continue;
    const col = Math.floor(x / pitch), row = Math.floor(y / pitch);
    let overlaps = false;
    for (let dx = -1; dx <= 1 && !overlaps; dx++) for (let dy = -1; dy <= 1 && !overlaps; dy++) {
      for (const previous of cells.get(`${col + dx}:${row + dy}`) || []) {
        if (Math.hypot(x - values[previous * 2], y - values[previous * 2 + 1]) < pitch - EPS) { overlaps = true; break; }
      }
    }
    if (overlaps) continue;
    const key = `${col}:${row}`;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(count);
    values[count * 2] = x; values[count * 2 + 1] = y; count++;
  }
  return arrayLayout(p, pitch, grid, bounds, values, count,
    { seed: p.purgeSeed, candidatesTested, candidateBudget: budget, capacityLimited: count < target });
}

export function inkPurgeLayout(settings = {}) {
  const p = { ...DEFAULTS, ...settings };
  if (p.mode === "Calibration" || !p.purgeEnabled) return empty(p);
  if (!INK_PURGE_LAYOUTS.includes(p.purgeLayout)) throw new Error("Choose a supported purge layout.");
  if (![p.diameter, p.purgeX, p.purgeY, p.purgeWidth, p.purgeHeight, p.purgeSpacing, p.purgeCapacity].every(finite)
    || p.diameter <= 0 || p.purgeWidth < 0 || p.purgeHeight < 0 || p.purgeSpacing <= 0
    || !Number.isSafeInteger(p.purgeCapacity) || p.purgeCapacity < 0)
    throw new Error("Purge coordinates, dimensions, spacing and capacity must be valid finite numbers.");
  const pitch = Math.max(p.purgeSpacing, p.diameter);
  const legacy = p.purgeLayout === "Sequential grid" || p.purgeLayout === "Serpentine grid";
  if (!legacy && (!p.purgeCapacity || p.purgeWidth < p.diameter || p.purgeHeight < p.diameter)) return empty(p, pitch);
  const seeded = p.purgeLayout === "Random" || p.purgeLayout === "Phyllotaxis";
  if (seeded && !Number.isSafeInteger(p.purgeSeed)) throw new Error("Purge seed must be a safe integer.");
  const key = JSON.stringify([p.purgeLayout, p.diameter, p.purgeX, p.purgeY, p.purgeWidth, p.purgeHeight,
    p.purgeSpacing, p.purgeCapacity, seeded ? p.purgeSeed : null]);
  if (cache.has(key)) {
    const entry = cache.get(key); cache.delete(key); cache.set(key, entry); return entry.layout;
  }
  const bounds = { x: p.purgeX, y: p.purgeY, width: p.purgeWidth, height: p.purgeHeight };
  let layout;
  if (p.purgeLayout === "Sequential grid" || p.purgeLayout === "Serpentine grid") layout = legacyGrid(p, pitch, bounds);
  else {
    const grid = physicalGrid(p, pitch), capacity = Math.min(grid.columns * grid.rows, p.purgeCapacity, MAX_CAPACITY);
    if (!capacity) layout = { ...empty(p, pitch), columns: grid.columns, rows: grid.rows };
    else if (p.purgeLayout === "Spiral") layout = spiral(p, pitch, grid, bounds, capacity);
    else if (p.purgeLayout === "Random") layout = randomCells(p, pitch, grid, bounds, capacity);
    else layout = phyllotaxis(p, pitch, grid, bounds, capacity);
  }
  // The cache changes no returned coordinates and keeps its arrays private.
  // Its finite budget avoids regenerating sunflower packing in every stats pass.
  layout = Object.freeze({ ...layout, bounds: Object.freeze(layout.bounds) });
  const weight = legacy ? 0 : layout.capacity;
  while (cache.size && (cache.size >= 4 || cachedPoints + weight > 500000)) {
    const oldest = cache.keys().next().value; cachedPoints -= cache.get(oldest).weight; cache.delete(oldest);
  }
  cache.set(key, { layout, weight }); cachedPoints += weight;
  return layout;
}
