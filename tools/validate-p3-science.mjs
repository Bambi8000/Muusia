import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {EXAMPLES} from "../src/examples.js";
import {defs, scienceExamples, patch} from "../learn/science/fixtures.mjs";
import {validateScience} from "../learn/science/validate.mjs";
import {isParameterActive} from "../src/defs/parameter-visibility.js";
import {series,projectedRuns,closestPair,segmentIndex} from "../src/defs/science.js";

const ctx={W:297,H:210,frameIdx:6,frameCount:12};
const defaults=key=>Object.fromEntries(defs[key].params.map(p=>[p.key,p.def]));
const compute=(key,params={},context=ctx,ins=[])=>defs[key].compute(ins,{...defaults(key),...params},context);
const paths=(key,params)=>{
  const result=compute(key,params);
  return (Array.isArray(result)?result[0]:result).paths;
};
const hash=data=>createHash("sha256").update(JSON.stringify(data)).digest("hex");
// P3.5 primary outputs at the same canvas size, input and frame.
const reference =
{
  "barcode": "8a014648d393e3fc5698e327a8d9a3917ab6ed7edb1c607cef23d5016019688b",
  "galaxy": "301b90debbbf2f909fc526dfea823c475fd1b86305a0c0ff410321ef96875c3c",
  "gravity_cascade": "b69d45f57bb206249b0ea964b70ffdc620de6093338fc82b69defcecdf3263c0",
  "nanotubes": "fbfd44b3974a585ad8eec2b8dc2b1fe9d0c0de435d1b48627da0f65d1af69c08",
  "randlines": "9740ac416067e117e0d61a61c3064f27cec23817ebcb8d3cb255d23a997a9942",
  // P4.3 Fit canvas matches the original algorithm with cx=148.5, cy=105.
  "scan": "c3e4e1925c0d7a6307e8e277fba2a073b1167b3ddf0d639458511b0ce8830519",
  "starchart": "435c0f594190cb6a1cdbf5ad63ac7d662fe09a84677393f493ce7d63c58acda0",
  "tvnoise": "0bed9a420c2b1cdfa21ebe236d29c16d07e114914752c86a19fe001663269bf6",
  "asteroids": "c4e0e7e6171c5ecddc97d66c68df0cc42dd7c94b7c769b912b03352dfd2ca4ee",
  "antenna": "519f1a882082a48c5a356ff4b6ab99833f8d8d2f58ce40f46fc11276b8414b44",
  "cagedipole": "8a22f978d871578c4cc7a75c599dfd2c4c3f271cc1f25257096c6030882248fc",
  "chipdie": "25d393a3c6203ad5501b96f534cf85d8145f3b47e58a9f39324c5b875b3797e7",
  "duga": "bef93ee2dee7184933bd5585e970925d3538527b425b32cf9ba326bd91550452",
  "himmeli": "ca236a3b3f848a55e3d99973ba95085b4587e738c28d3749c8e82338b89be5a0",
  "net": "ba4b4b1b7bd3aacfb66bdfba3ce17839651048801a4037cebacf766894eafb2a",
  "origami": "7d178d27ec732289a2c739bc1a2cd367349700ed4d8cdd44ce1431700cbde2bb",
  "powerpole": "5de0405ae2227c1d294e5845bf564cddabed28c5fc4bea143b8e2541b2e223b1",
  "roadmap": "845f731c56a2df27282964dcbfcda8bdc1644e2f729cac952095a9ddda49613b",
  "scaffolding": "e166d2160fdf7df87b79292af96167b8d983da81c984484e199f6ab1c1671dfc",
  "tubes": "3f8d125300ff26e54d02b8b98ae2429f126f5a95480b06fc27e1e1f6727b8716"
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
assert.deepEqual(scienceExamples.map(l=>l.key).sort(),Object.keys(reference).sort());
for (const lesson of scienceExamples) {
  const {root}=patch(lesson);
  assert.deepEqual(EXAMPLES.find(l=>l.name===lesson.name).make(defaults),root);
  for (const {type,params,motion} of root.nodes) {
    for (const param of defs[type].params) {
      const value=params[param.key];
      if (param.options) assert.ok(param.options.includes(value),type+" "+param.key);
      if (param.type==="slider") assert.ok(value>=param.min && value<=param.max,type+" "+param.key);
    }
    const control=defs[type].params.find(p=>p.key===motion.key);
    assert.ok(isParameterActive(control,params),type+" hidden motion");
    for (const end of [motion.from,motion.to]) assert.ok(end>=control.min && end<=control.max);
    const neutral={...params,check:false,tolerance:0};
    if (type==="chipdie") neutral.clearance=0;
    assert.equal(hash(compute(type,params,inspect)),hash(compute(type,neutral)),type+" preview changed geometry");
    if (motion.curve==="Saw") {
      const at=value=>hash(compute(type,{...params,[motion.key]:value}));
      assert.equal(at(0),at(360),type+" loop seam");
      assert.notEqual(at(0),at(90),type+" stationary loop");
    }
  }
}

assert.deepEqual(series("2, −1  0","Rates",-2,2),[2,-1,0]);
for (const text of ["","inf","3","0 ".repeat(129)]) assert.throws(()=>series(text,"Rates",-2,2));
assert.equal(closestPair([[3,4],[12,4],[3,4]]).distance,0);
const segments=segmentIndex();
segments.add([1,1],[9,1],.2,"A");
assert.ok(segments.touches([5,1.3],.15));
assert.ok(!segments.touches([5,1.3],.15,"A"));
const line={pts:[[0,0],[1,1]],layer:1,closed:false};
const reverse={...line,pts:[...line.pts].reverse()};
assert.deepEqual(projectedRuns([line,reverse,{...reverse,layer:2}],ctx,{remove:true}),[line,{...reverse,layer:2}]);

// A length change must not re-roll the anchors or bearings.
const weighted={angles:"Weighted",directions:"0 90",weights:"1 0",anchor:true};
const short=paths("randlines",{...weighted,length:5}),long=paths("randlines",{...weighted,length:42});
assert.deepEqual(short.map(q=>q.pts[0]),long.map(q=>q.pts[0]));
assert.ok(short.every(q=>q.pts[0][1]===q.pts[1][1]));
assert.throws(()=>paths("randlines",{...weighted,weights:"1"}),/weight/);
assert.throws(()=>paths("asteroids",{motion:true,rates:"1.2"}),/whole/);
const bars=compute("barcode",{repeat:true,code:"1 3",unit:2,fill:1,gapMin:2,gapMax:2,check:true,nib:.35},inspect);
assert.deepEqual(bars.paths.slice(0,11).map(q=>q.pts[0][0]),[12,13,14,16,17,18,19,20,21,22,24]);
assert.match(reports.at(-1),/1[.]65 mm/);
const rocks=Array.from({length:24},(_,i)=>paths("asteroids",{motion:true,phase:i*15,ship:false,bullets:0,size:36})).flat();
assert.ok(rocks.some(q=>!q.closed));
assert.ok(rocks.every(q=>q.pts.every(([x,y])=>x>=12 && x<=ctx.W-12 && y>=12 && y<=ctx.H-12)));
assert.ok(paths("galaxy",{clearance:.6}).length<paths("galaxy",{}).length);
assert.notEqual(hash(paths("gravity_cascade",{custom:true,gain:-8})),hash(paths("gravity_cascade",{custom:true,gain:10})));
assert.ok(paths("gravity_cascade",{split:true,damping:0}).some(q=>q.layer===7));

for (const system of defs.starchart.params.find(q=>q.key==="system").options) {
  const at=exposure=>paths("starchart",{system,exposure,hits:700});
  const grid=at(0),half=at(50),all=at(100);
  assert.ok(grid.length<half.length && half.length<all.length);
  assert.deepEqual(grid,half.slice(0,grid.length));
  assert.deepEqual(half,all.slice(0,half.length));
}
const noise=(manualFrame,hold=65)=>paths("tvnoise",{fault:4,hold,manualFrame,motion:"Manual"});
const stuck=f=>noise(f).filter(q=>q.layer===7);
assert.ok(stuck(0).length);
assert.deepEqual(stuck(0),stuck(12));
assert.equal(hash(noise(0,100)),hash(noise(22,100)));
assert.notEqual(hash(noise(0)),hash(noise(22)));
assert.equal(hash(noise(0)),hash(noise(0,0)));

const signal={source:"Samples",samples:"1 0 -1",gain:2,lag:0};
const [waves,scale]=compute("scan",{...signal,check:true},inspect);
assert.ok(scale.paths.length && waves.paths.length>scale.paths.length);
assert.match(reports.at(-1),/^[1-9]\d* saturated/);
assert.deepEqual(compute("scan",{...signal,sweep:0}),[scale,scale]);
assert.deepEqual(compute("scan",{...signal,sweep:20})[1],scale);
const samplePath={paths:[{pts:[[0,0],[2,ctx.H/2],[3,ctx.H]]}]};
assert.deepEqual(compute("scan",{...signal,source:"Path"},ctx,[null,samplePath]),[waves,scale]);
assert.throws(()=>compute("scan",{source:"Path"}),/Series/);

const shell=paths("nanotubes",{type:"Onion C60",separate:true,shells:3});
assert.deepEqual([...new Set(shell.map(q=>q.layer))],[0,1,2]);
for(const type of ["Nanotube armchair","Nanotube zigzag","Nanotorus"])
  assert.ok(paths("nanotubes",{type,seam:true}).some(q=>q.layer===7),type+" missing seam");
const [chip,blocks]=compute("chipdie",{zoom:3,block:3,cycle:true});
for (const set of [chip,blocks]) {
  assert.ok(set.paths.length);
  assert.ok(set.paths.every(q=>q.pts.every(([x,y])=>x>=10 && y>=10 && x<=ctx.W-10 && y<=ctx.H-10)));
}
const planes=["Supports","Dipoles","Feeds","Screen"].map(plane=>paths("duga",{plane}));
assert.ok(planes.every(ps=>ps.length));
assert.equal(planes.flat().length,paths("duga",{}).length);
assert.ok(paths("duga",{view:"Front elevation",clean:true}).length<paths("duga",{view:"Front elevation"}).length);
assert.notEqual(hash(paths("cagedipole",{stepAngle:10})),hash(paths("cagedipole",{})));
assert.ok(paths("powerpole",{count:4}).length>paths("powerpole",{}).length);
assert.ok(paths("scaffolding",{build:30}).length<paths("scaffolding",{}).length);
const folds=progress=>paths("origami",{folds:true,splits:20,progress});
assert.deepEqual(folds(50),folds(100).slice(0,11));
assert.equal(folds(100).filter(q=>q.layer===7).length,10);

const mesh={pattern:"Square",suspend:true,pins:"37",jit:0,sag:25};
const anchor=12+.37*(ctx.W-24);
const net=paths("net",mesh);
assert.ok(net[0].pts.some(([x,y])=>Math.hypot(x-anchor,y-12)<1e-6));
const pins={paths:[{pts:[[anchor,30],[anchor,90]]}]};
assert.equal(hash(compute("net",{...mesh,pins:"70"},ctx,[null,pins]).paths),hash(net));
const map=(block,reach)=>paths("roadmap",{grow:true,block,reach});
assert.equal(hash(map(1,100)),hash(paths("roadmap",{})));
assert.notEqual(hash(map(1,30)),hash(map(8,30)));
const [,spines]=compute("tubes",{branch:true,colour:true,tubes:2,fork:40});
assert.equal(spines.paths.length,4);
for (let i=0;i<2;i++) {
  const parent=spines.paths[i].pts;
  assert.deepEqual(parent[Math.round((parent.length-1)*.4)],spines.paths[i+2].pts[0]);
}
// Exercise the two cross-node examples in the Finnish guide.
const study=key=>patch(scienceExamples.find(l=>l.key===key));
const run=(key,extra={},inputs=[])=>{
  const p=study(key);
  return compute(key,{...p.root.nodes[0].params,...extra},p.canvas,inputs);
};
const [,centres]=run("tubes");
const [waveform,ticks]=run("scan",{source:"Path"},[null,centres]);
assert.ok(waveform.paths.length>ticks.paths.length && ticks.paths.length>0);
const pinned=run("net",{},[null,run("randlines")]);
assert.ok(pinned.paths.length && hash(pinned)!==hash(run("net")));
validateScience();
