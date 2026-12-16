import { clipPaths } from "../../preview-crop.js";
import { Pin, EMPTY } from "../helpers.js";

export default {
  key: "crop",
      name: "Crop",
    cat: "mod", group: "cutsplit",
    ins: [Pin("paths")],
    outs: [Pin("paths", "Kept"), Pin("paths", "Removed")],
    params: [
      { key: "x", label: "X mm", type: "slider", min: -100, max: 400, step: 1, def: 40 },
      { key: "y", label: "Y mm", type: "slider", min: -100, max: 400, step: 1, def: 30 },
      { key: "w", label: "Width mm", type: "slider", min: 0.01, max: 400, step: 0.01, def: 220 },
      { key: "h", label: "Height mm", type: "slider", min: 0.01, max: 400, step: 0.01, def: 140 },
      { key: "keep", label: "Keep", type: "select", options: ["Inside", "Outside"], def: "Inside" },
    ],
    overlay(p) {
      return [{ kind: "rect", x: p.x, y: p.y, w: p.w, h: p.h }];
    },
    compute(ins, p, ctx) {
      const src = ins[0] || EMPTY;
      const outside = p.keep === "Outside";
      const outputs = [clipPaths(src, p, outside), clipPaths(src, p, !outside)];
      let narrow = 0;
      for (const path of outputs[0].paths) if (!path.closed && path.pts.length === 2) {
        const [a,b]=path.pts;
        if (Math.hypot(b[0]-a[0],b[1]-a[1])<1) { narrow++; ctx?.guide?.([a,b]); }
      }
      if (narrow) ctx?.report?.(narrow + " retained fragments under 1 mm");
      return outputs;
    }
};
