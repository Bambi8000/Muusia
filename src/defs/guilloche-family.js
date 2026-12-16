import { sampleCurveAdaptive } from "./adaptive-curves.js";
import { mulberry32, noise2 } from "./helpers.js";

/* Guilloché curve family - the banknote fine-line mathematics shared by the
   Guilloché generator and the BG Fill Guilloché mode.

   The caller places the family on the sheet (R, cx, cy) and gets back complete
   UNCLIPPED curves; each consumer applies its own clipping, pen mapping and
   point-budget policy on top. All randomness is seeded (mulberry32 + noise2),
   so identical arguments always produce identical geometry: the same project
   and frame re-draw byte-identical plates. */

const TAU = Math.PI * 2;

/* Resolve each wave with 24 samples instead of the former two-point zigzag.
   Consumers can request a lower sample count when sharing a whole-sheet budget. */
export function guillocheSamples(mode, waves, copies) {
  const k = Math.max(1, Math.round(waves));
  const N = Math.max(1, Math.round(copies));
  if (mode === "Fan") return Math.min(12000, Math.max(96, 24 * k));
  if (mode === "Spiral") {
    const turns = Math.max(2, Math.min(60, Math.round(N * 0.5)));
    return Math.min(100000, Math.max(256, k * turns * 24));
  }
  return Math.min(12000, Math.max(128, 24 * k));
}

/* Curves per motif, before any budget thinning. Every style except the single
   coil draws one curve per copy (Weave alternates its two families within the
   same copy count). */
export function guillocheCurveCount(mode, copies) {
  if (mode === "Spiral") return 1;
  return Math.max(1, Math.round(copies));
}

/**
 * @param {object} o { mode, waves, copies, amplitude, growth, jitter, angle (rad),
 *                     seed, R, cx, cy, accent (0..1 fraction), samples? (override) }
 * @returns {{ pts: number[][], closed: boolean, slot: 0|1 }[]} complete family;
 *   slot 1 marks the accent share, mapped to pens by the consumer.
 */
export function guillocheFamily(o) {
  const mode = typeof o.mode === "string" && o.mode ? o.mode : "Rosette";
  const k = Math.max(1, Math.round(o.waves));
  const N = Math.max(1, Math.round(o.copies));
  const e = +o.amplitude || 0;
  const g = +o.growth || 0;
  const jit = +o.jitter || 0;
  const rot = +o.angle || 0;
  const seed = Math.round(+o.seed || 0);
  const R = +o.R;
  const cx = +o.cx;
  const cy = +o.cy;
  const accentF = +o.accent || 0;

  const S = Math.max(2, Math.round(o.samples ?? guillocheSamples(mode, k, N)));

  const adaptive=(fn,a,b,minSegments,closed,uniform)=>{
    if(!(o.tolerance>0))return uniform();
    try{const pts=sampleCurveAdaptive(fn,a,b,{tolerance:o.tolerance,minSegments,maxPoints:o.maxCurvePoints||100000});if(closed)pts.pop();return pts;}
    catch(error){if(!/point budget/.test(error.message))throw error;return uniform();}
  };
  const paths = [];
  const pushCurve = (pts, closed, penSlot) => {
    if (pts.length >= 2) paths.push({ pts, closed, slot: penSlot });
  };

  const copyMeta = [];
  for (let i = 0; i < N; i++) {
    const rng = mulberry32((seed ^ Math.imul(i + 1, 0x9e3779b9) | 0) >>> 0);
    copyMeta.push({ phi: rng() * TAU, delta: (rng() * 2 - 1) * jit * (Math.PI / N) * 0.5, pick: rng() });
  }
  const phase = mulberry32((seed ^ 0x7f4a7c15) >>> 0)() * TAU;
  const phaseOf = i => phase + TAU * i / N + jit * .15 * Math.sin(copyMeta[i].phi);
  const slotOf = (i) => (accentF > 0 && copyMeta[i].pick < accentF ? 1 : 0);
  const wob = (theta, i) => jit * e * R * 0.5 * (noise2(Math.cos(theta) * 1.7 + i * 6.17, Math.sin(theta) * 1.7 + i * 2.31, seed) * 2 - 1);

  if (mode === "Fan") {
    for (let i = 0; i < N; i++) {
      const beta = rot + (TAU * i) / N + copyMeta[i].delta * 2;
      const d = R * (0.25 + 0.65 * mulberry32((seed ^ Math.imul(i + 1, 0x51ed270b) | 0) >>> 0)());
      const dd = Math.min(d, R * 0.92);
      const half = Math.sqrt(Math.max(0, R * R - dd * dd)) * 0.9;
      const ux = -Math.sin(beta), uy = Math.cos(beta);
      const bx = cx + Math.cos(beta) * dd, by = cy + Math.sin(beta) * dd;
      const evaluate=t=>{
        const w=e*R*.35*Math.sin(k*Math.PI*t+phaseOf(i))+wob(t*Math.PI,i)*.5;
        return [bx+ux*t*half+Math.cos(beta)*w,by+uy*t*half+Math.sin(beta)*w];
      };
      const pts=adaptive(evaluate,-1,1,k*8,false,()=>Array.from({length:S+1},(_,s)=>evaluate(s/S*2-1)));
      pushCurve(pts, false, slotOf(i));
    }
  } else if (mode === "Spiral") {
    const turns = Math.max(2, Math.min(60, Math.round(N * 0.5)));
    const phi = phaseOf(0);
    const evaluate=th=>{
      const shrink=1-th/(turns*TAU)*.88,r=R*shrink*(1-e*Math.cos(k*th+phi))+wob(th,0),a=th+rot;
      return [cx+r*Math.cos(a),cy+r*Math.sin(a)];
    };
    const pts=adaptive(evaluate,0,turns*TAU,k*turns*8,false,()=>Array.from({length:S+1},(_,s)=>evaluate(s/S*turns*TAU)));
    pushCurve(pts, false, slotOf(0));
  } else {
    const weave = mode === "Weave";
    const rings = mode === "Rings";
    for (let i = 0; i < N; i++) {
      const fam = weave ? (i % 2 === 1 ? 1 : -1) : 1;
      const scale = (1 + i * g) * (weave && fam === 1 ? 1.04 : 1);
      const a0 = rot + (TAU * i) / N + copyMeta[i].delta + (weave && fam === 1 ? Math.PI / k : 0);
      const evaluate=th=>{
        const base=rings?1+.6*e*Math.cos(k*th+phaseOf(i)):1-e*fam*Math.cos(k*th+phaseOf(i));
        const r=R*scale*base+wob(th,i),a=th+a0,tangent=rings?0:R*scale*e*.55*fam*Math.sin(k*th+phaseOf(i));
        return [cx+r*Math.cos(a)-tangent*Math.sin(a),cy+r*Math.sin(a)+tangent*Math.cos(a)];
      };
      const pts=adaptive(evaluate,0,TAU,k*8,true,()=>Array.from({length:S},(_,s)=>evaluate(s/S*TAU)));
      pushCurve(pts, true, slotOf(i));
    }
  }

  return paths;
}
