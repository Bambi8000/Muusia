import { clipPolylineToRect } from "../clip-rectangle.js";
import { series, marker } from "../science.js";
import { Pin, EMPTY, noise2, applyStyle } from "../helpers.js";

export default {
  key: "net",
      name: "Net",
    desc: "Suspend a net between specified percentages of the top edge, or take support positions from the first point of each incoming path. Check mesh flags local reversals of the displacement field.",
    cat: "gen", group: "structural",
    ins: [Pin("style", "Style"),Pin("paths","Pins")],
    outs: [Pin("paths")],
    params: [
      { key: "pattern", label: "Mesh type", type: "select", options: ["Diamond", "Square", "Triangle", "Hexagon"], def: "Diamond" },
      { key: "cell", label: "Cell size mm", type: "slider", min: 2, max: 60, step: 0.5, def: 14 },
      { key: "sag", label: "Sag mm (hanging)", type: "slider", min: 0, max: 60, step: 0.5, def: 12 },
      { key: "jit", label: "Irregularity", type: "slider", min: 0, max: 1, step: 0.05, def: 0.25 },
      { key: "margin", label: "Margin mm", type: "slider", min: 0, max: 60, step: 1, def: 12 },
      { key: "seed", label: "Seed", type: "seed", def: 109 },
      { key: "layer", label: "Pen", type: "pen", def: 0 },
      { key: "suspend", label: "Pin top edge", type: "check", def: false },
      { key: "pins", label: "Pins (%)", type: "text", def: "0 25 75 100", showIf: p => p.suspend },
      { key: "check", label: "Check mesh", type: "check", def: false },
    ],
    compute(ins, p, ctx) {
      const { W, H } = ctx;
      const L = Math.round(p.layer);
      const m = p.margin;
      const w = W - 2 * m, h = H - 2 * m;
      if (w < 5 || h < 5) return EMPTY;
      /* verkon roikkuminen + epasaannollisyys yhtenaisena kenttana:
         koko verkko painuu keskelta, solmut varisevat kohinalla */
      const pins=new Set([0,1]);
      if (p.suspend) {
        const supplied=ins[1]?.paths?.filter(q=>q.pts.length);
        const values=supplied?.length ? supplied.slice(0,128).map(q=>(q.pts[0][0]-m)/w)
          : series(p.pins,"Pins",0,100).map(v=>v/100);
        for (const u of values) if (u>0 && u<1) pins.add(u);
      }
      const stops=[...pins].sort((a,b)=>a-b);
      const topPins=stops.map(u=>m+u*w);
      const disp = (x, y) => {
        const u = (x - m) / w;
        const dy = p.sag * Math.sin(Math.PI * Math.max(0, Math.min(1, u))) * (0.25 + 0.75 * (y - m) / h);
        const jx = (noise2(x * 0.05, y * 0.05, p.seed) - 0.5) * p.jit * p.cell * 0.9;
        const jy = (noise2(x * 0.05 + 40, y * 0.05 + 40, p.seed + 3) - 0.5) * p.jit * p.cell * 0.9;
        if (p.suspend) {
          let lo=0, i=stops.length-1;
          while (i-lo>1) {
            const mid=(lo+i)>>1;
            if (stops[mid]<u) lo=mid; else i=mid;
          }
          const span=stops[i]-stops[i-1];
          const t=Math.max(0,Math.min(1,(u-stops[i-1])/span));
          const bow=4*t*(1-t)*Math.sqrt(span);
          const v=(y-m)/h;
          return [x+jx*v,y+p.sag*bow*(1-v)+jy*v];
        }
        return [x + jx, y + dy + jy];
      };
      const paths = [];
      const seg = (a, b) => {
        /* piirra saie hienojakoisena jotta sag/jitter taipuu sulavasti */
        const n = 6;
        const pts = [];
        for (let k = 0; k <= n; k++) {
          const t = k / n;
          pts.push(disp(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t));
        }
        paths.push({ pts, closed: false, layer: L });
      };
      const poly = (raw) => {
        /* jatkuva polyline solmupisteista, valit hienonnettuna */
        const pts = [];
        for (let i = 0; i < raw.length - 1; i++) {
          const a = raw[i], b = raw[i + 1];
          const n = p.suspend ? Math.max(4,Math.min(512,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/c)*4)) : 4;
          const sample=t=>disp(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);
          if (p.suspend && b[0]!==a[0]) {
            // Include the exact bounds of each span, even between mesh samples.
            const times=Array.from({length:n+1},(_,k)=>k/n);
            for (const x of topPins) {
              const t=(x-a[0])/(b[0]-a[0]);
              if (t>0 && t<1) times.push(t);
            }
            times.sort((u,v)=>u-v);
            for (let k=i===0?0:1;k<times.length;k++) {
              if (k && times[k]-times[k-1]<1e-8) continue;
              pts.push(sample(times[k]));
            }
          } else {
            for (let k=i===0?0:1;k<=n;k++) pts.push(sample(k/n));
          }
        }
        if (pts.length > 1) paths.push({ pts, closed: false, layer: L });
      };
      const c = Math.max(2,p.cell);
      if (p.pattern === "Square") {
        for (let y = m; y <= m + h + 0.01; y += c) poly([[m, y], [m + w, y]]);
        for (let x = m; x <= m + w + 0.01; x += c) poly([[x, m], [x, m + h]]);
      } else if (p.pattern === "Diamond") {
        /* diagonaalit molempiin suuntiin — kalastusverkko */
        for (let s = -h; s <= w + h; s += c) {
          poly([[m + s, m], [m + s + h, m + h]]);
          poly([[m + s, m], [m + s - h, m + h]]);
        }
      } else if (p.pattern === "Triangle") {
        for (let y = m; y <= m + h + 0.01; y += c) poly([[m, y], [m + w, y]]);
        for (let s = -h; s <= w + h; s += c) {
          poly([[m + s, m], [m + s + h, m + h]]);
          poly([[m + s, m], [m + s - h, m + h]]);
        }
      } else {
        /* Hexagon: hunajakenno siksak-riveina + pystylinkit -> ei tuplavetoja */
        const hw = c / 2, hh = (c * Math.sqrt(3)) / 2;
        let rowI = 0;
        for (let y = m; y <= m + h - hh * 0.5; y += hh, rowI++) {
          const off = rowI % 2 === 0 ? 0 : 0;
          /* siksak: /\/\/\ */
          const raw = [];
          let up = rowI % 2 === 0;
          for (let x = m; x <= m + w + 0.01; x += hw) {
            raw.push([x, up ? y : y + hh * 0.5]);
            up = !up;
          }
          poly(raw);
          /* pystylinkit siksakin alapisteista seuraavan rivin ylapisteisiin */
          let up2 = rowI % 2 === 0;
          for (let x = m; x <= m + w + 0.01; x += hw) {
            if (!up2 && y + hh * 0.5 + hh * 0.5 <= m + h) {
              seg([x, y + hh * 0.5], [x, y + hh]);
            }
            up2 = !up2;
          }
        }
      }
      /* rajaa marginaaliin: sag voi tyontaa alle — kevyt leikkaus */
      if (p.check) {
        let folds=0;
        for (const u of stops) marker(ctx,[m+u*w,m],1.6);
        for (let y=m;y<m+h;y+=c/2) for (let x=m;x<m+w;x+=c/2) {
          const a=disp(x,y), b=disp(x+c/2,y), d=disp(x,y+c/2);
          if ((b[0]-a[0])*(d[1]-a[1])<=(b[1]-a[1])*(d[0]-a[0])) {
            if (folds++<200) marker(ctx,a);
          }
        }
        ctx.report?.(folds+" local mesh reversals");
      }
      if (p.suspend) {
        const clipped=paths.flatMap(q=>clipPolylineToRect(q.pts,false,m,m,W-m,H-m).map(run=>({...run,layer:L})));
        return applyStyle({paths:clipped},ins[0]);
      }
      const paths2 = paths.map((path) => ({
        ...path,
        pts: path.pts.map(([x, y]) => [Math.max(m - 1, Math.min(m + w + 1, x)), Math.min(H - 2, y)]),
      }));
      return applyStyle({ paths: paths2 }, ins[0]);
    }
  
};
