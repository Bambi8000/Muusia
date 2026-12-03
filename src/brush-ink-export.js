import { brushSettings } from './brush-ink-geometry.js';
import { planBrushOperations } from './brush-ink-plan.js';
import { normalizeBrushProfile } from './brush-ink-profile.js';
import { DEFAULT_STAMP_MACHINE } from './machine.js';

const fmt=v=>String(Math.round(v*10000)/10000);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const rectOverlap=(a,b)=>a.x<b.x+b.w-1e-8&&a.x+a.w>b.x+1e-8&&a.y<b.y+b.h-1e-8&&a.y+a.h>b.y+1e-8;
export const brushMachineProfile=base=>({...DEFAULT_STAMP_MACHINE,...base,name:'F — Brush / Ink Decay',workflow:'gcode',toolMode:'brush',zMode:'bed',rotOn:false,dipOn:false,maintOn:false,canvasCheckOn:false,zHopOn:false,tgPen:false});
export function validateBrushExport(ps,ctx,machine,options={}) {
  try {
    if(options.allowPlan===false)throw Error('Turn off Mega Canvas and Test crop. Export the complete brush plan on one sheet.');
    if(ps?.brushInkInvalid||!ps?.brushInk||ps.brushInk.error)throw Error(ps?.brushInk?.error||'Select Brush / Ink Decay LAST. Edited, merged or cropped paths need a new physical plan.');
    const job=ps.brushInk;if(job.version!==1)throw Error('Unsupported brush plan version.');
    if(!machine||(machine.workflow&&machine.workflow!=='gcode')||machine.zMode!=='bed'||['stamp','needle'].includes(machine.toolMode))throw Error('Choose a G-code Bed Z profile for the brush.');
    if(machine.rotOn||machine.dipOn||machine.maintOn||machine.canvasCheckOn)throw Error('Disable automatic rotation, dip, maintenance and canvas check; the brush plan controls its own loading.');
    const {workW:W,workH:H}=machine,ox=machine.originX??0,oy=machine.originY??0;
    if(![W,H,ox,oy].every(Number.isFinite)||W<=0||H<=0||W>100000||H>100000)throw Error('Set finite positive machine dimensions and a finite origin.');
    const p=brushSettings(job.settings,ctx);
    if(p.artworkWidth!==job.settings.artworkWidth||p.artworkHeight!==job.settings.artworkHeight)throw Error('Brush canvas changed after planning.');
    let profile=null;
    if(p.curveSource==='Calibration LUT'){const r=normalizeBrushProfile(job.profile);if(r.error)throw Error(r.error);profile=r.profile;}
    const plan=planBrushOperations(job.strokes,p,profile);
    if(!plan.paths.length)throw Error('There are no brush strokes to export.');
    if(!equal(plan.operations,job.operations)||!equal(plan.paths,ps.paths))throw Error('Brush geometry, direction or operation order changed after scheduling. Select the original Brush / Ink Decay output.');
    const width=Math.max(p.brushWidth,...plan.samples.map(s=>s.width)),r=width/2;
    const art={x:ox,y:oy,w:ctx.W,h:ctx.H};
    if(ox<0||oy<0||ox+ctx.W>W||oy+ctx.H>H)throw Error('The complete artwork canvas exceeds the machine work area.');
    const point=(q,space,nozzle)=>{
      const xy=space==='machine'?[q[0],q[1]]:[ox+q[0],oy+(machine.flipY?ctx.H-q[1]:q[1])];
      return [xy[0]-(nozzle?.[0]||0),xy[1]-(nozzle?.[1]||0),...q.slice(2)];
    };
    const inBed=(q,radius=0)=>{if(!q.slice(0,2).every(Number.isFinite)||q[0]-radius<-1e-8||q[1]-radius<-1e-8||q[0]+radius>W+1e-8||q[1]+radius>H+1e-8||(+fmt(q[0]))-radius<-1e-8||(+fmt(q[1]))-radius<-1e-8||(+fmt(q[0]))+radius>W+1e-8||(+fmt(q[1]))+radius>H+1e-8)throw Error('A brush footprint, station or nozzle-compensated drying move exceeds the machine work area.');};
    const inZ=z=>{if(!Number.isFinite(z)||z<p.zMin||z>p.zMax||+fmt(z)<p.zMin||+fmt(z)>p.zMax)throw Error('A brush Z move exceeds the configured Z limits.');};
    inZ(p.travelZ);inZ(p.inkZ-p.inkDepth);
    if(+fmt(p.travelZ)<=Math.max(p.paperZ,p.inkZ)||+fmt(p.zSpeed)<=0)throw Error('Travel clearance or feed is too small after G-code rounding.');
    const ink={x:p.inkX-r,y:p.inkY-r,w:width,h:width};
    inBed([p.inkX,p.inkY],r);if(rectOverlap(ink,art))throw Error('Move the ink station outside the entire artwork canvas.');
    const purge={x:p.purgeX,y:p.purgeY,w:p.purgeWidth,h:p.purgeHeight};
    if(plan.stats.purgeDistance){
      inBed([purge.x,purge.y]);inBed([purge.x+purge.w,purge.y+purge.h]);
      if(rectOverlap(purge,art)||rectOverlap(purge,ink))throw Error('The purge tray must be separate from the artwork and ink station.');
    }
    const mapped=plan.operations.map(op=>{
      if(op.type==='MOVE'){const q=point(op.point,op.space,op.nozzle);inBed(q);return {...op,point:q};}
      if(op.type==='LOAD_INK')return {...op,point:point(op.point,'machine')};
      if(op.type==='TOOL_UP'){inZ(op.z);return op;}
      if(op.type==='BRUSH_STROKE'||op.type==='PURGE_STROKE'){
        const points=op.points.map(q=>{
          const v=point(q,op.space);inBed(v,r);
          const z=op.type==='PURGE_STROKE'?p.paperZ-p.depth:v[2];inZ(z);
          if(op.type==='BRUSH_STROKE'&&(q[0]-r<0||q[1]-r<0||q[0]+r>ctx.W||q[1]+r>ctx.H))throw Error('A brush footprint leaves the artwork.');
          if(op.type==='PURGE_STROKE'&&(v[0]-r<purge.x-1e-8||v[0]+r>purge.x+purge.w+1e-8||v[1]-r<purge.y-1e-8||v[1]+r>purge.y+purge.h+1e-8))throw Error('A conditioning stroke leaves the purge tray.');
          return [v[0],v[1],z];
        });return {...op,points};
      }
      if(op.type==='DRYING_PASS'){const points=op.points.map(q=>{const v=point(q,'artwork',op.nozzle);inBed(v);return v;});return {...op,points};}
      return op;
    });
    return {settings:p,plan,mapped};
  } catch(e){return {error:e.message};}
}
export function brushInkGcode(ps,ctx,machine,options) {
  const v=validateBrushExport(ps,ctx,machine,options);
  if(v.error)return '; MUUSIA: Brush G-code export blocked.\n; '+v.error.replace(/[\r\n]/g,' ')+'\n';
  const p=v.settings,lines=['; MUUSIA Brush / Ink Decay — ordered physical operations',`; ${p.curveSource==='Simulated'?'Simulated distance curve; not a physical calibration':'Distance LUT at recorded conditions; pressure preview is approximate'}`,'; Contact distance excludes lifted travel and drying. No homing or profile startup commands are executed.','G21','G90'];
  let current=null,lifted=false,fan=false,limitedSegments=0,travelDistance=0,zDistance=0,seconds=0;
  const zMove=z=>{lines.push(`G1 Z${fmt(z)} F${fmt(p.zSpeed)}`);if(current){const dz=Math.abs(z-current[2]);zDistance+=dz;seconds+=dz/p.zSpeed*60;}current=current?[current[0],current[1],z]:[null,null,z];lifted=z===p.travelZ;};
  const move=q=>{if(!lifted)throw Error('Internal brush sequence: XY travel while tool down.');if(current&&current[0]!=null){const d=Math.hypot(q[0]-current[0],q[1]-current[1]);travelDistance+=d;seconds+=d/p.travelSpeed*60;}lines.push(`G0 X${fmt(q[0])} Y${fmt(q[1])} F${fmt(p.travelSpeed)}`);current=[q[0],q[1],p.travelZ];};
  if(p.drying!=='Off')lines.push(`SET_FAN_SPEED FAN=${p.fanName} SPEED=0`);
  for(const [index,op] of v.mapped.entries()){
    lines.push(`; ${index+1} ${op.type}${op.strokeId?' '+op.strokeId:''}`);
    if(op.type==='TOOL_UP')zMove(op.z);
    else if(op.type==='MOVE')move(op.point);
    else if(op.type==='LOAD_INK'){
      if(!lifted||fan)throw Error('Internal brush sequence: invalid ink loading state.');
      for(let i=0;i<op.repetitions;i++){zMove(op.surfaceZ-op.depth);if(op.dwell){lines.push(`G4 P${Math.round(op.dwell)}`);seconds+=op.dwell/1000;}zMove(p.travelZ);}
    }else if(op.type==='WAIT'){lines.push(`G4 P${Math.round(op.ms)}`);seconds+=op.ms/1000;}
    else if(op.type==='FAN_ON'){if(!lifted)throw Error('Drying requires a lifted brush.');fan=true;lines.push(`SET_FAN_SPEED FAN=${op.fan} SPEED=${fmt(op.power)}`);}
    else if(op.type==='FAN_OFF'){fan=false;lines.push(`SET_FAN_SPEED FAN=${op.fan} SPEED=0`);}
    else if(op.type==='BRUSH_STROKE'||op.type==='PURGE_STROKE'){
      if(fan||!lifted)throw Error('Internal brush sequence: invalid painting state.');
      zMove(op.points[0][2]);
      const stops=new Set(op.stops||[]);
      for(let i=1;i<op.points.length;i++){
        const q=op.points[i],a=op.points[i-1],dz=Math.abs(q[2]-a[2]),distance=Math.hypot(q[0]-a[0],q[1]-a[1],q[2]-a[2]);
        const feed=dz?Math.min(op.speed,p.zSpeed*distance/dz):op.speed;if(feed<op.speed-1e-8)limitedSegments++;
        lines.push(`G1 X${fmt(q[0])} Y${fmt(q[1])} Z${fmt(q[2])} F${fmt(feed)}`);current=q;zDistance+=dz;seconds+=distance/feed*60;
        if(stops.has(i)){lines.push('M400 ; brush contact stop');if(op.stopDwell){lines.push(`G4 P${op.stopDwell}`);seconds+=op.stopDwell/1000;}}
      }
    }else if(op.type==='DRYING_PASS'){
      if(!lifted||!fan)throw Error('Internal brush sequence: drying must stay lifted with fan on.');
      for(const q of op.points.slice(1)){seconds+=Math.hypot(q[0]-current[0],q[1]-current[1])/op.speed*60;lines.push(`G1 X${fmt(q[0])} Y${fmt(q[1])} F${fmt(op.speed)}`);current=[q[0],q[1],p.travelZ];}
    }
  }
  lines.push('M400',`; Painting ${fmt(v.plan.stats.paintingDistance)} mm; conditioning ${fmt(v.plan.stats.purgeDistance)} mm; lifted travel ${fmt(travelDistance)} mm; Z travel ${fmt(zDistance)} mm`,
    `; Reloads ${v.plan.stats.reloads}; drying passes ${v.plan.stats.dryingPasses}; segments slowed to respect Z feed ${limitedSegments}`,
    `; Nominal lower-bound time ${fmt(seconds)} s; acceleration and initial position are unknown.`);
  return lines.join('\n')+'\n';
}
export function brushInkSVG(ps,{W,H},{operations=false}={}) {
  const job=ps.brushInk;if(!job||job.error)return '<svg xmlns="http://www.w3.org/2000/svg"/>';
  const paths=[];
  for(const op of job.operations)if(op.type==='BRUSH_STROKE')for(let i=1;i<op.points.length;i++){
    const a=op.points[i-1],b=op.points[i],s=op.appearances[i-1],t=op.appearances[i],width=(s.width+t.width)/2,opacity=(s.density*s.coverage+t.density*t.coverage)/2;
    paths.push(`<path d="M${fmt(a[0])},${fmt(a[1])}L${fmt(b[0])},${fmt(b[1])}" stroke="black" stroke-width="${fmt(width)}" opacity="${fmt(opacity)}"/>`);
  }
  if(operations)for(const op of job.operations)if(op.type==='DRYING_PASS')paths.push(`<path d="M${op.points.map(q=>q.map(fmt).join(',')).join('L')}" stroke="#2A56A8" stroke-width="0.25" stroke-dasharray="2 2"/>`);
  const labels=job.strokes.filter(s=>s.label).map(s=>`<text x="${fmt(s.points[0][0])}" y="${fmt(s.points[0][1]-job.settings.brushWidth/2-1)}" font-size="2.5">${s.label.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><!-- Simulated appearance proof; not an executable brush operation plan. -->\n<g fill="none" stroke-linecap="butt">${paths.join('\n')}</g>${labels.join('')}</svg>`;
}
