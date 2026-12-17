import { series, marker } from "../science.js";
import { Pin, mulberry32, noise2, applyStyle, fontStrokes } from "../helpers.js";
import { fitCanvasPathSets } from "../canvas-fit.js";

export default {
  key: "scan",
    name: "Seismic", desc: "Sweep through synthetic traces or pasted numeric samples. A connected Series path supplies samples from its Y coordinates in drawing order. The scale stays fixed while the traces grow. Inspect clipping shows saturated samples.",
    cat: "gen", group: "scientific",
    ins: [Pin("style", "Style"),Pin("paths","Series")], outs: [Pin("paths","Out"), Pin("paths","Scale")],
    params: [
      { key: "size", label: "Size mm", type: "slider", min: 30, max: 300, step: 1, def: 150 },
      { key: "detail", label: "Detail / density", type: "slider", min: 0, max: 1, step: 0.05, def: 0.6 },
      { key: "annotate", label: "Annotations (ticks, scale)", type: "check", def: true },
      { key: "fitCanvas", label: "Fit canvas", type: "check", def: true },
      { key: "cx", label: "Center X mm", type: "slider", min: 0, max: 400, step: 1, def: 150, showIf: p => p.fitCanvas === false },
      { key: "cy", label: "Center Y mm", type: "slider", min: 0, max: 400, step: 1, def: 100, showIf: p => p.fitCanvas === false },
      { key: "annPen", label: "Annotation pen", type: "pen", def: 0 },
      { key: "seed", showIf: p => p.source==="Synthetic", label: "Seed", type: "seed", def: 157 },
      { key: "layer", label: "Pen", type: "pen", def: 0 },
      { key: "source", label: "Signal", type: "select", def: "Synthetic", options: ["Synthetic", "Samples", "Path"] },
      { key: "samples", label: "Samples", type: "text", def: "0 .1 -.2 .8 -.4 0 .1 0", showIf: p => p.source==='Samples' },
      { key: "gain", label: "Gain", type: "slider", def: 1, min: 0, max: 8, step: 0.05, showIf: p => p.source!=='Synthetic' },
      { key: "lag", label: "Delay per row (%)", type: "slider", def: 3, min: 0, max: 20, step: 0.5, showIf: p => p.source!=='Synthetic' },
      { key: "sweep", label: "Sweep (%)", type: "slider", def: 100, min: 0, max: 100, step: 1 },
      { key: "check", showIf: p => p.source!=="Synthetic", label: "Inspect clipping", type: "check", def: false },
    ],
    compute(ins, p, ctx) {
      if (p.fitCanvas !== false) p = { ...p, cx: ctx.W / 2, cy: ctx.H / 2 };
      const L = Math.round(p.layer);
      const AP = Math.round(p.annPen);
      const S = p.size;
      const paths = [];
      const line = (a, b, ly) => paths.push({ pts: [a, b], closed: false, layer: ly === undefined ? L : ly });
      const poly = (pts, closed, ly) => paths.push({ pts, closed: !!closed, layer: ly === undefined ? L : ly });
      const label = (str, x, y, sz, ly) => {
        const fs = fontStrokes(str, sz, 1);
        for (const st of fs.strokes) {
          poly(st.map(([gx, gy]) => [x + gx, y + gy - sz]), false, ly);
        }
        return fs.width;
      };
      const values=p.source==="Samples" ? series(p.samples,"Samples",-1e6,1e6,8192) : [];
      if (p.source==="Path") {
        for (const q of ins[1]?.paths||[]) for (const pt of q.pts) {
          if (values.length>=8192) throw Error("Series accepts up to 8192 points.");
          values.push(1-2*pt[1]/ctx.H);
        }
        if (values.length<2) throw Error("Connect a path with at least two points to Series.");
      }
      const clipped=[];
      const nCh = Math.round(5 + p.detail * 9);
      const w = S * 1.4, h = S;
      const x0 = p.cx - w / 2, y0 = p.cy - h / 2;
      const chH = h / nCh;
      for (let c = 0; c < nCh; c++) {
        const by = y0 + (c + 0.5) * chH;
        /* purskeet: 1-3 tapahtumaa satunnaisin kohdin */
        const rngC = mulberry32(p.seed * 331 + c * 71);
        const nEv = 1 + Math.floor(rngC() * 3);
        const evs = [];
        for (let e = 0; e < nEv; e++) evs.push([rngC() * 0.8 + 0.05, 0.04 + rngC() * 0.12, 0.4 + rngC() * 0.6]);
        const pts = [];
        for (let x = 0; x <= w; x += 0.5) {
          const u = x / w;
          if (values.length) {
            const t=Math.max(0,u-c*p.lag/100)*(values.length-1);
            const i=Math.floor(t);
            const value=(values[i]+((values[i+1]??values[i])-values[i])*(t-i))*p.gain;
            const y=by-Math.max(-1,Math.min(1,value))*chH*.45;
            pts.push([x0+x,y]);
            if (p.check && Math.abs(value)>1 && u<=(p.sweep??100)/100) clipped.push([x0+x,y]);
            continue;
          }
          let amp = 0.06;
          let fq = 0.8;
          for (const [eu, ew, ea] of evs) {
            const d = Math.abs(u - eu) / ew;
            if (d < 1) {
              const env = (1 - d) * (1 - d);
              amp += ea * env;
              fq += 3 * env;
            }
          }
          const y = by
            + (noise2(x * 0.15 * fq, c * 9.7, p.seed) - 0.5) * chH * amp * 1.6
            + Math.sin(x * 0.9 * fq + c * 2) * chH * amp * 0.5;
          pts.push([x0 + x, y]);
        }
        poly(pts, false);
      }
      const scaleAt=paths.length;
      if (p.annotate) {
        for (let c = 0; c < nCh; c++) {
          line([x0 - 5, y0 + (c + 0.5) * chH], [x0 - 2, y0 + (c + 0.5) * chH], AP);
        }
        for (let t = 0; t <= 10; t++) {
          line([x0 + (t / 10) * w, y0 + h + 3], [x0 + (t / 10) * w, y0 + h + 6], AP);
        }
        label(values.length?"10 DIV":"1 S/DIV", x0, y0 + h + 13, 3.5, AP);
      }

      const sets=[paths.slice(0,scaleAt),paths.slice(scaleAt),clipped.length?[{pts:clipped}]:[]];
      const [traces,scale,marks]=p.fitCanvas===false ? sets : fitCanvasPathSets(sets,ctx,{center:true,minFill:.55});
      if (p.check && values.length) {
        for (const pt of marks[0]?.pts.slice(0,250)||[]) marker(ctx,pt,.6);
        ctx.report?.(clipped.length+" saturated samples");
      }
      const visible=[];
      for (const q of traces) {
        const n=(q.pts.length-1)*(p.sweep??100)/100;
        const i=Math.floor(n), pts=q.pts.slice(0,i+1);
        if (i<n && q.pts[i+1]) pts.push(q.pts[i].map((v,j)=>v+(q.pts[i+1][j]-v)*(n-i)));
        if (pts.length>1) visible.push({...q,pts});
      }
      return [applyStyle({paths:visible.concat(scale)},ins[0]),applyStyle({paths:scale},ins[0])];
    },
  
};
