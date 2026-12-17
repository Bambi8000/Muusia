import fs from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkedOutput } from "../src/export-check.js";
import { reliabilityExamples } from "../src/reliability-examples.js";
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
// Deliberately break just one path, leaving other paths intact. This is
// the failure mode that a whole-output presence check cannot detect.
const broken = {
  key:"broken", name:"Broken modifier", params:[], ins:[Pin("paths")], outs:[Pin("paths")],
  compute([ps]) {
    const [first,...rest]=ps.paths;
    return {paths:[{...first,__service:undefined,pts:first.pts.map((pt,i)=>i===1?pt.slice(0,2):pt)},...rest]};
  }
};
const env = {defs:{...defs,broken}, EMPTY, PENS, Pin, runStudy, motionValue, registerPaths, orderPaths, planStops, pathLength,
  needleExportError, APP_VERSION:"test", SOLID_STYLE:{kind:"style",mode:"Solid"}};
const {evalLevel,toGcode,routeOptimize} = Function(...Object.keys(env),
  "const DEFS={...defs,group:"+source.slice(group.start,group.end)+"};"+engine+serializers+
  "\nreturn {evalLevel,toGcode,routeOptimize}")( ...Object.values(env));
const ctx={W:297,H:210,frameIdx:0,frameCount:12,machine:machineCtx(DEFAULT_MACHINE)};
const machine={...DEFAULT_MACHINE,zMode:"bed",workW:300,workH:220,originX:0,originY:0};
const node=(id,type,params={})=>({id,type,params});
const wire=(from,to,toPort=0,fromPort=0)=>({from,to,toPort,fromPort});
const grid=node(1,"grid",{hlines:3,vlines:3,margin:25});
const run=(nodes,edges=[],extra={})=>evalLevel({nodes,edges},{...ctx,...extra});
const countZ=ps=>(toGcode(ps,ctx,machine).match(/^G1 X.* Z/gm)||[]).length;
for(const [type,params] of [["wind",{}],["smooth",{mode:"Relax"}],["smooth",{mode:"Round corners"}],["echo",{}]]){
  test(type+(params.mode?" "+params.mode:"")+" preserves depth on either Merge branch",()=>{
    for(const slot of [0,1]){
      const r=run([grid,node(2,"brush_z"),node(3,"merge"),node(4,type,params)],
        [wire(1,2),wire(1,3,slot),wire(2,3,1-slot),wire(3,4)]);
      assert.deepEqual(r.errors,{});
      const before=r.out[3][0],after=r.out[4][0], copies=type==="echo"?5:1;
      assert.equal(after.paths.length,12*copies);
      for(const [i,p] of after.paths.entries()){
        const original=before.paths[Math.floor(i/copies)];
        if(original.pts[0].length===2)assert.ok(p.pts.every(pt=>pt.length===2));
        else {
          assert.ok(p.pts.every(pt=>Number.isFinite(pt[2])));
          if(type==="wind"||type==="echo")assert.deepEqual(p.pts.map(pt=>pt[2]),original.pts.map(pt=>pt[2]));
        }
      }
      assert.ok(countZ(after)>=countZ(before));
    }
  });
}
test("copied paths keep one schedule across routing, reset on pen change",()=>{
  const stop={every:500,split:true};
  const get=(a,b)=>run([grid,node(2,a,a==="echo"?{}:stop),node(3,b,b==="echo"?{}:stop)],[wire(1,2),wire(2,3)]).out[3][0];
  const early=get("travelstop","echo"),late=get("echo","travelstop");
  assert.equal(early.paths.length,30);
  for(const p of early.paths)assert.ok(p.__service && p.__service===early.paths[0].__service);
  for(const opt of [false,true]){
    const job=ps=>toGcode(opt?routeOptimize(ps,false):ps,ctx,machine);
    assert.equal((job(early).match(/TRAVEL STOP/g)||[]).length,opt?9:8);
    assert.equal(job(early),job(late));
  }
  const short=[0,1,1].map(layer=>({...early.paths[0],pts:[[0,0],[300,0]],layer}));
  assert.deepEqual(planStops(short).filter(p=>p.__stop).map(p=>p.layer),[1]);
});

const defaults=type=>Object.fromEntries(defs[type].params.map(p=>[p.key,p.def]));
const points=ps=>ps.paths.reduce((sum,p)=>sum+p.pts.length,0);
const targets=["single","frame","tile","pens","crop","stack","passes","receipt","receipt-frame"];
const line=i=>({pts:[[10+i%200,40+i%130],[11+i%200,41+i%130]],layer:i%2,closed:false});
for(const [type,limit] of Object.entries({scanner:12000,path_bend:20000,marbling:20000,line_drape:30000})){
  test(type+" distinguishes the path and point budgets from an absent source",()=>{
    const def=defs[type], p=defaults(type);
    const compute=paths=>def.compute([{paths},type==="path_bend"?{paths:[line(1)]}:undefined],p,ctx);
    assert.ok(!compute([]).limitError);
    const paths=Array.from({length:limit},(_,i)=>line(i));
    assert.ok(compute(paths).paths.length);
    paths.push(line(0));
    const failed=compute(paths);
    assert.match(failed.limitError,new RegExp("source paths.*"+(limit+1)+".*"+limit));
    assert.equal(failed.paths.length,0);
    const pts=Array.from({length:120000},(_,i)=>[10+i/1000,30]);
    assert.doesNotMatch(compute([{...line(1),pts}]).limitError||"",/source points/);
    pts.push([131,30]);
    assert.match(compute([{...line(1),pts}]).limitError,/source points.*120001.*120000/);
  });
}
test("a missing collage piece blocks every export, including downstream secondary outputs",()=>{
  const nodes=[node(1,"grid",{hlines:60,vlines:60,margin:6}),
    node(2,"rectcollage",{minSize:80,maxSize:120,pieces:8,res:.3,layout:"Align",gap:2,check:true}),node(3,"crop")];
  const edges=[wire(1,2),wire(2,3)];
  const r=run(nodes,edges,{W:210,H:160,frameIdx:3});
  assert.equal(r.work[2][0].state,"incomplete");
  assert.match(r.errors[3],/Rect Collage #2 · frame 4.*199437.*120000.*221 of 577/);
  for(const target of targets)for(const port of [0,1]){
    assert.equal(r.out[3][port].paths.length,0);
    assert.throws(()=>checkedOutput(r,3,port,target),/221 of 577/);
  }
  nodes[1].params.res=1.2;
  const fixed=run(nodes,edges,{W:210,H:160});
  assert.deepEqual(fixed.errors,{});
  assert.ok(checkedOutput(fixed,2,0).paths.length);
  assert.throws(()=>checkedOutput(fixed,2,1),/unavailable/);
  const empty=run([node(1,"scanner")]);
  assert.equal(empty.work[1][0].state,"empty");
  assert.deepEqual(checkedOutput(empty,1,0,"frame").paths,[]);
});
test("sample reduction keeps all strands, edge contours, rays and whole circles",()=>{
  const evaluate=(n,nodes,edges,extra,limit)=>{
    const r=run(nodes,edges,extra);
    assert.deepEqual(r.errors,{});
    const ps=checkedOutput(r,n,0);
    assert.equal(r.work[n][0].state,"reduced");
    assert.ok(points(ps)<=limit && points(ps)>0);
    assert.equal(r.work[n][0].actual,points(ps));
    return ps.paths;
  };
  const strands=evaluate(1,[node(1,"snarl",{strands:40,length:3000})],[],{},110000);
  assert.equal(strands.length,40);
  const rows=evaluate(1,[node(1,"zen_garden",{tines:4,spacing:.8,detail:.6,dir:0,wobble:0})],[],{},110000);
  assert.ok(rows.some(p=>p.pts[0][1]>197) && rows.some(p=>p.pts[0][1]<13));
  const rays=evaluate(1,[node(1,"radial_burst",{spacing:1})],[],{W:594,H:420},118000);
  assert.equal(rays.length,1165);
  const rings=evaluate(2,[node(1,"grid",{hlines:60,vlines:0,margin:10}),
    node(2,"ripple_chain",{size:20,gap:.3,drift:0,satellites:0,scatter:0,wave:0,vary:0})],[wire(1,2)],{},115000);
  assert.ok(rings.every(p=>p.closed && p.pts.length>=8));
  assert.equal(new Set(rings.filter(p=>p.pts[0][0]>280).map(p=>p.pts[0][1])).size,60);
});
test("growth reports the last complete generation, even through a group",()=>{
  const tree=node(3,"lsystem",{preset:"Custom",axiom:"F",rules:"F=FFFFFFFFFF",iter:6,browse:true});
  const group={...node(2,"group"),data:{nodes:[tree],edges:[],bindings:[],outputId:3}};
  const r=run([group],[],{frameIdx:6});
  assert.match(r.work[2][0].message,/Generation 5\/6.*200000 characters/);
  assert.equal(points(checkedOutput(r,2,0)),100001);
  assert.ok(!run([tree],[],{frameIdx:5}).work[3]);
});
test("skipped neighbour checks leave pen 8 unchanged and both ports explain why",()=>{
  const check=(paths,skip,reason)=>{
    const reports=[];
    const [colors,conflicts]=defs.colour_neighbours.compute([{paths}],defaults("colour_neighbours"),
      {...ctx,workStatus:item=>reports.push(item)});
    assert.equal(colors.paths.length,paths.length);
    assert.ok(colors.paths.every(p=>skip?p.layer===8:p.layer!==8));
    assert.equal(conflicts.paths.length,0);
    if(skip){
      assert.equal(reports[0].state,"skipped");
      assert.match(reports[0].message,reason);
    }else assert.equal(reports.length,0);
  };
  for(const n of [2200,2201]){
    check(Array.from({length:n},(_,i)=>{
      const x=5+4*(i%60),y=5+4*Math.floor(i/60);
      return {pts:[[x,y],[x+2,y],[x+2,y+2],[x,y+2]],closed:true,layer:8};
    }),n>2200,/2201.*2200.*unknown/);
  }
  for(const n of [50000,50001]){
    const pts=Array.from({length:n},(_,i)=>[100+10*Math.cos(2*Math.PI*i/n),100+10*Math.sin(2*Math.PI*i/n)]);
    check([{pts,layer:8,closed:true}],n>50000,/50001.*50000.*unknown/);
  }
});
test("editing one branch does not corrupt a sibling tool plan",()=>{
  for(const [type,key] of [["inkdecay","inkDecay"],["brushink","brushInk"],["needlepunch","needleJob"],["receiptascii","receiptText"],["thermal_text","thermalText"]]){
    const result=run([grid,node(2,type),node(3,"echo"),node(4,"wind")],[wire(1,2),wire(2,3),wire(3,4)]);
    const receipt=key==="receiptText"||key==="thermalText";
    const original=checkedOutput(result,2,0,receipt?"receipt":"single");
    assert.ok(original[key],type);
    for(const target of targets){
      for(const id of [3,4])assert.throws(()=>checkedOutput(result,id,0,target),undefined,type+" after edit");
    }
    assert.throws(()=>checkedOutput(result,2,0,"tile"));
    assert.throws(()=>checkedOutput(result,2,0,"pens"));
  }
});
test("Plot checks projects recover after an intentional limit",()=>{
  const project=(key,changes={})=>{
    const ex=reliabilityExamples.find(e=>e.key===key);
    const p=ex.make(defaults);
    for(const n of p.nodes)Object.assign(n.params,changes[n.type]);
    return [evalLevel(p,{...ctx,...ex.canvas,frameIdx:8,frameCount:24}),p.outputId];
  };
  for(const lesson of reliabilityExamples){
    const [res,id]=project(lesson.key);
    assert.deepEqual(res.errors,{});
    assert.ok(checkedOutput(res,id,0).paths.length);
  }
  for(const [key,changes,state] of [
    ["scanner",{grid:{hlines:60,vlines:60,margin:0,res:.5},scanner:{speed:6}},"incomplete"],
    ["ripple_chain",{grid:{hlines:12},ripple_chain:{gap:.3}},"reduced"],
    ["lsystem",{lsystem:{iter:8}},"reduced"],
    ["colour_neighbours",{adaptive_grid:{minCell:2,maxCell:12,detail:100,radius:240}},"skipped"]
  ]){
    const [res,id]=project(key,changes);
    assert.equal(res.work[id]?.[0].state,state,key);
  }
});

test("partial losses fail at their source, even when one path still looks valid",()=>{
  const mixed=run([grid,node(2,"brush_z"),node(3,"merge"),node(4,"broken"),node(5,"smooth")],
    [wire(1,2),wire(2,3),wire(1,3,1),wire(3,4),wire(4,5)]);
  const service=run([grid,node(2,"travelstop"),node(3,"broken")],[wire(1,2),wire(2,3)]);
  for(const target of targets){
    assert.throws(()=>checkedOutput(mixed,5,0,target),/Broken modifier #4.*Depth lost/);
    assert.throws(()=>checkedOutput(service,3,0,target),/Broken modifier #3.*Service schedule lost/);
  }
  assert.ok(checkedOutput(mixed,3,0).paths.length);
  const optional=run([grid,node(2,"travelstop"),node(3,"merge")],[wire(1,2),wire(1,3),wire(2,3,1)]);
  assert.equal(checkedOutput(optional,3,0).paths.filter(p=>p.__service).length,6);
});

test("resampling interpolates the pressure profile without inventing depth on plain lines",()=>{
  const ps={paths:[{closed:false,layer:0,pts:[[10,10,0],[40,10,.5],[70,10,1]]}]};
  for(const [type,params] of [["wind",{}],["smooth",{mode:"Round corners",iter:1}],["smooth",{mode:"Relax"}]]){
    const value=defs[type].compute([ps],{...defaults(type),...params},ctx);
    const pts=value.paths[0].pts;
    assert.ok(pts.length>3);
    assert.equal(pts[0][2],0);
    assert.equal(pts.at(-1)[2],1);
    assert.ok(pts.every((pt,i)=>i===0||pt[2]>=pts[i-1][2]));
    if(params.mode==="Round corners")assert.deepEqual(pts.map(pt=>pt[2]),[0,.125,.375,.625,.875,1]);
  }
});
