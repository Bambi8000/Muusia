import test from "node:test";
import assert from "node:assert/strict";
import { definitions } from "./validate-registry.mjs";
import { graphRuntime,ctx,machine } from "./p4-runtime.mjs";
import { PENS,pathLength } from "../src/defs/helpers.js";
import { DEFAULT_MACHINE as servo,DEFAULT_NEEDLE_MACHINE as needle,readMachineFile,writeMachineFile } from "../src/machine.js";
import { paperExamples } from "../src/paper-examples.js";
import { inspectPaper,MAX_OVERLAP_SEGMENTS } from "../src/plot-inspection.js";
import { plotTiming } from "../src/plot-timing.js";
import { addRecord,profileIssues,recordStatus,timingError } from "../src/plot-records.js";
import { planStops,printMetrics } from "../src/travel-plan.js";
import { replaySettings } from "../src/series-manifest.js";

const {evaluateAt,routeOptimize,toGcode}=graphRuntime();
const defaults=k=>Object.fromEntries(definitions[k].params.map(d=>[d.key,d.def]));
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+" vs "+y);
const path=(pts,layer=0)=>({pts,closed:false,layer});
const art={paths:[{...path([[60,50],[180,50],[180,140],[60,140]],2),closed:true},path([[35,60],[120,120],[240,70]],3)]};
function lesson(key) {
  const l=paperExamples.find(v=>v.key===key);
  const root=l.make(defaults),c={...ctx,...l.canvas,frameCount:1};
  const r=evaluateAt(root,[],c);
  assert.deepEqual(r.errors,{});
  return {ps:r.out[root.outputId][0],c};
}
for(const [k,count,edge,mm] of [
  ["zigzag",91,"top",6.4],["copypoints",69,"left",67.5],["loom",22,"left",1.274734],
  ["symmetry",2,"bottom",15.793883],["explosion",1,"left",27.983679]
]) test(k+" default paper overrun",()=>{
  const d=definitions[k],ps=d.compute(d.ins.map(pin=>pin.type==="paths"?art:undefined),defaults(k),ctx);
  const {paper}=inspectPaper(ps,ctx,machine,PENS);
  assert.equal(paper.count,count);
  near(paper[edge],mm);
  if(k==="copypoints") near(paper.right,45.5);
  if(k==="symmetry") near(paper.top,mm);
});

test("bleed never relaxes machine XY under origin and Y reflection",()=>{
  const {ps,c}=lesson("bleed");
  const prof={...servo,workW:c.W,originX:1,flipY:true,originY:100};
  const r=inspectPaper(ps,c,prof,PENS,3);
  near(r.paper.right,2);
  near(r.ink.right,2.15);
  assert.ok(r.allowed && !r.move && !r.crop);
  near(r.work.right,3);
  near(r.work.bottom,8);
  assert.match(plotTiming(toGcode(ps,c,prof),prof).error,/Outside work area/);
  assert.equal(inspectPaper(ps,c,{...prof,workflow:"svg-external"},PENS).work,null);
});

test("optional connected fixes fit the full footprint and preserve input",()=>{
  const {ps,c}=lesson("bleed"),before=structuredClone(ps);
  const r=inspectPaper(ps,c,servo,PENS);
  for(const [k,settings] of [["move_scale",r.move],["crop",r.crop]]) {
    assert.ok(settings);
    const output=definitions[k].compute([ps],{...defaults(k),...settings},c);
    const fixed=k==="crop"?output[0]:output;
    assert.ok(fixed.paths.length);
    assert.equal(inspectPaper(fixed,c,servo,PENS).ink.count,0);
  }
  assert.deepEqual(ps,before);
  ps.paths[0].__service={every:5};
  assert.equal(inspectPaper(ps,c,servo,PENS).crop,undefined);
});

test("width is independent of minimum gap and respects threshold equality",()=>{
  const {ps,c}=lesson("width");
  const row=width=>inspectPaper(ps,c,servo,[{measurement:{gap:1,width}}]).slots[0];
  assert.equal(row().short,0);
  assert.equal(row(.4).short,0);
  assert.equal(row(.5).short,1);
  assert.ok(!row(-1).known && row(.5).known);
});

test("keep repeated XY, dots and stationary Z separate",()=>{
  const ps={paths:[path([[1,1],[1,1]]),path([[1,1],[1,1],[3,1]]),path([[1,1,.1],[1,1,.4]])]};
  const row=inspectPaper(ps,ctx,machine,PENS).slots[0];
  assert.deepEqual([row.dots,row.zero,row.depth,row.short],[1,1,1,0]);
  const {ps:p,c}=lesson("needle");
  const r=inspectPaper(p,c,needle,PENS);
  assert.equal(r.slots[0].depth,80);
  assert.equal(r.ink,null);
  assert.match(plotTiming(toGcode(p,c,servo),servo).error,/Needle/);
  assert.ok(plotTiming(toGcode(p,c,needle),needle).seconds.lift>0);
});

test("partial reverse overlap, different slots and analysis cap",()=>{
  const {ps,c}=lesson("retrace");
  near(inspectPaper(ps,c,servo,PENS).overdraw,60);
  ps.paths.at(-1).layer=1;
  near(inspectPaper(ps,c,servo,PENS).overdraw,0);
  const pts=Array.from({length:MAX_OVERLAP_SEGMENTS+2},(_,i)=>[i%2,1]);
  pts.at(-1)[0]=400;
  const r=inspectPaper({paths:[path(pts)]},ctx,servo,PENS);
  assert.ok(r.truncated);
  assert.equal(r.work.count,1);
  near(r.overdraw,MAX_OVERLAP_SEGMENTS-1);
});

test("split remnants carry to the next stroke, exact boundary and layer reset",()=>{
  const rule={every:100,split:true,mode:"Pause"};
  const input=[160,40,70,50,90].map((x,i)=>({...path([[0,i],[x,i]],i===4?1:0),__service:rule}));
  const planned=planStops(input);
  assert.deepEqual(planned.filter(p=>p.__stop).map(p=>p.pts[0]),[[100,0],[0,2],[30,3]]);
  near(planned.reduce((sum,p)=>sum+pathLength(p.pts,p.closed),0),410);
});

test("routed pen changes, scheduled stops and manual delays agree with serialized code",()=>{
  const {ps,c}=lesson("service");
  for(const ordered of [ps,routeOptimize(ps,true),routeOptimize(ps,false)]) {
    const code=toGcode(ordered,c,servo),base=plotTiming(code,servo);
    assert.deepEqual(base.events,{changes:1,pauses:4,dips:0});
    assert.equal(printMetrics(ordered,servo,PENS).reduce((n,r)=>n+r.stops,0),4);
    near(plotTiming(code,servo,15,5).total-base.total,35);
    near(base.distance.draw,1190);
  }
});

test("straight segments trigger maintenance and account for park return and dip dwell",()=>{
  const ps={paths:[1,2,3].map(y=>path([[0,y],[60,y]]))};
  const prof={...servo,maintOn:true,maintPark:true,maintEvery:100,maintX:60,maintY:12};
  const code=toGcode(ps,ctx,prof),t=plotTiming(code,prof,0,9);
  assert.equal(t.events.pauses,1);
  near(t.distance.service,20);
  assert.ok(t.seconds.service>=9.2);
  const dip={...servo,dipOn:true,dipEvery:100};
  const td=plotTiming(toGcode(ps,ctx,dip),dip);
  assert.equal(td.events.dips,2);
  assert.ok(td.seconds.service>=1.2);
});

test("feed estimate includes return, calibrated Z movement and settle waits",()=>{
  const {ps,c}=lesson("short");
  const p={...servo,feedDraw:600,feedTravel:1200,endG:"G0 X0 Y0 F1200"};
  const estimate=plotTiming(toGcode(ps,c,p),p);
  near(estimate.seconds.draw,10);
  near(estimate.seconds.travel,Math.hypot(55,80)/20);
  near(estimate.seconds.return,Math.hypot(155,80)/20);
  near(estimate.seconds.settle,.36);
  assert.ok(plotTiming(toGcode(ps,c,machine),machine).seconds.lift>0);
  const other=lesson("long");
  assert.ok(plotTiming(toGcode(other.ps,other.c,p),p).total>estimate.total);
});

const fixture={date:"2026-01-02",sample:"Fixture",material:"Synthetic",slot:0};
const observation={...fixture,kind:"hardware",test:"Servo",result:"Pass",notes:"Form test"};
test("hardware status is per profile and pen, dated, and survives file round trip",()=>{
  const tests=p=>recordStatus(p,PENS).tests;
  assert.deepEqual(tests(servo).map(t=>t.result),["Untested","Untested"]);
  assert.equal(tests(machine)[0].test,"Bed Z");
  assert.equal(tests(needle)[0].test,"Needle Z");
  assert.equal(tests({...servo,workflow:"svg-external"}).length,0);
  const p=addRecord(servo,observation,PENS);
  const {prof}=readMachineFile(JSON.parse(writeMachineFile(p)));
  assert.equal(tests(prof)[0].result,"Pass");
  assert.equal(recordStatus(prof,PENS,[1]).tests[0].result,"Untested");
  assert.equal(tests({...prof,feedDraw:100})[0].result,"Untested");
  assert.equal(recordStatus(prof,[{name:"Other"}]).tests[0].result,"Untested");
  assert.equal(tests(addRecord(prof,{...observation,result:"Fail"},PENS))[0].result,"Fail");
  assert.throws(()=>addRecord(servo,{...observation,date:"2026-02-31"},PENS));
  assert.throws(()=>addRecord(servo,{...observation,test:"Needle Z"},PENS));
  assert.throws(()=>addRecord({...servo,servoUp:servo.servoDown},observation,PENS));
  assert.ok(profileIssues({...needle,zMode:"servo"}).length);
  assert.ok(profileIssues({...machine,penDown:5}).length);
});

test("time errors keep their sign, observations cannot change machine replay hash",async()=>{
  const time={...fixture,kind:"time",test:"Short route",estimate:11,actual:10};
  assert.deepEqual(timingError(time),{seconds:1,percent:10});
  assert.equal(timingError({...time,estimate:9}).percent,-10);
  assert.throws(()=>addRecord(servo,{...time,actual:0},PENS));
  const p=addRecord(servo,time,PENS);
  assert.equal(recordStatus(p,PENS).tests[0].result,"Untested");
  const hash=async prof=>(await replaySettings({root:{nodes:[]},ctx,pens:PENS},"gcode","test",prof,"fixture")).machineSha256;
  assert.equal(await hash(servo),await hash(p));
  assert.notEqual(await hash(servo),await hash({...p,feedDraw:100}));
});
