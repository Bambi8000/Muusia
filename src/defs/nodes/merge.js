import { Pin, EMPTY, PENS } from "../helpers.js";

export default {
  key: "merge",
    name: "Merge", cat: "duo",
    ins: (node) => Array.from({ length: Math.max(2, Math.min(6, Math.round(node?.params?.count ?? 2) || 2)) }, (_, i) => Pin("paths", String(i + 1))),
    outs: [Pin("paths")],
    params: [
    { key: "weave", label: "Interleave paths", type: "check", def: false },
      { key: "count", label: "Inputs", type: "slider", min: 2, max: 6, step: 1, def: 2 },
      { key: "penPer", label: "Pen change per input", type: "check", def: false },
    ],
    compute(ins, p, ctx) {
      const paths = [];
      const receiptLayers = [], thermalText = [];
      const branches = Array.from({length: Math.max(2, Math.min(6, Math.round(p.count) || 2))}, (_, i) => {
        const src = ins[i] || EMPTY;
        if (src.receiptText) receiptLayers.push(...(src.receiptText.layers || [src.receiptText]));
        if (Array.isArray(src.thermalText)) thermalText.push(...src.thermalText);
        const branch = src.paths || [];
        const pens = [...new Set(branch.map(pa => (p.penPer ? i : pa.layer) + 1))];
        ctx?.report?.((i+1) + " → " + (branch.length ? "pens " + pens.join(", ") : "empty"));
        return p.penPer ? branch.map(pa => ({ ...pa, layer:i % PENS.length })) : branch;
      });
      if (p.weave) {
        const max = Math.max(...branches.map(b => b.length));
        for (let i = 0; i < max; i++) for (const b of branches) if (b[i]) paths.push(b[i]);
      } else for (const b of branches) for (const path of b) paths.push(path);
      return { paths, ...(receiptLayers.length ? { receiptText: receiptLayers.length === 1 ? receiptLayers[0] : { layers: receiptLayers } } : {}),
        ...(thermalText.length ? { thermalText } : {}) };
    },
  
};
