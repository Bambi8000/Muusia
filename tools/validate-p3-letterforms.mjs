import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {EXAMPLES} from "../src/examples.js";
import {defs, letterformsExamples, patch} from "../learn/letterforms/fixtures.mjs";
import {validateLetterforms} from "../learn/letterforms/validate.mjs";
import {isParameterActive} from "../src/defs/parameter-visibility.js";

import {writeStrokes,tailContact} from "../src/defs/letterforms.js";
import {pathLength} from "../src/defs/helpers.js";

const ctx = {W:297,H:210,frameIdx:6,frameCount:12};
const defaults = key => Object.fromEntries(defs[key].params.map(p=>[p.key,p.def]));
const compute = (key,params={},context=ctx,ins=[]) => defs[key].compute(ins,{...defaults(key),...params},context);
const paths = (key,params) => {
  const result = compute(key,params);
  return (Array.isArray(result) ? result[0] : result).paths;
};
const hash = data => createHash("sha256").update(JSON.stringify(data)).digest("hex");

// Primary drawings captured from P3.4 with the same canvas, frame and input.
const reference =
{
  "lattice_type": "8ccb7e84a70031f5184870d400232edf2aef2b15168187dda5386a212f0f48e5",
  "lichen": "89f50d2737a6ba839636f92ecf928cb389f1ca2bb1a87bb38d46ba7544970649",
  "ribbontype": "7bfc7c2382c0e0ad62a75a446a29b5fdfe5b5f1e21421d2cc99633c1e655d525",
  "runes": "6e4f8d7df0ae524f20c19c46af6a7cb865d21b152e221c01bc21e2d6e0f1ea36",
  "scribbletype": "2283f0af783bb5ed9dd6e82175018630cd81626a36e60d478eb372de7a2fe979",
  "typegrating": "8a6bc1940452557315b6294031938ea55167ee9bf825aac3f5494ec15b5dafcb",
  "typerain": "48cdeb05e54b8a208c6dfda4aad9023f69ede82d55cc90a34eba106eb03e5eb7"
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
for (const lesson of letterformsExamples) {
  const project=patch(lesson);
  assert.deepEqual(EXAMPLES.find(l=>l.name===lesson.name).make(defaults),project.root);
  for (const {type,params,motion} of project.root.nodes) {
    for (const param of defs[type].params) {
      const value=params[param.key];
      if (param.options) assert.ok(param.options.includes(value),type+" "+param.key);
      if (param.type==="slider") assert.ok(value>=param.min && value<=param.max,type+" "+param.key);
    }
    if (!motion) continue;
    const control=defs[type].params.find(p=>p.key===motion.key);
    assert.ok(isParameterActive(control,params),type+" hidden motion");
    for (const end of [motion.from,motion.to]) assert.ok(end>=control.min && end<=control.max);
    const selected=compute(type,params,inspect);
    const neutral=compute(type,{...params,check:false,clearance:0});
    assert.equal(hash(selected),hash(neutral),type+" guides altered a drawing");
  }
}

const ink=lines=>lines.reduce((s,p)=>s+pathLength(p.pts,p.closed),0);
const square=[{pts:[[0,0],[4,0],[4,4],[0,4]],closed:true,layer:5}];
assert.deepEqual(writeStrokes(square,87.5),[{pts:[...square[0].pts,[0,2]],closed:false,layer:5}]);
assert.deepEqual(writeStrokes(square,100),square);
for (const key of ["lattice_type","ribbontype","runes","scribbletype"]) {
  assert.equal(paths(key,{write:0}).length,0);
  assert.ok(Math.abs(ink(paths(key,{write:43}))-.43*ink(paths(key,{})))<1e-6,key);
}

function repeated(lines) {
  assert.ok(lines.length>0 && lines.length%2===0);
  const a=lines.slice(0,lines.length/2).flatMap(p=>p.pts);
  const b=lines.slice(lines.length/2).flatMap(p=>p.pts);
  assert.equal(a.length,b.length);
  const dy=b[0][1]-a[0][1];
  assert.ok(dy>0);
  assert.ok(a.every(([x,y],i)=>Math.hypot(x-b[i][0],y+dy-b[i][1])<1e-6));
}
const rune=(text,extra)=>compute("runes",{mode:"Text",text,seed:3,...extra});
repeated(rune("a|A")[0].paths);
assert.deepEqual(rune("ä\nÖ"),rune("A\u0308|Ö"));
assert.deepEqual(rune("AAA",{write:10})[1],rune("A")[1]);
assert.ok(rune("A")[1].paths.length>0);
assert.notEqual(hash(rune("A")[0]),hash(rune("A",{seed:19})[0]));
assert.equal(compute("runes")[1].paths.length,0);
repeated(paths("scribbletype",{text:"A|A",repeat:true,tails:1,size:20}));
assert.deepEqual(tailContact([[0,0],[2,2]],[[2,0],[0,2]],0),[1,1]);
assert.equal(tailContact([[0,0],[2,0]],[[1,1],[3,1]],.9),null);
assert.ok(tailContact([[0,0],[2,0]],[[1,1],[3,1]],1));

const ribbon=(text,join,bow=0)=>paths("ribbontype",{text,join,bow,spacing:.75,penCycle:true});
const base=ribbon("oo",false), links=ribbon("oo",true).slice(base.length);
assert.ok(links.length && links.every(q=>q.layer===base.at(-1).layer && !q.closed));
assert.equal(hash(ribbon("o o",false)),hash(ribbon("o o",true)));
assert.notEqual(hash(ribbon("oo",true,40)),hash(ribbon("oo",true,-40)));

const periodic=(key,p)=>{
  const at=phase=>hash(paths(key,{...p,phase}));
  assert.equal(at(0),at(360),key+" seam");
  assert.notEqual(at(0),at(135),key+" static");
};
periodic("lattice_type",{shared:true,pitch:1.55});
guides.length=0;
compute("lattice_type",{text:"O",width:.5,bars:1.15,clearance:1},inspect);
assert.ok(guides.length,"opposing bars were not marked");
for (const dir of ["Vertical","Horizontal"]) periodic("typegrating",{dir});
const scattered=scatter=>hash(paths("typegrating",{gstyle:"Fragments",scatter}));
assert.notEqual(scattered(0),scattered(12));
assert.equal(scattered(12),scattered(12));

for (const direction of ["Down","Right"]) for (const grid of ["Strict","Free"]) {
  const p={fall:true,direction,grid,rates:"1 -2 0",bars:1,runLen:3,runVar:0};
  periodic("typerain",p);
  const g=defs.typerain._grid({...defaults("typerain"),...p},ctx);
  const axis=g.down?1:0, start=g.down?g.oy:g.ox, step=g.down?g.ch:g.cw;
  const lines=paths("typerain",{...p,phase:137});
  assert.ok(lines.length>0);
  for (const line of lines) {
    assert.ok(line.pts.every(pt=>pt[axis]>=start-1e-6 && pt[axis]<=start+g.along*step+1e-6));
    assert.ok(ink([line])<=3*step+1e-6,"pen return crossed the page");
  }
  const shift=(rates,phase)=>hash(paths("typerain",{...p,rates,phase}));
  assert.equal(shift("0",0),shift("0",90));
  assert.equal(shift("-1",90),shift("1",270));
  const mask={paths:[{pts:[[0,0],[120,0],[120,90],[0,90]],closed:true}]};
  const masked=compute("typerain",{...p,phase:137},ctx,[mask]).paths;
  assert.ok(masked.length && masked.length<lines.length);
  assert.ok(masked.every(q=>q.pts.every(([x,y])=>x<=120+g.cw/2 && y<=90+g.ch/2)));
}
for (const rates of ["","1.5","17","x","0 ".repeat(129)])
  assert.throws(()=>compute("typerain",{fall:true,rates}),/whole lap/);

const map=merge=>compute("lichen",{merge,check:true},inspect);
const [all,cracks]=map(0),[joined,fewer]=map(75),[grain,none]=map(100);
assert.ok(ink(cracks.paths)>ink(fewer.paths) && ink(fewer.paths)>0);
assert.equal(none.paths.length,0);
assert.match(reports.at(-1),/^1 patch from /);
const texture=(out,borders)=>hash(out.paths.slice(borders.paths.length).map(p=>p.pts));
assert.equal(texture(all,cracks),texture(joined,fewer));
assert.equal(texture(all,cracks),texture(grain,none));
assert.equal(compute("lichen",{style:"Rosettes"})[1].paths.length,0);
validateLetterforms();
