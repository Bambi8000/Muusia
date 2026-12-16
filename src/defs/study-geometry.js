import { pathLength } from "./helpers.js";
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const lerp = (a, b, t) => a.map((v, k) => v + ((b[k] ?? v) - v) * t);
const length = (p) => pathLength(p.pts, p.closed);

// Slice on the original polyline. Shared cut points must agree in X, Y and Z.
export function section(path, start, end) {
  const src = path.closed ? [...path.pts, path.pts[0]] : path.pts;
  if (end <= start || src.length < 2) return [];
  let at = 0;
  const pts = [];
  for (let i = 1; i < src.length && at < end; i++) {
    const a = src[i - 1],
      b = src[i],
      d = dist(a, b);
    if (!d) continue;
    if (at + d > start) {
      if (!pts.length) pts.push(lerp(a, b, Math.max(0, (start - at) / d)));
      pts.push(end >= at + d ? b : lerp(a, b, (end - at) / d));
    }
    at += d;
  }
  return pts.length < 2 ? [] : [{ ...path, closed: false, pts }];
}
export function trimEnds(path, a, b) {
  if (path.closed || (!a && !b)) return [path];
  const [cut] = section(path, Math.max(0, -a), length(path) - Math.max(0, -b));
  if (!cut) return [];
  const q = cut.pts;
  const extend = (x, y, n) => [
    x[0] + ((x[0] - y[0]) * n) / (dist(x, y) || 1),
    x[1] + ((x[1] - y[1]) * n) / (dist(x, y) || 1),
    ...x.slice(2),
  ];
  if (a > 0) q.unshift(extend(q[0], q[1], a));
  if (b > 0) q.push(extend(q.at(-1), q.at(-2), b));
  return [cut];
}
export function splitEqual(paths, count) {
  if (count * paths.length > 30000) throw Error("More than 30,000 pieces. Reduce divisions.");
  return paths.flatMap((path) => {
    const d = length(path) / count;
    return Array.from({ length: count }, (_, i) => section(path, d * i, d * (i + 1))).flat();
  });
}
export function bounds(paths) {
  let x = Infinity,
    y = Infinity,
    x2 = -Infinity,
    y2 = -Infinity;
  for (const path of paths)
    for (const [a, b] of path.pts) {
      x = Math.min(x, a);
      y = Math.min(y, b);
      x2 = Math.max(x2, a);
      y2 = Math.max(y2, b);
    }
  return x <= x2 ? { x, y, x2, y2, w: x2 - x, h: y2 - y } : null;
}
export function shift(paths, dx, dy) {
  return paths.map((p) => ({ ...p, pts: p.pts.map(([x, y, ...rest]) => [x + dx, y + dy, ...rest]) }));
}
export function guideBox(ctx, b) {
  if (b)
    ctx.guide?.([
      [b.x, b.y],
      [b.x2, b.y],
      [b.x2, b.y2],
      [b.x, b.y2],
      [b.x, b.y],
    ]);
}
export function weld(paths, gap) {
  const out = [];
  for (const p of paths) {
    const q = out.at(-1);
    if (!q || q.layer !== p.layer || q.closed || p.closed || !p.pts.length || !q.pts.length) {
      out.push({ ...p, pts: p.pts.slice() });
      continue;
    }
    const end = q.pts.at(-1);
    const reverse = dist(end, p.pts.at(-1)) < dist(end, p.pts[0]);
    if (dist(end, reverse ? p.pts.at(-1) : p.pts[0]) > gap) out.push({ ...p, pts: p.pts.slice() });
    else for (const pt of reverse ? p.pts.slice().reverse() : p.pts) q.pts.push(pt);
  }
  return out;
}
export function cutJumps(path, mm) {
  if (path.pts.length < 2) return [];
  const pts = path.closed ? [...path.pts, path.pts[0]] : path.pts;
  const parts = [[pts[0]]];
  for (let i = 1; i < pts.length; i++) {
    if (dist(pts[i - 1], pts[i]) > mm) parts.push([]);
    parts.at(-1).push(pts[i]);
  }
  return parts.length === 1
    ? [path]
    : parts.filter((ps) => ps.length > 1).map((pts) => ({ ...path, closed: false, pts }));
}
export function contourMap(paths) {
  // Rotation-invariant fingerprints for closed paths, including reversed traversal.
  return paths.map((path) => {
    const pts = path.pts.map((q) => q.map((v) => v.toFixed(5)).join(","));
    if (!pts.length) return "";
    const encode = (list) => {
      let i = 0;
      if (path.closed) for (let j = 1; j < list.length; j++) if (list[j] < list[i]) i = j;
      return list.slice(i).concat(list.slice(0, i)).join("/");
    };
    const f = encode(pts),
      r = encode(pts.reverse());
    return (path.closed ? "C" : "L") + (f < r ? f : r);
  });
}
export function pointDistances(paths, ctx) {
  let min = Infinity,
    max = 0,
    n = 0;
  for (const p of paths)
    for (let i = 1; i < p.pts.length; i++) {
      const d = dist(p.pts[i], p.pts[i - 1]);
      min = Math.min(min, d);
      max = Math.max(max, d);
      n++;
    }
  if (n) ctx.report?.(n + " segments · " + min.toFixed(3) + "–" + max.toFixed(3) + " mm");
}
export function coverage(paths, ctx, res = 32) {
  const cells = new Set(),
    W = ctx.W,
    H = ctx.H;
  for (const p of paths)
    for (let j = 1; j < p.pts.length + Number(!!p.closed); j++) {
      const a = p.pts[j - 1],
        b = p.pts[j % p.pts.length];
      const n = Math.min(
        64,
        Math.max(1, Math.ceil(res * Math.max(Math.abs(a[0] - b[0]) / W, Math.abs(a[1] - b[1]) / H))),
      );
      for (let i = 0; i <= n; i++) {
        const x = Math.floor(((a[0] + ((b[0] - a[0]) * i) / n) / W) * res),
          y = Math.floor(((a[1] + ((b[1] - a[1]) * i) / n) / H) * res);
        if (x >= 0 && y >= 0 && x < res && y < res) cells.add(y * res + x);
      }
    }
  ctx.report?.(
    "Grid coverage · " +
      ((100 * cells.size) / res ** 2).toFixed(1) +
      "% of " +
      res +
      " × " +
      res +
      " cells touched",
  );
  for (let j = 0; j < res * res; j++)
    if (!cells.has(j)) {
      const x = (((j % res) + 0.5) * W) / res,
        y = ((Math.floor(j / res) + 0.5) * H) / res;
      ctx.guide?.([
        [x - 0.4, y],
        [x + 0.4, y],
      ]);
    }
}
