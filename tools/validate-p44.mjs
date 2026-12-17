import {test} from "node:test";
import assert from "node:assert/strict";
import {timelineExamples} from "../src/timeline-examples.js";
import {definitions} from "./validate-registry.mjs";
import {ctx,graphRuntime,machine} from "./p4-runtime.mjs";
import {PENS} from "../src/defs/helpers.js";
import {seriesScan} from "../src/series-analysis.js";
import {replaySettings,readReplay,sealBatch} from "../src/series-manifest.js";
import {splitFramePens,penFrameName,finishPenPasses} from "../src/frame-export.js";
import {svg} from "../learn/lib/study-runtime.mjs";

const {evaluateAt,routeOptimize}=graphRuntime();
const defaults=k=>Object.fromEntries(definitions[k].params.map(d=>[d.key,d.def]));
const copy=v=>JSON.parse(JSON.stringify(v));
function project(key,count=12) {
  const lesson=timelineExamples.find(l=>l.key===key);
  const root=lesson.make(defaults);
  return {root,ctx:{...ctx,...lesson.canvas,frameCount:count},stack:[],id:root.outputId,
    port:0,pens:copy(PENS),optimize:false,preserve:true,byPen:false};
}
function scan(req,evaluate=evaluateAt) {
  const check=seriesScan(req,evaluate,routeOptimize);
  for(let i=0;i<req.ctx.frameCount;i++) check.step();
  return check.finish().analysis;
}
const draw=(req,i)=>evaluateAt(req.root,req.stack,{...req.ctx,frameIdx:i},req.id).out[req.id][req.port];

test("one frame has no synthetic return step",()=>{
  let calls=0;
  const a=scan(project("loop",1),(...args)=>{calls++;return evaluateAt(...args);});
  assert.equal(calls,1);
  assert.equal(a.kind,"Single frame");
  assert.equal(a.wrap,undefined);
});
test("orbit has a nonzero return step and equal cycle starts",()=>{
  const a=scan(project("loop"));
  assert.equal(a.kind,"Loop");
  assert.ok(a.wrap.mm>6);
  assert.equal(a.restart.mm,0);
  assert.equal(a.warning,undefined);
  assert.deepEqual(a.next.pens,a.first.pens);
});
test("End includes the endpoint, Hold preserves its discontinuity",()=>{
  for(const [lesson,kind] of [["hold","Hold"],["end","End"]]) {
    const req=project(lesson),a=scan(req);
    assert.equal(a.kind,kind);
    assert.equal(Math.round(a.wrap.mm),36);
    assert.equal(a.warning,undefined);
    if(kind==="End") assert.equal(a.restart,undefined);
    else {
      assert.equal(a.restart.mm,0);
      assert.deepEqual(draw(req,5),draw(req,0));
      assert.deepEqual(draw(req,6),draw(req,11));
    }
  }
});
test("a recorded wire overrides End and reports drift only for partial takes",()=>{
  const req=project("take");
  assert.equal(scan(req).restart.mm,16);
  assert.match(scan(req).warning,/differs/);
  assert.equal(scan(project("take",10)).restart.mm,0);
  req.root.edges=req.root.edges.filter(e=>e.toPort!=="p:dx");
  assert.equal(scan(req).kind,"End");
});
test("ordered comparisons distinguish swapped pens, changed topology and abrupt returns",()=>{
  const req=project("loop",5);
  const evaluate=(change)=> (root,stack,c,id)=>{
    const i=c.frameIdx;
    const paths=[0,1].map(n=>({layer:n,closed:false,pts:[[10+i,20+n],[15+i,25+n]]}));
    if(i===4) change(paths);
    return {out:{[id]:[{paths}]}};
  };
  const pens=scan(req,evaluate(paths=>paths.forEach(p=>p.layer=1-p.layer)));
  assert.equal(pens.wrap.penChange,true);
  assert.match(pens.warning,/Return step/);
  assert.equal(scan(req,evaluate(paths=>paths[0].closed=true)).wrap.mm,null);
  assert.equal(scan(req,evaluate(paths=>paths.length=0)).last.lifts,0);
});
test("a moving drawing uses a single source anchor and a saved scale over the full sheet",()=>{
  const req=project("lock"),fit=req.root.nodes.at(-1);
  assert.deepEqual(scan(req).fit,fit.seriesFit);
  fit.params.mode="Fit (contain)";
  const plan=scan(req).fit;
  fit.params.mode="Series lock";
  fit.seriesFit=plan;
  const restored=copy(req);
  for(let i=0;i<12;i++) assert.deepEqual(draw(restored,i),draw(req,i));
  assert.ok(draw(req,0).paths[0].pts[0][0]-draw(req,6).paths[0].pts[0][0]>50);
  req.root.nodes[1].params.travelX=60;
  const a=scan(req);
  assert.deepEqual(a.outside,[1,2,6,7,8,12]);
  fit.seriesFit=a.fit;
  assert.ok(fit.seriesFit.scale<plan.scale);
  assert.deepEqual(scan(req).outside,[]);
});
test("anchored scaling keeps depth samples and a common point fixed even when bounds vary",()=>{
  const fit=definitions.fit_canvas;
  const move=x=>fit.compute([{paths:[{layer:2,pts:[[30,40,.5],[x,40,1.5]]}]}],
    {mode:"Series lock",margin:12},ctx,{seriesFit:{x:30,y:40,scale:.75}}).paths[0];
  assert.deepEqual(move(50).pts[0],move(400).pts[0]);
  assert.deepEqual(move(50).pts[0],[ctx.W/2,ctx.H/2,.5]);
  assert.equal(move(50).pts[1][2],1.5);
});
const settings=(req,expected,kind="svg")=>replaySettings(req,kind,"2.231",machine,"Study",expected);
async function batch(req,expected) {
  const meta=await settings(req,expected),files=[];
  const encode=ps=>svg(req.optimize?routeOptimize(ps,req.preserve):ps,req.ctx);
  for(let frame=0;frame<req.ctx.frameCount;frame++) {
    const ps=draw(req,frame);
    if(req.byPen) {
      for(const {pen,ps:part} of splitFramePens(ps,req.pens)) files.push({
        name:penFrameName("Study",pen,frame,"svg"),text:encode(part),frame,pen,pathCount:part.paths.length});
    } else files.push({name:"frame-"+frame+".svg",text:encode(ps)});
  }
  return sealBatch(req.byPen?finishPenPasses(files,{...req.ctx,kind:"svg",pens:req.pens,outputPort:req.port}):files,meta,expected);
}
for(const byPen of [false,true]) test("replay saved take and seed twice without hardware · "+(byPen?"by pen":"by frame"),async()=>{
  const req={...project("replay"),byPen,optimize:true};
  const files=await batch(req),manifest=JSON.parse(files.at(-1).text);
  const r=readReplay(manifest);
  assert.equal(r.seeds[0].value,72);
  assert.equal(r.takes[0].samples,6);
  assert.deepEqual(r.sourceFrameIndices,Array.from({length:12},(_,i)=>i));
  if(byPen) assert.deepEqual(manifest.passes.map(p=>p.pen),[0,2]);
  assert.deepEqual(await batch(copy(req),manifest),files);
  manifest.replay.files.reverse();
  await assert.rejects(batch(req,manifest),/print order changed/);
});
test("manifest rejects changed geometry, seed, take, frame count, output, palette and settings",async()=>{
  const req=project("replay");
  const m=JSON.parse((await batch(req)).at(-1).text);
  for(const mutate of [
    q=>q.root.nodes[0].params.margin++,q=>q.root.nodes[4].params.seed++,
    q=>q.root.nodes[1].take.frames[0][0]++,q=>q.ctx.frameCount--,
    q=>q.port++,q=>q.id++,q=>q.pens.reverse(),q=>q.optimize=true,q=>q.ctx.W++
  ]) {
    const q=copy(req);
    mutate(q);
    await assert.rejects(settings(q,m),/Replay mismatch/);
  }
  assert.throws(()=>readReplay({}),/manifest/);
  assert.throws(()=>readReplay({...m,replay:{...m.replay,kind:"receipt"}}),/manifest/);
});
test("a non-primary output survives a one-frame replay",async()=>{
  const req=project("loop",1);
  req.root.nodes.push({type:"splitpens",id:9003,params:defaults("splitpens")});
  req.root.edges.push({from:req.id,to:9003,fromPort:0,toPort:0});
  req.id=9003;
  req.port=1;
  const files=await batch(req),manifest=JSON.parse(files.at(-1).text);
  assert.equal(manifest.replay.outputPort,1);
  assert.deepEqual(await batch(copy(req),manifest),files);
  assert.equal(files.length,2);
});
test("an odd number of Frame pulses changes the next pen pass without changing XY",()=>{
  const a=scan(project("toggle"));
  assert.equal(a.restart.mm,0);
  assert.equal(a.restart.penChange,true);
  assert.equal(a.first.pens.length,1);
  assert.equal(a.next.pens.length,2);
  assert.match(a.warning,/differs/);
  const even=scan(project("toggle",16));
  assert.equal(even.restart.penChange,false);
  assert.equal(even.warning,undefined);
});
test("explicit timing overrides inference for mixed and grouped motion",()=>{
  const req=project("end");
  assert.match(scan({...req,timing:"Loop"}).warning,/Return step/);
  assert.equal(scan({...req,timing:"Hold"}).warning,undefined);
  assert.equal(scan({...project("loop"),timing:"End"}).restart,undefined);
});
