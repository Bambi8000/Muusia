import { mulberry32, resample } from "./helpers.js";

// Rows, school and path mounts share a random sequence. Only nose clearance
// differs between fish with bubbles and whales.
export function school(ins, p, {W,H}, seed, margin, vary, extraFront) {
  const layout = p.layout;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const baseSize = Math.max(2, Number(p.size) || 40);
  const rngG = mulberry32(seed * 7919 + 11);
  const placements = [];   /* { cx, cy, ang, L, mirror } */
  const totalW = (L) => L * (1 + extraFront);

  if (layout === "Rows") {
    const cols = Math.max(1, Math.round(Number(p.count) || 1)), rows = Math.max(1, Math.round(Number(p.rows) || 1));
    const cw = (W - 2 * margin) / cols, ch = (H - 2 * margin) / rows;
    const Lfit = Math.min(baseSize, cw * 0.92 / (1 + extraFront), ch * 0.9 / 0.62);   /* shrink only */
    const jit = clamp(Number(p.jitter) || 0, 0, 100) / 100;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const L = Math.max(0.5, Lfit * (1 - vary * 0.55 * rngG()));
      const cx0 = margin + cw * (c + 0.5) - L * extraFront * 0.5, cy0 = margin + ch * (r + 0.5);
      const fx = (cw - totalW(L)) / 2 * jit * (rngG() * 2 - 1), fy = (ch - L * 0.62) / 2 * jit * (rngG() * 2 - 1);
      const mirror = p.facing === "Left" ? true : p.facing === "Mixed" ? rngG() < 0.5 : false;
      placements.push({ cx: cx0 + fx, cy: cy0 + fy, ang: 0, L, mirror, box: [margin + cw * c + cw * 0.03, margin + ch * r + ch * 0.03, margin + cw * (c + 1) - cw * 0.03, margin + ch * (r + 1) - ch * 0.03] });
    }
  } else if (layout === "School") {
    const N = Math.max(1, Math.round(Number(p.count) || 1));
    const head = ((Number(p.heading) || 0) * Math.PI) / 180, turn = ((Number(p.turn) || 0) * Math.PI) / 180;
    const avail = Math.min(W, H) - 2 * margin;
    const Lmax = Math.min(baseSize, Math.max(2, avail * 0.7));
    for (let i = 0; i < N; i++) {
      const L = Lmax * (1 - vary * 0.6 * rngG());
      const R = L * 0.62;
      let best = null, bestD = -Infinity;
      for (let a = 0; a < 30; a++) {
        const cx = margin + R + rngG() * Math.max(0, W - 2 * margin - 2 * R);
        const cy = margin + R + rngG() * Math.max(0, H - 2 * margin - 2 * R);
        let d = 1e9;
        for (const q of placements) d = Math.min(d, Math.hypot(q.cx - cx, q.cy - cy) - (q.L + L) * 0.42);
        if (d > bestD) { bestD = d; best = [cx, cy]; }
        if (d > 0) break;
      }
      const mirror = p.facing === "Left" ? true : p.facing === "Mixed" ? rngG() < 0.5 : false;
      placements.push({ cx: best[0], cy: best[1], ang: head + (rngG() * 2 - 1) * turn, L, mirror, box: [margin, margin, W - margin, H - margin] });
    }
  } else {
    /* Spine */
    const src = ins[1] && ins[1].paths && ins[1].paths.length ? ins[1] : null;
    const spines = src ? src.paths.filter((q) => q.pts && q.pts.length >= 2) : [{ pts: [[margin + baseSize * 0.6, H / 2], [W - margin - baseSize * 0.6, H / 2]], closed: false }];
    const space = Math.max(3, Number(p.space) || 45);
    let alt = false;
    spines.forEach((sp, si) => {
      const pts = resample(sp.pts, sp.closed, space);
      const rngS = mulberry32(seed * 883 + si * 127 + 5);
      pts.forEach((pt, i) => {
        if (placements.length > 4000) return;
        const nI = Math.min(i + 1, pts.length - 1), pI = Math.max(i - 1, 0);
        let tx0 = pts[nI][0] - pts[pI][0], ty0 = pts[nI][1] - pts[pI][1];
        if (Math.hypot(tx0, ty0) < 1e-9) { const a0 = sp.pts[0], a1 = sp.pts[sp.pts.length - 1]; tx0 = a1[0] - a0[0]; ty0 = a1[1] - a0[1]; }
        const tl = Math.hypot(tx0, ty0) || 1, tx = tx0 / tl, ty = ty0 / tl;
        const L = baseSize * (1 - vary * 0.55 * rngS());
        let s = 0;
        if (p.mount === "Left") s = 1;
        else if (p.mount === "Right") s = -1;
        else if (p.mount === "Both (alternate)") { s = alt ? 1 : -1; alt = !alt; }
        else if (p.mount === "Both (random)") s = rngS() > 0.5 ? 1 : -1;
        /* Fur convention: Left normal is (-ty, tx) relative to travel */
        const off = s === 0 ? 0 : L * 0.36;
        placements.push({ cx: pt[0] + (-ty) * s * off, cy: pt[1] + tx * s * off, ang: Math.atan2(ty, tx), L, mirror: false, box: null });
      });
    });
  }
  return placements;
}
