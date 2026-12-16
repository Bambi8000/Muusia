import { clipPaths, lerpPoint } from "../../preview-crop.js";
import { Pin, EMPTY, resample } from "../helpers.js";

// Match the sampled geometry of pre-P1 artwork, including its point spacing.
function sampledCrop(src, p) {
  const insideRect = ([x, y]) =>
    x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h;
  const want = (pt) => (p.keep === "Inside" ? insideRect(pt) : !insideRect(pt));
  /* rajanylityksen tarkennus bisektiolla (a haluttu, b ei) */
  const cross = (a, b) => {
    let lo = a, hi = b;
    for (let i = 0; i < 10; i++) {
      const mid = lerpPoint(lo, hi, .5);
      if (want(mid)) lo = mid; else hi = mid;
    }
    return lerpPoint(lo, hi, .5);
  };
  const paths = [];
  for (const path of src.paths) {
    const pts = resample(path.pts, path.closed, 0.8);
    const seq = path.closed && pts.length > 1 ? [...pts, pts[0]] : pts;
    let run = [];
    const flush = () => {
      if (run.length > 1) paths.push({ ...path, pts: run, closed: false, layer: path.layer });
      run = [];
    };
    for (let i = 0; i < seq.length; i++) {
      const cur = seq[i];
      const inW = want(cur);
      if (inW) {
        if (run.length === 0 && i > 0 && !want(seq[i - 1])) run.push(cross(cur, seq[i - 1]));
        run.push(cur);
      } else {
        if (run.length > 0) {
          run.push(cross(seq[i - 1], cur));
          flush();
        }
      }
    }
    /* kokonaan sisalla pysynyt suljettu polku sailyy suljettuna */
    if (path.closed && run.length === seq.length) {
      run.pop();
      paths.push({ ...path, pts: run, closed: true, layer: path.layer });
    } else flush();
  }
  return { paths };
}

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
      { key: "sampling", label: "Clipping", type: "select", options: ["Exact", "Sampled (legacy)"], def: "Exact" },
      { key: "keep", label: "Keep", type: "select", options: ["Inside", "Outside"], def: "Inside" },
    ],
    overlay(p) {
      return [{ kind: "rect", x: p.x, y: p.y, w: p.w, h: p.h }];
    },
    compute(ins, p, ctx) {
      const src = ins[0] || EMPTY;
      const outside = p.keep === "Outside";
      const outputs = p.sampling === "Sampled (legacy)"
        ? [sampledCrop(src, p), sampledCrop(src, { ...p, keep: outside ? "Inside" : "Outside" })]
        : [clipPaths(src, p, outside), clipPaths(src, p, !outside)];
      let narrow = 0;
      for (const path of outputs[0].paths) if (!path.closed && path.pts.length === 2) {
        const [a,b]=path.pts;
        if (Math.hypot(b[0]-a[0],b[1]-a[1])<1) { narrow++; ctx?.guide?.([a,b]); }
      }
      if (narrow) ctx?.report?.(narrow + " retained fragments under 1 mm");
      return outputs;
    }
};
