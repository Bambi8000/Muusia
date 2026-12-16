import def from "../src/defs/nodes/squiggle.js";
const die = (m) => { console.error("FAIL: " + m); process.exit(1); };
const P = (o) => Object.assign(Object.fromEntries(def.params.map((q) => [q.key, q.def])), o);
const run = (paths, o) => def.compute([{ paths }], P(o), { W: 300, H: 200 });
const hline = [{ pts: [[20, 100], [280, 100]], closed: false, layer: 4 }];
const plen = (pa) => { let l = 0; for (let i = 1; i < pa.pts.length; i++) l += Math.hypot(pa.pts[i][0] - pa.pts[i - 1][0], pa.pts[i][1] - pa.pts[i - 1][1]); return l; };

/* all modes: deterministic, finite, pen kept, amplitude bounded */
for (const mode of ["Loops", "Sine", "Triangle", "Square", "Seismic", "Glitch", "Rhythm"]) {
  const a = run(hline, { mode, amp: 3 });
  if (JSON.stringify(a) !== JSON.stringify(run(hline, { mode, amp: 3 }))) die(mode + " non-deterministic");
  if (a.paths.length !== 1 || a.paths[0].layer !== 4) die(mode + " path/pen lost");
  for (const [x, y] of a.paths[0].pts) {
    if (!isFinite(x) || !isFinite(y)) die(mode + " non-finite");
    if (Math.abs(y - 100) > 3 * 2.2 + 0.01) die(mode + " exceeds amplitude bound");
  }
}
/* sine: zero-crossing count matches period; square: samples hug +-A */
{
  const s = run(hline, { mode: "Sine", amp: 3, period: 10 }).paths[0];
  // The actual resampler can land exactly on the axis. Count transitions
  // between non-zero sides and exclude the two endpoints (26 full cycles).
  let zc = 0, last = 0;
  for (const [,y] of s.pts) {
    if (Math.abs(y-100) < 1e-8) continue;
    const sign = Math.sign(y-100);
    if (last && last!==sign) zc++;
    last = sign;
  }
  const expect = 2 * 260 / 10 - 1;
  if (zc !== expect) die("sine crossings " + zc + " (expected " + expect + ")");
  const q = run(hline, { mode: "Square", amp: 3, period: 10 }).paths[0];
  const off = q.pts.filter(([, y]) => Math.abs(Math.abs(y - 100) - 3) > 0.4).length;
  if (off / q.pts.length > 0.12) die("square: too many samples off the rails (" + off + "/" + q.pts.length + ")");
}
/* loops: trochoid must be much longer than the spine and double back (dx < 0 somewhere) */
{
  const l = run(hline, { mode: "Loops", amp: 3, period: 7 }).paths[0];
  if (!(plen(l) > 260 * 1.6)) die("loops: path not longer than spine (" + plen(l).toFixed(0) + ")");
  if (!l.pts.some((q2, i) => i > 0 && q2[0] < l.pts[i - 1][0] - 0.01)) die("loops: never doubles back - not looping");
}
/* glitch: offsets quantized to `levels` values, seed changes pattern */
{
  const g = run(hline, { mode: "Glitch", amp: 4, period: 12, levels: 4, seed: 17 }).paths[0];
  const vals = new Set(g.pts.map(([, y]) => Math.round((y - 100) * 10) / 10));
  if (vals.size > 4) die("glitch: more offset levels than requested (" + [...vals].join(",") + ")");
  if (JSON.stringify(g) === JSON.stringify(run(hline, { mode: "Glitch", amp: 4, period: 12, levels: 4, seed: 18 }).paths[0])) die("glitch seed has no effect");
}
/* closed circle: stays closed, seam continuous for periodic mode */
{
  const ring = [];
  for (let k = 0; k < 90; k++) {
    const a = (k / 90) * Math.PI * 2;
    ring.push([150 + Math.cos(a) * 60, 100 + Math.sin(a) * 60]);
  }
  const r = run([{ pts: ring, closed: true, layer: 0 }], { mode: "Sine", amp: 3, period: 9 });
  if (!r.paths[0].closed) die("closed spine lost closed flag");
  const q = r.paths[0].pts;
  // The closing edge is one of 14 samples per period, not a repeated
  // endpoint. Its displacement must mirror the first step of the sine.
  const radius = ([x,y])=>Math.hypot(x-150,y-100);
  const delta = 3*Math.sin(2*Math.PI/14);
  if (Math.abs(radius(q[0])-60)>0.01 ||
      Math.abs(radius(q[1])-(60-delta))>0.06 ||
      Math.abs(radius(q.at(-1))-(60+delta))>0.06) die("closed seam phase mismatch");
}
console.log("Squiggle OK · 7 modes, sine period, loops, square rails, quantisation, seed and closing phase");
