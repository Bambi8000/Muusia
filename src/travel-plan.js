import { pathLength } from "./defs/helpers.js";
import { lerpPoint } from "./preview-crop.js";

// Schedule on the final per-pen order. Preserve existing explicit stop markers.
export function planStops(paths) {
  const result = [];
  let previous, layer, acc = 0, cuts = 0;
  for (const path of paths) {
    const rule = path.__service;
    if (layer !== path.layer || rule !== previous || path.__stop) acc = 0;
    layer = path.layer;
    previous = rule;
    if (!rule) { result.push(path); continue; }
    const { every, split, mode, msg } = rule;
    if (!(Number.isFinite(every) && every > 0)) throw new Error("Invalid service interval");
    const length = pathLength(path.pts, path.closed);
    let stop = path.__stop;
    if (acc && acc + length > every + 1e-8 && (!split || acc >= every - 1e-8)) {
      stop = { mode, msg };
      acc = 0;
    }
    const base = { ...path };
    delete base.__service;
    delete base.__stop;
    if (!split || acc + length <= every + 1e-8) {
      result.push(stop ? { ...base, __stop: stop } : base);
      acc += length;
      continue;
    }
    let pts = [path.pts[0]];
    const emit = () => {
      if (pts.length > 1) result.push({ ...base, closed: false, pts, ...(stop ? { __stop: stop } : {}) });
      pts = [pts.at(-1)];
      stop = { mode, msg };
      acc = 0;
    };
    for (const b of (path.closed ? [...path.pts.slice(1), path.pts[0]] : path.pts.slice(1))) {
      let a = pts.at(-1), d = Math.hypot(b[0]-a[0], b[1]-a[1]);
      while (acc + d > every + 1e-8) {
        if (++cuts > 100000) throw new Error("More than 100,000 service stops. Increase the interval.");
        const remaining = every - acc;
        if (remaining > 1e-8) {
          a = lerpPoint(a, b, remaining / d);
          pts.push(a);
          d -= remaining;
        }
        emit();
      }
      pts.push(b);
      acc += d;
    }
    emit();
  }
  return result;
}

export function travelDistance(paths) {
  let x = 0, y = 0, sum = 0;
  for (const { pts, closed } of paths.slice().sort((a,b) => a.layer - b.layer)) {
    if (pts.length < 2) continue;
    sum += Math.hypot(pts[0][0]-x, pts[0][1]-y);
    [x,y] = closed ? pts[0] : pts.at(-1);
  }
  return sum;
}
