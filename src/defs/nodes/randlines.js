import { clipPolylineToRect } from "../clip-rectangle.js";
import { series, radians } from "../science.js";
import { Pin, mulberry32, applyStyle } from "../helpers.js";

export default {
  key: "randlines",
    name: "Random Lines", desc: "Choose Weighted to pair angles and relative weights in order. Fix starts grows each stroke from its original point. Check directions plots a rose of sampled directions.",
    cat: "gen", group: "scientific", ins: [Pin("style", "Style")], outs: [Pin("paths")],
    params: [
      { key: "count", label: "Lines", type: "slider", min: 2, max: 600, step: 1, def: 80 },
      { key: "mode", label: "Mode", type: "select", options: ["Free (2 random points)", "Fixed length"], def: "Fixed length" },
      { key: "length", label: "Length mm", type: "slider", min: 2, max: 200, step: 1, def: 30 },
      { key: "lenVar", label: "Length variation", type: "slider", min: 0, max: 1, step: 0.05, def: 0.4 },
      { key: "angles", label: "Angles", type: "select", options: ["Any", "Horizontal + Vertical", "Diagonals", "Quantized 45°","Weighted"], showIf: p=>p.mode==="Fixed length", def: "Any" },
      { key: "margin", label: "Margin mm", type: "slider", min: 0, max: 60, step: 1, def: 12 },
      { key: "seed", label: "Seed", type: "seed", def: 53 },
      { key: "layer", label: "Pen", type: "pen", def: 0 },
      { key: "directions", label: "Angles (°)", type: "text", def: "0 60 120", showIf: p => p.mode==="Fixed length" && p.angles==="Weighted" },
      { key: "weights", label: "Weights", type: "text", def: "4 2 1", showIf: p => p.mode==="Fixed length" && p.angles==="Weighted" },
      { key: "turn", label: "Rotate (°)", type: "slider", def: 0, min: 0, max: 360, step: 1, showIf: p => p.mode==="Fixed length" },
      { key: "anchor", label: "Fix starts", type: "check", def: false, showIf: p => p.mode==="Fixed length" },
      { key: "check", label: "Check directions", type: "check", def: false },
    ],
    compute(ins, p, ctx) {
      const { W, H } = ctx;
      const rng = mulberry32(p.seed * 997 + 3);
      const L = Math.round(p.layer);
      const m = p.margin;
      const paths = [];
      const weighted=p.mode==="Fixed length" && p.angles==="Weighted";
      const dirs=weighted ? series(p.directions,"Angles",-360,360) : [];
      const weights=weighted ? series(p.weights,"Weights",0,1000) : [];
      const total=weights.reduce((a,b)=>a+b,0);
      if (weighted && (!total || dirs.length!==weights.length)) throw Error("Give each angle a weight and use at least one positive weight.");
      const rx = () => m + rng() * (W - 2 * m);
      const ry = () => m + rng() * (H - 2 * m);
      const clampP = (q) => [Math.max(m, Math.min(W - m, q[0])), Math.max(m, Math.min(H - m, q[1]))];
      for (let i = 0; i < Math.round(p.count); i++) {
        if (p.mode === "Free (2 random points)") {
          paths.push({ pts: [[rx(), ry()], [rx(), ry()]], closed: false, layer: L });
        } else {
          const cx = rx(), cy = ry();
          let a;
          if (weighted) {
            let value=rng()*total, j=0;
            while (j<weights.length-1 && value>=weights[j]) value-=weights[j++];
            a=radians(dirs[j]);
          } else if (p.angles === "Horizontal + Vertical") a = rng() > 0.5 ? 0 : Math.PI / 2;
          else if (p.angles === "Diagonals") a = rng() > 0.5 ? Math.PI / 4 : -Math.PI / 4;
          else if (p.angles === "Quantized 45°") a = Math.floor(rng() * 4) * (Math.PI / 4);
          else a = rng() * Math.PI;
          a+=radians(p.turn);
          const len = Math.max(1, p.length * (1 - p.lenVar * rng()));
          const dx = Math.cos(a) * len / 2, dy = Math.sin(a) * len / 2;
          if (p.anchor || weighted || p.turn) {
            const start=p.anchor ? [cx,cy] : [cx-dx,cy-dy];
            for (const q of clipPolylineToRect([start,[start[0]+2*dx,start[1]+2*dy]],false,m,m,W-m,H-m))
              paths.push({...q,layer:L});
          } else paths.push({ pts: [clampP([cx - dx, cy - dy]), clampP([cx + dx, cy + dy])], closed: false, layer: L });
        }
      }
      if (p.check) {
        const bins=Array(36).fill(0);
        for (const {pts:[a,b]} of paths) {
          const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
          bins[(Math.round(angle*36/Math.PI)+36)%36]++;
        }
        const radius=Math.min(W,H)*.25/Math.max(1,...bins);
        bins.forEach((v,i)=>{
          if (!v) return;
          const x=radius*v*Math.cos(i*Math.PI/36), y=radius*v*Math.sin(i*Math.PI/36);
          ctx.guide?.([[W/2-x,H/2-y],[W/2+x,H/2+y]]);
        });
        ctx.report?.("Peak direction "+bins.indexOf(Math.max(...bins))*5+"° · "+Math.max(...bins)+" strokes");
      }
      return applyStyle({ paths }, ins[0]);
    },
  
};
