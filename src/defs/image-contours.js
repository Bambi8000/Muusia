import { pathLength, applyStyle } from "./helpers.js";

// Legacy patches permit a finer grid than the Image panel. Keep both floors.
export function traceContours(img, ins, p, ctx, minCell) {
  const { W, H } = ctx;
  const m = Math.max(0, p.margin);
  const boxW = W - 2 * m,
    boxH = H - 2 * m;
  if (boxW < 10 || boxH < 10) return applyStyle({ paths: [] }, ins[0]);
  const sc = Math.min(boxW / img.w, boxH / img.h);
  const iw = img.w * sc,
    ih = img.h * sc;
  const ox = (W - iw) / 2,
    oy = (H - ih) / 2;
  const darkAt = (x, y) => {
    const u = (x - ox) / sc - 0.5,
      v = (y - oy) / sc - 0.5;
    const iu = Math.floor(u),
      iv = Math.floor(v);
    const s = (a, b) => (a < 0 || b < 0 || a >= img.w || b >= img.h ? 0 : img.g[b * img.w + a]);
    const fu = u - iu,
      fv = v - iv;
    let d =
      s(iu, iv) * (1 - fu) * (1 - fv) +
      s(iu + 1, iv) * fu * (1 - fv) +
      s(iu, iv + 1) * (1 - fu) * fv +
      s(iu + 1, iv + 1) * fu * fv;
    return p.invert ? 1 - d : d;
  };
  const cell = Math.max(minCell, p.cell);
  const cols = Math.max(2, Math.round(iw / cell) + 1);
  const rows = Math.max(2, Math.round(ih / cell) + 1);
  const gx = (c) => ox + (c / (cols - 1)) * iw;
  const gy = (r) => oy + (r / (rows - 1)) * ih;
  const F = new Float64Array(cols * rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) F[r * cols + c] = darkAt(gx(c), gy(r));
  const NL = Math.max(1, Math.min(8, Math.round(p.levels)));
  const lo = Math.min(p.low, p.high),
    hi = Math.max(p.low, p.high);
  const segs = [];
  const interp = (a, b, lvl) => (Math.abs(b - a) < 1e-12 ? 0.5 : (lvl - a) / (b - a));
  for (let li = 0; li < NL; li++) {
    const lvl = NL === 1 ? (lo + hi) / 2 : lo + (li / (NL - 1)) * (hi - lo);
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const tl = F[r * cols + c],
          tr = F[r * cols + c + 1];
        const bl = F[(r + 1) * cols + c],
          br = F[(r + 1) * cols + c + 1];
        let idx = 0;
        if (tl > lvl) idx |= 8;
        if (tr > lvl) idx |= 4;
        if (br > lvl) idx |= 2;
        if (bl > lvl) idx |= 1;
        if (idx === 0 || idx === 15) continue;
        const xL = gx(c),
          xR = gx(c + 1),
          yT = gy(r),
          yB = gy(r + 1);
        const eT = () => [xL + interp(tl, tr, lvl) * (xR - xL), yT];
        const eB = () => [xL + interp(bl, br, lvl) * (xR - xL), yB];
        const eL = () => [xL, yT + interp(tl, bl, lvl) * (yB - yT)];
        const eR = () => [xR, yT + interp(tr, br, lvl) * (yB - yT)];
        const S = (A, B) => segs.push([A, B]);
        switch (idx) {
          case 1:
            S(eL(), eB());
            break;
          case 2:
            S(eB(), eR());
            break;
          case 3:
            S(eL(), eR());
            break;
          case 4:
            S(eT(), eR());
            break;
          case 5:
            S(eL(), eT());
            S(eB(), eR());
            break;
          case 6:
            S(eT(), eB());
            break;
          case 7:
            S(eL(), eT());
            break;
          case 8:
            S(eL(), eT());
            break;
          case 9:
            S(eT(), eB());
            break;
          case 10:
            S(eL(), eB());
            S(eT(), eR());
            break;
          case 11:
            S(eT(), eR());
            break;
          case 12:
            S(eL(), eR());
            break;
          case 13:
            S(eB(), eR());
            break;
          case 14:
            S(eL(), eB());
            break;
        }
      }
    }
  }
  const q = (v) => Math.round(v * 100) / 100;
  const kk = (pt) => q(pt[0]) + "," + q(pt[1]);
  const map = new Map();
  const items = segs.map((s) => ({ a: s[0], b: s[1], used: false }));
  const push = (k, ref) => {
    let a = map.get(k);
    if (!a) {
      a = [];
      map.set(k, a);
    }
    a.push(ref);
  };
  items.forEach((s, i) => {
    push(kk(s.a), { i, end: "a" });
    push(kk(s.b), { i, end: "b" });
  });
  const paths = [];
  const L = Math.round(p.layer);
  for (let i = 0; i < items.length; i++) {
    if (items[i].used) continue;
    items[i].used = true;
    const chain = [items[i].a, items[i].b];
    let grow = true;
    while (grow) {
      grow = false;
      for (const ref of map.get(kk(chain[chain.length - 1])) || []) {
        const s = items[ref.i];
        if (s.used) continue;
        chain.push(ref.end === "a" ? s.b : s.a);
        s.used = true;
        grow = true;
        break;
      }
    }
    grow = true;
    while (grow) {
      grow = false;
      for (const ref of map.get(kk(chain[0])) || []) {
        const s = items[ref.i];
        if (s.used) continue;
        chain.unshift(ref.end === "a" ? s.b : s.a);
        s.used = true;
        grow = true;
        break;
      }
    }
    if (chain.length < 3) continue;
    if (p.minlen > 0 && pathLength(chain, false) < p.minlen) continue;
    const closed =
      Math.hypot(chain[0][0] - chain[chain.length - 1][0], chain[0][1] - chain[chain.length - 1][1]) < cell * 1.5;
    if (closed) chain.pop();
    if (chain.length > 2) paths.push({ pts: chain, closed, layer: L });
  }
  return applyStyle({ paths }, ins[0]);
}
