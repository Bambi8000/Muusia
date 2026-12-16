import { motionRanges } from "./motion-ranges.js";
export function motionControls(def) {
  return def.params.filter(
    (p) =>
      ["slider", "number"].includes(p.type) &&
      Number.isFinite(p.min) &&
      Number.isFinite(p.max) &&
      p.max > p.min &&
      !(p.key === "count" && (typeof def.ins === "function" || typeof def.outs === "function")),
  );
}
export function motionPreset(def, p, key) {
  const hint = motionRanges[def.key];
  const options = motionControls(def);
  const pd = options.find((q) => q.key === (key || hint?.[0])) || options[0];
  if (!pd) return null;
  const from = p?.[pd.key] ?? pd.def;
  const step = Math.max(pd.step || 0.001, (pd.max - pd.min) / 10);
  const to = hint?.[0] === pd.key && from === hint[1] ? hint[2] : from + step <= pd.max ? from + step : from - step;
  return { key: pd.key, from, to: Math.max(pd.min, Math.min(pd.max, to)), curve: "End", cycles: 1, phase: 0 };
}

// Calculate before wire binding and validation. Existing wires keep precedence.
export function motionValue(def, m, ctx) {
  const pd = motionControls(def).find((q) => q.key === m.key);
  if (!pd || !Number.isFinite(m.from) || !Number.isFinite(m.to)) return null;
  const n = Math.max(1, ctx.frameCount || 1);
  const i = Math.max(0, Math.min(n - 1, ctx.frameIdx || 0));
  const cycles = Math.max(1, Math.min(64, Math.floor(m.cycles || 1)));
  const u = ((i / n) * cycles + (m.phase || 0) / 360) % 1;
  const t =
    m.curve === "Loop"
      ? 0.5 - 0.5 * Math.cos(u * 2 * Math.PI)
      : m.curve === "Saw"
        ? u
        : m.curve === "Hold"
          ? Number(i >= n / 2)
          : i / Math.max(1, n - 1);
  let v = m.from + (m.to - m.from) * t;
  if (pd.step === 1) v = Math.round(v);
  return Math.min(pd.max, Math.max(pd.min, v));
}
