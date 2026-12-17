import { marker } from "../science.js";
import { Pin, mulberry32, applyStyle } from "../helpers.js";

export default {
  key: "origami",
    name: "Origami", desc: "Fold order draws each new crease once. Alternate mountain and valley pen assignments in construction order. Inspect pieces highlights the smallest remaining polygon. Decorative diagram, no foldability guarantee.",
    cat: "gen", group: "structural", ins: [Pin("style", "Style")], outs: [Pin("paths")],
    params: [
      { key: "splits", label: "Splits", type: "slider", min: 1, max: 80, step: 1, def: 16 },
      { key: "margin", label: "Margin mm", type: "slider", min: 0, max: 60, step: 1, def: 15 },
      { key: "seed", label: "Seed", type: "seed", def: 23 },
      { key: "layer", label: "Pen", type: "pen", def: 0 },
      { key: "folds", label: "Fold order", type: "check", def: false },
      { key: "valley", label: "Valley pen", type: "pen", def: 7, showIf: p => p.folds },
      { key: "progress", label: "Construction (%)", type: "slider", def: 100, min: 0, max: 100, step: 1 },
      { key: "check", label: "Inspect pieces", type: "check", def: false },
    ],
    compute(ins, p, ctx) {
      const { W, H } = ctx;
      const rng = mulberry32(p.seed * 941 + 5);
      const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      let polys = [[[p.margin, p.margin], [W - p.margin, p.margin], [W - p.margin, H - p.margin], [p.margin, H - p.margin]]];
      const folds=[{pts:polys[0],closed:true,layer:Math.round(p.layer)}];
      const count=Math.floor(Math.round(p.splits)*(p.progress??100)/100);
      for (let s = 0; s < count; s++) {
        const idx = Math.floor(rng() * polys.length);
        const poly = polys[idx];
        const n = poly.length;
        if (n < 3) continue;
        const a = Math.floor(rng() * n);
        const b = (a + 1 + Math.floor(rng() * (n - 1))) % n;
        if (a === b) continue;
        const Pa = lerp(poly[a], poly[(a + 1) % n], 0.2 + rng() * 0.6);
        const Pb = lerp(poly[b], poly[(b + 1) % n], 0.2 + rng() * 0.6);
        const polyA = [Pa], polyB = [Pb];
        for (let i = (a + 1) % n; ; i = (i + 1) % n) { polyA.push(poly[i]); if (i === b) break; }
        polyA.push(Pb);
        for (let i = (b + 1) % n; ; i = (i + 1) % n) { polyB.push(poly[i]); if (i === a) break; }
        polyB.push(Pa);
        polys[idx] = polyA;
        polys.push(polyB);
        folds.push({pts:[Pa,Pb],closed:false,layer:Math.round(s%2?p.valley:p.layer)});
      }
      if (p.check) {
        const area=poly=>Math.abs(poly.reduce((sum,[x,y],i)=>sum+x*poly.at(i-1)[1]-y*poly.at(i-1)[0],0))/2;
        const smallest=polys.reduce((a,b)=>area(a)<area(b)?a:b);
        ctx.guide?.([...smallest,smallest[0]]);
        if (count) marker(ctx,folds.at(-1).pts[1]);
        ctx.report?.(count+" folds · smallest piece "+area(smallest).toFixed(2)+" mm²");
      }
      const paths = p.folds ? folds : polys.map((poly) => ({ pts: poly.map((q) => q.slice()), closed: true, layer: Math.round(p.layer) }));
      return applyStyle({ paths }, ins[0]);
    },
  
};
