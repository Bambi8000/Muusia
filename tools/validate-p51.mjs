import test from "node:test";
import assert from "node:assert/strict";
import { limitsExamples } from "../src/limits-examples.js";
import { definitions as defs } from "./validate-registry.mjs";
import { graphRuntime,ctx,machine } from "./p4-runtime.mjs";
import { checkedOutput } from "../src/export-check.js";

const {evalLevel,toGcode,routeOptimize}=graphRuntime();
const defaults=k=>Object.fromEntries(defs[k].params.map(p=>[p.key,p.def]));
const node=(id,type,params)=>({id,type,params:{...defaults(type),...params}});
const edge=(from,to,toPort=0,fromPort=0)=>({from,to,toPort,fromPort});
const run=(nodes,edges=[],extra={})=>evalLevel({nodes,edges},{...ctx,...extra});
const dense=res=>node(1,"grid",{hlines:60,vlines:60,margin:25,res});
function blocked(r,id,reason,limit,port=0) {
  const item=r.work[id]?.find(v=>v.state==="incomplete");
  assert.ok(item,"expected an incomplete result for #"+id);
  assert.match(item.reason,reason);
  assert.equal(item.limit,limit);
  assert.ok(item.requested>limit);
  assert.equal(item.actual,0);
  assert.match(r.errors[id],/Incomplete/);
  assert.equal(r.out[id][port].paths.length,0);
  for(const mode of ["single","frame","pens","tile"])
    assert.throws(()=>checkedOutput(r,id,port,mode),/Incomplete/);
}

for(const mode of ["XY","Z","XY+Z","Z+XY"]) test("Explosion preserves "+mode+" through Bed Z export",()=>{
  for(const strength of [0,5]){
    const nodes=[node(1,"grid",{hlines:3,vlines:0,margin:25,layer:0}),
      node(2,"grid",{hlines:0,vlines:3,margin:25,layer:2}),node(3,"brush_z"),node(4,"merge"),node(5,"explosion",{strength})];
    const source=mode==="XY"?1:mode==="Z"?3:4,slot=+(mode==="Z+XY");
    const r=run(nodes,[edge(2,3),edge(1,4,slot),edge(3,4,1-slot),edge(source,5)]);
    const before=checkedOutput(r,source,0),after=checkedOutput(r,5,0);
    const depth=ps=>ps.paths.map(p=>[p.layer,p.closed,p.pts.map(pt=>pt.slice(2))]);
    assert.deepEqual(depth(after),depth(before));
    const moves=ps=>toGcode(ps,ctx,machine).split("\n").filter(l=>/^G1 X.* Z/.test(l)).map(l=>l.split(" Z")[1].split(" ")[0]);
    assert.deepEqual(moves(after),moves(before));
    for(const ps of [before,after,routeOptimize(after,false)]){
      const code=toGcode(ps,ctx,machine);
      assert.equal((code.match(/^G1 X.* Z/gm)||[]).length,mode==="XY"?0:480);
    }
    if(!strength)assert.deepEqual(after.paths,before.paths);
    else assert.notDeepEqual(after.paths,before.paths);
  }
});
test("Explosion keeps service metadata and extra coordinates",()=>{
  const r=run([dense(10),node(2,"travelstop"),node(3,"explosion",{strength:3})],[edge(1,2),edge(2,3)]);
  const out=checkedOutput(r,3,0);
  assert.ok(out.paths.every((p,i)=>p.__service && p.__service===r.out[2][0].paths[i].__service));
  const path={pts:[[145,100,2,7],[155,110,3,8]],layer:3};
  const moved=defs.explosion.compute([{paths:[path]}],{...defaults("explosion"),zone:"Rectangle"},ctx);
  assert.deepEqual(moved.paths[0].pts.map(p=>p.slice(2)),[[2,7],[3,8]]);
});

test("Blob Rings never exports a prefix on any output or a downstream Merge",()=>{
  const blob=node(1,"blobrings",{count:60,size:40,spacing:-20,pitch:.5,weight:1,solid:1,connectors:1});
  const sheet={W:420,H:297};
  for(let port=0;port<3;port++){
    const r=run([blob,node(2,"grid"),node(3,"merge")],[edge(1,3,0,port),edge(2,3,1)],sheet);
    blocked(r,1,/points/,120000,port);
    assert.throws(()=>checkedOutput(r,3,0),/Incomplete/);
    assert.ok(checkedOutput(r,2,0).paths.length);
  }
  blob.params.size=12;
  const r=run([blob],[],sheet);
  const lengths=[0,1,2].map(port=>checkedOutput(r,1,port).paths.length);
  assert.ok(lengths[2]>0);
  assert.equal(lengths[0],lengths[1]+lengths[2]);
});

test("Packing distinguishes motif size, partial output and complete copies",()=>{
  const pack=(res,count)=>run([dense(res),node(2,"shape_packing",{count})],[edge(1,2)]);
  const source=pack(2,35);
  blocked(source,2,/motif points/,12000);
  assert.equal(source.work[2][0].requested,12360);
  const result=pack(3,35);
  blocked(result,2,/output points/,118000);
  assert.match(result.errors[2],/14 of 35/);
  assert.equal(checkedOutput(pack(3,14),2,0).paths.length,14*120);
});
test("Packing reports the number that fit without rejecting whole motifs",()=>{
  const r=run([node(1,"grid",{hlines:1,vlines:1}),node(2,"shape_packing",{size:90,vary:0,count:40,rotate:0})],[edge(1,2)]);
  const placed=checkedOutput(r,2,0).paths.length/2;
  assert.ok(placed>0 && placed<40);
  assert.equal(r.work[2][0].state,"reduced");
  assert.equal(r.work[2][0].actual,placed);
  assert.equal(r.work[2][0].requested,40);
});
test("Tile reports the repeat cost and Single unit recovers the dense source",()=>{
  const tile=(res,view)=>run([dense(res),node(2,"seamless_tile",view?{view}:{})],[edge(1,2)]);
  assert.equal(checkedOutput(tile(2),2,0).paths.length,1620);
  blocked(tile(1.5),2,/points/,118000);
  assert.ok(checkedOutput(tile(1.5,"Single unit"),2,0).paths.length);
});

const file=(n,name="sample.svg")=>({name,bbox:{x:0,y:0,w:1,h:1},mm:1,
  paths:[{pts:Array.from({length:n},(_,i)=>[i/(n-1),i%2]),closed:false,layer:2}]});
const batch=(files,params)=>({...node(1,"svg_batch",{copies:6,labels:false,...params}),data:{svg:{kind:"svg-batch",files}}});
test("SVG batch checks page points inclusively and reports source limits",()=>{
  const r=run([batch([file(40000)])]);
  assert.equal(checkedOutput(r,1,0).paths.length,6);
  assert.deepEqual(r.out[1].slice(1),[1,0]);
  blocked(run([batch([file(40001)])]),1,/page 1.*points/i,240000);
  blocked(run([batch([file(120001)])]),1,/source points/,120000);
  blocked(run([batch(Array(65).fill(file(2)))]),1,/files/,64);
});
test("SVG batch isolates failing pages and keeps real layout Overflow usable",()=>{
  const files=[file(2),file(40001,"dense.svg")];
  const manual=run([batch(files,{page:2})]);
  blocked(manual,1,/page 2.*points/i,240000);
  const timeline=batch(files,{motion:"Timeline"});
  const first=run([timeline]);
  assert.deepEqual(first.out[1].slice(1),[2,0]);
  assert.deepEqual(checkedOutput(first,1,0).paths.map(q=>q.group),[0,1,2,3,4,5]);
  blocked(run([timeline],[],{frameIdx:11}),1,/page 2.*points/i,240000);
  const big=run([batch([file(3)],{cellW:120})]);
  assert.deepEqual(big.out[1].slice(1),[1,1]);
  assert.equal(checkedOutput(big,1,0).paths.length,6);
  assert.match(big.issues[1].join(" "),/sheet/i);
});

const poly=(n,r)=>({paths:[{closed:true,layer:1,pts:Array.from({length:n},(_,i)=>
  [150+r*Math.cos(i*2*Math.PI/n),105+r*Math.sin(i*2*Math.PI/n)])}]});
const lines=n=>({paths:Array(n).fill({closed:false,layer:0,pts:[[10,10],[20,20]]})});
const compute=(k,ins,options)=>defs[k].compute(ins,{...defaults(k),...options},ctx);

test("Packing rejects excess paths, region density and unfinished boundary tests",()=>{
  const motif=poly(64,20);
  assert.match(compute("shape_packing",[lines(2001)]).limitError,/motif paths/);
  assert.match(compute("shape_packing",[motif,poly(12001,90)]).limitError,/region points/);
  const stopped=compute("shape_packing",[motif,poly(1000,90)],{count:60});
  assert.match(stopped.limitError,/boundary tests.*3000001/);
  assert.deepEqual(stopped.paths,[]);
  const region=poly(4,90);
  assert.deepEqual(compute("shape_packing",[motif,region],{count:1,keep:true}).paths.at(-1),region.paths[0]);
});

test("Tile checks both source limits, candidate copies and cumulative clip work",()=>{
  assert.match(compute("seamless_tile",[lines(12001)]).limitError,/source paths/);
  assert.match(compute("seamless_tile",[poly(120001,50)]).limitError,/source points/);
  const opts={fit:"Actual mm",scale:100,width:5,height:5,view:"Single unit"};
  assert.match(compute("seamless_tile",[poly(100,300)],opts).limitError,/candidate points/);
  // One diagonal visits very few cells, yet its bounding box spans many.
  const path={pts:[[0,0],[1500,1500]],layer:0,closed:false};
  const tile=compute("seamless_tile",[{paths:Array(12).fill(path)}],opts);
  assert.match(tile.limitError,/segment clips.*1000001/);
  assert.deepEqual(tile.paths,[]);
});

test("SVG counts marks and labels, preserves copies and blocks dependent ports",()=>{
  for(const params of [{marks:true},{labels:true}]){
    const src=batch([file(40000)],params);
    const r=run([src,node(2,"grid")],[edge(1,2,"p:hlines",1)]);
    blocked(r,1,/page 1.*points/i,240000);
    assert.throws(()=>checkedOutput(r,2,0),/Incomplete/);
  }
  const doc=file(3);
  doc.mm=100;
  const r=run([batch([doc],{fit:"Original mm",copies:1,marks:true,labels:true})]);
  assert.match(r.issues[1].join(" "),/sample.svg.*exceeds cell/);
  assert.equal(checkedOutput(r,1,0).paths[0].layer,2);
  assert.ok(r.out[1][0].paths.slice(1).every(q=>q.layer===7 && q.group===0));
});

test("Unwired inputs and a missing batch are still valid blank frames",()=>{
  for(const type of ["seamless_tile","shape_packing","svg_batch"]){
    const r=run([node(1,type)]);
    assert.deepEqual(checkedOutput(r,1,0,"frame").paths,[]);
  }
});

test("The five lessons demonstrate the documented checks and recoveries",()=>{
  assert.equal(limitsExamples.length,5);
  for(const lesson of limitsExamples){
    const graph=lesson.make(defaults),[a,b]=graph.nodes,id=graph.outputId;
    const c={...ctx,...lesson.canvas,frameCount:24};
    const evaluate=(frameIdx=0)=>evalLevel(graph,{...c,frameIdx});
    const output=()=>checkedOutput(evaluate(),id,0);
    if(lesson.key==="explosion"){
      const r=evaluate(12);
      const pressure=ps=>ps.paths.map(q=>q.pts.map(pt=>pt[2]));
      assert.deepEqual(pressure(r.out[id][0]),pressure(r.out[graph.nodes[3].id][0]));
    }else if(lesson.key==="blobrings"){
      Object.assign(c,{W:420,H:297});
      Object.assign(a.params,{seed:58,count:60,size:40,spacing:-20,pitch:.5,weight:1,solid:1});
      blocked(evaluate(),id,/points/,120000);
      a.params.size=12;
    }else if(lesson.key==="shape_packing"){
      assert.equal(evaluate(23).work[id][0].state,"reduced");
      Object.assign(a.params,{hlines:60,vlines:60,res:1});
      blocked(evaluate(),id,/motif points/,12000);
      a.params.res=3;
      blocked(evaluate(),id,/output points/,118000);
      b.params.count=12;
    }else if(lesson.key==="seamless_tile"){
      Object.assign(a.params,{hlines:60,vlines:60,res:1.5});
      blocked(evaluate(),id,/points/,118000);
      b.params.view="Single unit";
    }else if(lesson.key==="svg_batch"){
      assert.deepEqual(evaluate().out[id].slice(1),[2,0]);
      a.params.page=2;
      assert.deepEqual([...new Set(output().paths.map(q=>q.group))],[6,7,8]);
      a.params.cellW=70;
      assert.deepEqual(evaluate().out[id].slice(1),[2,1]);
      a.params.cellW=50;
    }
    assert.ok(output().paths.length);
  }
});
