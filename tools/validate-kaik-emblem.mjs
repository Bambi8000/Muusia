import assert from 'node:assert/strict';
import def from '../src/defs/nodes/emblem.js';
import {Boundary,segmentInside} from '../src/defs/line-growth-engine.js';
const defaults=Object.fromEntries(def.params.map(p=>[p.key,p.def])),ctx={W:180,H:160};let n=0;
for(const shape of ['Shield','Oval','Diamond','Banner'])for(const division of ['Plain','Per pale','Per fess','Quartered','Saltire'])for(const copies of [1,4]){
 const p={...defaults,shape,division,copies,motifSize:150,rotate:37},input={paths:[{pts:[[-100,0],[0,70],[100,0],[0,-70]],closed:true,layer:5}]},saved=JSON.stringify(input);
 const a=def.compute([input],p,ctx),b=def.compute([input],p,ctx);assert.deepEqual(a,b);assert.equal(JSON.stringify(input),saved);assert.ok(a[0].paths.length);assert.equal(a[1].paths.length,1);
 const ring=a[1].paths[0].pts,boundary=new Boundary([ring]);
 for(const path of a[0].paths.slice(p.doubleBorder?2:1))for(let i=1;i<path.pts.length+(path.closed?1:0);i++){const x=path.pts[i-1],y=path.pts[i%path.pts.length];assert.ok(segmentInside(boundary,...x,...y));}
 assert.ok(a[0].paths.every(path=>path.pts.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=12&&x<=168&&y>=12&&y<=148)));n++;
}
const star=def.compute([],defaults,ctx)[0],empty=def.compute([{paths:[]}],defaults,ctx)[0];assert.ok(star.paths.length>empty.paths.length);
const input={paths:[{pts:[[0,0],[10,10]],closed:false,layer:5}]};const a=def.compute([input],{...defaults,keepPens:true},ctx);assert.ok(a[0].paths.some(p=>p.layer===5));
assert.equal(def.compute([],defaults,{W:NaN,H:0})[0].paths.length,0);
console.log(`Emblem Composer: ${n+3} checks passed`);
