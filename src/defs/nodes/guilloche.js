import { Pin, EMPTY, applyStyle } from "../helpers.js";
import { guillocheFamily, guillocheSamples } from "../guilloche-family.js";
import { clipPolylineToRect } from "../clip-rectangle.js";

export default {
  key: "guilloche",
  name: "Guilloché",
  cat: "gen",
  group: "geometric",
  desc: "Engine-turned banknote linework: Rosette makes overlapping loops, Rings makes nested waved contours, Fan makes transverse wavy ribbons, Weave interlaces two mirrored loop families, and Spiral draws one rippled coil. Waves sets the frequency, Copies the line family, Amplitude its depth and Growth the radial spacing. Start with Jitter 0 for precise engraving; add a little for seeded organic variation. Angle rotates the whole plate. Accent assigns complete curves to another pen. Oversized curves clip to the paper; extreme settings reduce sampling to keep the full family within the point budget.",
  ins: [Pin("style", "Style")],
  outs: [Pin("paths")],
  params: [
    { key: "sampling", label: "Curve sampling", type: "select", options: ["Adaptive", "Uniform"], def: "Adaptive" },
    { key: "curveTolerance", label: "Curve tolerance mm", type: "slider", min: .005, max: .5, step: .005, def: .04, showIf: p => p.sampling === "Adaptive" },
    { key: "seed", label: "Seed", type: "seed", def: 7 },
    { key: "mode", label: "Mode", type: "select", options: ["Rosette", "Rings", "Fan", "Weave", "Spiral"], def: "Rosette" },
    { key: "radius", label: "Radius mm", type: "slider", min: 20, max: 800, step: 5, def: 80 },
    { key: "waves", label: "Waves", type: "slider", min: 8, max: 360, step: 1, def: 24 },
    { key: "copies", label: "Copies", type: "slider", min: 2, max: 96, step: 1, def: 32 },
    { key: "amplitude", label: "Amplitude", type: "slider", min: 0.02, max: 0.6, step: 0.01, def: 0.22 },
    { key: "growth", label: "Growth", type: "slider", min: 0, max: 0.06, step: 0.002, def: 0.002, showIf: (p) => p.mode !== "Fan" && p.mode !== "Spiral" },
    { key: "jitter", label: "Jitter", type: "slider", min: 0, max: 1, step: 0.05, def: 0 },
    { key: "angle", label: "Angle °", type: "slider", min: -180, max: 180, step: 5, def: 0 },
    { key: "margin", label: "Margin mm", type: "slider", min: 0, max: 60, step: 1, def: 10 },
    { key: "accent", label: "Accent %", type: "slider", min: 0, max: 100, step: 1, def: 0 },
    { key: "layer", label: "Pen", type: "pen", def: 0 },
    { key: "pen2", label: "Accent pen", type: "pen", def: 3, showIf: (p) => p.accent > 0 },
  ],
  _layout(p, c) {
    const num = (v, d, lo, hi) => { v = +v; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
    const W = c && Number.isFinite(+c.W) ? +c.W : 0;
    const H = c && Number.isFinite(+c.H) ? +c.H : 0;
    if (!(W > 8) || !(H > 8)) return null;
    const m = num(p.margin, 10, 0, Math.min(W, H) / 2 - 1);
    // Cap the radius for the wave's full radial excursion (Amplitude × Jitter
    // wobble) so the base family sits on-sheet; Growth can still carry outer
    // copies past the edge, which then clips like real security printing.
    const e = num(p.amplitude, 0.18, 0, 2);
    const j = num(p.jitter, 0, 0, 5);
    const fit = (Math.min(W, H) / 2 - m - 1) / (1 + e * (1 + 0.5 * j));
    const R = Math.min(num(p.radius, 240, 1, 1e6), fit);
    if (!(R > 1)) return null;
    return { W, H, m, R, cx: W / 2, cy: H / 2 };
  },
  overlay(p, ctx) {
    try {
      const L = this._layout(p, ctx);
      if (!L) return [];
      const num = (v, d, lo, hi) => { v = +v; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
      const g = p.mode === "Fan" || p.mode === "Spiral" ? 0 : num(p.growth, 0.012, 0, 1);
      const e = num(p.amplitude, 0.18, 0, 1);
      const N = Math.round(num(p.copies, 24, 1, 1000));
      const ext = L.R * (1 + Math.max(0, N - 1) * g) + L.R * e * 0.6 + 2;
      return [
        { kind: "rect", x: L.m, y: L.m, w: L.W - 2 * L.m, h: L.H - 2 * L.m },
        { kind: "rect", x: L.cx - ext, y: L.cy - ext, w: ext * 2, h: ext * 2 },
      ];
    } catch (e2) {
      return [];
    }
  },
  compute(ins, p, ctx) {
    const num = (v, d, lo, hi) => { v = +v; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
    const L = this._layout(p, ctx);
    if (!L) return applyStyle(EMPTY, ins[0]);
    const { W, H, R, cx, cy } = L;
    const seed = Math.round(num(p.seed, 7, -2147483648, 2147483647));
    const mode = typeof p.mode === "string" && p.mode ? p.mode : "Rosette";
    const k = Math.round(num(p.waves, 96, 2, 4000));
    const N = Math.round(num(p.copies, 24, 1, 4000));
    const e = num(p.amplitude, 0.18, 0, 2);
    const g = num(p.growth, 0.012, 0, 1);
    const jit = num(p.jitter, 0, 0, 5);
    const rot = num(p.angle, 0, -3600, 3600) * Math.PI / 180;
    const accentF = num(p.accent, 0, 0, 100) / 100;
    const layer = Math.max(0, Math.min(11, Math.round(num(p.layer, 0, 0, 11))));
    const layer2 = Math.max(0, Math.min(11, Math.round(num(p.pen2, 3, 0, 11))));

    const paths = [];
    // Complete unclipped family from the shared banknote mathematics, then the
    // node's own sheet clipping, pen mapping and budget policy on top.
    const fam = guillocheFamily({ mode, waves: k, copies: N, amplitude: e, growth: g, jitter: jit, angle: rot, seed, R, cx, cy, accent: accentF, tolerance:p.sampling === "Adaptive" ? num(p.curveTolerance,.04,.005,.5) : 0, maxCurvePoints:Math.max(16,Math.floor(100000/(mode === "Spiral"?1:N))), samples: Math.min(guillocheSamples(mode, k, N), Math.max(16, Math.floor(100000 / (mode === "Spiral" ? 1 : N)))) });
    for (const f of fam) {
      for (const part of clipPolylineToRect(f.pts, f.closed, 0, 0, W, H)) {
        paths.push({ ...part, layer: f.slot === 1 ? layer2 : layer });
      }
    }

    // Point budget: thin the densest curves before any other compromise.
    const total = () => paths.reduce((n, pa) => n + pa.pts.length, 0);
    for (let pass = 0; pass < 8 && total() > 110000; pass++) {
      for (const pa of paths) {
        if (pa.pts.length > 3) {
          const out = [pa.pts[0]];
          for (let s = 2; s < pa.pts.length - 1; s += 2) out.push(pa.pts[s]);
          out.push(pa.pts[pa.pts.length - 1]);
          pa.pts = out;
        }
      }
    }
    while (total() > 110000 && paths.length > 2) paths.pop();

    return applyStyle({ paths }, ins[0]);
  },
};
