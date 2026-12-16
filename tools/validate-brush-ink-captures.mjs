// Run after actual local UI exports are in output/brush-ink/native. Never fabricates captures.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {unzipSync,strFromU8} from 'fflate';
import {parseAst} from 'rolldown/parseAst';
import {brushInkGcode,brushInkSVG,brushMachineProfile} from '../src/brush-ink-export.js';
import {readBrushProfile} from '../src/brush-ink-profile.js';
import {withBrushPlanGuard} from '../src/brush-ink-guard.js';
import {EMPTY} from '../src/defs/helpers.js';
const dir='output/brush-ink/native',read=f=>fs.readFileSync(path.join(dir,f),'utf8').replace(/\r\n/g,'\n');
const hash=v=>createHash('sha256').update(v).digest('hex');
const source=fs.readFileSync('src/App.jsx','utf8'),ast=parseAst(source,{lang:'jsx'});
const fn=name=>{const n=ast.body.find(n=>n.type==='FunctionDeclaration'&&n.id?.name===name);assert.ok(n,name);return source.slice(n.start,n.end);};
const DEFS={};for(const key of ['brushink','lissajous']){const d=(await import('../src/defs/nodes/'+key+'.js')).default;DEFS[d.key]=withBrushPlanGuard(d);}
const evaluate=Function('DEFS','EMPTY','SOLID_STYLE',['defIns','defOuts','numericParams','groupPorts','groupPins','indexLevel','defaultFor','evalLevel'].map(fn).join('\n')+';return evalLevel;')(DEFS,EMPTY,{mode:'Solid'});
const machine=brushMachineProfile({workW:330,workH:240}),captures=[];
const evaluatePatch=patch=>{const ctx=patch.canvas;const result=evaluate(patch.root,ctx,null);const node=patch.root.nodes.findLast(n=>n.type==='brushink');const ps=result.out[node.id][0];assert.equal(ps.brushInk.error,'');return {ps,ctx};};
for(let i=0;i<7;i++){
 const patch=JSON.parse(fs.readFileSync(`output/brush-ink/example-${i}.muusia.json`)),{ps,ctx}=evaluatePatch(patch);
 const svg=read(`brush-example-${i}.svg`),gcode=read(`brush-example-${i}.gcode`);
 assert.equal(svg,brushInkSVG(ps,ctx),'complete native appearance SVG '+i);
 assert.equal(gcode,brushInkGcode(ps,ctx,machine),'complete native ordered G-code '+i);
 assert.ok(!gcode.includes('blocked'));assert.ok(!/\bG28\b/.test(gcode));
 let z=null,fan=false;for(const line of gcode.split('\n')){
  const zz=/^G[01] .*?Z([-\d.]+)/.exec(line);if(zz)z=+zz[1];
  const f=/SET_FAN_SPEED .* SPEED=([\d.]+)/.exec(line);if(f){fan=+f[1]>0;if(fan)assert.equal(z,ps.brushInk.settings.travelZ);}
  if(/^G0 X/.test(line))assert.equal(z,ps.brushInk.settings.travelZ);
  if(/^G1 X/.test(line)&&fan)assert.equal(z,ps.brushInk.settings.travelZ);
 }assert.equal(z,ps.brushInk.settings.travelZ);assert.equal(fan,false);
 captures.push({name:patch.name,paths:ps.paths.length,points:ps.paths.reduce((n,p)=>n+p.pts.length,0),stats:ps.brushInk.stats,svgSha256:hash(svg),gcodeSha256:hash(gcode)});
}
assert.equal(read('brush-final-0.svg'),read('brush-example-0.svg'));
const project=JSON.parse(read('brush-saved-project.json')),{ps,ctx}=evaluatePatch(project);
assert.ok(project.root.nodes[0].data.img);assert.ok(project.root.nodes[0].data.brushProfile);
assert.equal(read('brush-imported-image-lut.svg'),brushInkSVG(ps,ctx));
const exported=readBrushProfile(read('brush-exported-profile.json'));assert.ok(!exported.error);assert.deepEqual(exported.profile,project.root.nodes[0].data.brushProfile);
const zpatch=JSON.parse(fs.readFileSync('output/brush-ink/example-6.muusia.json'));zpatch.root.nodes[0].params.mode='Z calibration';
const zresult=evaluatePatch(zpatch);assert.equal(read('brush-z-calibration.gcode'),brushInkGcode(zresult.ps,zresult.ctx,machine));
const legacyPhysical=read('brush-legacy-physical.svg');assert.equal(legacyPhysical,fs.readFileSync('learn/examples/physical-plot.svg','utf8'));
const actual=unzipSync(fs.readFileSync(path.join(dir,'brush-legacy-per-pen.zip'))),expected=unzipSync(fs.readFileSync('learn/examples/svg-workflow-per-pen.zip'));
assert.deepEqual(Object.keys(actual).sort(),Object.keys(expected).sort());
const members=Object.keys(actual).map(name=>{assert.equal(strFromU8(actual[name]),strFromU8(expected[name]));return {name,sha256:hash(actual[name]),paths:(strFromU8(actual[name]).match(/<path /g)||[]).length};});
const proof={date:'2026-12-03',appVersion:'2.217',baseCommit:'0da461538dc82987e1f3761eed9a4a1c5b7a3099',published:false,hardwareExecuted:false,method:'Actual built local app UI. Seven Help starters copied in full to a localhost capture form; form transport CRLF is normalized to LF for complete-content comparisons. Native project, profile and Stack ZIP downloads. No fabricated browser captures.',captures,additional:{zCalibration:true,importedPNG:'learn/designminis/assets/tone-study.png',importedProfile:'Software fixture — not physically measured',projectRoundtrip:true,profileRoundtrip:true,invalidDuplicateDistanceRejected:true,conditionalControls:true,browserErrors:0},legacyRecapture:{physicalSVG:{sha256:hash(legacyPhysical),fullContentsIdentical:true,transport:'Copy → localhost form, CRLF normalized to LF'},perPenZIP:{members,allMemberBytesIdentical:true,redHiddenInPreview:true,allPensExported:true}},sourceSnapshot:Object.fromEntries(['src/App.jsx','src/defs/nodes/brushink.js',...fs.readdirSync('src').filter(n=>n.startsWith('brush-ink-')).map(n=>'src/'+n)].map(f=>[f,hash(fs.readFileSync(f))]))};
fs.writeFileSync('output/brush-ink/capture-proof.json',JSON.stringify(proof,null,2)+'\n');
console.log('Native captures: seven SVG/G-code pairs, Z calibration, imported PNG/LUT, saved project/profile roundtrips and two legacy references all match complete source output.');
