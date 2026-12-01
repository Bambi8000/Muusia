import assert from 'node:assert/strict';
import {guillocheFamily,guillocheSamples} from '../src/defs/guilloche-family.js';
const base={mode:'Rosette',waves:24,copies:32,amplitude:.28,growth:0,jitter:0,angle:0,seed:11,R:60,cx:0,cy:0};
let checks=0;
for(const mode of ['Rosette','Rings','Fan','Weave','Spiral']){
 const p={...base,mode};const paths=guillocheFamily(p);
 assert.deepEqual(paths,guillocheFamily(p));checks++;
 assert.ok(guillocheSamples(mode,24,32)>=24*24);checks++;
 assert.ok(paths.every(p=>p.pts.every(q=>q.every(Number.isFinite))));checks++;
 assert.deepEqual(paths.map(p=>p.pts),guillocheFamily({...p,accent:1}).map(p=>p.pts));checks++;
}
// A real fan wave must leave its supporting chord (old code moved only along it).
for(const path of guillocheFamily({...base,mode:'Fan'})){
 const a=path.pts[0],b=path.pts.at(-1),dx=b[0]-a[0],dy=b[1]-a[1];
 const deviation=Math.max(...path.pts.map(q=>Math.abs(dx*(q[1]-a[1])-dy*(q[0]-a[0]))/Math.hypot(dx,dy)));
 assert.ok(deviation>3);checks++;
}
// Looping rosettes reverse polar travel inside each wave; polar sine rings never do.
for(const mode of ['Rosette','Weave']){
 const pts=guillocheFamily({...base,mode})[0].pts;
 const cross=pts.map((a,i)=>{const b=pts[(i+1)%pts.length];return a[0]*b[1]-a[1]*b[0];});
 assert.ok(cross.some(v=>v<0)&&cross.some(v=>v>0));checks++;
}
// Closed paths must have a smooth seam even with seeded jitter.
for(const mode of ['Rosette','Rings','Weave']){
 for(const path of guillocheFamily({...base,mode,jitter:.8})){
 const p=path.pts;const distances=p.map((q,i)=>Math.hypot(q[0]-p[(i+1)%p.length][0],q[1]-p[(i+1)%p.length][1]));
 assert.ok(distances.at(-1)<Math.max(...distances.slice(0,-1))*1.1);checks++;
 }
}
console.log(`Guilloche banknote geometry: ${checks} checks passed`);
