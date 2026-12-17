import { test } from "node:test";
import assert from "node:assert/strict";
import { graphRuntime, ctx, machine } from "./p4-runtime.mjs";
import { definitions as defs } from "./validate-registry.mjs";
import { previewCache } from "../src/preview-cache.js";
import { background } from "../src/use-evaluation.js";
import { checkedOutput } from "../src/export-check.js";
import { travelDistance, routeNotice } from "../src/travel-plan.js";
import { frameLoad, seriesLoad, scanFrame } from "../src/series-load.js";
import { performanceExamples } from "../src/performance-examples.js";

const { evaluateAt, routeOptimize, toGcode } = graphRuntime();
const defaults = type => Object.fromEntries(defs[type].params.map(p=>[p.key,p.def]));
const graph = (...nodes) => ({nodes,edges:[],bindings:[],outputId:nodes.at(-1).id});
const node = (type,id=1,params={}) => ({type,id,params});
const preview = () => {
  const start = previewCache();
  return (root,context=ctx,pens=[]) => {
    const { indexes, stats } = start(pens,context.frameIdx);
    const targets = root.nodes.map(n=>n.id);
    const result = evaluateAt(structuredClone(root),[],context,targets,indexes);
    assert.deepEqual(result.errors,{});
    assert.deepEqual(result,evaluateAt(root,[],context,targets));
    return {result,...stats};
  };
};

for (const type of ["mosaic","fingerprint","growth","text_roll","river"]) {
  test(type+" runs alone and grouped, with equivalent cached geometry and diagnostics",()=>{
    const inner = graph(node(type));
    const group = graph({...node("group",2),data:inner});
    for (const root of [inner,group]) {
      assert.equal(background(root),true);
      const run = preview();
      const first = run(root);
      assert.equal(first.misses,1);
      const points = first.result.out[root.outputId][0].paths[0].pts;
      points[0][0] = NaN;
      assert.equal(run(root).hits,1);
    }
  });
}

test("unaffected sibling survives edits, while the actual control context invalidates",()=>{
  const root = graph(node("grid"),node("grid",2));
  const run = preview();
  run(root);
  root.nodes[0].params.vlines=5;
  assert.equal(run(root).hits,1);
  root.nodes[0].params.seed=81;
  assert.equal(run(root).hits,1);
  root.nodes[0].study={enabled:true,values:[1]};
  assert.equal(run(root).hits,1);
  root.nodes[0].exportPort=0;
  assert.equal(run(root).hits,1);
  assert.equal(run(root,{...ctx,frameIdx:2}).hits,0);
  assert.equal(run(root,{...ctx,machine:{...ctx.machine,workW:220}}).hits,0);
  run(root);
  assert.equal(run(root,ctx,[{c:"#000"}]).hits,0);
});

test("a time change skips snapshot storage until the frame is held",()=>{
  const run=preview(), root=graph(node("grid"));
  run(root);
  const next={...ctx,frameIdx:1};
  assert.equal(run(root,next).hits,0);
  assert.equal(run(root,next).misses,1);
  assert.equal(run(root,next).hits,1);
});

test("GIF data, selected output and a wire change invalidate the correct branch",()=>{
  const root = graph(node("gif_gcode",1,{columns:40}),node("mosaic",2,{tile:12}));
  root.edges.push({from:1,fromPort:0,to:2,toPort:0});
  const run=preview();
  run(root);
  assert.equal(run(root).hits,2);
  root.edges[0].fromPort=1;
  assert.equal(run(root).hits,1);
  root.nodes[0].exportPort=1;
  assert.ok(run(root).misses>=1);
  root.nodes[0].data={svg:{kind:"gif-receipt-v1",w:2,h:2,frames:[{delay:100,rgb:"AAAAAAAAAAAAAAAA"}]}};
  run(root);
  root.nodes[0].data.svg.frames[0].rgb="////////////////";
  assert.ok(run(root).misses>=1);
  root.nodes[0].data.svg.frames[0].rgb="A".repeat(300000);
  assert.equal(run(graph(root.nodes[0])).hits,0);
});

const paths = count => Array.from({length:count},(_,i)=>{
  const x = 1 + (count-i)*.08;
  return {layer:0,pts:[[x,2],[x,3]]};
});
function prepare(input,params) {
  const messages=[];
  const outputs=defs.plot_prepare.compute([{paths:input}],{...defaults("plot_prepare"),...params},
    {report:m=>messages.push(m)});
  return {drawing:outputs[0],saved:outputs[3],messages:messages.join(" ")};
}
function verifyFile(drawing) {
  assert.equal(routeOptimize(drawing,false),drawing);
  const gcode=toGcode(drawing,ctx,{...machine,endG:"",flipY:false,originX:0,originY:0});
  const moves=[...gcode.matchAll(/^G0 X([\d.]+) Y([\d.]+)/gm)].map(m=>[+m[1],+m[2]]);
  const ordered=drawing.paths.slice().sort((a,b)=>a.layer-b.layer);
  assert.deepEqual(moves,ordered.map(p=>p.pts[0].map(v=>Math.round(v*100)/100)));
  let distance=0, prev=[0,0];
  for (const [i,[x,y]] of moves.entries()) {
    distance+=Math.hypot(x-prev[0],y-prev[1]);
    prev=ordered[i].pts.at(-1);
  }
  assert.ok(Math.abs(travelDistance(drawing.paths)-distance)<1e-6);
}
test("join threshold is independent of route sorting",()=>{
  for (const n of [600,601]) {
    const input=paths(n);
    input[1].pts[0]=input[0].pts[1];
    const {drawing,messages}=prepare(input,{join:.01,preserve:false,sort:false});
    assert.equal(messages.includes("Join skipped"),n===601);
    assert.equal(drawing.paths.length,n===600?599:601);
    assert.ok(!messages.includes("Sort skipped"));
  }
});
test("3000/3001 routing threshold, report and actual ordered G-code agree",()=>{
  for (const n of [3000,3001]) {
    const input=paths(n);
    const {drawing,saved,messages}=prepare(input,{sort:true});
    assert.equal(messages.includes("Sort skipped"),n===3001);
    assert.equal(Boolean(routeNotice({paths:input})),n===3001);
    assert.equal(drawing.paths[0].pts[0][0],input[n===3000?n-1:0].pts[0][0]);
    assert.equal(saved,travelDistance(input)-travelDistance(drawing.paths));
    verifyFile(drawing);
  }
});
test("locks survive explicit groups and pen order matches exported travel",()=>{
  const input=paths(14).map((p,i)=>({...p,layer:i%2,group:i%3}));
  const locked=defs.travelsort.compute([{paths:input}],{lock:true});
  const {drawing,saved,messages}=prepare(locked.paths,{join:1,preserve:false,sort:true});
  assert.equal(saved,0);
  assert.match(messages,/locked/);
  assert.deepEqual(drawing.paths,locked.paths);
  verifyFile(drawing);
});
test("series peaks include empty frames and additional service lifts",()=>{
  const input=paths(1);
  input[0].__service={every:.3,split:true};
  const rows=[frameLoad({paths:[]},0),frameLoad({paths:input},1)];
  assert.deepEqual(seriesLoad(rows),{count:2,total:{paths:1,points:2,lifts:3},
    peak:{frame:2,paths:1,points:2,lifts:3}});
  for(const key of ["gif_gcode","gif_receipt","growth"]) {
    const root=performanceExamples.find(l=>l.key===key).make(defaults);
    const req={root,ctx,stack:[],id:root.outputId,port:0};
    const metrics=scanFrame(req,1,new WeakMap(),evaluateAt,routeOptimize);
    assert.ok(metrics.points>0);
    assert.throws(()=>scanFrame({...req,port:99},1,new WeakMap(),evaluateAt,routeOptimize),/unavailable/);
    if(key==="growth") {
      const out=evaluateAt(root,[],ctx,9002).out[9002];
      assert.equal(seriesLoad(out.map(frameLoad)).count,6);
    }
  }
});
test("separate pen passes restart the lift counter on each sheet",()=>{
  const drawing={paths:paths(4).map((pa,i)=>({...pa,layer:i%2}))};
  const evaluate=()=>({out:{1:[drawing]}});
  const request={id:1,port:0,ctx,pens:[{},{}]};
  assert.equal(scanFrame(request,0,null,evaluate).lifts,3);
  assert.equal(scanFrame({...request,byPen:true},0,null,evaluate).lifts,2);
});
test("unavailable preview cannot export a previously valid output",()=>{
  const out={1:[{paths:paths(1)}]};
  assert.throws(()=>checkedOutput({out,pending:true},1,0),/Wait/);
  assert.throws(()=>checkedOutput({out,failure:"Cancelled"},1,0),/Cancelled/);
});
