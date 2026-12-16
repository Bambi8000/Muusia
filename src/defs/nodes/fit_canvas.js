import { Pin, EMPTY } from "../helpers.js";

export default {
  key: "fit_canvas",
      name: "Fit to Canvas",
    cat: "mod", group: "transform",
    ins: [Pin("paths")],
    outs: [Pin("paths")],
    params: [
    { key:"fixedScale", label:"Series scale %", type:"slider", min:1, max:500, step:1, def:100, showIf:p=>p.mode==="Fixed scale" },
      { key: "margin", label: "Margin mm", type: "slider", min: 0, max: 80, step: 1, def: 15 },
      { key: "mode", label: "Mode", type: "select", options: ["Fit (contain)", "Stretch (fill)", "Fit width", "Fit height", "Fixed scale"], def: "Fit (contain)" },
    ],
    compute(ins, p, ctx) {
      const src = ins[0] || EMPTY;
      if (!src.paths.length) return EMPTY;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const path of src.paths) for (const [x, y] of path.pts) {
        if (x < x0) x0 = x; if (y < y0) y0 = y;
        if (x > x1) x1 = x; if (y > y1) y1 = y;
      }
      if (!Number.isFinite(x0)) return EMPTY;
      const bw = x1 - x0, bh = y1 - y0;
      const aw = Math.max(1, ctx.W - 2 * p.margin), ah = Math.max(1, ctx.H - 2 * p.margin);
      const fx = bw ? aw / bw : bh ? ah / bh : 1;
      const fy = bh ? ah / bh : fx;
      let sx = Math.min(fx, fy), sy = sx;
      if (p.mode === "Stretch (fill)") { sx = fx; sy = fy; }
      else if (p.mode === "Fit width") sx = sy = fx;
      else if (p.mode === "Fit height") sx = sy = fy;
      else if (p.mode === "Fixed scale") sx = sy = (p.fixedScale || 100) / 100;
      ctx.report?.(`Scale ${sx.toFixed(3)} × ${sy.toFixed(3)} · overflow X ${Math.max(0,bw*sx-aw).toFixed(2)} Y ${Math.max(0,bh*sy-ah).toFixed(2)} mm`);
      const ox = (ctx.W - bw * sx) / 2, oy = (ctx.H - bh * sy) / 2;
      const paths = src.paths.map((path) => ({
        ...path,
        pts: path.pts.map(([x, y, ...tail]) => [ox + (x - x0) * sx, oy + (y - y0) * sy, ...tail]),
      }));
      return { paths };
    }
  
};
