import { clipPolylineToRect } from "../clip-rectangle.js";
import { radians, series, marker } from "../science.js";
import { Pin, mulberry32, applyStyle } from "../helpers.js";

export default {
  key: "asteroids",
    name: "Asteroids", desc: "Spin each rock by a signed number of turns. Drift carries the field across the sheet and splits each crossing outline at the margins.",
    cat: "gen", group: "space",
    ins: [Pin("style", "Style")], outs: [Pin("paths")],
    params: [
      { key: "count", label: "Asteroids", type: "slider", min: 1, max: 40, step: 1, def: 10 },
      { key: "size", label: "Size mm", type: "slider", min: 5, max: 90, step: 1, def: 28 },
      { key: "sizeVar", label: "Size variation", type: "slider", min: 0, max: 1, step: 0.05, def: 0.55 },
      { key: "verts", label: "Vertices", type: "slider", min: 6, max: 16, step: 1, def: 10 },
      { key: "jag", label: "Jaggedness", type: "slider", min: 0, max: 0.8, step: 0.05, def: 0.4 },
      { key: "ship", label: "Player ship", type: "check", def: true },
      { key: "bullets", label: "Bullets", type: "slider", min: 0, max: 12, step: 1, def: 4 },
      { key: "margin", label: "Margin mm", type: "slider", min: 0, max: 60, step: 1, def: 12 },
      { key: "seed", label: "Seed", type: "seed", def: 175 },
      { key: "layer", label: "Pen", type: "pen", def: 0 },
      { key: "motion", label: "Move rocks", type: "check", def: false },
      { key: "rates", label: "Turns per rock", type: "text", def: "1 -1 2 0", showIf: p => p.motion },
      { key: "phase", label: "Orbit (°)", type: "slider", def: 0, min: 0, max: 360, step: 1, showIf: p => p.motion },
      { key: "drift", label: "Drift", type: "select", def: "Across", options: ["Across", "Down", "None"], showIf: p => p.motion },
      { key: "check", label: "Show crossings", type: "check", def: false, showIf: p => p.motion },
    ],
    compute(ins, p, ctx) {
      const { W, H } = ctx;
      const L = Math.round(p.layer);
      const m = p.margin;
      const rng = mulberry32(p.seed * 8747 + 83);
      const paths = [];
      /* klassinen vektoriasteroidi: epasaannollinen monikulmio jossa sisaan/ulos-piikkeja */
      const rates=p.motion ? series(p.rates,"Turns",-16,16) : [0];
      if (rates.some(v=>!Number.isInteger(v))) throw Error("Use whole turns per rock.");
      const turn=p.motion ? radians(p.phase) : 0;
      const w=W-2*m,h=H-2*m;
      if (p.motion && (w<=0 || h<=0)) return {paths:[]};
      let crossings=0;
      const oneRock = (cx, cy, sz, sd, index) => {
        if (p.motion && p.drift==="Across") cx=m+(cx-m+w*turn/(2*Math.PI)+w)%w;
        if (p.motion && p.drift==="Down") cy=m+(cy-m+h*turn/(2*Math.PI)+h)%h;
        const rr = mulberry32(sd);
        const nV = Math.round(p.verts);
        const pts = [];
        for (let i = 0; i < nV; i++) {
          const a = (i / nV) * Math.PI * 2 + turn*rates[index%rates.length];
          /* piikit: osa pisteista sisaan, osa ulos -> Asteroids-siluetti */
          const spike = rr() < 0.4 ? 1 - p.jag : 1 + p.jag * 0.5;
          const r = sz * 0.5 * spike;
          pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
        }
        if (!p.motion) { paths.push({ pts, closed: true, layer: L }); return; }
        const xOffsets=[0],yOffsets=[0];
        if (pts.some(q=>q[0]<m)) xOffsets.push(w);
        if (pts.some(q=>q[0]>W-m)) xOffsets.push(-w);
        if (pts.some(q=>q[1]<m)) yOffsets.push(h);
        if (pts.some(q=>q[1]>H-m)) yOffsets.push(-h);
        if (xOffsets.length+yOffsets.length>2) {
          crossings++;
          if (p.check) marker(ctx,[cx,cy],2);
        }
        for (const dx of xOffsets) for (const dy of yOffsets) {
          const shifted=pts.map(([x,y])=>[x+dx,y+dy]);
          for (const arc of clipPolylineToRect(shifted,true,m,m,W-m,H-m)) paths.push({...arc,layer:L});
        }
      };
      const n = Math.round(p.count);
      const placed = [];
      let guard = 0;
      for (let i = 0; i < n && guard < n * 40; ) {
        guard++;
        const sz = p.size * (1 - p.sizeVar * rng());
        const cx = m + sz / 2 + rng() * (W - 2 * m - sz);
        const cy = m + sz / 2 + rng() * (H - 2 * m - sz);
        let ok = true;
        for (const [px, py, ps] of placed) if (Math.hypot(cx - px, cy - py) < (sz + ps) * 0.5) { ok = false; break; }
        if (!ok) continue;
        placed.push([cx, cy, sz]);
        oneRock(cx, cy, sz, p.seed + i * 37,i);
        i++;
      }
      /* alus: klassinen kolmio + peräliekki-viiri */
      if (p.motion && p.check) ctx.report?.(crossings+" rocks cross the margins");
      if (p.ship) {
        const sx = W / 2, sy = H * 0.7, ss = p.size * 0.6;
        const dir = -Math.PI / 2 + (rng() - 0.5) * 0.6;
        const tip = [sx + Math.cos(dir) * ss, sy + Math.sin(dir) * ss];
        const l = [sx + Math.cos(dir + 2.4) * ss * 0.8, sy + Math.sin(dir + 2.4) * ss * 0.8];
        const r = [sx + Math.cos(dir - 2.4) * ss * 0.8, sy + Math.sin(dir - 2.4) * ss * 0.8];
        const bl = [sx + Math.cos(dir + Math.PI) * ss * 0.35, sy + Math.sin(dir + Math.PI) * ss * 0.35];
        paths.push({ pts: [tip, l, bl, r, tip], closed: true, layer: L });
      }
      /* ammukset: pienet viivanpätkät */
      for (let b = 0; b < Math.round(p.bullets); b++) {
        const bx = m + rng() * (W - 2 * m), by = m + rng() * (H - 2 * m);
        const a = rng() * Math.PI * 2;
        paths.push({ pts: [[bx, by], [bx + Math.cos(a) * 2, by + Math.sin(a) * 2]], closed: false, layer: L });
      }
      return applyStyle({ paths }, ins[0]);
    },
  
};
