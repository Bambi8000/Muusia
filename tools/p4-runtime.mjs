import fs from "node:fs";
import { parseAst } from "rolldown/parseAst";
import { definitions as defs } from "./validate-registry.mjs";
import { motionValue } from "../src/defs/motion.js";
import { runStudy } from "../src/defs/node-studies.js";
import { Pin, EMPTY, PENS, pathLength } from "../src/defs/helpers.js";
import { registerPaths } from "../src/pen-measurements.js";
import { DEFAULT_MACHINE, machineCtx, needleExportError } from "../src/machine.js";
import { orderPaths, planStops } from "../src/travel-plan.js";

// Exercise the production graph and serializer without opening the UI or a device.
const source = fs.readFileSync("src/App.jsx", "utf8");
const { body } = parseAst(source, { lang:"jsx" });
const decl = body.flatMap(n=>n.declarations||[]).find(d=>d.id.name==="DEFS");
const group = decl.init.properties.find(p=>p.key?.name==="group").value;
const engine = source.slice(source.indexOf("function bindingType("), source.indexOf("/* ============================================================\n   G-CODE"));
const serializers = ["routeOptimize","toGcode"].map(name=>{
  const n=body.find(n=>n.type==="FunctionDeclaration" && n.id.name===name);
  return source.slice(n.start,n.end);
}).join("\n");
export function graphRuntime(extra={}) {
  const env = {defs:{...defs,...extra}, EMPTY, PENS, Pin, runStudy, motionValue, registerPaths, orderPaths, planStops, pathLength,
    needleExportError, APP_VERSION:"test", SOLID_STYLE:{kind:"style",mode:"Solid"}};
  return Function(...Object.keys(env),
    "const DEFS={...defs,group:"+source.slice(group.start,group.end)+"};"+engine+serializers+
    "\nreturn {evalLevel,evaluateAt,toGcode,routeOptimize,defIns,defOuts,numericParams}")( ...Object.values(env));
}
export const ctx={W:297,H:210,frameIdx:0,frameCount:12,machine:machineCtx(DEFAULT_MACHINE)};
export const machine={...DEFAULT_MACHINE,zMode:"bed",workW:300,workH:220,originX:0,originY:0};
