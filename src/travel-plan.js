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

// G-code changes pens in ascending layer order. Sort a copy, never the graph.
// When grouping is disabled Travel Sort deliberately works across pens.
export function orderPaths(paths, p, ctx) {
  const locked = paths.some(pa=>pa.__locked || pa.__stop || pa.pts.length < 2);
  const source = p.bypen && !p.lock && !locked ? paths.slice().sort((a,b)=>a.layer-b.layer) : paths;
  const groups = [];
  let byLayer = new Map();
  for (const pa of source) {
    if (p.lock || pa.__stop || pa.__locked || pa.pts.length < 2) {
      groups.push([{ ...pa, __locked: true }]);
      byLayer = new Map();
      continue;
    }
    const key = p.bypen ? pa.layer : 0;
    if (!byLayer.has(key)) { byLayer.set(key, []); groups.push(byLayer.get(key)); }
    byLayer.get(key).push(pa);
  }
  const out = [];
  let cur = [0, 0];
  for (const group of groups) {
    if (group[0].__locked) {
      const pa = group[0];
      out.push(pa);
      if (pa.pts.length) cur = pa.closed ? pa.pts[0] : pa.pts.at(-1);
      continue;
    }
    const items = group.map((pa) => ({
      pa,
      start: pa.pts[0],
      end: pa.pts[pa.pts.length - 1],
      used: false
    }));
    const HARD = 3000; /* O(n^2) guard: beyond this, pass through unsorted */
    if (items.length > HARD) {
      ctx?.report?.(items.length + " paths exceed 3000 per block. Order retained.");
      for (const it of items) out.push(it.pa);
      cur = out.at(-1).closed ? out.at(-1).pts[0] : out.at(-1).pts.at(-1);
      continue;
    }
    for (let n = 0; n < items.length; n++) {
      let best = -1, bestD = Infinity, bestRev = false;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.used) continue;
        const d1 = Math.hypot(cur[0] - it.start[0], cur[1] - it.start[1]);
        if (d1 < bestD) { bestD = d1; best = i; bestRev = false; }
        if (p.reverse && !it.pa.closed) {
          const d2 = Math.hypot(cur[0] - it.end[0], cur[1] - it.end[1]);
          if (d2 < bestD) { bestD = d2; best = i; bestRev = true; }
        }
      }
      const it = items[best];
      it.used = true;
      let pts = it.pa.pts;
      if (it.pa.closed && p.rotate) {
        /* enter a closed loop at its vertex nearest the pen */
        let bi = 0, bd = Infinity;
        for (let k = 0; k < pts.length; k++) {
          const d = Math.hypot(cur[0] - pts[k][0], cur[1] - pts[k][1]);
          if (d < bd) { bd = d; bi = k; }
        }
        if (bi > 0) pts = pts.slice(bi).concat(pts.slice(0, bi));
      } else if (bestRev) {
        pts = pts.slice().reverse();
      }
      out.push({ ...it.pa, pts });
      cur = it.pa.closed ? pts[0] : pts[pts.length - 1];
    }
  }
  return out;
}

export function printMetrics(ps, prof, pens) {
  const rows = new Map();
  let prev = [0,0];
  const ordered = ps.paths.slice().sort((a,b)=>a.layer-b.layer);
  const planned = ordered.some(pa=>pa.__service) ? planStops(ordered) : ordered;
  for (const pa of planned) {
    if (pa.pts.length < 2) continue;
    const pen = pens[pa.layer % pens.length];
    const mm = pathLength(pa.pts,pa.closed);
    const gap = Math.hypot(pa.pts[0][0]-prev[0],pa.pts[0][1]-prev[1]);
    prev = pa.closed ? pa.pts[0] : pa.pts.at(-1);
    const threshold = pen?.measurement?.gap ?? .3;
    const row = rows.get(pa.layer) || { layer:pa.layer, draw:0, travel:0, lifts:0, short:0, stops:0, longest:0, seconds:0, threshold };
    row.draw += mm;
    row.travel += gap;
    row.lifts++;
    if (mm < threshold) row.short++;
    if (pa.__stop) row.stops++;
    row.longest = Math.max(row.longest,mm);
    row.seconds += 60*(mm/Math.max(1,prof.feedDraw||1)+gap/Math.max(1,prof.feedTravel||1)) +
      ((prof.penDelayDown||0)+(prof.penDelayUp||0))/1000;
    rows.set(pa.layer,row);
  }
  return [...rows.values()];
}
