import { comb, fieldMix } from "../organic-field.js";
import { Pin, EMPTY, mulberry32, resample } from "../helpers.js";

export default {
  key: "fur",
    name: "Fur", cat: "dec", ins: [Pin("paths"), Pin("paths", "Field")], outs: [Pin("paths")],
    desc: "Grow hairs from either side of a source stroke. Brush bends each tip along the host. Soft tip delays the bend. Supply a Vector Field or a drawn guide to comb the tips.",
    params: [
      { key: "spacing", label: "Spacing mm", type: "slider", min: 0.5, max: 20, step: 0.25, def: 3 },
      { key: "length", label: "Length mm", type: "slider", min: 0.5, max: 30, step: 0.25, def: 5 },
      { key: "lenJit", label: "Length jitter", type: "slider", min: 0, max: 1, step: 0.05, def: 0.5 },
      { key: "angJit", label: "Angle jitter °", type: "slider", min: 0, max: 80, step: 1, def: 25 },
      { key: "side", label: "Side", type: "select", options: ["Both (alternate)", "Both (random)", "Left", "Right"], def: "Left" },
      { key: "host", label: "Include host path", type: "check", def: true },
      { key: "seed", label: "Seed", type: "seed", def: 43 },
      { key: "layer", label: "Hair pen", type: "pen", def: 0 },
      { key: "keepCol", label: "Use path pen", type: "check", def: true },
      fieldMix(),
      { key: "brush", label: "Brush °", type: "slider", min: -135, max: 135, step: 1, def: 0 },
      { key: "tip", label: "Soft tip %", type: "slider", min: 0, max: 100, step: 1, def: 55 },
    ],
    compute(ins, p, ctx = {}) {
      const steer = comb(ins[1], p, ctx);
      const src = ins[0] || EMPTY;
      const paths = [];
      let points = 0;
      src.paths.forEach((path, pi) => {
        if (p.host) paths.push(path);
        const rng = mulberry32(p.seed * 883 + pi * 127 + 5);
        const pts = resample(path.pts, path.closed, Math.max(0.4, p.spacing));
        let alt = false;
        pts.forEach((pt, i) => {
          const nI = Math.min(i + 1, pts.length - 1), pI = Math.max(i - 1, 0);
          const tx = pts[nI][0] - pts[pI][0], ty = pts[nI][1] - pts[pI][1];
          let s;
          if (p.side === "Left") s = 1;
          else if (p.side === "Right") s = -1;
          else if (p.side === "Both (alternate)") { s = alt ? 1 : -1; alt = !alt; }
          else s = rng() > 0.5 ? 1 : -1;
          const baseA = Math.atan2(tx, -ty) + (s < 0 ? Math.PI : 0); /* normaalin suunta */
          const a = baseA + ((rng() - 0.5) * 2 * p.angJit * Math.PI) / 180;
          const len = Math.max(0.2, p.length * (1 - p.lenJit * rng()));
          const hair = [[pt[0],pt[1]]];
          if (steer || p.brush) {
            const target = a - s * (p.brush || 0) * Math.PI / 180;
            const end = steer ? steer(pt[0], pt[1], target) : target;
            const n = Math.min(12, Math.max(2, Math.ceil(len / 0.9)));
            for (let j = 0; j < n; j++) {
              const t = (j + 0.5) / n;
              const heading = a + (end-a) * Math.pow(t, 0.3 + 0.025 * p.tip);
              hair.push([hair[j][0]+Math.cos(heading)*len/n, hair[j][1]+Math.sin(heading)*len/n]);
            }
          } else hair.push([pt[0] + Math.cos(a) * len, pt[1] + Math.sin(a) * len]);
          points += hair.length;
          if ((steer || p.brush) && points > 160000)
            throw Error("Fur exceeds 160,000 hair points. Increase spacing or reduce length.");
          paths.push({
            pts: hair,
            closed: false,
            layer: p.keepCol ? path.layer : Math.round(p.layer),
          });
        });
      });
      if (p.brush || steer) ctx.report?.((paths.length - (p.host ? src.paths.length : 0)) + " hairs on " + src.paths.length + " paths");
      return { paths };
    },
  
};
