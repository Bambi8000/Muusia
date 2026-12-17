import { incomplete } from "../work-limits.js";
import { sideRuns } from "../deformation.js";
import { noise2, Pin, EMPTY, mulberry32, resample } from "../helpers.js";

// Try every column count. Keep gutters in millimetres even when pieces shrink.
function align(rects,w,h,m,gap) {
  let best=0,grid;
  for (let n=1;n<=rects.length;n++) {
    const cols=Array(n).fill(0), rows=Array(Math.ceil(rects.length/n)).fill(0);
    rects.forEach(({tw,th},i)=>{
      const j=Math.floor(i/n);
      cols[i%n]=Math.max(cols[i%n],tw);
      rows[j]=Math.max(rows[j],th);
    });
    const fit=(sizes,span)=>(span-(sizes.length-1)*gap)/sizes.reduce((a,b)=>a+b,0);
    const scale=Math.min(fit(cols,w),fit(rows,h));
    if (scale>best) { best=scale; grid={cols,rows,n}; }
  }
  if (!grid) throw Error("Gutters leave no space. Reduce gutter or margin.");
  const scale=Math.min(1,best);
  const starts=(sizes,span)=>{
    const used=sizes.reduce((a,b)=>a+b*scale,0)+(sizes.length-1)*gap;
    let pos=m+(span-used)/2;
    return sizes.map(v=>{ const start=pos; pos+=v*scale+gap; return start; });
  };
  const xs=starts(grid.cols,w), ys=starts(grid.rows,h);
  rects.forEach((r,i)=>{
    r.scale=scale;
    r.tx=xs[i%grid.n]; r.ty=ys[Math.floor(i/grid.n)];
  });
}

function inspect(ctx,rects,m) {
  const {W,H}=ctx;
  const boxes=rects.map(({tx:x,ty:y,tw,th,scale})=>{
    const a=x+tw*scale,b=y+th*scale;
    ctx.guide?.([[x,y],[a,y],[a,b],[x,b],[x,y]]);
    return [x,y,Math.min(W-m,a),Math.min(H-m,b)];
  }).filter(([x,y,a,b])=>x<a && y<b);
  const xs=boxes.flatMap(([x,,a])=>[x,a]).sort((a,b)=>a-b);
  let area=0;
  for (let i=1;i<xs.length;i++) {
    let edge=m;
    const active=boxes.filter(([x,,a])=>x<=xs[i-1] && a>=xs[i]).sort((a,b)=>a[1]-b[1]);
    for (const [,y,,b] of active) {
      area+=(xs[i]-xs[i-1])*Math.max(0,b-Math.max(edge,y));
      edge=Math.max(edge,b);
    }
  }
  ctx.report?.((100*(1-area/((W-2*m)*(H-2*m)))).toFixed(1)+"% outside piece footprints");
}

export default {
  key: "rectcollage",
  name: "Rect Collage",
  cat: "mod",
  group: "cutsplit",
  desc: "Cuts random rectangles of different sizes out of the input and rearranges the pieces at random positions (optionally rotated in 90-degree steps). Unlike Tile Shuffle's regular grid, pieces vary in size and land anywhere. Keep rest passes the uncut remainder through underneath. Bias sizes towards small or large pieces. Align packs them against shared row and column edges, shrinking uniformly to fit. Paper roughens the cut and Pinking makes regular teeth. Depth controls both. Inspect shows unused area inside the margin using the union of placed rectangular footprints, including uninked pieces.",
  ins: [Pin("paths", "Source")],
  outs: [Pin("paths")],
  params: [
    { key: "pieces", label: "Pieces", type: "slider", min: 1, max: 24, step: 1, def: 8 },
    { key: "minSize", label: "Min size mm", type: "slider", min: 5, max: 80, step: 1, def: 15 },
    { key: "maxSize", label: "Max size mm", type: "slider", min: 10, max: 160, step: 1, def: 60 },
    { key: "rotate", label: "Rotate 90 steps", type: "check", def: true },
    { key: "keepRest", label: "Keep rest", type: "check", def: false },
    { key: "res", label: "Cut step mm", type: "slider", min: 0.3, max: 3, step: 0.1, def: 0.8 },
    { key: "margin", label: "Margin mm", type: "slider", min: 0, max: 40, step: 1, def: 8 },
    { key: "seed", label: "Seed", type: "seed", def: 6 },
    { key: "distribution", label: "Sizes", type: "select", def: "Uniform", options: ["Uniform", "Small", "Large"] },
    { key: "layout", label: "Placement", type: "select", def: "Free", options: ["Free", "Align"] },
    { key: "gap", label: "Gutter mm", type: "slider", def: 2, min: 0, max: 12, step: 0.5, showIf: p => p.layout==="Align" },
    { key: "material", label: "Cut edge", type: "select", def: "Straight", options: ["Straight", "Paper", "Pinking"] },
    { key: "fray", label: "Depth mm", type: "slider", def: 2, min: 0, max: 8, step: 0.1, showIf: p => p.material && p.material!=="Straight" },
    { key: "check", label: "Inspect area", type: "check", def: false },
  ],
  compute(ins, p, ctx) {
    const src = ins[0] || EMPTY;
    if (!src.paths.length) return EMPTY;
    const { W, H } = ctx;
    const m = Math.max(0, p.margin);
    if (2*m>=Math.min(W,H)) return EMPTY;
    const rng = mulberry32(p.seed * 7213 + 3);
    const lo = Math.min(p.minSize, p.maxSize), hi2 = Math.max(p.minSize, p.maxSize);
    const NP = Math.round(p.pieces);
    /* source rects + target placements */
    const rects = [];
    const aligned=p.layout==="Align";
    const size=()=>{
      const t=rng();
      const f=p.distribution==="Small" ? t*t : p.distribution==="Large" ? 1-(1-t)**2 : t;
      return lo+f*(hi2-lo);
    };
    for (let i = 0; i < NP; i++) {
      const rw = size();
      const rh = size();
      const sx = rng() * Math.max(1, W - rw);
      const sy = rng() * Math.max(1, H - rh);
      const rot = p.rotate ? Math.floor(rng() * 4) : 0;
      const tw = rot % 2 ? rh : rw, th = rot % 2 ? rw : rh;
      const tx = m + rng() * Math.max(1, W - 2 * m - tw);
      const ty = m + rng() * Math.max(1, H - 2 * m - th);
      rects.push({ sx, sy, rw, rh, rot, tx, ty, tw, th, scale:1 });
    }
    if (aligned) align(rects,W-2*m,H-2*m,m,p.gap??2);
    if (p.check) inspect(ctx,rects,m);
    const textured=p.material==="Paper" || p.material==="Pinking";
    function field(r,[x,y]) {
      const u=x-r.sx, v=y-r.sy;
      const d=Math.min(u,v,r.rw-u,r.rh-v);
      if (!textured || d<0) return d;
      const t=Math.min(u,r.rw-u)<Math.min(v,r.rh-v) ? y : x;
      const shape=p.material==="Paper" ? noise2(x*0.52,y*0.52,p.seed) : Math.abs((t/5%1)*2-1);
      return d-Math.min(p.fray,0.4*Math.min(r.rw,r.rh))*shape;
    }
    const out = [];
    const BUDGET = 120000;
    let total = 0, skipped = 0, requested = 0;
    const emit = (pts, closed, layer) => {
      if (pts.length < 2) return;
      requested += pts.length;
      if (total + pts.length > BUDGET) { skipped++; return; }
      total += pts.length;
      out.push({
        pts: pts.map(([x, y]) => [Math.max(0.5, Math.min(W - 0.5, x)), Math.max(0.5, Math.min(H - 0.5, y))]),
        closed, layer
      });
    };
    const step = Math.max(0.2, p.res);
    let samples=0;
    const source=src.paths.map(pa=>{
      const pts=resample(pa.pts,pa.closed,step);
      samples+=pts.length;
      if (samples>2000000) throw Error("Too many cut samples. Increase Cut step.");
      return {...pa,pts};
    });
    /* per piece: clip source runs inside rect, map to target with rotation */
    for (const R of rects) {
      const inR = (x, y) => x >= R.sx && x <= R.sx + R.rw && y >= R.sy && y <= R.sy + R.rh;
      const map = (x, y) => {
        let u = x - R.sx, v = y - R.sy; /* 0..rw, 0..rh */
        let a, b2;
        if (R.rot === 0) { a = u; b2 = v; }
        else if (R.rot === 1) { a = R.rh - v; b2 = u; }
        else if (R.rot === 2) { a = R.rw - u; b2 = R.rh - v; }
        else { a = v; b2 = R.rw - u; }
        return [R.tx + a*R.scale, R.ty + b2*R.scale];
      };
      if (textured || aligned) {
        const [,piece]=sideRuns(source,pt=>field(R,pt));
        for (const pa of piece.paths) emit(pa.pts.map(([x,y])=>map(x,y)),pa.closed,pa.layer);
        continue;
      }
      for (const pa of source) {
        const pts = pa.pts;
        let run = [];
        let all = true;
        for (const [x, y] of pts) {
          if (inR(x, y)) run.push(map(x, y));
          else {
            all = false;
            if (run.length > 1) emit(run, false, pa.layer);
            run = [];
          }
        }
        if (all && pa.closed && run.length > 2) emit(run, true, pa.layer);
        else if (run.length > 1) emit(run, false, pa.layer);
      }
    }
    /* keep the uncut remainder */
    if (p.keepRest && (textured || aligned)) {
      const [rest]=sideRuns(source,pt=>rects.reduce((d,r)=>Math.max(d,field(r,pt)),-Infinity));
      for (const pa of rest.paths) emit(pa.pts,pa.closed,pa.layer);
    } else if (p.keepRest) {
      for (const pa of source) {
        const pts = pa.pts;
        let run = [];
        let all = true;
        for (const [x, y] of pts) {
          const cut = rects.some((R) => x >= R.sx && x <= R.sx + R.rw && y >= R.sy && y <= R.sy + R.rh);
          if (!cut) run.push([x, y]);
          else {
            all = false;
            if (run.length > 1) emit(run, false, pa.layer);
            run = [];
          }
        }
        if (all && pa.closed && run.length > 2) emit(run, true, pa.layer);
        else if (run.length > 1) emit(run, false, pa.layer);
      }
    }
    if (skipped) return incomplete(ctx,"collage points",requested,BUDGET,
      skipped+" of "+(out.length+skipped)+" paths would be missing. Increase Cut step or reduce Pieces.",total);
    return { paths: out };
  }
  
};
