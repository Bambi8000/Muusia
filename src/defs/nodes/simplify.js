import { Pin, EMPTY, signedArea } from "../helpers.js";

function reducePath(path, tolerance, sharp, stats) {
  const source = path.pts;
  if (source.length < 3) return path;
  const points = source.slice();
  const first = points[0], last = points.at(-1);
  const loop = path.closed || (first[0] === last[0] && first[1] === last[1]);
  if (path.closed && first.every((v, i) => last[i] === v) && first.length === last.length) points.pop();
  if (points.length < 3) return path;
  if (path.closed) points.push(first);
  const end = points.length - 1;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[end] = 1;
  let far = 0, split = 1;
  for (let i = 1; i < end; i++) {
    const [x,y,z] = points[i], a = points[i-1], b = points[i+1];
    const d = (x-first[0])**2 + (y-first[1])**2;
    if (d > far) { far = d; split = i; }
    // A pressure sample is a tool command even on an exactly straight line.
    if (z != null || a[2] != null || b[2] != null) keep[i] = 1;
    if (sharp && (x-a[0])*(b[0]-x) + (y-a[1])*(b[1]-y) <= 0) keep[i] = 1;
  }
  if (loop) keep[split] = 1;
  const stack = [];
  for (let i = 1, start = 0; i <= end; i++) {
    if (keep[i]) { stack.push([start,i]); start = i; }
  }
  let error = 0;
  while (stack.length) {
    const [lo, hi] = stack.pop();
    const [x,y] = points[lo], dx = points[hi][0]-x, dy = points[hi][1]-y;
    const length2 = dx*dx + dy*dy;
    let worst = 0, index = lo;
    for (let j = lo+1; j < hi; j++) {
      if (++stats.work > 30000000) throw new Error("Simplify exceeded 30M comparisons. Split the drawing first.");
      const u = points[j][0]-x, v = points[j][1]-y;
      const t = length2 ? Math.max(0, Math.min(1, (u*dx+v*dy)/length2)) : 0;
      const d = (u-dx*t)**2 + (v-dy*t)**2;
      if (d > worst) { worst = d; index = j; }
    }
    if (worst > tolerance*tolerance) {
      keep[index] = 1;
      stack.push([lo,index],[index,hi]);
    } else error = Math.max(error, Math.sqrt(worst));
  }
  if (path.closed) { points.pop(); keep[end] = 0; }
  const pts = points.filter((_,i) => keep[i]);
  if (loop && (pts.length < (path.closed ? 3 : 4) ||
      Math.sign(signedArea(pts)) !== Math.sign(signedArea(points)))) return { ...path, pts: points };
  stats.error = Math.max(stats.error, error);
  return { ...path, pts };
}

export default {
  key: "simplify", name: "Simplify", cat: "mod", group: "pathops",
  ins: [Pin("paths")], outs: [Pin("paths")],
  params: [
    { key: "tol", label: "Tolerance mm", type: "slider", min: 0.05, max: 3, step: 0.05, def: 0.2 },
    { key: "corners", label: "Lock corners ≤ 90°", type: "check", def: false }
  ],
  compute(ins, p, ctx) {
    const src = ins[0] || EMPTY, stats = { work: 0, error: 0 };
    const paths = src.paths.map(pa => reducePath(pa, p.tol, p.corners, stats));
    const count = list => list.reduce((n,pa) => n + pa.pts.length, 0);
    ctx?.report?.(`Points ${count(src.paths)} → ${count(paths)} · max deviation ${stats.error.toFixed(3)} mm`);
    return { paths };
  }
};
