import { mulberry32, hash2 } from './defs/helpers.js';
import { INK_DECAY_DEFAULTS } from './ink-decay.js';

export const BRUSH_DEFAULTS = Object.freeze({
  movement:'Continuous movement', stopPlacement:'Even', stopSpacing:10, stopOffset:0, stopDwell:100,
  mode:'Artwork', source:'Stroke study', pathStrokes:'Follow path', distribution:'Raster', toneMapping:'Placement density',
  preset:'Single', sizing:'Fixed stroke length', strokeLength:65, footprint:120, overlap:100,
  lengthBalance:0, lateralOffset:0, inkBalance:0, count:8, spacing:16, angle:0,
  angleVariation:0, lengthVariation:0, jitter:0, seed:17, margin:12, brushWidth:6,
  gamma:1, contrast:1, invert:false, cutoff:.04, curveSource:'Simulated', usefulLength:100, startDensity:1,
  envelope:'Three point', envelopeScope:'Per Stroke', startPressure:.2, middlePressure:1, endPressure:.1,
  bStart:.2, bMiddle:1, bEnd:.1, pulseCount:3, depth:.5, paperZ:0, velocity:1200, sampleStep:1,
  inkX:INK_DECAY_DEFAULTS.inkX, inkY:INK_DECAY_DEFAULTS.inkY, inkZ:0,
  inkDepth:INK_DECAY_DEFAULTS.inkDepth, inkDwell:INK_DECAY_DEFAULTS.inkDwell,
  inkRepetitions:INK_DECAY_DEFAULTS.inkRepetitions, loadWait:INK_DECAY_DEFAULTS.loadWait,
  travelZ:INK_DECAY_DEFAULTS.travelZ, travelSpeed:INK_DECAY_DEFAULTS.travelSpeed,
  zSpeed:INK_DECAY_DEFAULTS.zSpeed, zMin:INK_DECAY_DEFAULTS.zMin, zMax:INK_DECAY_DEFAULTS.zMax,
  purgeEnabled:true, purgeX:220, purgeY:45, purgeWidth:100, purgeHeight:170, purgeGap:2,
  drying:'Off', fanName:'ink_dryer', fanSpeed:.65, drySpeed:1800, dryPasses:1,
  nozzleX:25, nozzleY:0, dryDelay:0, batchSize:4, dryBetweenPair:true,
  calibrationLengths:'25,50,75,100,150,200', calibrationRepeats:3,
  zTestDepths:'0.1,0.2,0.3,0.4,0.5', layer:0,
});
const finite = Number.isFinite;
const ranges = {
  stopSpacing:[.5,1000], stopOffset:[-1000,1000], stopDwell:[0,60000,true],
  strokeLength:[1,2000], footprint:[1,4000], overlap:[0,100], lengthBalance:[-.8,.8], lateralOffset:[-100,100], inkBalance:[-.9,.9],
  count:[1,300,true], spacing:[.5,300], angle:[-3600,3600], angleVariation:[0,180], lengthVariation:[0,.9], jitter:[0,100], seed:[-2147483648,4294967295,true], margin:[0,500], brushWidth:[.1,50],
  gamma:[.1,5], contrast:[0,5], cutoff:[0,.99], usefulLength:[1,10000], startDensity:[0,1],
  startPressure:[0,1], middlePressure:[0,1], endPressure:[0,1], bStart:[0,1], bMiddle:[0,1], bEnd:[0,1], pulseCount:[1,100],
  depth:[0,6], paperZ:[-100,200], velocity:[1,12000], sampleStep:[.1,10], inkX:[0,20000], inkY:[0,20000], inkZ:[-100,200], inkDepth:[0,6], inkDwell:[0,60000], inkRepetitions:[1,10,true], loadWait:[0,60000],
  travelZ:[-100,200], travelSpeed:[1,18000], zSpeed:[1,3000], zMin:[-100,200], zMax:[-100,200],
  purgeX:[0,20000], purgeY:[0,20000], purgeWidth:[1,10000], purgeHeight:[1,10000], purgeGap:[0,100], fanSpeed:[0,1], drySpeed:[1,12000], dryPasses:[1,10,true], nozzleX:[-1000,1000], nozzleY:[-1000,1000], dryDelay:[0,60000], batchSize:[1,100,true], calibrationRepeats:[1,10,true], layer:[0,11,true],
};
const choices={ movement:['Continuous movement','Move–stop–move'], stopPlacement:['Even','Random'], pathStrokes:['Follow path','Along path','Across path'], mode:['Artwork','Calibration','Z calibration'], source:['Stroke study','Image','Paths'], distribution:['Raster','Random'], toneMapping:['Placement density','Start density'], preset:['Single','Center Out','Outside In','Full','Offset Dual'], sizing:['Fixed stroke length','Fixed footprint'], curveSource:['Simulated','Calibration LUT'], envelope:['Constant','Three point','Ramp','Fade','Pulse','Double'], envelopeScope:['Per Stroke','Global Footprint','Independent A / B'], drying:['Off','Dedicated pass','Batch pass'] };
export function brushSettings(params,ctx) {
  const p={...BRUSH_DEFAULTS,...params};
  for(const [key,[lo,hi,integer]] of Object.entries(ranges)) if(!finite(p[key]) || p[key]<lo || p[key]>hi || (integer&&!Number.isInteger(p[key]))) throw Error(`${key} must be ${integer?'an integer ':''}between ${lo} and ${hi}.`);
  for(const [key,options] of Object.entries(choices)) if(!options.includes(p[key]))throw Error(`Unknown ${key}.`);
  for(const key of ['invert','purgeEnabled','dryBetweenPair'])if(typeof p[key]!=='boolean')throw Error(`${key} must be on or off.`);
  if(![ctx?.W,ctx?.H].every(v=>finite(v)&&v>0&&v<=20000))throw Error('Use finite positive canvas dimensions, up to 20000 mm.');
  if(2*p.margin+p.brushWidth>=Math.min(ctx.W,ctx.H))throw Error('The brush does not fit inside the canvas margin.');
  if(!(p.zMin<p.zMax)||p.travelZ<=Math.max(p.paperZ,p.inkZ)||p.paperZ-p.depth<p.zMin||p.inkZ-p.inkDepth<p.zMin||p.travelZ>p.zMax)throw Error('Travel Z must clear paper and ink surfaces; all contacts must fit the allowed Z limits.');
  if(typeof p.fanName!=='string'||!/^[A-Za-z_][A-Za-z0-9_]{0,39}$/.test(p.fanName))throw Error('Use a configured fan name containing letters, digits and underscores.');
  return {...p,artworkWidth:ctx.W,artworkHeight:ctx.H};
}
export const curveLength=pts=>pts.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]),0);
export function curveAt(pts,distance) {
  let d=Math.max(0,distance);
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l&&l>1e-12){const t=d/l;return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];}d-=l;}
  return pts.at(-1).slice(0,2);
}
function sliceCurve(pts,a,b) {
  const reversed=b<a,lo=Math.min(a,b),hi=Math.max(a,b),out=[curveAt(pts,lo)];let d=0;
  for(let i=1;i<pts.length;i++){d+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(d>lo+1e-9&&d<hi-1e-9)out.push(pts[i].slice(0,2));}
  out.push(curveAt(pts,hi));return reversed?out.reverse():out;
}
export function brushPressure(t,p,side=0) {
  const independent=p.envelopeScope==='Independent A / B'&&side===1;
  const a=independent?p.bStart:p.startPressure,m=independent?p.bMiddle:p.middlePressure,b=independent?p.bEnd:p.endPressure;
  if(p.envelope==='Constant')return m;
  if(p.envelope==='Ramp')return a+(b-a)*t;
  if(p.envelope==='Fade')return a*(1-t);
  if(p.envelope==='Pulse')return a+(m-a)*(.5-.5*Math.cos(t*Math.PI*2*p.pulseCount));
  if(p.envelope==='Double')return a+(m-a)*Math.sin(t*Math.PI*2)**2;
  return t<=.5?a+(m-a)*t*2:m+(b-m)*(t-.5)*2;
}
export function footprintLength(p) {
  if(p.preset==='Single')return p.sizing==='Fixed footprint'?p.footprint:p.strokeLength;
  const balance=p.preset==='Offset Dual'?Math.abs(p.lengthBalance):0;
  return p.sizing==='Fixed footprint'?p.footprint:p.strokeLength*(2-p.overlap/100*(1-balance));
}
export function physicalBrushStrokes(pts,p,logicalId,target=1) {
  const F=curveLength(pts);if(F<1e-7)return [];
  const dual=p.preset!=='Single',balance=p.preset==='Offset Dual'?p.lengthBalance:0;
  const L=dual?F/(2-p.overlap/100*(1-Math.abs(balance))):F,La=L*(1+balance),Lb=L*(1-balance);
  const spans=!dual?[[0,F]]:p.preset==='Center Out'?[[La,0],[F-Lb,F]]:[[0,La],[F,F-Lb]];
  return spans.map(([a,b],side)=>{
    const raw=sliceCurve(pts,a,b),length=curveLength(raw),n=Math.max(2,Math.ceil(length/p.sampleStep-1e-9));
    if(n>20000)throw Error('Stroke sampling exceeds the point budget; raise Sample mm.');
    const points=Array.from({length:n+1},(_,i)=>{
      const t=i/n,q=curveAt(raw,t*length),scopeT=p.envelopeScope==='Global Footprint'?(a+(b-a)*t)/F:t;
      if(p.lateralOffset&&dual){const prev=curveAt(raw,Math.max(0,t*length-.01)),next=curveAt(raw,Math.min(length,t*length+.01)),dx=next[0]-prev[0],dy=next[1]-prev[1],norm=Math.hypot(dx,dy)||1;
        // Use the logical curve's normal, independent of physical direction.
        const offset=p.lateralOffset*(side?.5:-.5)*Math.sign(b-a);q[0]-=dy/norm*offset;q[1]+=dx/norm*offset;}
      return [...q,brushPressure(scopeT,p,side)];
    });
    return {id:`${logicalId}:${side}`,logicalId,side,points,length:curveLength(points),target:Math.max(0,Math.min(1,target*p.startDensity*(p.preset==='Offset Dual'?1+(side?-1:1)*p.inkBalance:1)))};
  });
}
export function generateBrushGeometry({image,input,p,ctx}) {
  const rng=mulberry32(p.seed),F=footprintLength(p),logical=[];
  if(p.source==='Paths'){
    let points=0;
    for(const path of input?.paths||[]){
      if(!Array.isArray(path?.pts)||path.pts.some(q=>!Array.isArray(q)||!finite(q[0])||!finite(q[1])))throw Error('Paths must contain finite XY points.');
      points+=path.pts.length;if(points>20000)throw Error('Use at most 20000 source points.');
      if(path.pts.length<2)continue;
      const pts=path.closed?[...path.pts,path.pts[0]]:path.pts,L=curveLength(pts);
      if(p.pathStrokes==='Follow path'){
        for(let d=0;d<L-1e-8;d+=F){logical.push({pts:sliceCurve(pts,d,Math.min(L,d+F)),target:1});if(logical.length>300)throw Error('More than 300 brush patterns; increase stroke length or simplify the source.');}
      }else if(L>1e-8){
        // Sample centres by arc length. Closed curves wrap across the seam when
        // estimating the tangent; short open paths still receive one centred mark.
        const at=d=>curveAt(pts,path.closed?((d%L)+L)%L:Math.max(0,Math.min(L,d)));
        for(let d=Math.min(p.spacing/2,L/2);d<L-1e-8;d+=p.spacing){
          const q=at(d),delta=Math.min(.5,L/4),a=at(d-delta),b=at(d+delta);
          let dx=b[0]-a[0],dy=b[1]-a[1],norm=Math.hypot(dx,dy);
          if(norm<1e-9){const next=at(d+delta);dx=next[0]-q[0];dy=next[1]-q[1];norm=Math.hypot(dx,dy);}
          if(norm<1e-9)continue;
          dx/=norm;dy/=norm;
          if(p.pathStrokes==='Across path')[dx,dy]=[-dy,dx];
          logical.push({pts:[[q[0]-dx*F/2,q[1]-dy*F/2],[q[0]+dx*F/2,q[1]+dy*F/2]],target:1});
          if(logical.length>300)throw Error('More than 300 brush patterns; increase Stroke spacing mm or simplify the source.');
        }
      }
    }
  } else {
    const m=p.margin+p.brushWidth/2,x0=m,y0=m,w=ctx.W-2*m,h=ctx.H-2*m;
    if(p.source==='Image'&&(!image||!Number.isInteger(image.w)||!Number.isInteger(image.h)||image.w<1||image.h<1||image.w*image.h>2560000||image.g?.length!==image.w*image.h))throw Error('Choose an image.');
    const sc=image?Math.min(w/image.w,h/image.h):1,iw=image?image.w*sc:w,ih=image?image.h*sc:h,ix=(ctx.W-iw)/2,iy=(ctx.H-ih)/2;
    const tone=(x,y)=>{if(!image||p.source!=='Image')return 1;
      const xx=Math.floor((x-ix)/iw*image.w),yy=Math.floor((y-iy)/ih*image.h);if(xx<0||yy<0||xx>=image.w||yy>=image.h)return 0;
      let d=image.g[yy*image.w+xx];if(!finite(d)||d<0||d>1)throw Error('Image darkness must be 0–1.');if(p.invert)d=1-d;
      return Math.max(0,Math.min(1,Math.max(0,Math.min(1,(d-.5)*p.contrast+.5))**p.gamma));};
    const cols=Math.max(1,Math.floor(w/(F+p.spacing))),rows=Math.max(1,Math.floor(h/p.spacing));
    const growth=Math.max(1,Math.sqrt(cols*rows/p.count)),nx=Math.max(1,Math.floor(cols/growth)),ny=Math.max(1,Math.floor(rows/growth));
    const limit=p.distribution==='Random'?p.count*12:nx*ny;
    for(let i=0;i<limit;i++){
      if(p.distribution==='Random'&&logical.length>=p.count)break;
      const random=p.distribution==='Random',x=random?x0+rng()*w:x0+(i%nx+.5)*w/nx,y=random?y0+rng()*h:y0+(Math.floor(i/nx)+.5)*h/ny;
      const cx=x+(rng()-.5)*2*p.jitter,cy=y+(rng()-.5)*2*p.jitter,d=tone(cx,cy);
      if(d<=p.cutoff||(p.toneMapping==='Placement density'&&rng()>d))continue;
      const angle=(p.angle+(rng()-.5)*2*p.angleVariation)*Math.PI/180,len=F*(1+(rng()-.5)*2*p.lengthVariation),dx=Math.cos(angle)*len/2,dy=Math.sin(angle)*len/2;
      const pts=[[cx-dx,cy-dy],[cx+dx,cy+dy]];
      if(pts.some(q=>q[0]<m||q[0]>ctx.W-m||q[1]<m||q[1]>ctx.H-m))continue;
      logical.push({pts,target:p.toneMapping==='Start density'?d:1});
    }
  }
  return logical.flatMap((l,i)=>physicalBrushStrokes(l.pts,p,i,l.target));
}
// Insert stops on the existing XY polyline and interpolate its pressure. No
// shortcuts, tool lifts or ink resets are introduced inside a physical stroke.
export function brushMotionPoints(points,p,id) {
  if(p.movement!=='Move–stop–move')return {points,stops:[]};
  const L=curveLength(points),distances=[];
  let key=0;for(const c of String(id))key=(Math.imul(key,31)+c.charCodeAt(0))|0;
  const first=Math.floor(-p.stopOffset/p.stopSpacing)-1,last=Math.ceil((L-p.stopOffset)/p.stopSpacing);
  if(last-first>80002)throw Error('Too many brush stops; increase Stop spacing mm.');
  for(let i=first;i<=last;i++){
    const d=p.stopOffset+(i+(p.stopPlacement==='Random'?.1+.8*hash2(i,key,p.seed):0))*p.stopSpacing;
    if(d>1e-8&&d<L-1e-8)distances.push(d);
  }
  const out=[points[0].slice()],stops=[];let d=0,next=0;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    while(next<distances.length&&distances[next]<=d+len+1e-8){
      const t=len?Math.max(0,Math.min(1,(distances[next]-d)/len)):0;
      if(t<1-1e-8){out.push(a.map((v,k)=>v+(b[k]-v)*t));stops.push(out.length-1);}
      else stops.push(out.length);
      next++;
    }
    out.push(b.slice());d+=len;
  }
  return {points:out,stops};
}
export function calibrationBrushGeometry(p,ctx) {
  const text=p.mode==='Z calibration'?p.zTestDepths:p.calibrationLengths;
  if(typeof text!=='string'||text.length>1000)throw Error('Enter comma-separated calibration values.');
  const values=text.split(/[,;\s]+/).filter(Boolean).map(Number);
  if(!values.length||values.length>20||values.some(v=>!finite(v)||v<=0||v>(p.mode==='Z calibration'?6:2000)))throw Error('Use up to 20 positive calibration values.');
  const lengths=p.mode==='Z calibration'?values.map(()=>p.strokeLength):values;
  const m=p.margin+p.brushWidth/2,row=p.brushWidth+p.spacing,strokes=[];
  if(Math.max(...lengths)>ctx.W-2*m||row*(values.length*p.calibrationRepeats-1)>ctx.H-2*m)throw Error('Calibration does not fit; enlarge the canvas or reduce values/repeats.');
  for(let repeat=0;repeat<p.calibrationRepeats;repeat++)for(let i=0;i<values.length;i++){
    const y=m+row*strokes.length,pp={...p,preset:'Single',envelope:'Constant',middlePressure:1};
    const stroke=physicalBrushStrokes([[m,y],[m+lengths[i],y]],pp,strokes.length,1)[0];
    stroke.testDepth=p.mode==='Z calibration'?values[i]:p.depth;stroke.label=`R${repeat+1} · ${values[i]} ${p.mode==='Z calibration'?'mm Z':'mm'}`;strokes.push(stroke);
  }
  return strokes;
}
