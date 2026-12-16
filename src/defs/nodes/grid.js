import { Pin, applyStyle } from "../helpers.js";

export default {
  key: "grid",
    name: "Grid", cat: "gen", group: "geometric", ins: [Pin("style", "Style")], outs: [Pin("paths")],
    params: [
    { key: "wave", label: "Row wave", type: "slider", min: -1, max: 1, step: 0.05, def: 0 },
      { key: "vlines", label: "Vertical lines", type: "slider", min: 0, max: 60, step: 1, def: 13 },
      { key: "hlines", label: "Horizontal lines", type: "slider", min: 0, max: 60, step: 1, def: 10 },
      { key: "margin", label: "Margin mm", type: "slider", min: 0, max: 60, step: 1, def: 15 },
      { key: "res", label: "Resolution mm", type: "slider", min: 0.5, max: 10, step: 0.5, def: 2 },
      { key: "layer", label: "Pen", type: "pen", def: 0 },
    ],
    compute(ins, p, ctx) {
      if (!(Number.isFinite(p.res) && p.res >= 0.5)) p = { ...p, res: 0.5 };
      const { W, H } = ctx;
      const x0 = p.margin, y0 = p.margin, x1 = W - p.margin, y1 = H - p.margin;
      const paths = [];
      const line = (ax, ay, bx, by) => {
        const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / p.res));
        const pts = [];
        for (let i = 0; i <= n; i++) pts.push([ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n]);
        paths.push({ pts, closed: false, layer: Math.round(p.layer) });
      };
      const hN = Math.round(p.hlines), vN = Math.round(p.vlines);
      const estimate = hN*(1+Math.max(2,Math.ceil(Math.abs(x1-x0)/p.res))) + vN*(1+Math.max(2,Math.ceil(Math.abs(y1-y0)/p.res)));
      if (!(estimate <= 2000000)) throw new Error(estimate + " points exceed 2M. Increase resolution in mm.");
      ctx.report?.(estimate + " grid points before styling");
      for (let r = 0; r < hN; r++) {
        const y = hN === 1 ? (y0 + y1) / 2 : y0 + ((y1 - y0) * r) / (hN - 1);
        const dy = hN > 1 ? (p.wave || 0)*(y1-y0)*Math.sin(2*Math.PI*r/(hN-1))/(2*Math.PI) : 0;
        line(x0, y+dy, x1, y+dy);
      }
      for (let c = 0; c < vN; c++) {
        const x = vN === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * c) / (vN - 1);
        line(x, y0, x, y1);
      }
      return applyStyle({ paths }, ins[0]);
    },
  
};
