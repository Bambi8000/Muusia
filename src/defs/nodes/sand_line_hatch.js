import { Pin, mulberry32, noise2, applyStyle } from "../helpers.js";

export default {
  key: "sand_line_hatch",
    name: "Sand Line Hatch",
    cat: "gen",
    group: "geometric",
    desc: "Use short pen strokes to build a variable density hatch. Choose a grain length distribution and vary its spread. Check lifts estimates moves between strokes before routing.",
    ins: [Pin("style", "Style")],
    outs: [Pin("paths")],
    params: [
      { key: "seed", label: "Seed", type: "seed", def: 1337 },
      { key: "lines", label: "Line Count", type: "slider", min: 10, max: 200, step: 1, def: 80 },
      { key: "density", label: "Max Density", type: "slider", min: 0.1, max: 1.0, step: 0.05, def: 0.7 },
      { key: "freq", label: "Noise Frequency", type: "slider", min: 0.001, max: 0.05, step: 0.001, def: 0.015 },
      { key: "grain_len", label: "Grain Length (mm)", type: "slider", min: 0.5, max: 5.0, step: 0.1, def: 1.5 },
      { key: "margin", label: "Margin (mm)", type: "slider", min: 0, max: 60, step: 1, def: 10 },
      { key: "layer", label: "Pen Index", type: "pen", def: 0 },
    { key: "profile", label: "Grain distribution", type: "select", def: "Fixed", options: ["Fixed", "Uniform", "Short bias", "Long bias"] },
    { key: "variation", label: "Length variation %", type: "slider", def: 60, min: 0, max: 95, step: 1, showIf: p => p.profile!=="Fixed" },
    { key: "lifts", label: "Check lifts", type: "check", def: false },
    ],
    compute(ins, p, ctx) {
      const { W, H } = ctx;
      const m = Math.max(0, p.margin);
      if (W - 2 * m < 5 || H - 2 * m < 5) return applyStyle({ paths: [] }, ins[0]);
      const rng = mulberry32(p.seed * 997 + 11);
      const paths = [];
      const lengths=mulberry32(p.seed*541+41);
      const sample=()=>{
        if(!p.profile || p.profile==="Fixed") return grainSize;
        const u=lengths();
        const q=p.profile==="Short bias"?u*u:p.profile==="Long bias"?1-(1-u)*(1-u):u;
        return Math.max(.15,grainSize*(1+(2*q-1)*p.variation/100));
      };
      const L = Math.round(p.layer);
      const count = Math.round(p.lines);
      const grainSize = Math.max(0.2, p.grain_len);
      const dens = Math.max(0, Math.min(1, p.density));

      for (let i = 0; i < count; i++) {
        const y = m + ((H - 2 * m) * (i / (count - 1 || 1)));
        const lineSegs = [];
        let x = m;
        let runStart = null;
        while (x < W - m) {
          const noiseVal = noise2(x * p.freq, y * p.freq, p.seed);
          /* darkness = noise * density: density now scales ink amount correctly
             (the old rng()*density threshold was inverted: low density = MORE ink) */
          if (rng() < noiseVal * dens) {
            if (runStart === null) runStart = x;
            x = Math.min(x + sample(), W - m);
          } else {
            if (runStart !== null && x - runStart > 0.1) {
              lineSegs.push([[runStart, y], [x, y]]); /* runs are collinear: 2 pts suffice */
            }
            runStart = null;
            x += grainSize * (0.5 + rng() * 0.5);
          }
        }
        if (runStart !== null && x - runStart > 0.1) {
          lineSegs.push([[runStart, y], [Math.min(x, W - m), y]]);
        }
        /* serpentine: alternate line direction so the pen never shuttles back empty */
        if (i % 2 === 1) {
          lineSegs.reverse();
          for (const seg of lineSegs) seg.reverse();
        }
        for (const seg of lineSegs) paths.push({ pts: seg, closed: false, layer: L });
      }
      const result=applyStyle({paths},ins[0]);
      if(p.lifts) ctx.report?.(Math.max(0,result.paths.length-1)+" lifts between strokes before routing");
      return result;
    }
  
};
