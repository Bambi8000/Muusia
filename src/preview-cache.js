// Only deterministic, ordinary geometry. Never clone physical plans: siblings
// can share service-rule identities, which are significant to planStops.
const reusable = new Set([
  "mosaic", "fingerprint", "growth", "text_roll", "river",
  "grid", "gif_gcode", "gif_receipt", "diffgrowth", "attractor", "stipple",
]);
const MAX_POINTS = 200000, MAX_KEY = 256000, MAX_ENTRIES = 24;

// Use the actual inputs, not a lossy hash or node ID alone. Large imported
// assets bypass the cache. A new worker message has no stable object identity.
function signature(values) {
  let remaining = MAX_KEY;
  try {
    const key = JSON.stringify(values, (_, value) => {
      if (value && typeof value === "object") {
        if (ArrayBuffer.isView(value) || value instanceof ArrayBuffer ||
            (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype) ||
            value.length > remaining) throw Error();
      }
      if (typeof value === "bigint" || typeof value === "function") throw Error();
      if (typeof value === "number" && (!Number.isFinite(value) || Object.is(value,-0))) throw Error();
      if (typeof value === "string") remaining -= value.length;
      if (--remaining < 0) throw Error();
      return value;
    });
    if (key.length <= MAX_KEY) return key;
  } catch { /* Non-JSON assets are evaluated normally. */ }
}

export function previewCache() {
  const entries = new Map();
  let points = 0, lastFrame;
  function drop(id) {
    points -= entries.get(id).weight;
    entries.delete(id);
  }
  return function begin(pens, frame) {
    // Scrubbing and playback replace the time domain on every request.
    // Avoid cloning an entire drawing that the next tick cannot reuse.
    const moving = lastFrame != null && lastFrame !== frame;
    lastFrame = frame;
    const stats = { hits:0, misses:0 };
    const indexes = new WeakMap();
    indexes.lookup = (level, node, ctx, merged, ins, diagnostics) => {
      if (ctx._ff || !reusable.has(node.type)) return;
      if (moving) {
        stats.misses++;
        return;
      }
      const edges = level.edges.filter(e=>e.to === node.id);
      const key = signature([node, ctx, pens, merged, ins, edges, level.bindings, diagnostics]);
      if (!key) return;
      const old = entries.get(node.id);
      if (old?.key === key) {
        stats.hits++;
        entries.delete(node.id);
        entries.set(node.id, old);
        return { result:structuredClone(old.result) };
      }
      stats.misses++;
      return { save(result) {
        let weight = 0;
        for (const output of result.outs) {
          if (!output?.paths) return;
          for (const path of output.paths) {
            if (path.__service || path.__stop) return;
            weight += 1 + path.pts.length;
            if (weight > MAX_POINTS) return;
          }
        }
        // Keep a private snapshot, isolated from downstream modifiers.
        const snapshot = structuredClone(result);
        if (old) drop(node.id);
        while (entries.size >= MAX_ENTRIES || points + weight > MAX_POINTS)
          drop(entries.keys().next().value);
        points += weight;
        entries.set(node.id, { key, weight, result:snapshot });
      }};
    };
    return { indexes, stats };
  };
}
