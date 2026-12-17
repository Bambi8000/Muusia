import { marker, radians } from "../science.js";
import { Pin, EMPTY, mulberry32 } from "../helpers.js";

export default {
  key: "scatter",
  name: "Scatter", desc: "Seeded scatter moves and rotates whole paths. Pull draws each path towards the nearest Centre, negative values repel it. Wire up to 64 paths as centres (one vertex mean per path) or use X and Y. Radius and Falloff shape the field. Swirl turns the displacement around the centre. Inspect shows movement vectors.",
  cat: "mod", group: "cutsplit", ins: [Pin("paths"), Pin("paths","Centres")], outs: [Pin("paths")],
  params: [
    { key: "mode", label: "Gradient", type: "select", options: ["Top → Bottom", "Bottom → Top", "Left → Right", "Right → Left", "Radial", "Uniform"], def: "Top → Bottom" },
    { key: "offset", label: "Max offset mm", type: "slider", min: 0, max: 40, step: 0.5, def: 8 },
    { key: "rot", label: "Max rotate °", type: "slider", min: 0, max: 90, step: 1, def: 25 },
    { key: "seed", label: "Seed", type: "seed", def: 33 },
    { key: "pull", label: "Pull (%)", type: "slider", def: 0, min: -100, max: 100, step: 1 },
    { key: "swirl", label: "Swirl (°)", type: "slider", def: 0, min: -180, max: 180, step: 1 },
    { key: "cx", label: "Centre X %", type: "slider", def: 50, min: 0, max: 100, step: 1 },
    { key: "cy", label: "Centre Y %", type: "slider", def: 50, min: 0, max: 100, step: 1 },
    { key: "radius", label: "Radius mm", type: "slider", def: 100, min: 1, max: 600, step: 1 },
    { key: "falloff", label: "Falloff", type: "select", def: "Smooth", options: ["Linear", "Smooth", "Sharp"] },
    { key: "check", label: "Inspect vectors", type: "check", def: false },
  ],
  compute(ins, p, ctx) {
    const src = ins[0] || EMPTY;
    const { W, H } = ctx;
    const centres = (ins[1]?.paths || []).filter(q=>q.pts.length).slice(0,64)
      .map(({pts})=>pts.reduce(([x,y],[a,b])=>[x+a/pts.length,y+b/pts.length],[0,0]));
    if (!centres.length) centres.push([W*(p.cx??50)/100,H*(p.cy??50)/100]);
    if (p.check) for (const pt of centres) marker(ctx,pt,2);
    const paths = src.paths.map((path, i) => {
      if (!path.pts.length) return path;
      const cx = path.pts.reduce((s, q) => s + q[0], 0) / path.pts.length;
      const cy = path.pts.reduce((s, q) => s + q[1], 0) / path.pts.length;
      let f;
      switch (p.mode) {
        case "Top → Bottom": f = cy / H; break;
        case "Bottom → Top": f = 1 - cy / H; break;
        case "Left → Right": f = cx / W; break;
        case "Right → Left": f = 1 - cx / W; break;
        case "Radial": f = Math.hypot(cx - W / 2, cy - H / 2) / (Math.hypot(W, H) / 2); break;
        default: f = 1;
      }
      f = Math.max(0, Math.min(1, f));
      const rng = mulberry32(p.seed * 613 + i * 89 + 7);
      const ang = rng() * Math.PI * 2;
      const dist = rng() * p.offset * f;
      let tx = Math.cos(ang) * dist, ty = Math.sin(ang) * dist;
      if (p.pull || p.swirl) {
        let d=Infinity, dx=0, dy=0;
        for (const [x,y] of centres) {
          const length=Math.hypot(cx-x,cy-y);
          if (length<d) { d=length; dx=cx-x; dy=cy-y; }
        }
        const t=Math.max(0,1-d/(p.radius||100));
        const f2=p.falloff==="Sharp" ? t*t : p.falloff==="Linear" ? t : t*t*(3-2*t);
        const scale=1-(p.pull||0)*f2/100, spin=radians(p.swirl)*f2;
        tx+=scale*(dx*Math.cos(spin)-dy*Math.sin(spin))-dx;
        ty+=scale*(dy*Math.cos(spin)+dx*Math.sin(spin))-dy;
      }
      if (p.check && i<200 && Math.hypot(tx,ty)>0.01) {
        ctx.guide?.([[cx,cy],[cx+tx,cy+ty]]);
        marker(ctx,[cx+tx,cy+ty],0.7);
      }
      const rad = ((rng() - 0.5) * 2 * p.rot * f * Math.PI) / 180;
      const ca = Math.cos(rad), sa = Math.sin(rad);
      return {
        ...path,
        pts: path.pts.map(([x, y, ...extra]) => {
          const dx = x - cx, dy = y - cy;
          return [cx + dx * ca - dy * sa + tx, cy + dx * sa + dy * ca + ty, ...extra];
        }),
      };
    });
    return { paths };
  },
  
};
