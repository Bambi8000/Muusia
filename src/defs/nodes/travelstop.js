import { Pin, EMPTY, pathLength } from "../helpers.js";

export default {
  key: "travelstop",
    name: "Travel Stop", cat: "mod", group: "penout",
    ins: [Pin("paths")], outs: [Pin("paths")],
    params: [
    { key: "split", label: "Split long strokes", type: "check", def: false },
      { key: "every", label: "Distance mm", type: "slider", min: 100, max: 8000, step: 50, def: 2000 },
      { key: "mode", label: "Action", type: "select", options: ["Pause (M0)", "Pen change"], def: "Pause (M0)" },
      { key: "msg", label: "Message", type: "text", def: "Advance chalk / refill" },
    ],
    compute(ins, p, ctx) {
      const src = ins[0] || EMPTY;
      if (src.paths.some(pa=>pa.__service)) ctx?.report?.("Replacing the previous distance interval.");
      const rule = { every: Math.max(100, Number(p.every) || 2000), split: !!p.split, mode: p.mode, msg: p.msg };
      const longest = src.paths.reduce((max, pa) => Math.max(max, pathLength(pa.pts, pa.closed)), 0);
      ctx?.report?.("Longest stroke " + longest.toFixed(1) + " mm" +
        (!rule.split && longest > rule.every ? " · exceeds interval, enable Split long strokes" : ""));
      return { ...src, paths: src.paths.map(pa => ({ ...pa, __service: rule })) };
    },
};
