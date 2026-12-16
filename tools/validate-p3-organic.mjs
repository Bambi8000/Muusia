import {legacyGeometryParams} from "../learn/lib/legacy-geometry.mjs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {defs, organicExamples, patch} from "../learn/organic/fixtures.mjs";
import {validateOrganic} from "../learn/organic/validate.mjs";
import {readField, turnTowards} from "../src/defs/organic-field.js";
import {EXAMPLES} from "../src/examples.js";
import {EMPTY} from "../src/defs/helpers.js";

const ctx={W:210,H:160,frameCount:24,frameIdx:12};
const defaults = key => Object.fromEntries(defs[key].params.map(p=>[p.key,p.def]));
const run = (key,params={},ins=[],context=ctx) => defs[key].compute(ins,{...defaults(key),...params},context);
const hash = v => createHash("sha256").update(JSON.stringify(v)).digest("hex");
const source={paths:[{pts:[[30,20],[120,130],[200,60],[70,55]],closed:true,layer:2}]};
// Pre-P3 fingerprints of the existing drawing output with unconnected optional guides.
const original = {
  "fur": "af05934c5cc31659bd25da7dabd17dd33f88bd6bc9d058908c9a3d3e7efa4ae6",
  "hairs": "5ba287ebc68f91aa462a12e51c2f3f38cabee4f76fd2853a00b511140bed0e12",
  "grid_hairs": "076ce9371c1ac61ddf01ba238dc31c703595ca7cdb363bdb73da67b1a5ad9742",
  "myceliumfill": "01c475ea0019268c33ef44cd0f55d370c6d5e5127f90064fd11a4de449e38469",
  "myco_net": "f4496d35847dda6c41d0df1e8b6ef06f86167c1e9c50c316563da85d0a9a6322",
  "spore_print": "87059e44d20680016372ce78abb073a93d115380e02f992ed4628c754af78f49",
  "mushroom": "1b2dc1672ce194a7601496a3c1181cc8841e7c63b37a70812439f86e4d33e9f1",
  "mold": "e0d3703725a0d97186cad291cdf228eadc3d5187dc922aee40b7e1b836bc1285",
  "smoke": "2e8a1481ad2434a19d0849950c6c8b524807abdbb87a4301440a9e47bf07698c",
  "blobrings": "8d229c6f2dce4d9837dd00371d8714307c83131c5cf212df3f81121893df61c6",
  "ink_burst": "79712ab069ab8248aa573540a6c4c4736bf74c30385d22010f901da7ac0aafa0",
  "lace": "6453e7ce27bf95ebccea1b4d9cf8078e02f639c5bfb62ce843e9b044a118c1e3"
};
for (const lesson of organicExamples) {
  const key = lesson.key, d = defs[key];
  const old = run(key,{},d.ins.map(p=>p.type==="paths" && !["Field","Nutrients"].includes(p.label) ? source : undefined),
    {W:297,H:210,frameIdx:6,frameCount:12});
  assert.equal(hash(Array.isArray(old)?old[0]:old),original[key],key+" default drawing changed");
  assert.deepEqual(EXAMPLES.find(ex=>ex.name===lesson.name).make(k=>Object.fromEntries(legacyGeometryParams(defs[k]).map(p=>[p.key,p.def]))),patch(lesson).root);
}

const field = run("vector_field",{mode:"Wind",angle:90});
assert.deepEqual(structuredClone(field),field);
assert.equal(readField(EMPTY,ctx),null);
assert.equal(readField(field,ctx)(100,100).angle,Math.PI/2);
assert.ok(Math.abs(turnTowards(3.1,-3.1,0.5)-Math.PI)<1e-8);
const sample = readField({paths:[{pts:[[20,10],[20,110]],closed:false}]},ctx);
assert.ok(sample(20,50).strength>0.8 && sample(130,100).strength===0);
assert.throws(()=>readField({paths:[{pts:[[0,0],[1e8,1]]}]},ctx),/120,000/);
for (const mode of defs.vector_field.params.find(p=>p.key==="mode").options) {
  const initial=run("vector_field",{mode});
  assert.deepEqual(initial,run("vector_field",{mode,phase:360}));
  assert.notEqual(hash(initial),hash(run("vector_field",{mode,phase:90})));
}


for (const key of ["fur","hairs","grid_hairs","smoke","myco_net","myceliumfill"]) {
  const base=["fur","myceliumfill"].includes(key)?[source]:[];
  const ins=[...base];
  ins[defs[key].ins.findIndex(p=>p.label==="Field")]=field;
  const before=hash(run(key,{},base));
  assert.equal(hash(run(key,{fieldMix:0},ins)),before);
  assert.notEqual(hash(run(key,{},ins)),before,key+" ignores field");
}
assert.notEqual(hash(run("fur",{brush:55},[source])),hash(run("fur",{},[source])));
const issues=[];
run("myco_net",{join:2},[],{...ctx,report:s=>issues.push(s)});
assert.ok(issues.some(s=>/^[1-9]\d* tips joined/.test(s)));
assert.equal(run("myceliumfill",{growth:0},[source]).paths.length,0);
assert.notEqual(hash(run("myceliumfill",{},[source,source])),hash(run("myceliumfill",{},[source])));
for (const mode of ["Mold","Mycelium"]) {
  const end={...ctx,frameIdx:23};
  assert.notEqual(hash(run("mold",{mode})),hash(run("mold",{mode,stagger:80})));
  assert.equal(hash(run("mold",{mode},[],end)),hash(run("mold",{mode,stagger:80},[],end)));
}
const [both,dust] = run("spore_print",{dust:1});
assert.ok(dust.paths.length>0 && dust.paths.length<both.paths.length);
assert.equal(run("spore_print",{deposit:0})[1].paths.length,0);
const all=new Set(dust.paths.map(hash));
assert.ok(run("spore_print",{dust:1,deposit:55,start:190})[1].paths.every(p=>all.has(hash(p))));
const [drawing,mesh]=run("mushroom"), [other,otherMesh]=run("mushroom",{arc:100});
assert.notEqual(hash(drawing),hash(other));
assert.deepEqual(mesh,otherMesh);
const a=run("blobrings",{breath:40}), b=run("blobrings",{breath:40,phase:360});
assert.deepEqual(a,b);
assert.notEqual(hash(run("ink_burst",{bias:80})),hash(run("ink_burst")));
const lace=run("lace",{mode:"Braid",gap:2});
assert.equal(lace.paths.length,32);
assert.equal(new Set(lace.paths.map(p=>p.layer)).size,2);
assert.ok(lace.paths.every(p=>!p.closed));
validateOrganic();
console.log("P3.1 · 12 default fingerprints, field guides, growth, ports, animation and pen separations OK");
