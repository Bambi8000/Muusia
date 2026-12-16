import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {defs, glitchExamples, patch, svg} from "../learn/glitch/fixtures.mjs";
import {validateGlitch} from "../learn/glitch/validate.mjs";
import {EXAMPLES} from "../src/examples.js";
import {sideRuns, readRhythm, rhythmAt, crossingCount} from "../src/defs/deformation.js";

const ctx={W:297,H:210,frameIdx:6,frameCount:12};
const params=key=>Object.fromEntries(defs[key].params.map(p=>[p.key,p.def]));
const source={paths:[
  {pts:[[30,20],[120,130],[200,60],[70,55]],closed:true,layer:2},
  {pts:[[42,65],[103,158],[225,98]],closed:false,layer:4}
]};
const run=(key,over={},ins=[source],extra={})=>defs[key].compute(ins,{...params(key),...over},{...ctx,...extra});
const line=(...pts)=>({pts,closed:false,layer:2});
const hash=o=>createHash("sha256").update(JSON.stringify(o)).digest("hex");
// P3.1 primary output with the same input paths, canvas and default controls.
const original =
{
  "glitch": "35a112d08e79e3690020b681a194191a6f8d62a3643ec9aa6bf3dd322dee7620",
  "glitch3d": "d7e371183c44cbbcee6b68728299d3c9001e5a829361d66764ec6cd91a646d3b",
  "glitch_loom": "6c975554adfbb1aa2b61e2da5916aca46086618b845757286badabf323c15c79",
  "flash_distort": "3867e827733e95b92b637d2ae5f66e6e76a24c9a22b9b5b60b61397d53ea3c42",
  "cellular_mosaic": "0885703342cf65f6d67bed74ac67e6530f95325e3eb561f617ec68dcaec85e1c",
  "origami_glitch_fold": "1b4103fb6fd49626f6fcb073364500f816888ebd31f1a51c1d1353d98583c9e7",
  "torn": "8a856a0519f020e3c4defa3e24f897a284139c05b0f1e61aeddcdfce35b64f59",
  "smear": "35a6c0cc05af59bf9ebc3c76fc0253c6841e75e00a5b563643dd16ed838184c6",
  "magnet": "2d21fbd86b6801ac55ada494e43b4ebe88a59df1eec148e429bd8bacf4b7092c",
  "tangle": "86277d39a3d9ac1588a97b5516aa3a71fd7f3189d2c0028f3cfe7de63fdda0af",
  "squiggle": "83e7323bddcbd2f4d4da4a775dcacff9053e0cd9db5f1b1ba6f9f0556a916770",
  "stripediscs": "d95acc3d42b29314dc36aa676ea4303b92a7efaed7130fbd5c1a80b8ed2f9077",
  "barbed_wire": "3e257e703ccf4f78f252337d49a76dd950562e4da8201512ad294be9f6707f77"
};
for(const [key,fingerprint] of Object.entries(original)){
  const result=run(key);
  assert.equal(hash(Array.isArray(result)?result[0]:result),fingerprint,key);
  const study=glitchExamples.find(l=>l.key===key);
  assert.ok(EXAMPLES.includes(study),key+" missing from Help");
  const project=patch(study);
  for(const node of project.root.nodes) for(const pd of defs[node.type].params){
    const value=Object.hasOwn(node.params,pd.key)?node.params[pd.key]:pd.def;
    if(pd.options) assert.ok(pd.options.includes(value),node.type+"."+pd.key);
    if(pd.type==="slider") assert.ok(value>=pd.min && value<=pd.max,node.type+"."+pd.key);
  }
}
for(const bad of ["","1 nope","2","Infinity","1 ".repeat(65)]) assert.throws(()=>readRhythm(bad),/rhythm/);
const pattern=readRhythm("1,0 -1 0");
assert.deepEqual(readRhythm("1 0 −1 0"),pattern);
assert.equal(rhythmAt(pattern,-2,360),-1);
assert.equal(rhythmAt(pattern,0,45),0.5);
const guides=[], reports=[];
const watch={guide:pts=>guides.push(pts),report:msg=>reports.push(msg)};
const protectedLine=line([5,105,1],[292,105,2]);
const rows={paths:[protectedLine,...Array.from({length:25},(_,i)=>line([0,i],[250,i]))]};
const lock={amount:100,lock:4,skip:90,ghost:true};
const protectedDrawing=run("glitch",lock,[rows],watch);
assert.deepEqual(protectedDrawing.paths[0],protectedLine);
assert.ok(guides.length>0);
assert.equal(guides.length+protectedDrawing.paths.length,rows.paths.length);
assert.equal(svg(protectedDrawing,ctx),svg(run("glitch",{...lock,ghost:false},[rows]),ctx));
assert.deepEqual(defs.glitch.overlay({...params("glitch"),...lock},ctx),[{kind:"circle",cx:148.5,cy:105,r:4}]);

const delay={split:true,delay:180,overlap:true};
guides.length=0;
const relief=run("glitch3d",delay,[source],watch);
assert.ok(guides.length>0);
assert.notEqual(hash(relief),hash(run("glitch3d",delay,[source],{frameIdx:0})));
assert.equal(hash(run("glitch3d")),hash(run("glitch3d",{},[source],{frameIdx:0})));

const [fabric,warp,weft]=run("glitch_loom",{gap:0.5,fray:1});
assert.ok(warp.paths.length && weft.paths.length);
assert.deepEqual(fabric.paths.map(hash).sort(),[...warp.paths,...weft.paths].map(hash).sort());
for(const [key,mode] of [["flash_distort",{shiftMode:"Rhythm"}],["squiggle",{mode:"Rhythm",lock:"Paper X"}]]){
  assert.equal(hash(run(key,mode)),hash(run(key,{...mode,phase:360})));
  assert.notEqual(hash(run(key,mode)),hash(run(key,{...mode,phase:90})));
  assert.throws(()=>run(key,{...mode,rhythm:"oops"}),/rhythm/);
}
guides.length=0;
assert.equal(hash(run("flash_distort",{closures:true},[source],watch)),hash(run("flash_distort")));
assert.ok(guides.length>0);
const cells={paths:[line([2,5],[18,5])]};
const pair={scale:10,pair:"Across",measure:true};
assert.equal(run("cellular_mosaic",{...pair,link:0},[cells]).paths.length,2);
assert.equal(run("cellular_mosaic",{...pair,link:100},[cells],watch).paths.length,1);
assert.match(reports.at(-1),/Shortest edge/);

const folds={passes:3,turn:40,alternate:true};
const history=run("origami_glitch_fold",{...folds,history:true});
assert.equal(history.paths.length,source.paths.length*3);
assert.deepEqual(history.paths.slice(-2),run("origami_glitch_fold",folds).paths);
const axes=defs.origami_glitch_fold.overlay({...params("origami_glitch_fold"),...folds},ctx);
assert.equal(axes.filter(g=>g.kind==="arrow").length,3);
const square={pts:[[-1,0,2],[1,0,4],[1,1,6],[-1,1,4]],closed:true,layer:3};
const cut=sideRuns([square],p=>p[0]);
for(const {paths} of cut){
  assert.equal(paths.length,1);
  assert.equal(paths[0].closed,false);
  assert.equal(paths[0].layer,3);
  assert.equal(paths[0].pts.length,4);
  assert.deepEqual(paths[0].pts.filter(pt=>pt[0]===0).map(pt=>pt[2]).sort(),[3,5]);
}
const [initial,minus,plus]=run("torn",{progress:0,angle:0,offset:0});
assert.deepEqual(initial,source);
assert.ok(minus.paths.length && plus.paths.length);
assert.ok(minus.paths.every(p=>p.pts.every(pt=>pt[1]<=105.000001)));
assert.ok(plus.paths.every(p=>p.pts.every(pt=>pt[1]>=104.999999)));
assert.notEqual(hash(run("torn",{progress:50,detail:1})),hash(run("torn",{progress:100,detail:1})));

const bridge={mode:"Free (bridge)",edge:"All",zx:40,zy:40,zw:50,zh:50};
const bar={paths:[line([48,5],[48,155])]};
guides.length=0;
assert.deepEqual(run("smear",{...bridge,warn:20},[bar],watch),run("smear",bridge,[bar]));
assert.equal(guides.length,1);
const streak={...bridge,mode:"Vertical",edge:"Top"};
assert.notEqual(hash(run("smear",streak,[bar])),hash(run("smear",{...streak,taper:90},[bar])));
const pole={paths:[line([50,55,9],[60,70])]};
assert.deepEqual(run("magnet",{second:true,x2:50,y2:55}),run("magnet",{},[source,pole]));
assert.notEqual(hash(run("magnet")),hash(run("magnet",{},[source,pole])));
assert.equal(crossingCount([line([0,0],[1,1]),line([1,0],[0,1]),line([0,0],[1,0])]),1);
assert.equal(crossingCount([line(...Array(18002).fill([0,1]))]),null);
assert.deepEqual(run("tangle",{unwind:100,countCross:true},[source],watch),source);
assert.match(reports.at(-1),/Proper crossings/);

const stripes=phase=>run("stripediscs",{sync:true,phase},[]);
assert.equal(hash(stripes(0)),hash(stripes(360)));
assert.notEqual(hash(stripes(0)),hash(stripes(180)));
assert.equal(hash(run("stripediscs",{sync:true,phase:90})),hash(run("stripediscs")));
const corners={paths:[line([10,10],[30,10],[30,30],[50,30],[50,50])]};
const ornaments={bendLimit:30,spacing:4,length:5};
guides.length=0;
const clear=run("barbed_wire",{...ornaments,bounds:true},[corners],watch);
assert.ok(guides.length>0);
assert.equal(hash(clear),hash(run("barbed_wire",ornaments,[corners])));
assert.ok(clear.paths.length<run("barbed_wire",{...ornaments,bendLimit:0},[corners]).paths.length);
validateGlitch();
console.log("P3.2 · 13 default drawings, animation, cut paths, guides and output ports verified");
