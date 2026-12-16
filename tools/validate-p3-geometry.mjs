import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {geometryExamples,defs,patch} from "../learn/geometry/fixtures.mjs";
import {validateGeometry} from "../learn/geometry/validate.mjs";
import {EXAMPLES} from "../src/examples.js";
import {pathLength} from "../src/defs/helpers.js";
import {cutThread,weavePlane} from "../src/defs/pattern-geometry.js";

const reports=[],guides=[];
const ctx={W:210,H:160,frameIdx:0,frameCount:24,report:v=>reports.push(v),guide:g=>guides.push(g)};
const defaults=key=>Object.fromEntries(defs[key].params.map(p=>[p.key,p.def]));
const run=(key,over={})=>{
  reports.length=0;
  guides.length=0;
  return defs[key].compute([],{...defaults(key),...over},ctx);
};
const length=ps=>ps.paths.reduce((sum,p)=>sum+pathLength(p.pts,p.closed),0);
const hash=v=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
// P3.2 primary outputs for the same canvas and dummy path/style input.
const original=
{
  "broken_grid": "2b776c4fe3f4bbbd9662b24140223c37278e1b9a56fd42bbfd5d74f847cdfe8d",
  "chain": "3eb855c4e24992d17037d73e71a48579967f3368ed26f104fe39cf9973a9a5c5",
  "clockface": "980b3060b1e2fbf9652cf18902a8e4a114d83f558a4d5c44785681cbca34b965",
  "dazzle": "eca07128fb3b2a416edb5e9534b959683996e8261f77e37c24865eb5d1d7819d",
  "dice_pips": "8492df6a500155d99670dec9be5cf3608caf17ad86dee50c2a47ad18f66861c3",
  "fmrose": "f6dfa1d4782bcfe920565fee1c08f27b433bbf30a69f9d4530b11f3f22023c3d",
  "girih": "a9bc81cc069d6055c6cc92db28d659acb9c32bb07e354280e3f6e7f35c842fe2",
  "linezones": "bad30a0be7ce56a939b55ece87e6c621e1c3936133c9c39223076257a5dd1824",
  "mini_squares": "4e210bb7e989c68bb8d122a190e1b7ab4230f0a4b56f609bceb833fd91d46b9a",
  "nested_circles": "870a9cc9816c00ec2dd2d9738f20d35a3decfaf04c4d618679d155d6266078b5",
  "op_tunnel": "7f9036d891fd568f22cf71c2ef1377c0a1cbd0e2d2ec239372b7eed48fbd6586",
  "pins": "cf962cc21ff6251c97dce1005fb7fbb271af88843ca8925639c9046d2711bbbd",
  "plaid": "d20bdc2df872477211469276d1f21dc8a4bc8bd26a0ed926d57c011936093da9",
  "retromesh": "cc52a87b98f7f920ddcb28b90cef9d7fe38b9b1243f24b9698da450ca59e19f3",
  "sand_line_hatch": "0aa0c10e04c9d4410c05b10f61621364776d9002f2f1b0346f360570f764bc99",
  "tiles": "48458e2d61afec0c271dce7d77a43ed9d6b2c1379c33418acbc4905cce5b6ef3",
  "volcano": "2e4f14be66327e42569eaa6ceacb35f1505a22486e516f3b16fe52922e159dda"
};
const sample={paths:[
  {pts:[[30,20],[120,130],[200,60],[70,55]],closed:true,layer:2},
  {pts:[[42,65],[103,158],[225,98]],closed:false,layer:4}
]};
for(const [key,fingerprint] of Object.entries(original)){
  const result=defs[key].compute([sample],defaults(key),{W:297,H:210,frameIdx:6,frameCount:12});
  assert.equal(hash(Array.isArray(result)?result[0]:result),fingerprint,key+" default");
  const lesson=geometryExamples.find(l=>l.key===key);
  assert.ok(EXAMPLES.includes(lesson),key+" missing in Help");
  const node=patch(lesson).root.nodes[0];
  for(const pd of defs[key].params){
    const value=node.params[pd.key];
    if(pd.options) assert.ok(pd.options.includes(value),key+"."+pd.key);
    if(pd.type==="slider") assert.ok(pd.min<=value && value<=pd.max,key+"."+pd.key);
  }
  const motion=defs[key].params.find(q=>q.key===node.motion.key);
  assert.ok(motion && (!motion.showIf || motion.showIf(node.params)),key+" hidden animated parameter");
  for(const v of [node.motion.from,node.motion.to]) assert.ok(motion.min<=v && v<=motion.max,key);
}

assert.deepEqual(cutThread([[0,0],[4,0],[4,6]],[[5,7],[3,6]]),[[[0,0],[3,0]],[[4,3],[4,6]]]);
const threads=[{fam:0,li:0,pts:[[0,5],[10,5]]},{fam:1,li:0,pts:[[5,0],[5,10]]}];
weavePlane(threads,{warpGap:2,weftGap:4},ctx);
assert.deepEqual(threads.map(t=>t.cuts),[[[4,6]],[]]);
const cloth={grids:2,wobble:0,dropout:0,bands:1};
assert.ok(length(run("plaid",{...cloth,weave:true}))<length(run("plaid",cloth)));
for(const tiling of ["Hexagons","Squares"]){
  const [tiles,braid]=run("girih",{tiling,joins:true});
  assert.match(reports[0],/^0 broken/);
  assert.ok(braid.paths.length>0 && Math.abs(length(tiles)-length(braid))<1e-6);
  assert.ok(length(run("girih",{tiling,under:1})[1])<length(braid));
  assert.deepEqual(run("girih",{tiling,tileLines:true})[1],braid);
}
const map={paint:true,shape:"Triangle",other:"Circle",grid:3,cols:3,rows:3,cells:["100","010","001"]};
assert.deepEqual(run("tiles",map).paths.slice(0,3).map(p=>p.pts.length),[48,3,3]);
assert.equal(hash(run("tiles",map)),hash(run("tiles",{...map,mapShift:3})));
run("tiles",{...map,shape:"Superellipse",sizeX:100,superN:8,rot:45,overhang:true,clipCell:true});
assert.ok(guides.length>0);
const zones={anchor:true,balance:1,solidP:0,ditherP:1,diag:0,gap:0,frame:0,pitch:2,cell:3};
assert.equal(hash(run("linezones",zones)),hash(run("linezones",{...zones,offset:360})));
assert.ok(run("linezones",zones).paths.every(({pts:[[x,y]]})=>x%2===0 && (Math.floor(y/3+1e-8)+x/2)%2===0));
assert.deepEqual(run("broken_grid",{fracture:0}),run("broken_grid",{preserve:100}));
assert.throws(()=>run("chain",{series:"1 0 foo"}),/link sizes/);
assert.notEqual(hash(run("chain")),hash(run("chain",{series:"1 0.6"})));
const dazzle=run("dazzle",{avoid:85,blank:0});
assert.equal(hash(dazzle),hash(run("dazzle",{avoid:85,blank:0,check:true})));
assert.ok(guides.length>0);
const face={mode:"Custom",points:[[0,0],[1,1]],frame:"None",fill:"Outline"};
const dots=run("dice_pips",face);
assert.equal(dots.paths.length,2);
assert.ok(dots.paths.every(q=>q.pts.every(([x,y])=>Math.abs(x-105)<=19+1e-8 && Math.abs(y-80)<=19+1e-8)));
const clock=run("clockface",{highlight:true,phase:90});
assert.equal(clock.paths.filter(p=>p.layer===2).length,5);
assert.equal(clock.paths[3].layer,2);
const doubled=run("fmrose",{ratio:true,multiple:2}).paths[0].pts;
const direct=run("fmrose",{fc:10,fm:6}).paths[0].pts;
assert.deepEqual(doubled.filter((_,i)=>i%2===0),direct);
const maurer={mode:"Maurer",petals:5,angleStep:71,first:true};
assert.equal(run("fmrose",maurer).paths[0].pts.length,180);
assert.throws(()=>run("fmrose",{...maurer,angleStep:36}),/collapses/);
const nest={cell:6,maxsize:2,nest:3,nestp:1};
const base=run("mini_squares",{...nest,generation:0});
assert.ok(base.paths.length<run("mini_squares",nest).paths.length);
assert.equal(hash(base),hash(run("mini_squares",{...nest,clearance:3})));
assert.ok(run("nested_circles",{inner:50,bg:"Transparent"}).paths.length>run("nested_circles",{inner:200,bg:"Transparent"}).paths.length);
const tunnel={fillStep:0.4,glitches:0};
assert.ok(run("op_tunnel",{...tunnel,layers:2}).paths.length<run("op_tunnel",tunnel).paths.length);
assert.ok(run("op_tunnel",{...tunnel,clearance:1}).paths.length<run("op_tunnel",tunnel).paths.length);
const pins=run("pins",{pins:40,headPens:4,headFill:"Outline",order:true});
for(let i=1;i<=4;i++)assert.equal(pins.paths.filter(p=>p.closed&&p.layer===i).length,10);
const clipped=run("retromesh",{cut:50,size:120,measure:true});
assert.ok(clipped.paths.every(q=>q.pts.every(pt=>pt[1]>=80-1e-6)));
assert.equal(run("retromesh",{cut:100}).paths.length,0);
const grain=run("sand_line_hatch",{profile:"Short bias",lifts:true});
assert.match(reports[0],new RegExp("^"+(grain.paths.length-1)+" lifts"));
assert.notEqual(hash(grain),hash(run("sand_line_hatch",{profile:"Long bias"})));
const peak=run("volcano",{ecc:55});
assert.notEqual(hash(peak),hash(run("volcano",{ecc:-55})));
assert.equal(hash(peak),hash(run("volcano",{ecc:55,near:1})));
assert.ok(guides.length>0);
validateGeometry();
console.log("P3.3 · 17 defaults, geometry, controls, woven strands and guides verified");
