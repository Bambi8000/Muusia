import { sideRuns } from "../deformation.js";
import { cycle, marker } from "../letterforms.js";
import { Pin, mulberry32, applyStyle, SFONT, fontStrokes } from "../helpers.js";

export default {
  /* Typewriter Rain — typewriter-art rain: a fixed character grid where each
     lane (column for Down, row for Right) carries seeded RUNS: one glyph
     repeated N cells on one pen, or a solid bar, or a slash ladder. Glyphs come
     from SFONT via fontStrokes. Optional Mask pin keeps cells inside closed
     shapes. Grid shared via this._grid (engine calls compute/overlay as def
     methods). */
  key: "typerain",
  name: "Typewriter Rain",
  cat: "gen",
  group: "textimg",
  desc: "Typewriter art as rain: the sheet becomes a fixed character grid (Size sets the cap height, Pitch X / Y the cell in cap-height units — a real machine sits near 1.2 × 1.7) and every column (Direction Down) or row (Right) is filled with seeded runs, each run one glyph from Glyphs repeated cell after cell on one pen, separated by at least Gap empty cells. Repeat a character in Glyphs to weight it; lowercase is typed as capitals, unknown characters are dropped. Bars turns a share of the runs into solid ruled lines through the cell centres, Slashes forces a share into / ladders — the diagonal stairs of the original. Density is the filled share of every lane, Run length and Run variation shape the runs (most short, a few long). Grid Strict keeps every run on the row pitch; Free lets each run slip a fraction of a cell like a platen that was never quite aligned. Double strike overtypes each glyph with a 0.15 mm shift, once or twice, for the heavy ribbon look. Pens used from First pen picks a seeded colour per run. Wire closed shapes into Mask and the rain falls only inside them. Cells are typed lane by lane, so a point-budget cut loses the far lanes first. Loop each lane at its own signed number of laps. The mask stays fixed while wrapped strokes split at the grid edge. Check seam marks the wrap edges and crowded rows.",
  ins: [Pin("paths", "Mask (optional)"), Pin("style", "Style")],
  outs: [Pin("paths")],
  params: [
    { key: "glyphs", label: "Glyphs", type: "text", def: "MY/T" },
    { key: "size", label: "Size mm (cap height)", type: "slider", min: 1.5, max: 12, step: 0.1, def: 3 },
    { key: "pitchX", label: "Pitch X (× size)", type: "slider", min: 1, max: 3, step: 0.05, def: 1.2 },
    { key: "pitchY", label: "Pitch Y (× size)", type: "slider", min: 1.1, max: 3, step: 0.05, def: 1.7 },
    { key: "direction", label: "Direction", type: "select", options: ["Down", "Right"], def: "Down" },
    { key: "density", label: "Density", type: "slider", min: 0, max: 1, step: 0.05, def: 0.45 },
    { key: "runLen", label: "Run length (cells)", type: "slider", min: 1, max: 30, step: 1, def: 8 },
    { key: "runVar", label: "Run variation", type: "slider", min: 0, max: 1, step: 0.05, def: 0.7 },
    { key: "bars", label: "Bars", type: "slider", min: 0, max: 1, step: 0.05, def: 0.25 },
    { key: "slashes", label: "Slashes", type: "slider", min: 0, max: 1, step: 0.05, def: 0.2 },
    { key: "grid", label: "Grid", type: "select", options: ["Strict", "Free"], def: "Strict" },
    { key: "gap", label: "Gap (cells)", type: "slider", min: 1, max: 6, step: 1, def: 2 },
    { key: "dbl", label: "Double strike", type: "slider", min: 0, max: 2, step: 1, def: 0 },
    { key: "pens", label: "Pens used", type: "slider", min: 1, max: 12, step: 1, def: 5 },
    { key: "pen0", label: "First pen", type: "pen", def: 0 },
    { key: "margin", label: "Margin mm", type: "slider", min: 0, max: 60, step: 1, def: 8 },
    { key: "seed", label: "Seed", type: "seed", def: 12 },
    { key: "fall", label: "Loop lanes", type: "check", def: false },
    { key: "rates", label: "Laps per lane", type: "text", def: "1 2 1 3", showIf: p => p.fall },
    { key: "phase", label: "Fall (°)", type: "slider", def: 0, min: 0, max: 360, step: 1, showIf: p => p.fall },
    { key: "check", label: "Check seam", type: "check", def: false, showIf: p => p.fall },
  ],

  _grid(p, ctx) {
    const W = (ctx && ctx.W) || 297, H = (ctx && ctx.H) || 210;
    const m = Math.max(0, Math.min(p.margin, Math.min(W, H) / 2 - 2));
    const size = Math.max(1, p.size);
    const cw = size * Math.max(1, p.pitchX), ch = size * Math.max(1.05, p.pitchY);
    const cols = Math.max(0, Math.floor((W - 2 * m) / cw)), rows = Math.max(0, Math.floor((H - 2 * m) / ch));
    /* centre the grid in the margin box */
    const ox = m + ((W - 2 * m) - cols * cw) / 2, oy = m + ((H - 2 * m) - rows * ch) / 2;
    const down = p.direction !== "Right";
    return { W, H, m, size, cw, ch, cols, rows, ox, oy, down, lanes: down ? cols : rows, along: down ? rows : cols };
  },

  overlay(p, ctx) {
    try {
      const G = this && this._grid ? this._grid(p, ctx) : null;
      if (!G) return [];
      const g = [{ kind: "rect", x: G.ox, y: G.oy, w: G.cols * G.cw, h: G.rows * G.ch }];
      const n = Math.min(200, G.lanes + 1);
      for (let i = 0; i <= n && i <= G.lanes; i++) {
        if (G.down) g.push({ kind: "poly", pts: [[G.ox + i * G.cw, G.oy], [G.ox + i * G.cw, G.oy + G.rows * G.ch]] });
        else g.push({ kind: "poly", pts: [[G.ox, G.oy + i * G.ch], [G.ox + G.cols * G.cw, G.oy + i * G.ch]] });
      }
      return g;
    } catch (e) { return []; }
  },

  compute(ins, p, ctx) {
    const G = this && this._grid ? this._grid(p, ctx) : null;
    if (!G || G.cols < 1 || G.rows < 1) return { paths: [] };
    const seed = (Math.round(p.seed) || 1) >>> 0;
    const paths = [];
    /* glyph set: capitals only, unknown dropped, empty -> M */
    let glyphs = "";
    for (const ch of String(p.glyphs == null ? "" : p.glyphs).toUpperCase()) if (SFONT[ch] && ch !== " ") glyphs += ch;
    if (!glyphs.length) glyphs = "M";
    const density = Math.max(0, Math.min(1, p.density));
    const runLen = Math.max(1, Math.round(p.runLen));
    const runVar = Math.max(0, Math.min(1, p.runVar));
    const bars = Math.max(0, Math.min(1, p.bars)), slashes = Math.max(0, Math.min(1, p.slashes));
    const gapMin = Math.max(1, Math.round(p.gap));
    const dbl = Math.max(0, Math.min(2, Math.round(p.dbl)));
    const pensN = Math.max(1, Math.min(12, Math.round(p.pens))), pen0 = Math.round(p.pen0);
    const free = p.grid === "Free";
    const BUDGET = 110000;
    let pts = 0;
    /* mask */
    const rings = [];
    if (ins && ins[0] && ins[0].paths) for (const pa of ins[0].paths) {
      if (pa && pa.closed && pa.pts && pa.pts.length >= 3 && pa.pts.every((q) => q && Number.isFinite(q[0]) && Number.isFinite(q[1]))) rings.push(pa.pts);
    }
    const inMask = (x, y) => {
      if (!rings.length) return true;
      let c = false;
      for (const ring of rings) {
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          const [xi, yi] = ring[i], [xj, yj] = ring[j];
          if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
        }
      }
      return c;
    };
    /* cell origin for (lane, k) */
    const cell = (lane, k) => G.down ? [G.ox + lane * G.cw, G.oy + k * G.ch] : [G.ox + k * G.cw, G.oy + lane * G.ch];
    const glyphCache = {};
    const glyph = (ch) => {
      if (!glyphCache[ch]) {
        const fs = fontStrokes(ch, G.size, 1);
        let x0 = Infinity, x1 = -Infinity;
        for (const st of fs.strokes) for (const [x] of st) { if (x < x0) x0 = x; if (x > x1) x1 = x; }
        glyphCache[ch] = { strokes: fs.strokes, x0: x0 === Infinity ? 0 : x0, inkW: x0 === Infinity ? 0 : x1 - x0 };
      }
      return glyphCache[ch];
    };
    const typeGlyph = (ch, cx, cy, pen) => {
      const fs = glyph(ch);
      /* centre the INK box in the cell (fontStrokes' width includes tracking) */
      const gx = cx + (G.cw - fs.inkW) / 2 - fs.x0, gy = cy + (G.ch - G.size) / 2;
      const shifts = dbl === 0 ? [0] : dbl === 1 ? [0, 0.15] : [0, 0.15, -0.15];
      for (const sh of shifts) for (const st of fs.strokes) {
        paths.push({ pts: st.map(([x, y]) => [x + gx + sh, y + gy]), closed: false, layer: pen });
        pts += st.length;
      }
    };
    if (density <= 0) return applyStyle({ paths }, ins && ins[1]);
    const rates = p.fall ? String(p.rates ?? "1").trim().replaceAll("−","-").split(/[\s,]+/).map(Number) : [0];
    if (rates.length>128 || rates.some(n=>!Number.isInteger(n) || Math.abs(n)>16) || (p.fall && !String(p.rates ?? "1").trim()))
      throw Error("Enter 1–128 whole lap counts between −16 and 16.");
    const axis=G.down ? 1 : 0, start=G.down ? G.oy : G.ox;
    const period=G.along*(G.down ? G.ch : G.cw);
    const translate=(path,d)=>({...path,pts:path.pts.map(([x,y])=>G.down ? [x,y+d] : [x+d,y])});
    // Split only at the two wrap edges. Never draw the return across the page.
    const wrap = (path,shift) => {
      const moved=translate(path,shift);
      if (moved.pts.every(pt=>pt[axis]>=start && pt[axis]<=start+period)) return [moved];
      const result=[];
      for (const n of [-2,-1,0,1]) {
        const copy=n ? translate(moved,n*period) : moved;
        if (copy.pts.every(pt=>pt[axis]<start) || copy.pts.every(pt=>pt[axis]>=start+period)) continue;
        if (copy.pts.every(pt=>pt[axis]>=start && pt[axis]<=start+period)) {
          result.push(copy);
          continue;
        }
        const above=sideRuns([copy],pt=>pt[axis]-start)[1];
        const clipped=sideRuns(above.paths,pt=>start+period-pt[axis])[1];
        // The centre of a cell may pass the mask on the other side of
        // the seam. Test each cut piece on its own side of the sheet.
        for (const piece of clipped.paths) {
          if (rings.length) {
            const a=piece.pts[0], b=piece.pts.at(-1);
            if (!inMask((a[0]+b[0])/2,(a[1]+b[1])/2)) continue;
          }
          result.push(piece);
        }
      }
      return result;
    };
    let crowded=0, splits=0;
    const extraMean = Math.max(0, (runLen * (1 - density)) / Math.max(density, 1e-6) - gapMin);
    for (let lane = 0; lane < G.lanes && pts < BUDGET; lane++) {
      const first=paths.length;
      const speed=rates[lane%rates.length];
      const shift=((cycle(p.phase)*speed%1+1)%1)*period;
      const intervals=[];
      const visible=(x,y)=>{
        if (!p.fall) return inMask(x,y);
        const pos=((G.down?y:x)-start+shift+period)%period+start;
        return G.down ? inMask(x,pos) : inMask(pos,y);
      };
      const rng = mulberry32(seed * 31 + lane * 7919 + 5);
      /* start with a partial gap so lanes don't all begin with a run */
      let k = Math.floor(rng() * (gapMin + extraMean + 1));
      while (k < G.along && pts < BUDGET) {
        const u = rng();
        const f = (1 - runVar) + runVar * (0.15 + 2 * u * u * u);
        const L = Math.max(1, Math.min(G.along - k, Math.round(runLen * f)));
        const kindU = rng();
        const kind = kindU < bars ? "bar" : kindU < bars + slashes ? "slash" : "glyph";
        const ch = kind === "slash" ? "/" : glyphs[Math.floor(rng() * glyphs.length)];
        const pen = ((pen0 + Math.floor(rng() * pensN)) % 12 + 12) % 12;
        const slip = free ? rng() * 0.5 : 0; /* fraction of a cell, along the lane */
        if (kind === "bar") {
          /* solid rule through the cell centres of the run; the mask can break it into stretches */
          let runStart = -1;
          for (let i = 0; i <= L; i++) {
            let inside = false;
            if (i < L) { const c = cell(lane, k + i); inside = visible(c[0] + G.cw / 2 + (G.down ? 0 : slip * G.cw), c[1] + G.ch / 2 + (G.down ? slip * G.ch : 0)); }
            if (inside && runStart < 0) runStart = i;
            if (!inside && runStart >= 0) {
              const a0 = cell(lane, k + runStart), a1 = cell(lane, k + i - 1);
              const A = G.down ? [a0[0] + G.cw / 2, a0[1] + slip * G.ch] : [a0[0] + slip * G.cw, a0[1] + G.ch / 2];
              const B = G.down ? [a1[0] + G.cw / 2, a1[1] + G.ch + slip * G.ch] : [a1[0] + G.cw + slip * G.cw, a1[1] + G.ch / 2];
              paths.push({ pts: [A, B], closed: false, layer: pen });
              pts += 2;
              runStart = -1;
            }
          }
        } else {
          for (let i = 0; i < L && pts < BUDGET; i++) {
            const c = cell(lane, k + i);
            const cx = c[0] + (G.down ? 0 : slip * G.cw), cy = c[1] + (G.down ? slip * G.ch : 0);
            if (!visible(cx + G.cw / 2, cy + G.ch / 2)) continue;
            const index=paths.length;
            typeGlyph(ch, cx, cy, pen);
            if (p.fall && p.check && paths.length>index) {
              let a=Infinity,b=-Infinity;
              for (let j=index;j<paths.length;j++) for (const pt of paths[j].pts) {
                a=Math.min(a,pt[axis]); b=Math.max(b,pt[axis]);
              }
              intervals.push([a,b]);
            }
          }
        }
        k += L;
        const extra = extraMean > 0 ? Math.floor(-Math.log(1 - Math.min(0.999999, rng())) * extraMean) : 0;
        k += gapMin + extra;
      }
      if (!p.fall) continue;
      const original=paths.splice(first);
      for (const path of original) {
        const runs=wrap(path,shift);
        splits+=Math.max(0,runs.length-1);
        for (const run of runs) paths.push(run);
      }
      if (p.check && intervals.length>1) {
        for (let j=0;j<intervals.length;j++) {
          const prev=intervals.at(j-1)[1]-(j===0 ? period : 0);
          const gap=intervals[j][0]-prev;
          if (gap>=.35) continue;
          const pos=start+((prev+gap/2-start+shift+period)%period);
          const [x,y]=cell(lane,0);
          marker(ctx,G.down ? [x+G.cw/2,pos] : [pos,y+G.ch/2]);
          crowded++;
        }
      }
    }
    if (p.fall && p.check) {
      for (const e of [start,start+period]) ctx.guide?.(G.down
        ? [[G.ox,e],[G.W-G.ox,e]] : [[e,G.oy],[e,G.H-G.oy]]);
      ctx.report?.("0° = 360° · "+splits+" split strokes · "+crowded+" row gaps below 0.35 mm");
    }
    return applyStyle({ paths }, ins && ins[1]);
  },
};
