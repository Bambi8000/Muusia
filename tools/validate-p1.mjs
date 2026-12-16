import fs from "node:fs";
import assert from "node:assert/strict";
import { parseAst } from "rolldown/parseAst";
import { NODE_RECENCY } from "../src/defs/node-recency-data.js";
import { withParameterVisibility } from "../src/defs/parameter-visibility.js";
import { Pin, EMPTY, PENS, pathLength, applyStyle } from "../src/defs/helpers.js";
import { planStops, orderPaths } from "../src/travel-plan.js";
import { DEFAULT_MACHINE, machineCtx, needleExportError } from "../src/machine.js";
import { cropTestPiece } from "../src/preview-crop.js";

const source = fs.readFileSync("src/App.jsx","utf8");
const { body } = parseAst(source,{lang:"jsx"});
const names = ["bindingType","defIns","defOuts","numericParams","groupPorts","groupPins","indexLevel","defaultFor","evalLevel","routeOptimize","toGcode"];
const code = names.map(name => {
  const fn=body.find(n => n.type==="FunctionDeclaration" && n.id.name===name);
  return source.slice(fn.start,fn.end);
}).join("\n");
const DEFS={};
for(const file of fs.readdirSync("src/defs/nodes").filter(f=>f.endsWith(".js"))) {
  const def=withParameterVisibility((await import("../src/defs/nodes/"+file)).default);
  assert.equal(def.key === "surfacecontext" ? "surface-context.js" : def.key+".js",file);
  assert.ok(!Object.hasOwn(DEFS,def.key), "Duplicate node "+def.key);
  DEFS[def.key]=def;
}
const palette = name => {
  const declaration=body.find(n=>n.declarations?.some(d=>d.id.name===name)).declarations[0];
  return declaration.init.properties.map(p=>p.key.name);
};
const groups={gen:palette("GEN_GROUPS"),mod:palette("MOD_GROUPS")};
const visible=Object.values(DEFS).filter(d=>!d.hidden);
// The audited working tree can contain additional local nodes. Require the exact
// registered set, with only the two documented compatibility nodes hidden.
assert.deepEqual(Object.keys(DEFS).sort(),Object.keys(NODE_RECENCY).sort());
assert.deepEqual(Object.keys(DEFS).filter(k=>DEFS[k].hidden).sort(),["mask","traceimg"]);
assert.equal(visible.length,Object.keys(NODE_RECENCY).length-2);
assert.deepEqual(visible.filter(d=>groups[d.cat] && !groups[d.cat].includes(d.group)).map(d=>d.key),[]);
const env={DEFS,EMPTY,Pin,SOLID_STYLE:{kind:"style",mode:"Solid"},PENS,pathLength,planStops,orderPaths,needleExportError,APP_VERSION:"test"};
const {evalLevel,toGcode,routeOptimize}=Function(...Object.keys(env),code+"\nreturn {evalLevel,toGcode,routeOptimize}")( ...Object.values(env));
const ctx={W:297,H:210,frameIdx:0,frameCount:12,machine:machineCtx(DEFAULT_MACHINE)};
const node=(id,type,params={})=>({id,type,params:{...Object.fromEntries(DEFS[type].params.map(d=>[d.key,d.def])),...params}});
const wire=(from,to,toPort=0,fromPort=0)=>({from,to,toPort,fromPort});
const run=(nodes,edges=[],context=ctx,target)=>evalLevel({nodes,edges},context,null,target);
const line=(pts,layer=0,closed=false)=>({pts,closed,layer});
const paths=(...paths)=>({paths});
const failures=[];
for(const key of Object.keys(DEFS)) {
  const n=node(1,key);
  const r=run([n]);
  if(r.errors[1]) failures.push(r.errors[1]);
}
assert.deepEqual(failures,[]);
console.log("Default evaluations",Object.keys(DEFS).length);

const path=paths(line([[0,10,0],[250,10,1]]));
DEFS.test={params:[],ins:[],outs:[Pin("paths")],compute:()=>path};
const input=node(1,"test");
const zero=node(2,"matem",{a:0,b:0});
const grid=node(3,"grid");
const clamped=run([zero,grid],[wire(2,3,"p:res")]);
assert.equal(clamped.pvals[3].res,.5);
assert.ok(clamped.issues[3].length);
const invalid=run([node(2,"matem",{a:-1,b:.5,op:"A ^ B"}),grid],[wire(2,3,"p:res")]);
assert.match(invalid.errors[3],/Math #2 · frame 1 .*Power/);
assert.equal(invalid.out[3][0].paths.length,0);
for (const type of ["fan","split","collect_frames"]) {
  const r=run([zero,node(3,type,{count:4})],[wire(2,3,"p:count")]);
  assert.equal(r.out[3].length,4);
  assert.match(r.issues[3][0],/fixed/);
}
const transformed=run([input,node(2,"brush_z",{ghost:true}),node(3,"move_scale")],[wire(1,2),wire(2,3)]);
assert.deepEqual(transformed.errors,{});
assert.ok(transformed.ghosts[2].length);
assert.ok(transformed.out[3][0].paths.every(pa=>pa.pts.every(pt=>Number.isFinite(pt[2]))));
const rect={x:25,y:5,w:50,h:10,keep:"Inside"};
const [kept,removed]=DEFS.crop.compute([path],rect);
assert.equal(removed.paths.length,2);
assert.deepEqual(kept.paths[0].pts.map(([x,y,z])=>[x-25,y-5,z]),cropTestPiece(path,rect).paths[0].pts);
const square=(a,b)=>line([[a,a],[b,a],[b,b],[a,b],[a,a]],0,true);
assert.equal(DEFS.simplify.compute([paths(square(0,20))],{tol:.1}).paths[0].pts.length,4);
const target=paths(line([[-3,9],[24,9]])),mask=paths(square(0,20),square(6,14));
for(const [keep,count] of [["Inside",2],["Outside",3]])
  assert.equal(DEFS.mask.compute([target,mask],{keep}).paths.length,count);
const styled=applyStyle(paths(line([[0,0],[3000,0]])),{kind:"style",mode:"Dots",gap:.3,phase:0,dot:.14,vary:0,seed:1});
assert.ok(styled.paths.length>5000 && styled.paths.at(-1).pts.at(-1)[0]>2999);
const stopped=run([input,node(2,"travelstop",{split:true,every:100})],[wire(1,2)]);
assert.deepEqual(stopped.errors,{});
const plan=planStops(stopped.out[2][0].paths);
assert.deepEqual(plan.map(p=>p.pts.at(-1)[0]),[100,200,250]);
assert.ok(plan[1].__stop && plan[2].__stop);
const machine={...DEFAULT_MACHINE,zMode:"bed",workW:300,workH:220,originX:0,originY:0};
const job=toGcode(routeOptimize(stopped.out[2][0],false),ctx,machine);
assert.equal((job.match(/TRAVEL STOP:/g)||[]).length,2);
for(const value of [NaN,Infinity,-1,301]) {
  const refusal=toGcode(paths(line([[0,0],[value,1]])),ctx,machine);
  assert.match(refusal,/export blocked/);
  assert.doesNotMatch(refusal,/^G[01] /m);
}
assert.ok(run([node(1,"receiptascii"),node(2,"merge")],[wire(1,2)]).out[2][0].receiptText);
assert.ok(run([node(1,"receiptascii"),node(2,"simplify")],[wire(1,2)]).errors[2]);
assert.ok(run([node(1,"needlepunch",{depth:4})]).errors[1]);
assert.ok(run([node(1,"receiptascii",{vector:true})]).out[1][0].paths.length);
assert.match(toGcode(path,ctx,{...machine,zMode:"servo"}),/Servo mode ignores brush pressure/);
const twoPens=planStops([0,1,1].map(layer=>({...line([[0,0],[70,0]],layer),__service:stopped.out[2][0].paths[0].__service})));
assert.equal(twoPens.length,4);
assert.ok(!twoPens[1].__stop && twoPens[3].__stop);
assert.equal(twoPens[3].pts[0][0],30);
const sample=node(1,"test"), gridFrame=node(2,"frame_grid",{fill:"Animate",total:5,layout:"Custom",rows:2,cols:2});
const called=[];
DEFS.test.compute=(_ins,_p,c)=>{called.push(c.frameIdx); return target;};
const lastPage=run([sample,gridFrame],[wire(1,2)],{...ctx,frameIdx:1},2);
assert.deepEqual(lastPage.errors,{});
assert.deepEqual(called,[4]);
assert.match(lastPage.issues[2][0],/Sheet 2.*5–5/);
const nested=run([sample,gridFrame,node(3,"collect_frames")],[wire(1,2),wire(2,3)],ctx,3);
assert.match(nested.errors[3],/Nested/);
const hatch=node(3,"hatch",{spacing:1,angle:0,connect:true,outlines:false});
const fill=DEFS.hatch.compute([mask],hatch.params,ctx);
for (const pa of fill.paths) for(let j=1;j<pa.pts.length;j++){
  const [x,y]=pa.pts[j], [u,v]=pa.pts[j-1];
  for(let i=1;i<20;i++) assert.ok(Math.max(Math.abs(x+(u-x)*i/20-10),Math.abs(y+(v-y)*i/20-10))>=4-1e-8);
}
const saved=PENS[1].name;
try {
  PENS[1].name=PENS[0].name;
  assert.equal(DEFS.splitpens.compute([paths(line([[0,0],[1,1]],1))],{preview:"pen:1"})[0].paths.length,1);
} finally {PENS[1].name=saved;}
assert.ok(DEFS.attractor.compute([],node(1,"attractor",{mode:"Dashes",iters:11999}).params,ctx).paths.length<=6000);
for(const [type,key] of [["fresnel","zoneW"],["hatch","spacing"],["subway","statEvery"],["grid","res"],["concrete","size"],["image","cell"]]) {
  const n=node(1,type), min=DEFS[type].params.find(d=>d.key===key).min;
  for(const value of [0,-1,1e-14]) {
    const direct=run([{...n,params:{...n.params,[key]:value}}]);
    assert.equal(direct.pvals[1][key],min);
    assert.deepEqual(direct.errors,{});
    const result=evalLevel({nodes:[n],edges:[],bindings:[{nodeId:1,port:"p:"+key}]},ctx,[value]);
    assert.equal(result.pvals[1][key],min);
    assert.ok(result.issues[1].length);
  }
}
const ridge = paths(line([[1,2],[5,2]]),line([[6,2],[9,2]],1));
const warnings=[], guides=[];
const joined=DEFS.joinends.compute([ridge],node(1,"joinends",{samePen:false}).params,{report:s=>warnings.push(s),guide:g=>guides.push(g)});
assert.equal(joined.paths.length,1);
assert.equal(joined.paths[0].layer,0);
assert.ok(warnings[0].includes("on 1 joins") && guides.length===1);
const sorted=DEFS.travelsort.compute([ridge],node(1,"travelsort",{lock:true}).params,ctx);
assert.equal(routeOptimize(sorted,false),sorted);
const rotation=run([node(1,"frame"),node(2,"solids")],[wire(1,2,"p:ry",4)],{...ctx,frameIdx:9});
assert.equal(rotation.pvals[2].ry,270);
const oldPen = DEFS.splitpens.compute([paths(line([[0,0],[1,1]],1),line([[0,0],[1,1]],0))],{preview:PENS[1].name});
assert.deepEqual(oldPen[0].paths.map(path=>path.layer),[1]);
const slot=DEFS.switch.compute([1,mask,EMPTY,target],{fixed:true});
assert.equal(slot.paths.length,0);
assert.deepEqual(DEFS.fan.compute([0],{count:3,step:2,mode:"Symmetric"}),[-2,0,2]);
const runLimit=node(1,"attractor",{maxRun:1});
assert.ok(DEFS.attractor.compute([],runLimit.params,ctx).paths.every(pa=>pathLength(pa.pts,pa.closed)<1000.0001));
console.log("P1 regression checks passed");
