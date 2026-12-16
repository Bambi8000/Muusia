import { Pin, EMPTY } from "../helpers.js";

export default {
  key: "magnet",
    name: "Magnet", cat: "mod", group: "deform", ins: [Pin("paths"), Pin("paths","Pole 2")], outs: [Pin("paths")],
    desc: "Push points away with positive strength or attract them with negative values. Enable the second pole or wire a drawing to Pole 2 to set it at the first point. Neutral guides show near-cancellation inside the shared field.",
  params: [
      { key: "px", label: "Point X mm", type: "slider", min: 0, max: 400, step: 1, def: 150 },
      { key: "py", label: "Point Y mm", type: "slider", min: 0, max: 400, step: 1, def: 100 },
      { key: "radius", label: "Radius mm", type: "slider", min: 5, max: 250, step: 1, def: 70 },
      { key: "strength", label: "Strength mm (− attract)", type: "slider", min: -40, max: 40, step: 0.5, def: 12 },
      { key: "falloff", label: "Falloff", type: "select", options: ["Linear", "Smooth"], def: "Smooth" },
      { key: "second", label: "Second pole", type: "check", def: false },
      { key: "x2", label: "Pole 2 X mm", type: "slider", min: 0, max: 400, step: 1, def: 190, showIf: p => p.second },
      { key: "y2", label: "Pole 2 Y mm", type: "slider", min: 0, max: 400, step: 1, def: 100, showIf: p => p.second },
      { key: "power", label: "Pole 2 strength mm", type: "slider", min: -40, max: 40, step: 0.5, def: 12 },
      { key: "neutral", label: "Show neutral samples", type: "check", def: false },
    ],
    overlay(p) {
      return [{ kind: "circle", cx: p.px, cy: p.py, r: p.radius }, { kind: "point", x: p.px, y: p.py }];
    },
    compute(ins, p, ctx = {}) {
      const src = ins[0] || EMPTY;
      const anchor=ins[1]?.paths?.find(line=>line.pts.length)?.pts[0];
      const other=anchor || (p.second ? [p.x2,p.y2] : null);
      const force=(x,y,cx,cy,power)=>{
        const dx=x-cx, dy=y-cy, d=Math.hypot(dx,dy);
        if (d>=p.radius || d<0.001) return [0,0];
        let t=1-d/p.radius;
        if(p.falloff==="Smooth") t=t*t*(3-2*t);
        const f=power*t;
        return [dx/d*f,dy/d*f];
      };
      if (other) {
        const [u,v]=other;
        ctx.guide?.([[u-2,v],[u+2,v]]);
        ctx.guide?.([[u,v-2],[u,v+2]]);
        if (p.neutral) {
          const step=p.radius/20;
          for(let i=-20;i<=20;i++) for(let j=-20;j<=20;j++) {
            const x=(p.px+u)/2+i*step, y=(p.py+v)/2+j*step;
            const a=force(x,y,p.px,p.py,p.strength), b=force(x,y,u,v,p.power);
            const size=Math.hypot(...a)+Math.hypot(...b);
            if(size>0.1 && Math.hypot(a[0]+b[0],a[1]+b[1]) < size*0.12)
              ctx.guide?.([[x-step/3,y],[x+step/3,y]]);
          }
        }
      }
      let nearest=Infinity;
      const paths=src.paths.map(path=>({...path,pts:path.pts.map(([x,y,...rest])=>{
        const a=force(x,y,p.px,p.py,p.strength);
        const b=other ? force(x,y,other[0],other[1],p.power) : [0,0];
        const X=x+a[0]+b[0], Y=y+a[1]+b[1];
        if (other) nearest=Math.min(nearest,Math.hypot(X-p.px,Y-p.py),Math.hypot(X-other[0],Y-other[1]));
        return [X,Y,...rest];
      })}));
      if (Number.isFinite(nearest)) ctx.report?.("Closest point to either pole · "+nearest.toFixed(2)+" mm");
      return { paths };
    },
  
};
