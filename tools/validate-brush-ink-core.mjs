import assert from 'node:assert/strict';
import {BRUSH_DEFAULTS as D,physicalBrushStrokes,footprintLength,brushPressure} from '../src/brush-ink-geometry.js';
import {buildBrushInkJob} from '../src/brush-ink-plan.js';
import {brushInkGcode,validateBrushExport,brushMachineProfile,brushInkSVG} from '../src/brush-ink-export.js';
import {normalizeBrushProfile,readBrushProfile,writeBrushProfile,sampleBrushCurve,brushConditionDistance} from '../src/brush-ink-profile.js';
import {withBrushPlanGuard} from '../src/brush-ink-guard.js';
import def from '../src/defs/nodes/brushink.js';
const ctx={W:180,H:140},machine=brushMachineProfile({workW:400,workH:300}),p={...D,inkX:350,inkY:20,count:4,strokeLength:45};let count=0;
const check=(name,fn)=>{fn();count++;console.log('OK '+name);},near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
const make=(delta={},extra={})=>buildBrushInkJob({params:{...p,...delta},ctx,...extra});
const good=ps=>{assert.equal(ps.brushInk.error,'');assert.ok(ps.paths.length);assert.equal(validateBrushExport(ps,ctx,machine).error,undefined);};
for(const sizing of ['Fixed stroke length','Fixed footprint'])for(const preset of ['Single','Center Out','Outside In','Full','Offset Dual'])for(const overlap of [0,25,50,75,100])check(`${sizing} / ${preset} / overlap ${overlap}`,()=>{
 const o={...p,sizing,preset,overlap,strokeLength:35,footprint:90,lengthBalance:preset==='Offset Dual'?.25:0},F=footprintLength(o),s=physicalBrushStrokes([[20,50],[20+F,50]],o,0);
 assert.equal(s.length,preset==='Single'?1:2);
 if(preset==='Single')near(s[0].length,F);else{
  const lengths=s.map(a=>a.length);near(lengths[0]+lengths[1]-Math.min(...lengths)*overlap/100,F);
  if(sizing==='Fixed stroke length')near((lengths[0]+lengths[1])/2,35);else near(F,90);
  assert.ok(preset==='Center Out'?s[0].points[0][0]>s[0].points.at(-1)[0]:s[0].points[0][0]<s[0].points.at(-1)[0]);
  assert.ok(preset==='Center Out'?s[1].points[0][0]<s[1].points.at(-1)[0]:s[1].points[0][0]>s[1].points.at(-1)[0]);
 }
});
check('Global footprint pressure reverses with physical direction',()=>{
 const o={...p,preset:'Full',sizing:'Fixed footprint',overlap:100,footprint:80,envelopeScope:'Global Footprint',envelope:'Ramp',startPressure:.1,endPressure:.9};
 const [a,b]=physicalBrushStrokes([[20,50],[100,50]],o,0);near(a.points[0][2],.1);near(b.points[0][2],.9);
 assert.deepEqual(a.points.map(q=>q[2]),b.points.toReversed().map(q=>q[2]));
});
check('Independent A/B envelopes, middle and physical immersion convention',()=>{
 const o={...p,preset:'Full',envelopeScope:'Independent A / B',bStart:.8,bMiddle:.4,bEnd:.2};
 const [a,b]=physicalBrushStrokes([[20,50],[100,50]],o,0);near(a.points[0][2],p.startPressure);near(b.points[0][2],.8);near(brushPressure(.5,o,1),.4);
 const ps=make({paperZ:2,travelZ:5});good(ps);const op=ps.brushInk.operations.find(o=>o.type==='BRUSH_STROKE');near(ps.paths[0].pts[0][2],2-op.points[0][2]);
});
check('Curved source and short final segment preserve full contact length',()=>{
 const input={paths:[{pts:[[20,30],[80,30],[80,90]],closed:false,layer:0}]};
 const ps=make({source:'Paths',strokeLength:50,preset:'Single'},{input});good(ps);near(ps.brushInk.stats.paintingDistance,120);assert.equal(ps.paths.length,3);assert.deepEqual(ps.paths.at(-1).pts.at(-1).slice(0,2),[80,90]);
});
check('Separate along/across marks follow local tangent and preserve input',()=>{
 const input={paths:[{pts:[[40,70],[140,70]],closed:false}]},before=JSON.stringify(input);
 const makeMarks=pathStrokes=>make({source:'Paths',pathStrokes,strokeLength:20,spacing:25},{input});
 const along=makeMarks('Along path'),across=makeMarks('Across path');good(along);good(across);
 assert.equal(along.paths.length,4);assert.equal(across.paths.length,4);
 for(let i=0;i<4;i++){
  const a=along.paths[i].pts,b=across.paths[i].pts;near(a[0][1],70);near(a.at(-1)[1],70);
  near(a.at(-1)[0]-a[0][0],20);near(b[0][0],52.5+i*25);near(b.at(-1)[0],b[0][0]);near(b.at(-1)[1]-b[0][1],20);
 }
 assert.deepEqual(across,makeMarks('Across path'));assert.equal(JSON.stringify(input),before);
 const code=brushInkGcode(across,ctx,machine);assert.ok(!code.includes('blocked'));assert.equal((code.match(/BRUSH_STROKE/g)||[]).length,4);
 assert.ok(brushInkSVG(across,ctx).includes('M52.5,60L52.5,'));
});
check('Diagonal strokes are tangent/normal; spacing controls count independently of length',()=>{
 const input={paths:[{pts:[[40,40],[100,100]]}]};
 for(const pathStrokes of ['Along path','Across path']){
  const ps=make({source:'Paths',pathStrokes,spacing:20,strokeLength:10},{input});good(ps);
  for(const path of ps.paths){const a=path.pts[0],b=path.pts.at(-1);near(b[0]-a[0],(pathStrokes==='Across path'?-1:1)*(b[1]-a[1]));}
  const shorter=make({source:'Paths',pathStrokes,spacing:20,strokeLength:5},{input});assert.equal(ps.paths.length,shorter.paths.length);
  assert.ok(make({source:'Paths',pathStrokes,spacing:10,strokeLength:10},{input}).paths.length>ps.paths.length);
 }
});
check('Separate marks handle closed seams, short/degenerate paths and paired strokes',()=>{
 const closed={paths:[{pts:[[50,50],[100,50],[100,100],[50,100]],closed:true}]},old=JSON.stringify(closed);
 for(const pathStrokes of ['Along path','Across path']){
  const ps=make({source:'Paths',pathStrokes,spacing:50,strokeLength:10,preset:'Full'},{input:closed});good(ps);assert.equal(ps.paths.length,8);
  assert.equal(ps.brushInk.stats.reloads,8);assert.equal(JSON.stringify(closed),old);
  const short=make({source:'Paths',pathStrokes,spacing:25,strokeLength:10},{input:{paths:[{pts:[[50,50],[52,50]]}]}});good(short);assert.equal(short.paths.length,1);
  const empty=make({source:'Paths',pathStrokes},{input:{paths:[{pts:[[50,50],[50,50]]}]}});assert.equal(empty.brushInk.error,'');assert.equal(empty.paths.length,0);
 }
});
check('Legacy path default is unchanged and separate marks obey budgets and margin',()=>{
 const input={paths:[{pts:[[40,50],[100,50],[100,100]]}]};
 assert.deepEqual(make({source:'Paths'},{input}),make({source:'Paths',pathStrokes:'Follow path'},{input}));
 assert.ok(make({source:'Paths',pathStrokes:'Across path',spacing:.5},{input:{paths:[{pts:[[20,70],[170,70]]},{pts:[[20,80],[170,80]]}]}}).brushInk.error.includes('300'));
 assert.ok(make({source:'Paths',pathStrokes:'Across path',strokeLength:100},{input:{paths:[{pts:[[40,20],[100,20]]}]}}).brushInk.error.includes('margin'));
 assert.ok(make({source:'Paths',pathStrokes:'invalid'},{input}).brushInk.error.includes('pathStrokes'));
 const param=def.params.find(p=>p.key==='pathStrokes');assert.equal(param.def,'Follow path');assert.ok(param.showIf({mode:'Artwork',source:'Paths'}));assert.ok(!param.showIf({mode:'Calibration',source:'Paths'}));
});
check('Contact stops are even, offsettable, interpolated and do not lift or reset ink',()=>{
 const input={paths:[{pts:[[30,70],[130,70]]}]},opts={source:'Paths',strokeLength:200,sampleStep:7,movement:'Move–stop–move',stopSpacing:20,stopOffset:5,stopDwell:250};
 const ps=make(opts,{input});good(ps);const op=ps.brushInk.operations.find(o=>o.type==='BRUSH_STROKE');
 assert.deepEqual(op.stops.map(i=>Math.round(op.points[i][0]*1e6)/1e6),[35,55,75,95,115]);
 near(ps.brushInk.stats.paintingDistance,100);assert.equal(ps.brushInk.stats.reloads,1);near(op.inkAfter-op.inkBefore,100);
 const base=make({...opts,movement:'Continuous movement'},{input});near(ps.brushInk.stats.waitingMs-base.brushInk.stats.waitingMs,1250);near(ps.brushInk.stats.nominalSeconds-base.brushInk.stats.nominalSeconds,1.25);
 const code=brushInkGcode(ps,ctx,machine),body=code.split('BRUSH_STROKE')[1].split('TOOL_UP')[0];
 assert.equal((body.match(/M400 ; brush contact stop/g)||[]).length,5);assert.equal((body.match(/G4 P250/g)||[]).length,5);assert.ok(!body.includes('G0 '));assert.ok(!body.includes('G1 Z3'));
 assert.equal(ps.paths[0].__brushInk.stops.length,5);
 const zero=make({...opts,stopDwell:0},{input});assert.equal((brushInkGcode(zero,ctx,machine).match(/brush contact stop/g)||[]).length,5);
});
check('Random contact stops are reproducible, seed-sensitive, shifted by offset and stay on curves',()=>{
 const input={paths:[{pts:[[30,30],[130,30],[130,110]]}]},opts={source:'Paths',strokeLength:250,movement:'Move–stop–move',stopPlacement:'Random',stopSpacing:20,stopOffset:0};
 const ps=make(opts,{input});good(ps);assert.deepEqual(ps,make(opts,{input}));
 const op=ps.brushInk.operations.find(o=>o.type==='BRUSH_STROKE');
 for(const i of op.stops){const q=op.points[i];assert.ok(Math.abs(q[1]-30)<1e-7||Math.abs(q[0]-130)<1e-7);}
 assert.notDeepEqual(op.stops,make({...opts,seed:18},{input}).brushInk.operations.find(o=>o.type==='BRUSH_STROKE').stops);
 const straight={paths:[{pts:[[30,70],[130,70]]}]};
 const positions=offset=>{const job=make({...opts,stopOffset:offset},{input:straight});const o=job.brushInk.operations.find(o=>o.type==='BRUSH_STROKE');return o.stops.map(i=>o.points[i][0]);};
 const a=positions(0),b=positions(1);assert.equal(a.length,b.length);a.forEach((v,i)=>near(b[i]-v,1));
 const edited=structuredClone(ps);edited.brushInk.operations.find(o=>o.type==='BRUSH_STROKE').stops=[];assert.ok(brushInkGcode(edited,ctx,machine).includes('blocked'));
});
check('Near-integer stroke lengths keep browser and Node sample counts stable',()=>{
 const o={...p,preset:'Single',sampleStep:1};
 const sizes=[45-1e-12,45,45+1e-12].map(length=>physicalBrushStrokes([[20,50],[20+length,50]],o,0)[0].points.length);
 assert.deepEqual(sizes,[46,46,46]);
});
check('Closed source loops close once; input remains immutable',()=>{
 const input={paths:[{pts:[[30,30],[90,30],[90,90],[30,90]],closed:true}]},old=JSON.stringify(input);
 const ps=make({source:'Paths',strokeLength:300},{input});good(ps);near(ps.brushInk.stats.paintingDistance,240);assert.equal(JSON.stringify(input),old);
});
check('Lateral offsets keep the logical normal in opposite directions',()=>{
 const [a,b]=physicalBrushStrokes([[20,50],[100,50]],{...p,preset:'Full',overlap:100,lateralOffset:10},0);near(a.points[0][1],45);near(b.points[0][1],55);
});
const image={w:64,h:64,g:Array.from({length:4096},(_,i)=>i%64<32?1:0)};
check('Image white empty, black visible, wired empty does not use a demo',()=>{
 const white=make({source:'Image'},{image:{...image,g:image.g.map(()=>0)}});assert.equal(white.paths.length,0);assert.equal(white.brushInk.error,'');
 good(make({source:'Image'},{image:{...image,g:image.g.map(()=>1)}}));assert.equal(make({source:'Paths'},{input:{paths:[]}}).paths.length,0);
 assert.ok(make({source:'Image'}).brushInk.error.includes('image'));
});
check('Seeded Random image placement follows image and changes seed',()=>{
 const opts={source:'Image',distribution:'Random',count:30,strokeLength:20,angleVariation:35,jitter:2};const a=make(opts,{image}),b=make(opts,{image});good(a);assert.deepEqual(a,b);assert.notDeepEqual(a,make({...opts,seed:18},{image}));
 assert.ok(a.paths.every(path=>path.pts[Math.floor(path.pts.length/2)][0]<90));
});
check('Distance depletion resets between every physical stroke and not at pattern boundary',()=>{
 const ps=make({preset:'Center Out',overlap:0,usefulLength:100});good(ps);const ops=ps.brushInk.operations.filter(o=>o.type==='BRUSH_STROKE');assert.ok(ops.length>=2);
 for(const o of ops){near(o.inkBefore,0);near(o.inkAfter,45);assert.ok(o.appearances.at(-1).density<o.appearances[0].density);}assert.equal(ps.brushInk.stats.reloads,ps.paths.length);
});
check('Conditioning uses real machine-space strokes and exhausts capacity as a whole',()=>{
 const ps=make({startDensity:.5,purgeX:220,purgeWidth:100,purgeHeight:170});good(ps);const job=ps.brushInk,art=job.operations.find(o=>o.type==='BRUSH_STROKE');assert.ok(job.stats.purgeDistance>0);near(art.appearances[0].density,.5);near(art.inkBefore,job.operations.filter(o=>o.type==='PURGE_STROKE')[0].length);
 near(job.stats.contactDistance,job.stats.paintingDistance+job.stats.purgeDistance);assert.ok(make({startDensity:.5,purgeHeight:6,purgeWidth:7}).brushInk.error.includes('full'));assert.ok(make({startDensity:.5,purgeEnabled:false}).brushInk.error.includes('Enable Purge'));
});
check('Drying is separate, paired dependency preserved, contact distance unchanged',()=>{
 const base=make({preset:'Full',strokeLength:45}),dry=make({preset:'Full',strokeLength:45,drying:'Batch pass',dryBetweenPair:true,batchSize:100,dryPasses:2,dryDelay:600});good(dry);
 near(base.brushInk.stats.contactDistance,dry.brushInk.stats.contactDistance);assert.equal(dry.brushInk.stats.dryingPasses,dry.paths.length*2);
 const ops=dry.brushInk.operations,first=ops.findIndex(o=>o.type==='BRUSH_STROKE'),second=ops.findIndex((o,i)=>i>first&&o.type==='BRUSH_STROKE');assert.ok(ops.slice(first,second).some(o=>o.type==='DRYING_PASS'));
 let on=false,up=true;for(const op of ops){if(op.type==='TOOL_UP')up=true;if(op.type==='FAN_ON'){assert.ok(up);on=true;}if(op.type==='FAN_OFF')on=false;if(op.type==='DRYING_PASS')assert.ok(on&&up);if(op.type==='BRUSH_STROKE'||op.type==='PURGE_STROKE'){assert.ok(!on);up=false;}}
 assert.equal(on,false);assert.equal(ops.at(-1).type,'TOOL_UP');
});
check('Nozzle offset is applied after origin and Flip Y exactly once',()=>{
 const ps=make({drying:'Dedicated pass',nozzleX:25,nozzleY:-7}),m={...machine,originX:10,originY:12,flipY:true},v=validateBrushExport(ps,ctx,m);assert.equal(v.error,undefined);
 const raw=ps.brushInk.operations.find(o=>o.type==='DRYING_PASS'),mapped=v.mapped.find(o=>o.type==='DRYING_PASS');near(mapped.points[0][0],raw.points[0][0]+10-25);near(mapped.points[0][1],140-raw.points[0][1]+12+7);
});
check('Calibration reloads per test and Z calibration records physical depths',()=>{
 const cal=make({mode:'Calibration',calibrationLengths:'25,50,75',calibrationRepeats:2,spacing:8,startDensity:.2});good(cal);assert.equal(cal.paths.length,6);assert.equal(cal.brushInk.stats.reloads,6);assert.equal(cal.brushInk.stats.purgeDistance,0);assert.ok(cal.brushInk.strokes.every(s=>s.label));
 const z=make({mode:'Z calibration',zTestDepths:'.1,.3,.5',calibrationRepeats:1,strokeLength:45});good(z);assert.deepEqual(z.brushInk.operations.filter(o=>o.type==='BRUSH_STROKE').map(o=>Math.min(...o.points.map(q=>q[2]))),[-.1,-.3,-.5]);
 assert.ok(make({mode:'Calibration',calibrationLengths:'2000',calibrationRepeats:3}).brushInk.error.includes('fit'));
});
const profile={name:'Measured test',samples:[{distance:0,density:.9,coverage:1,width:6},{distance:30,density:.6,coverage:.9,width:5},{distance:60,density:.7,coverage:.7,width:4},{distance:100,density:0,coverage:0,width:3}],conditions:{brushWidth:6,velocity:1200,depth:.5,inkDepth:.2,inkDwell:500,inkRepetitions:1},metadata:{brushId:'flat1',brushType:'Flat',surface:'paper',date:'2026-12-03'}};
check('Distance profiles roundtrip, preserve nonmonotone density and reject stamp units',()=>{
 const n=normalizeBrushProfile(profile);assert.equal(n.error,undefined);assert.deepEqual(readBrushProfile(writeBrushProfile(profile)).profile,n.profile);near(sampleBrushCurve(profile.samples,45).density,.65);near(brushConditionDistance(profile.samples,.7),20);
 assert.ok(readBrushProfile(JSON.stringify({app:'muusia-ink-decay-profile',version:1,profile})).error);assert.ok(normalizeBrushProfile({...profile,samples:[profile.samples[0],profile.samples[0]]}).error);
 const ps=make({curveSource:'Calibration LUT',envelope:'Constant'},{profile});good(ps);near(ps.brushInk.operations.find(o=>o.type==='BRUSH_STROKE').appearances[0].density,.9);
});
check('Generated G-code respects explicit plan, pressure, lift and fan order',()=>{
 const ps=make({drying:'Dedicated pass',nozzleX:10,startDensity:.5}),text=brushInkGcode(ps,ctx,machine);assert.ok(!text.includes('blocked'));assert.ok(!text.includes('G28'));assert.equal((text.match(/; \d+ LOAD_INK/g)||[]).length,ps.paths.length);
 let z=null,fan=false;for(const line of text.split('\n')){
  const zz=/^G[01] .*?Z([-\d.]+)/.exec(line);if(zz)z=+zz[1];const f=/SET_FAN_SPEED .* SPEED=([\d.]+)/.exec(line);if(f){fan=+f[1]>0;if(fan)near(z,p.travelZ);}
  if(/^G0 X/.test(line))near(z,p.travelZ);if(/^G1 X/.test(line)&&fan)near(z,p.travelZ);if(/^G1 X/.test(line)&&!fan)assert.ok(z<=p.paperZ);
 }near(z,p.travelZ);assert.equal(fan,false);
});
check('G-code limits XYZ Z-speed, never silently clamps requested depth',()=>{
 const ps=make({envelope:'Pulse',pulseCount:20,depth:2,zSpeed:10,sampleStep:.5});good(ps);const text=brushInkGcode(ps,ctx,machine);assert.ok(/segments slowed to respect Z feed [1-9]/.test(text));
 const bad=make({mode:'Z calibration',zTestDepths:'6',calibrationRepeats:1});assert.ok(validateBrushExport(bad,ctx,machine).error.includes('Z limits'));
});
check('Whole-job rejection for transformed geometry, reordered operations or missing plan',()=>{
 const ps=make();good(ps);for(const edit of [v=>v.paths[0].pts[0][0]++,v=>v.paths.reverse(),v=>v.brushInk.operations.reverse(),v=>v.brushInk.operations[0].type='UNKNOWN',v=>delete v.brushInk]){
  const x=structuredClone(ps);edit(x);const g=brushInkGcode(x,ctx,machine);assert.ok(g.includes('blocked'));assert.ok(g.trim().split('\n').every(l=>l.startsWith(';')));
 }
 assert.ok(brushInkGcode(ps,ctx,machine,{allowPlan:false}).includes('blocked'));
});
check('Station, brush-width, purge, nozzle, canvas, workflow and numeric guards',()=>{
 for(const delta of [{inkX:20,inkY:20},{inkX:399},{nozzleX:1000,drying:'Dedicated pass'},{startDensity:.5,purgeX:40},{startDensity:.5,purgeX:340,purgeWidth:100},{paperZ:NaN}])assert.ok(validateBrushExport(make(delta),ctx,machine).error,JSON.stringify(delta));
 const ps=make();for(const m of [{...machine,zMode:'servo'},{...machine,toolMode:'needle'},{...machine,toolMode:'stamp'},{...machine,rotOn:true},{...machine,workflow:'svg-external'},{...machine,workW:Infinity},{...machine,workW:10}])assert.ok(validateBrushExport(ps,ctx,m).error);
 assert.ok(validateBrushExport(ps,{W:181,H:140},machine).error);assert.ok(make({strokeLength:Infinity}).brushInk.error);
});
check('Physical guards invalidate rebuilt paths, empty fallbacks and custom modifiers',()=>{
 const ps=make(),pass=withBrushPlanGuard({compute:ins=>ins[0]});assert.equal(pass.compute([ps]),ps);
 const strip=withBrushPlanGuard({outs:[{type:'paths'}],compute:ins=>({paths:ins[0].paths.map(p=>({pts:p.pts,layer:0}))})});const invalid=strip.compute([ps]);assert.equal(invalid.brushInkInvalid,true);assert.equal(invalid.brushInk,undefined);
 const broken=withBrushPlanGuard({outs:[{type:'paths'}],compute(){throw Error('broken');}});assert.equal(broken.compute([ps]).brushInkInvalid,true);
 const plain={paths:[]},identity=withBrushPlanGuard({compute:()=>plain});assert.equal(identity.compute([]),plain);
 assert.ok(make({source:'Paths'},{input:{...ps,inkDecay:{}}}).brushInk.error.includes('Stamp'));
});
check('Actual node, settings JSON roundtrip, appearance transparency and labels',()=>{
 const params=Object.fromEntries(def.params.map(p=>[p.key,p.def])),[ps]=def.compute([],{...params,...p},ctx,{});good(ps);
 assert.deepEqual(ps,def.compute([],JSON.parse(JSON.stringify({...params,...p})),ctx,{})[0]);
 const svg=brushInkSVG(ps,ctx);assert.ok(svg.includes('opacity='));assert.ok(svg.includes('stroke-width='));assert.ok(!svg.includes('NaN'));assert.ok(svg.includes('not an executable'));
 const cal=make({mode:'Calibration',calibrationLengths:'25,50',calibrationRepeats:1});assert.ok(brushInkSVG(cal,ctx).includes('R1 · 25 mm'));
});
console.log(`Brush ink: ${count} invariant groups passed`);
