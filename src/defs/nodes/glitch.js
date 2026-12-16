import { Pin, EMPTY, mulberry32 } from "../helpers.js";

export default {
  key: "glitch",
    name: "Glitch", cat: "mod", group: "deform", ins: [Pin("paths")], outs: [Pin("paths")],
    desc: "Break up individual strokes. Protect an area to keep strokes crossing the circle and freeze the points inside it. Ghosts show omitted strokes in preview only.",
  params: [
      { key: "amount", label: "Amount %", type: "slider", min: 0, max: 100, step: 1, def: 20 },
      { key: "amp", label: "Displacement mm", type: "slider", min: 0, max: 30, step: 0.5, def: 6 },
      { key: "skip", label: "Drop strokes %", type: "slider", min: 0, max: 90, step: 1, def: 0 },
      { key: "seed", label: "Seed", type: "seed", def: 5 },
      { key: "lock", label: "Protected radius mm", type: "slider", min: 0, max: 160, step: 1, def: 0 },
      { key: "cx", label: "Protected X %", type: "slider", min: 0, max: 100, step: 1, def: 50, showIf: p => p.lock > 0 },
      { key: "cy", label: "Protected Y %", type: "slider", min: 0, max: 100, step: 1, def: 50, showIf: p => p.lock > 0 },
      { key: "ghost", label: "Show dropped strokes", type: "check", def: false },
    ],
    overlay(p,{W,H}) {
      return p.lock>0 ? [{kind:"circle",cx:W*p.cx/100,cy:H*p.cy/100,r:p.lock}] : [];
    },
    compute(ins, p, ctx = {}) {
      const src = ins[0] || EMPTY;
      const rng = mulberry32(p.seed * 7919 + 13);
      const paths = [];
      const cx=ctx.W*p.cx/100, cy=ctx.H*p.cy/100;
      let skipped=0;
      for (const path of src.paths) {
        const protectedPoints=new Set();
        if (p.lock>0) {
          // Protect both ends of a segment crossing the circle, even on a
          // sparsely sampled drawing with no point inside the lock.
          for (let i=0;i<path.pts.length;i++) {
            const j=i+1<path.pts.length?i+1:path.closed?0:i;
            const [x,y]=path.pts[i], dx=path.pts[j][0]-x, dy=path.pts[j][1]-y;
            const t=Math.max(0,Math.min(1,((cx-x)*dx+(cy-y)*dy)/(dx*dx+dy*dy||1)));
            if (Math.hypot(x+t*dx-cx,y+t*dy-cy)<=p.lock) {
              protectedPoints.add(i); protectedPoints.add(j);
            }
          }
        }
        if (rng()*100 < p.skip) {
          if (protectedPoints.size) paths.push(path);
          else {
            skipped++;
            if (p.ghost && path.pts.length>1) ctx.guide?.(path.closed ? [...path.pts,path.pts[0]] : path.pts);
          }
          continue;
        }
        const pts = path.pts.map((pt) => pt.slice());
        const segs = Math.max(1, Math.floor((pts.length * p.amount) / 400));
        for (let g = 0; g < segs; g++) {
          if (rng() * 100 > p.amount) continue;
          const i0 = Math.floor(rng() * pts.length);
          const len = 1 + Math.floor(rng() * Math.max(2, pts.length / 10));
          const dx = (rng() - 0.5) * 2 * p.amp, dy = (rng() - 0.5) * 2 * p.amp;
          for (let i = i0; i < Math.min(pts.length, i0 + len); i++) { if (protectedPoints.has(i)) continue; pts[i][0] += dx; pts[i][1] += dy; }
        }
        paths.push({ ...path, pts });
      }
      if (p.ghost) ctx.report?.(skipped+" dropped strokes");
      return { paths };
    },
  
};
