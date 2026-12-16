import fs from "node:fs";
import assert from "node:assert/strict";
import { withParameterVisibility } from "../../src/defs/parameter-visibility.js";
import { motionValue } from "../../src/defs/motion.js";
import { EMPTY, PENS } from "../../src/defs/helpers.js";

export async function registerExamples(examples) {
  for (const lesson of examples) {
    for (const {type} of lesson.make(()=>({})).nodes) {
      if (!defs[type]) defs[type] = withParameterVisibility((await import("../../src/defs/nodes/"+type+".js")).default);
    }
  }
}
export const defs = {};

// Use the application's graph execution and SVG export for both the lesson
// thumbnails and the per-frame comparisons against actual browser downloads.
const app = fs.readFileSync(new URL("../../src/App.jsx", import.meta.url), "utf8");
const scope = (a,b) => {
  const start = app.indexOf(a), end = app.indexOf(b,start);
  assert.ok(start >= 0 && end > start);
  return app.slice(start,end);
};
const engine = scope("function defIns(node)", "/* ============================================================\n   G-CODE");
const evalLevel = Function("DEFS","EMPTY","SOLID_STYLE","motionValue",engine+";return evalLevel")(
  defs,EMPTY,{mode:"Solid"},motionValue);
export const svg = Function("PENS",scope("function toSVG(ps, ctx)", "/* --- DXF R12 export")+";return toSVG")(PENS);

export function patch(lesson, currentParams = def=>def.params) {
  const root = lesson.make(type => Object.fromEntries(currentParams(defs[type]).map(p=>[p.key,p.def])));
  return {app:"muusia",v:1,name:lesson.name,canvas:lesson.canvas,animation:{frames:lesson.frames},root};
}
export function frame(project,frameIdx) {
  const result = evalLevel(project.root,{...project.canvas,frameIdx,frameCount:project.animation.frames});
  assert.deepEqual(result.errors,{},project.name+" / "+frameIdx+" "+JSON.stringify(result.errors));
  return result.out[project.root.outputId][0];
}
export const samples = [0,6,12,18,23];
