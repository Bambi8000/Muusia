import { Pin, noise2 } from "../helpers.js";

export default {
  key: "vector_field", name: "Vector Field", cat: "gen", group: "organic",
  desc: "A sheet of directed strokes. Connect Vectors to Field on Fur, Hairs, Grid Hairs, Root Web, Mycelium Fill or Smoke. Each stroke runs from tail to tip. Turn Angle to steer the field, or animate Phase for one seamless revolution. The dashes can also be plotted on their own. Avoid reversing their direction before a Field input.",
  ins: [], outs: [Pin("paths", "Vectors")],
  params: [
    { key: "mode", label: "Field", type: "select", options: ["Wind","Vortex","Radial","Waves","Noise"], def: "Vortex" },
    { key: "angle", label: "Angle °", type: "slider", min: -180, max: 180, step: 1, def: 0 },
    { key: "phase", label: "Phase °", type: "slider", min: 0, max: 360, step: 1, def: 0 },
    { key: "cx", label: "Centre X %", type: "slider", min: 0, max: 100, step: 1, def: 50, showIf: p => ["Radial","Vortex"].includes(p.mode) },
    { key: "cy", label: "Centre Y %", type: "slider", min: 0, max: 100, step: 1, def: 50, showIf: p => ["Radial","Vortex"].includes(p.mode) },
    { key: "scale", label: "Wave size mm", type: "slider", min: 5, max: 250, step: 1, def: 65, showIf: p => ["Waves","Noise"].includes(p.mode) },
    { key: "spacing", label: "Vector spacing mm", type: "slider", min: 2, max: 12, step: 0.5, def: 8 },
    { key: "margin", label: "Margin mm", type: "slider", min: 0, max: 60, step: 1, def: 6 },
    { key: "seed", label: "Seed", type: "seed", def: 23, showIf: p => p.mode==="Noise" },
    { key: "layer", label: "Pen", type: "pen", def: 0 },
  ],
  compute(ins,p,ctx) {
    const {W,H} = ctx, w = W-2*p.margin, h = H-2*p.margin, paths = [];
    if (Math.min(w,h) < 1) return { paths };
    const step = Math.max(2,p.spacing,Math.sqrt(w*h / 12000),Math.max(w,h)/1000);
    if (step > p.spacing) ctx.report?.("Vector spacing increased to " + step.toFixed(2) + " mm for this canvas");
    const nx = Math.max(1,Math.floor(w/step)), ny = Math.max(1,Math.floor(h/step));
    const r = Math.min(step,w,h)*0.34;
    const phase = (p.phase % 360)*Math.PI/180, angle = p.angle*Math.PI/180;
    for (let j=0; j<ny; j++) for (let i=0; i<nx; i++) {
      const x = W/2+(i-(nx-1)/2)*step, y = H/2+(j-(ny-1)/2)*step;
      let a = angle;
      if (p.mode === "Waves") a += 1.15*Math.sin(2*Math.PI*(x+y*0.4)/p.scale+phase);
      else if (p.mode === "Noise") a += 4*Math.PI*noise2(x/p.scale+Math.cos(phase), y/p.scale+Math.sin(phase), p.seed);
      else {
        a += phase;
        if (p.mode !== "Wind") a += Math.atan2(y-H*p.cy/100,x-W*p.cx/100) + (p.mode==="Vortex" ? Math.PI/2 : 0);
      }
      const dx=r*Math.cos(a), dy=r*Math.sin(a);
      paths.push({ pts:[[x-dx,y-dy],[x+dx,y+dy]], closed:false, layer:Math.round(p.layer) });
    }
    return { paths };
  },
};
