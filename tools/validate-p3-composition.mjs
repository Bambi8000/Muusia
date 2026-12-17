import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {EXAMPLES} from "../src/examples.js";
import {defs, compositionExamples, patch} from "../learn/composition/fixtures.mjs";
import {validateComposition} from "../learn/composition/validate.mjs";
import {isParameterActive} from "../src/defs/parameter-visibility.js";
import {crossingMap,ringClearance} from "../src/defs/composition.js";

const ctx={W:297,H:210,frameIdx:6,frameCount:12};
const defaults=key=>Object.fromEntries(defs[key].params.map(p=>[p.key,p.def]));
const compute=(key,params={},context=ctx,ins=[])=>defs[key].compute(ins,{...defaults(key),...params},context);
const hash=data=>createHash("sha256").update(JSON.stringify(data)).digest("hex");
// P3.6 primary outputs at the same canvas size, input and frame.
const reference =
{
  "scatter": "51abc80b888448a22a218ff8cae9a4a1cfcdca5d0b9c4916be4750c0dc2b215e",
  "rectcollage": "786e74eb428c32bf2df2547e37a87c68fa211a21afb7c3f2a31f2a3c648069f2",
  "zen_garden": "d1d7c2b3566fd7fd11d36e376afec0852a90843a20a69afa47932688474531b0",
  "cables": "603eb0c2e19970ced5a30d3aa6f89d2d74891068b555495b321757d386cc302c",
  "snarl": "ce155d9c3677bace707aca3e7aadb78dd0e465cf6c5f02c8ebac954660b9d640",
  "colour_scribble": "29e0905c0238cb07427c6410f7417dbb84fc22461fec0b73b0b317abc034df7b",
  "radial_burst": "1339817bcf60f18e2262226717a6f99f7eabe42fa060917c3ed4e9f182efeeb4",
  "ripple_chain": "3db2357bf0b52554903e1055cfcedbea2b64edf0dcd37aadc33deeba1c651f37"
};
const source={paths:[{pts:[[30,20],[120,130],[200,60],[70,55]],closed:true,layer:2},
  {pts:[[42,65],[103,158],[225,98]],closed:false,layer:4}]};
for (const [key,expected] of Object.entries(reference)) {
  const result=compute(key,{},ctx,[source]);
  assert.equal(hash(Array.isArray(result)?result[0]:result),expected,key+" default changed");
}
const guides=[], reports=[];
const inspect={...ctx,guide:pts=>{
  assert.ok(pts.flat().every(Number.isFinite));
  guides.push(pts);
},report:s=>{
  assert.doesNotMatch(s,/NaN|Infinity/);
  reports.push(s);
}};
for (const lesson of compositionExamples) {
  const {root}=patch(lesson);
  assert.deepEqual(EXAMPLES.find(l=>l.name===lesson.name).make(defaults),root);
  for (const {type,params,motion} of root.nodes) {
    for (const param of defs[type].params) {
      const value=params[param.key];
      if (param.options) assert.ok(param.options.includes(value),type+" "+param.key);
      if (param.type==="slider") assert.ok(value>=param.min && value<=param.max,type+" "+param.key);
    }
    if (!motion) continue;
    const control=defs[type].params.find(q=>q.key===motion.key);
    assert.ok(isParameterActive(control,params),type+" hidden motion");
    for (const end of [motion.from,motion.to]) assert.ok(end>=control.min && end<=control.max);
    const at=value=>hash(compute(type,{...params,[motion.key]:value},ctx,[source]));
    if (motion.curve==="Saw") assert.equal(at(0),at(360),type+" seam");
  }
}

for (const key of Object.keys(reference)) {
  const params=patch(compositionExamples.find(l=>l.key===key)).root.nodes.at(-1).params;
  const before=compute(key,{...params,check:key==="ripple_chain"?0:false},ctx,[source]);
  const checked=compute(key,params,inspect,[source]);
  assert.equal(hash(before),hash(checked),key+" inspection changed output");
}
assert.ok(guides.length && reports.length>=7);

const stroke={paths:[{pts:[[19,50,1],[21,50,2]],layer:3,closed:false}]};
const field={offset:0,rot:0,pull:100,radius:40,falloff:"Linear"};
const centres={paths:[{pts:[[100,100]]},{pts:[[30,50]]}]};
const move=p=>compute("scatter",{...field,...p},ctx,[stroke,centres]).paths[0];
assert.deepEqual(move({}).pts,[[26.5,50,1],[28.5,50,2]]);
assert.deepEqual(move({radius:5}),stroke.paths[0]);
assert.equal(move({pull:-100}).pts[0][0],11.5);

const boxes=[];
const mosaic={layout:"Align",minSize:50,maxSize:50,pieces:12,gap:3,check:true,material:"Pinking"};
compute("rectcollage",mosaic,{...inspect,guide:b=>boxes.push(b)},[source]);
assert.equal(boxes.length,12);
for (const [i,a] of boxes.entries()) {
  assert.ok(a.every(([x,y])=>x>=7.999 && x<=ctx.W-7.999 && y>=7.999 && y<=ctx.H-7.999));
  for (const b of boxes.slice(0,i))
    assert.ok([0,1].some(k=>a[0][k]-b[2][k]>=2.999 || b[0][k]-a[2][k]>=2.999));
}
const collage=material=>hash(compute("rectcollage",{...mosaic,material,keepRest:true},ctx,[source]));
assert.equal(new Set(["Paper","Pinking","Straight"].map(collage)).size,3);
assert.throws(()=>compute("rectcollage",{...mosaic,gap:12},{W:22,H:22},[source]),/Gutters/);

const garden=p=>compute("zen_garden",{tines:3,spacing:2,tinegap:2,...p},inspect,[source]);
const [all,rings]=garden({arc:57,phase:300,check:true});
assert.ok(rings.paths.length && rings.paths.every(q=>!q.closed));
assert.deepEqual(all.paths.slice(0,rings.paths.length),rings.paths);
assert.match(reports.at(-1),/1.60 mm.*limited/);
assert.equal(garden({arc:0})[1].paths.length,0);
assert.deepEqual(compute("zen_garden",{rake:"Rings only"}),[{paths:[]},{paths:[]}]);

const routes=p=>compute("cables",{startMode:"Paired edges",count:7,pairing:"Reverse",...p}).paths;
const ends=paths=>paths.map(({pts})=>[pts[0],pts.at(-1)]);
assert.deepEqual(ends(routes({})),ends(routes({phase:134})));
assert.equal(ends(routes({}))[0][1][1],ends(routes({})).at(-1)[0][1]);
assert.equal(new Set(ends(routes({pairing:"Shuffle",shift:-16})).map(q=>q[1][1])).size,7);
assert.ok(ends(routes({axis:"Top to bottom"})).every(([a,b])=>a[1]===12 && b[1]===ctx.H-12));

const strand=p=>compute("snarl",{strands:1,start:"Clumps",clumpsize:90,...p}).paths[0].pts;
const loose=strand({}),start=strand({cinch:95}),end=strand({cinch:95,end:"Finish"});
assert.deepEqual(start.at(-1),loose.at(-1));
assert.deepEqual(end[0],loose[0]);
assert.notEqual(hash(start),hash(end));

const gestures=p=>compute("colour_scribble",{gesture:"Arcs",bundles:4,density:4,threads:0,variation:0,length:10,...p}).paths;
const changed=gestures({order:"By gesture",arcs:"2 3"});
assert.equal(hash(changed.map(q=>q.pts)),hash(gestures({}).map(q=>q.pts)));
assert.deepEqual([...new Set(changed.map(q=>q.layer))],[7,6]);
assert.throws(()=>gestures({order:"By gesture",arcs:"1.2"}),/whole/);
assert.equal(compute("radial_burst",{sectors:"0"}).paths.length,0);
assert.throws(()=>compute("radial_burst",{sectors:"100 101"}),/Sectors/);

const rows={paths:[20,90].map(y=>({pts:[[20,y],[200,y]],closed:false,layer:0}))};
const waves=p=>compute("ripple_chain",{drift:0,scatter:0,satellites:0,...p},ctx,[rows]).paths;
assert.deepEqual(waves({birth:0}),[]);
const early=waves({birth:31,delay:55});
assert.ok(early.length && early.every(q=>q.pts[0][1]===20));
assert.ok(waves({birth:31,delay:0}).some(q=>q.pts[0][1]===90));
assert.equal(hash(waves({delay:85})),hash(waves({delay:0})));
// Crossing overlays aggregate by cable or pen. A near miss between nested
// rings should be reported even when their centres coincide.
const cross=[{pts:[[0,0],[4,4]],layer:1},{pts:[[0,4],[4,0]],layer:1}];
crossingMap(inspect,cross,true);
assert.match(reports.at(-1),/^0 crossings/);
crossingMap(inspect,cross);
assert.match(reports.at(-1),/^1 crossings/);
cross[1].layer=3;
crossingMap(inspect,cross,true);
assert.match(reports.at(-1),/pens 2 × 4/);
ringClearance(inspect,[{x:0,y:0,r:4},{x:0,y:0,r:4.2},{x:8.1,y:0,r:4}],0.3);
assert.match(reports.at(-1),/^3 ring pairs/);
ringClearance(inspect,[{x:0,y:0,r:5},{x:6,y:0,r:5}],0.3);
assert.match(reports.at(-1),/^0 ring pairs/);
validateComposition();
