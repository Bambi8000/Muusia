import { Pin } from "../helpers.js";

export default {
  key: "viiva",
    name: "Stroke", cat: "gen", group: "textimg", ins: [], outs: [Pin("style")],
    params: [
    { key: "dot", label: "Dot stroke mm", type: "slider", min: 0.01, max: 5, step: 0.01, def: 0.14, showIf: p => ["Dots", "Dash-dot"].includes(p.mode) },
      { key: "mode", label: "Type", type: "select", options: ["Solid", "Dashed", "Dots", "Dash-dot"], def: "Dashed" },
      { key: "dash", label: "Dash mm", type: "slider", min: 0.5, max: 30, step: 0.25, def: 4 },
      { key: "gap", label: "Gap mm", type: "slider", min: 0.3, max: 30, step: 0.25, def: 3 },
      { key: "vary", label: "Variation", type: "slider", min: 0, max: 1, step: 0.05, def: 0 },
      { key: "phase", label: "Phase mm", type: "slider", min: 0, max: 30, step: 0.5, def: 0 },
      { key: "seed", label: "Seed", type: "seed", def: 4 },
    ],
    compute(_ins, p, ctx) {
      if (p.mode !== "Solid") ctx?.report?.(p.mode + " · phase " + p.phase + " mm");
      return { kind: "style", mode: p.mode, dot: p.dot, dash: p.dash, gap: p.gap, vary: p.vary, phase: p.phase, seed: p.seed };
    },
  
};
