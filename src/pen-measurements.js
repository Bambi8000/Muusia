const key = "muusia-pen-measurements-v1";
export const fields = [
  ["gap", "Minimum gap · mm", 0.01, 20, 0.3],
  ["tone", "Measured coverage · %", 0, 100, 50],
  ["dx", "Registration error X · mm", -20, 20, 0],
  ["dy", "Registration error Y · mm", -20, 20, 0],
];
export function validMeasurement(m) {
  return fields.every(([k, , min, max]) => Number.isFinite(m?.[k]) && m[k] >= min && m[k] <= max);
}
export function readMeasurements() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(data)) return data.slice(0, 12).map((m) => (validMeasurement(m) ? m : null));
  } catch {
    /* Local storage is optional for file-based use. */
  }
  return [];
}
export function writeMeasurements(data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
export function registerPaths(ps, corrections, count) {
  if (!corrections || !ps?.paths?.length) return ps;
  if (
    ps.needleJob ||
    ps.inkDecay ||
    ps.inkDecayInvalid ||
    ps.brushInk ||
    ps.brushInkInvalid ||
    ps.receiptText ||
    ps.paths.some((p) => p.__service || p.__locked || p.__stamp || p.__brushInk)
  )
    throw Error("Apply registration before routing, service or tool plans.");
  return {
    ...ps,
    paths: ps.paths.map((path) => {
      const m = corrections[path.layer % count];
      if (!validMeasurement(m)) return path;
      return { ...path, pts: path.pts.map(([x, y, ...rest]) => [x - m.dx, y - m.dy, ...rest]) };
    }),
  };
}
