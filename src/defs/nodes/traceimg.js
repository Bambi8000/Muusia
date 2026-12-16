import { traceContours } from "../image-contours.js";
import { Pin, applyStyle } from "../helpers.js";

export default {
  key: "traceimg",
    name: "Trace Image",
    cat: "gen",
    group: "textimg",
    hidden: true, /* merged into Image (Contours (trace) mode) in 2.51 — legacy alias, old patches keep loading unchanged */
    fileImage: true,
    ins: [Pin("style", "Style")],
    outs: [Pin("paths")],
    params: [
      { key: "file", label: "Image (PNG/JPG)", type: "file", def: "" },
      { key: "levels", label: "Threshold levels", type: "slider", min: 1, max: 6, step: 1, def: 3 },
      { key: "low", label: "Lowest threshold", type: "slider", min: 0.05, max: 0.9, step: 0.05, def: 0.25 },
      { key: "high", label: "Highest threshold", type: "slider", min: 0.1, max: 0.95, step: 0.05, def: 0.75 },
      { key: "cell", label: "Cell mm", type: "slider", min: 0.8, max: 6, step: 0.2, def: 1.6 },
      { key: "invert", label: "Invert", type: "check", def: false },
      { key: "minlen", label: "Min contour mm", type: "slider", min: 0, max: 30, step: 1, def: 5 },
      { key: "margin", label: "Margin mm", type: "slider", min: 0, max: 60, step: 1, def: 12 },
      { key: "layer", label: "Pen", type: "pen", def: 0 }
    ],
    compute(ins, p, ctx, node) {
      const img = node && node.data && node.data.img;
      if (!img) return applyStyle({ paths: [] }, ins[0]);
      return traceContours(img, ins, p, ctx, .5);
    }
  
};
