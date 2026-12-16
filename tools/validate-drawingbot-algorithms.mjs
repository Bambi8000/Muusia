import assert from 'node:assert/strict';
import {centerline} from '../src/defs/centerline.js';
import {densityStipple} from '../src/defs/density-stipple.js';
import {fermatFill} from '../src/defs/fermat-fill.js';
import {flattenCubicAdaptive,pointSegmentDistance,sampleCurveAdaptive} from '../src/defs/adaptive-curves.js';
import {adaptivePath} from '../src/defs/adaptive-svg.js';
import {Boundary,segmentInside} from '../src/defs/line-growth-engine.js';
import image from '../src/defs/nodes/image.js';
import stipple from '../src/defs/nodes/stipple.js';
import fill from '../src/defs/nodes/continuous_fill.js';
const defaults=d=>Object.fromEntries(d.params.map(p=>[p.key,p.def]));
const fit={x:10,y:10,w:100,h:100},ctx={W:120,H:120};let checks=0;
function check(name,fn){fn();checks++;console.log('OK '+name);}
const raster=(fn,w=101,h=101)=>({w,h,g:Float32Array.from({length:w*h},(_,i)=>fn(i%w,Math.floor(i/w))?1:0)});
const finite=o=>o.paths.every(p=>p.pts.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)));
const graphEdges=o=>{const seen=new Set();for(const p of o.paths)for(let i=1;i<p.pts.length+(p.closed?1:0);i++){const a=p.pts[i-1].join(','),b=p.pts[i%p.pts.length].join(','),key=[a,b].sort().join('|');assert.ok(!seen.has(key),'retraced edge');seen.add(key);}return seen.size;};
check('Centerline follows thick straight stroke once',()=>{
 const o=centerline(raster((x,y)=>x>=15&&x<=85&&Math.abs(y-50)<=4),fit);
 assert.equal(o.paths.length,1);assert.equal(o.paths[0].closed,false);assert.ok(o.paths[0].pts.every(p=>Math.abs(p[1]-60)<2));assert.ok(graphEdges(o)>50);
});
check('Centerline preserves closed ring topology',()=>{const o=centerline(raster((x,y)=>Math.abs(Math.hypot(x-50,y-50)-30)<4),fit);assert.equal(o.paths.length,1);assert.ok(o.paths[0].closed);graphEdges(o);});
check('Centerline keeps branches and separated components without duplicate edges',()=>{
 const o=centerline(raster((x,y)=>(Math.abs(x-50)<4&&y>10&&y<90)||(Math.abs(y-50)<4&&x>10&&x<90)||(x>90&&y>90)),fit);
 assert.ok(o.paths.length>=4);graphEdges(o);assert.ok(finite(o));
});
check('Centerline white/black, inversion, border, isolated dot and min length',()=>{
 assert.equal(centerline(raster(()=>false),fit).paths.length,0);
 assert.ok(centerline(raster(()=>true),fit).paths.length>0);
 const a=raster((x,y)=>Math.abs(x-50)<3&&y<70);const b={...a,g:Array.from(a.g,d=>1-d)};
 assert.deepEqual(centerline(a,fit),centerline(b,fit,{invert:true}));
 assert.ok(centerline(raster((x,y)=>x===50&&y===50),fit).paths.length);
 assert.equal(centerline(raster((x,y)=>x===50&&y===50),fit,{minLength:1}).paths.length,0);
});
check('Image Centerline supports wired drawing, empty input and style',()=>{
 const p={...defaults(image),mode:'Centerline',margin:10,drawingWidth:3},ins=[undefined,{paths:[{pts:[[20,60],[100,60]],closed:false,layer:0}]}];
 const o=image.compute(ins,p,ctx,{});assert.ok(o.paths.length);assert.ok(finite(o));
 assert.equal(image.compute([undefined,{paths:[]}],p,ctx,{}).paths.length,0);
});
const gradient={w:128,h:64,g:Float32Array.from({length:128*64},(_,i)=>i%128<64?.2:.8)};
const df={x:0,y:0,w:160,h:80},params={count:1600,diameter:.3,gap:.05,seed:42,iterations:12};
check('Density stipple is deterministic and darker half receives more sites',()=>{
 const a=densityStipple(gradient,df,params),b=densityStipple(gradient,df,params);assert.deepEqual(a,b);assert.ok(a.paths.length>1000);
 const right=a.paths.filter(p=>p.pts.reduce((s,q)=>s+q[0],0)/p.pts.length>80).length;assert.ok(right/a.paths.length>.7);assert.ok(right/a.paths.length<.88);
});
check('Density dots have identical physical diameter, no overlap, inside fit',()=>{
 const o=densityStipple(gradient,df,params);const centres=o.paths.map(p=>[p.pts[0][0]-params.diameter/2,p.pts[0][1]]);
 for(const path of o.paths){const xs=path.pts.map(q=>q[0]);assert.ok(Math.abs(Math.max(...xs)-Math.min(...xs)-params.diameter)<1e-8);assert.ok(path.pts.every(([x,y])=>x>=0&&x<=160&&y>=0&&y<=80));}
 for(let i=0;i<centres.length;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(centres[i][0]-centres[j][0],centres[i][1]-centres[j][1])>=.35-1e-8);
});
check('Density white image empty; seed/iterations matter; pen leaves geometry fixed',()=>{
 assert.equal(densityStipple(raster(()=>false),df,params).paths.length,0);
 const a=densityStipple(gradient,df,params);assert.notDeepEqual(a,densityStipple(gradient,df,{...params,seed:43}));assert.notDeepEqual(a,densityStipple(gradient,df,{...params,iterations:0}));
 assert.deepEqual(a.paths.map(p=>p.pts),densityStipple(gradient,df,{...params,layer:5}).paths.map(p=>p.pts));
});
check('Stipple node Density dots routes actual image into the new method',()=>{const o=stipple.compute([],{...defaults(stipple),mode:'Density dots',count:200},ctx,{data:{img:gradient}});assert.ok(o.paths.length>20);assert.ok(finite(o));});
const rect=(x,y,w,h)=>({pts:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],closed:true});
for(const [name,paths]of [
 ['rectangle',[rect(10,10,160,100)]],['hole',[rect(10,10,160,100),rect(70,40,40,40)]],
 ['disjoint islands',[rect(10,10,50,100),rect(90,10,70,100)]],
 ['concave neck',[{pts:[[10,10],[160,10],[160,45],[100,45],[100,50],[160,50],[160,110],[10,110],[10,50],[70,50],[70,45],[10,45]],closed:true}]],
 ['ellipse',[{pts:Array.from({length:128},(_,i)=>[90+70*Math.cos(i/128*2*Math.PI),70+50*Math.sin(i/128*2*Math.PI)]),closed:true}]]
])check('Fermat fill '+name+': every complete segment remains in the even-odd region',()=>{
 const ps={paths},p={pitch:3,margin:0},c={W:180,H:140},o=fermatFill(ps,p,c),b=new Boundary(paths.map(p=>p.pts));
 assert.ok(o.paths.length);assert.ok(finite(o));assert.deepEqual(o,fermatFill(ps,p,c));
 for(const path of o.paths)for(let i=1;i<path.pts.length;i++)assert.ok(segmentInside(b,...path.pts[i-1],...path.pts[i]));
 assert.ok(o.paths.reduce((n,p)=>n+p.pts.length,0)<100000);graphEdges(o);
 if(name==='rectangle'||name==='ellipse')assert.equal(o.paths.length,1);
});
check('Fermat margin, pitch, empty and degenerate input',()=>{
 const ps={paths:[rect(0,0,180,140)]},c={W:180,H:140},o=fermatFill(ps,{pitch:2,margin:12},c);
 assert.ok(o.paths.every(p=>p.pts.every(([x,y])=>x>=12&&y>=12&&x<=168&&y<=128)));
 const coarse=fermatFill(ps,{pitch:6,margin:12},c);assert.ok(coarse.paths.flatMap(p=>p.pts).length<o.paths.flatMap(p=>p.pts).length);
 assert.equal(fermatFill({paths:[]},{},c).paths.length,0);assert.equal(fermatFill(ps,{}, {W:NaN,H:0}).paths.length,0);
 const out=fill.compute([ps],{...defaults(fill),route:'Fermat spiral'},c);assert.equal(out[1],out[0].paths.length);assert.equal(out[2],Math.max(0,out[1]-1));
});
check('Adaptive cubic meets measured distance error at multiple sizes',()=>{
 for(const scale of [.1,1,100]){const controls=[[0,0],[100*scale,180*scale],[-100*scale,180*scale],[0,0]],tol=.05;
 const pts=flattenCubicAdaptive(...controls,tol);for(let i=0;i<=2000;i++){const t=i/2000,u=1-t,p=[3*u*u*t*controls[1][0]+3*u*t*t*controls[2][0],3*u*u*t*controls[1][1]+3*u*t*t*controls[2][1]];
 let best=Infinity;for(let j=1;j<pts.length;j++)best=Math.min(best,pointSegmentDistance(p,pts[j-1],pts[j]));assert.ok(best<=tol*1.001);}}
});
check('Adaptive cubic reduces flat segments and retains collinear turnbacks',()=>{
 assert.equal(flattenCubicAdaptive([0,0],[30,0],[60,0],[100,0]).length,2);
 const pts=flattenCubicAdaptive([0,0],[150,0],[-100,0],[10,0]);assert.ok(pts.length>2);
 assert.ok(Math.max(...pts.map(p=>p[0]))>40);assert.ok(Math.min(...pts.map(p=>p[0]))<0);
 assert.throws(()=>flattenCubicAdaptive([0,0],[0,100],[100,0],[100,100],.000001,10),/budget/);
});
check('SVG path parser supports curves, relative commands, reflection and arcs after transforms',()=>{
 for(const d of ['M0 0 C0 100 100 100 100 0 S200 -100 200 0','m10 10 q10 20 20 0 t20 0 l0 10 h-40 z','M0 0 A30 20 30 1 1 60 0','M1e1,+.5L20-10']){
 const a=adaptivePath(d,.05,[2,0,1,3,7,9]);assert.ok(a.length);assert.ok(a.every(p=>p.pts.every(q=>q.every(Number.isFinite))));}
 const a=adaptivePath('M0 0 C0 100 100 100 100 0',.1),b=adaptivePath('M0 0 C0 100 100 100 100 0',.01);assert.ok(b[0].pts.length>a[0].pts.length);
 assert.throws(()=>adaptivePath('M0 0 CNaN'),/Invalid|Unsupported/);
 assert.deepEqual(sampleCurveAdaptive(t=>[t,0],0,1,{minSegments:1}),[[0,0],[1,0]]);
});
console.log(`Drawingbot algorithms: ${checks} groups passed`);
