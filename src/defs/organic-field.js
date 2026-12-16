// Fields travel over ordinary path wires. The first and last points of each
// short vector set its direction. Longer drawings can serve as comb strokes.
export const fieldMix = () => ({
  key: "fieldMix", label: "Field influence %", type: "slider", min: 0, max: 100, step: 1, def: 80
});

export function turnTowards(from, to, mix) {
  return from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * mix;
}

// Bin segment samples once. A compact, smooth kernel limits each query to
// 25 bins, independent of how many paths the user connected.
export function readField(input, ctx, radius = 18) {
  if (!input?.paths?.length) return null;
  const bins = new Map(), cell = Math.max(0.5, radius / 2);
  let samples = 0;
  function add(x, y, dx, dy) {
    const key = Math.floor(x / cell) + "," + Math.floor(y / cell);
    let b = bins.get(key);
    if (!b) {
      b = { x: 0, y: 0, dx: 0, dy: 0, n: 0 };
      bins.set(key, b);
    }
    b.x += x; b.y += y; b.dx += dx; b.dy += dy; b.n++;
    if (++samples > 120000) throw Error("Field exceeds 120,000 samples. Simplify the guides or increase the radius.");
  }
  for (const {pts, closed} of input.paths) {
    if (pts.length === 1) add(...pts[0].slice(0, 2), 0, 0);
    for (let i = 1; i < pts.length + (closed ? 1 : 0); i++) {
      const [x,y] = pts[i-1], [x1,y1] = pts[i % pts.length];
      const dx = x1-x, dy = y1-y, len = Math.hypot(dx, dy);
      if (!Number.isFinite(len)) throw Error("Invalid field vector.");
      if (len < 1e-8) continue;
      const n = Math.ceil(len / cell);
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5) / n;
        add(x + dx*t, y + dy*t, dx/len, dy/len);
      }
    }
  }
  if (!samples) return null;
  for (const b of bins.values()) {
    b.x /= b.n; b.y /= b.n; b.dx /= b.n; b.dy /= b.n;
  }
  ctx.report?.(samples + " guide samples");
  return (x, y) => {
    const ix = Math.floor(x/cell), iy = Math.floor(y/cell);
    let dx = 0, dy = 0, weight = 0;
    for (let i = ix-2; i <= ix+2; i++) for (let j = iy-2; j <= iy+2; j++) {
      const b = bins.get(i + "," + j);
      if (!b) continue;
      const u = 1 - ((x-b.x)**2 + (y-b.y)**2) / (4*cell*cell);
      if (u <= 0) continue;
      const w = u*u;
      dx += b.dx*w; dy += b.dy*w; weight += w;
    }
    return { angle: Math.atan2(dy,dx), strength: Math.min(1, Math.hypot(dx,dy)), density: Math.min(1, weight) };
  };
}

export function comb(input, params, ctx) {
  const mix = Math.max(0, Math.min(1, (params.fieldMix ?? 80) / 100));
  const field = mix && readField(input, ctx);
  if (!field) return null;
  return (x,y,angle) => {
    const v = field(x,y);
    return turnTowards(angle, v.angle, mix*v.strength);
  };
}
