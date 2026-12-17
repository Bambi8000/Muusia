import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {definitions} from "./validate-registry.mjs";
import {graphRuntime,machine} from "./p4-runtime.mjs";
import {threadSession} from "../src/defs/portrait-string-art.js";
import {ringDistance} from "../src/defs/ring-gap.js";
import {creativeExamples} from "../src/creative-examples.js";

const {evaluateAt,toGcode}=graphRuntime();
const ctx={W:210,H:160,frameCount:24,frameIdx:0};
const defaults=k=>Object.fromEntries(definitions[k].params.map(p=>[p.key,p.def]));
const sample={paths:[{pts:[[30,20],[95,30],[160,90],[55,135]],closed:true,layer:4},{pts:[[1,2],[3,4]],closed:false,layer:0}]};
const run=(k,input,params,more={})=>definitions[k].compute([input],{...defaults(k),...params},{...ctx,...more});
const sha=obj=>createHash("sha256").update(JSON.stringify(obj)).digest("hex");
const dashed={kind:"style",mode:"Dashed",vary:.4,seed:1,dash:3,gap:2};
const moving={breath:40,phase:55,connectors:1};

// Baselines captured from 2.232 before the extra outputs were added.
test("Fourier retains both historical drawing modes",()=>{
  assert.equal(sha(run("fourier",sample,{})[0]),"a084832e3d249c5466448f56626da457b746bd9e3ff9604a59c55be53d0e165c");
  assert.equal(sha(run("fourier",sample,{epi:true})[0]),"294c9bdde2f5f7befef9219ebe09da09f97346b3bcb072513c6510f47ba80a30");
});
test("Fourier separates phase and pen from the contour and reports reconstruction error",()=>{
  const results=[];
  const [outline,cycles]=run("fourier",sample,{epiPen:3},{report:x=>results.push(x)});
  assert.match(results[0],/RMS error/);
  const [fixed,shifted]=run("fourier",sample,{phase:73,epiPen:3});
  assert.deepEqual(outline,fixed);
  assert.notDeepEqual(shifted,cycles);
  assert.ok(cycles.paths.length>1 && cycles.paths.every(p=>p.layer===3 && p.closed));
  assert.deepEqual(run("fourier",sample,{epiPen:3,phase:360})[1],cycles);
  const [all]=run("fourier",sample,{epi:true});
  assert.deepEqual(all.paths.slice(1,-1).map(p=>p.pts),cycles.paths.map(p=>p.pts));
  assert.equal(outline.paths.at(-1).closed,false);
  assert.equal(run("fourier",sample,{keepOpen:false})[0].paths.length,1);
});
test("sample cache handles harmonic changes, cloned contours and edited points",()=>{
  const before=run("fourier",sample,{harm:3});
  const edited=structuredClone(sample);
  assert.notDeepEqual(run("fourier",edited,{harm:11}),before);
  assert.deepEqual(run("fourier",edited,{harm:3}),before);
  edited.paths[0].pts[0][0]+=5;
  assert.notDeepEqual(run("fourier",edited,{harm:3}),before);
  assert.deepEqual(run("fourier",null,{}),[{paths:[]},{paths:[]}]);
});
test("Blob Rings keeps original path order, staggered dash seeds and disjoint parts",()=>{
  for(const [style,params,expected] of [
    [null,{},"f42fadeabd67d9796bd0a7fed524db283ecdcb7e920f9113396716d341980b32"],
    [dashed,moving,"791d5e484f2c4bc2edba7e9bbc2aa8fc95aa4b9aabb7e3f15083df019c7515b0"]
  ]) {
    const [all,rings,links]=run("blobrings",style,params);
    assert.equal(sha(all),expected);
    assert.ok(rings.paths.length && links.paths.length);
    assert.deepEqual([...rings.paths,...links.paths].map(sha).sort(),all.paths.map(sha).sort());
    rings.paths[0].pts[0][0]=999;
    assert.equal(sha(all),expected);
  }
  assert.equal(run("blobrings",null,{connectors:0})[2].paths.length,0);
  assert.ok(run("blobrings",null,{}, {W:10,H:10}).every(r=>!r.paths.length));
});
test("minimum clearance considers the weighted edges of each band and crossing chords",()=>{
  const a=[[[0,0],[4,0]],[[0,1],[4,1]]];
  assert.equal(ringDistance(a,[[[1,2],[3,2]]]),1);
  assert.equal(ringDistance(a,[[[2,-2],[2,2]]]),0);
  const notes=[];
  const check=lineWidth=>run("blobrings",null,{...moving,solid:0,wobble:0,satellites:0,weight:.5,pitch:2,checkGap:true,lineWidth},{report:x=>notes.push(x)});
  assert.deepEqual(check(.02),check(3));
  assert.match(notes[1],/ink overlaps/);
  assert.notEqual(notes[0],notes[1]);
});

const lesson=creativeExamples.find(l=>l.key==="portrait");
const node=lesson.make(defaults).nodes[0];
function fit(params={},saved,source=node,onSave=()=>{}) {
  const notes=[];
  const drawing=definitions.portrait.compute([],{...node.params,stringLines:600,...params},{
    ...ctx,report:s=>notes.push(s),
    [threadSession]:(_,source)=>({source,saved,save:state=>onSave(structuredClone(state))})
  },source);
  return {drawing,note:notes[0]};
}
test("a real interruption at block two resumes to the exact fresh route",()=>{
  let checkpoint;
  assert.throws(()=>fit({},null,node,state=>{
    checkpoint=state;
    if(state.planned===256) throw Error("cancel");
  }),/cancel/);
  const resumed=fit({},checkpoint);
  assert.match(resumed.note,/256 reused/);
  assert.deepEqual(resumed.drawing,fit().drawing);
  assert.deepEqual(fit({stringLines:101},checkpoint).drawing,fit({stringLines:101}).drawing);
  assert.equal(checkpoint.route.length,257);
});
test("changing the image, seed, width, focus or canvas settings discards an old fit",()=>{
  let checkpoint;
  fit({stringLines:100},null,node,state=>{checkpoint=state;});
  const other=structuredClone(node);
  other.data.img.g=other.data.img.g.map(v=>1-v);
  for(const [params,source] of [[{},other],[{seed:55},node],[{stringWidth:.18},node],[{focusBoost:1},node],[{margin:18},node]]) {
    const result=fit(params,checkpoint,source);
    assert.match(result.note,/· 0 reused/);
    assert.deepEqual(result.drawing,fit(params,null,source).drawing);
  }
});
test("a higher requested cap extends the previous prefix and a white source clears the session",()=>{
  let checkpoint;
  const first=fit({stringLines:100},null,node,state=>{checkpoint=state;});
  const extended=fit({},checkpoint);
  assert.match(extended.note,/128 reused/);
  assert.deepEqual(first.drawing.paths[0].pts,extended.drawing.paths[0].pts.slice(0,101));
  const white=structuredClone(node);
  white.data.img.g.fill(0);
  fit({},checkpoint,white,state=>{checkpoint=state;});
  assert.equal(checkpoint,null);
});

for (const lesson of creativeExamples) test(lesson.key+" tutorial exports complete pen passes",()=>{
  const root=lesson.make(defaults);
  const frames=new Set();
  for(let i=0;i<24;i++) {
    const c={...ctx,frameIdx:i};
    const result=evaluateAt(root,[],c);
    assert.deepEqual(result.errors,{});
    const ps=result.out[root.outputId][0];
    const gcode=toGcode(ps,c,machine);
    assert.match(gcode,/; done$/);
    assert.equal((gcode.match(/CHANGE PEN ->/g)||[]).length,lesson.key==="portrait"?0:1);
    frames.add(sha(ps));
  }
  assert.ok(frames.size>5);
});
