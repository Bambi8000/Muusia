import { brushMotionPoints, brushSettings, curveLength, generateBrushGeometry, calibrationBrushGeometry } from './brush-ink-geometry.js';
import { normalizeBrushProfile, simulatedBrushCurve, sampleBrushCurve, brushConditionDistance } from './brush-ink-profile.js';

export function planBrushOperations(strokes,settings,profile) {
  const p=settings,samples=p.curveSource==='Calibration LUT'?profile?.samples:simulatedBrushCurve(p.usefulLength,p.brushWidth);
  if(!samples)throw Error('Load a distance-based brush calibration profile.');
  if(!Array.isArray(strokes)||strokes.length>600)throw Error('Use at most 600 physical brush strokes.');
  let totalPoints=0;
  for(const s of strokes){
    if(typeof s.id!=='string'||!Number.isInteger(s.logicalId)||s.logicalId<0||![0,1].includes(s.side)||!Number.isFinite(s.target)||s.target<0||s.target>1||!Array.isArray(s.points)||s.points.length<2||s.points.some(q=>!Array.isArray(q)||q.length!==3||!q.every(Number.isFinite)||q[2]<0||q[2]>1))throw Error('Invalid physical brush stroke.');
    totalPoints+=s.points.length;if(totalPoints>80000)throw Error('Brush work exceeds 80000 points; reduce strokes or increase Sample mm.');
    if(s.testDepth!=null&&(!Number.isFinite(s.testDepth)||s.testDepth<=0||s.testDepth>6))throw Error('Invalid calibration depth.');
  }
  if(new Set(strokes.map(s=>s.id)).size!==strokes.length)throw Error('Stroke identifiers must be unique.');
  const operations=[],paths=[],pending=[];
  const stats={logicalStrokes:new Set(strokes.map(s=>s.logicalId)).size,physicalStrokes:strokes.length,paintingDistance:0,purgeDistance:0,reloads:0,dryingPasses:0,dryingDistance:0,waitingMs:0,nominalSeconds:0,contactDistance:0,usedPurgeLanes:0};
  let inkDistance=0,clock=0,loadedAt=0,purgeLane=0;
  const add=op=>{operations.push(op);if(operations.length>20000)throw Error('Brush operation budget exceeded.');};
  const up=()=>add({type:'TOOL_UP',z:p.travelZ});
  const move=(point,space)=>add({type:'MOVE',point:point.slice(0,2),space});
  const wait=ms=>{if(ms){add({type:'WAIT',ms});stats.waitingMs+=ms;clock+=ms/1000;}};
  const dry=()=>{
    if(!pending.length)return;
    up();
    for(const s of pending)for(let pass=0;pass<p.dryPasses;pass++){
      const points=(pass%2?[...s.points].reverse():s.points).map(q=>q.slice(0,2));
      // These remain artwork targets. Mapping and nozzle compensation happen
      // once, in machine space, at export (including artwork Flip Y).
      add({type:'MOVE',point:points[0],space:'artwork',nozzle:[p.nozzleX,p.nozzleY]});
      add({type:'FAN_ON',fan:p.fanName,power:p.fanSpeed});
      add({type:'DRYING_PASS',strokeId:s.id,points,nozzle:[p.nozzleX,p.nozzleY],speed:p.drySpeed,fan:p.fanName,power:p.fanSpeed});
      add({type:'FAN_OFF',fan:p.fanName});
      stats.dryingPasses++;stats.dryingDistance+=curveLength(points);clock+=curveLength(points)/p.drySpeed*60;
    }
    wait(p.dryDelay);pending.length=0;
  };
  const purge=distance=>{
    if(distance<1e-8)return;
    if(!p.purgeEnabled)throw Error('This start density needs brush conditioning. Enable Purge or use a freshly loaded start density.');
    const width=Math.max(p.brushWidth,...samples.map(s=>s.width)),r=width/2,usable=p.purgeWidth-width,step=width+p.purgeGap;
    const rows=Math.floor((p.purgeHeight-width)/step)+1;
    if(usable<.01||rows<1)throw Error('The purge area must fit the full brush width.');
    let remaining=distance;
    while(remaining>1e-8){
      if(purgeLane>=rows)throw Error('Purge area is full. Enlarge it or use fewer conditioned strokes.');
      const length=Math.min(usable,remaining),x=p.purgeX+r,y=p.purgeY+r+purgeLane++*step,points=[[x,y,1],[x+length,y,1]];
      up();move(points[0],'machine');add({type:'PURGE_STROKE',points,space:'machine',length,speed:p.velocity,inkBefore:inkDistance,inkAfter:inkDistance+length});
      inkDistance+=length;stats.purgeDistance+=length;clock+=length/p.velocity*60;remaining-=length;
    }
    stats.usedPurgeLanes=purgeLane;
  };
  for(const stroke of strokes){
    up();move([p.inkX,p.inkY],'machine');
    add({type:'LOAD_INK',point:[p.inkX,p.inkY],space:'machine',surfaceZ:p.inkZ,depth:p.inkDepth,repetitions:p.inkRepetitions,dwell:p.inkDwell});
    stats.reloads++;inkDistance=0;clock+=p.inkRepetitions*p.inkDwell/1000;loadedAt=clock;wait(p.loadWait);
    // Calibration always starts fresh, without a fictional tone scaling.
    const conditioning=p.mode==='Artwork'?brushConditionDistance(samples,stroke.target):0;
    purge(conditioning);
    up();move(stroke.points[0],'artwork');
    const motion=brushMotionPoints(stroke.points,p,stroke.id),stops=motion.stops;
    totalPoints+=motion.points.length-stroke.points.length;
    if(totalPoints>80000)throw Error('Brush work exceeds 80000 points; increase Stop spacing mm or Sample mm.');
    let d=0;
    const appearances=motion.points.map((q,i)=>{
      if(i)d+=Math.hypot(q[0]-motion.points[i-1][0],q[1]-motion.points[i-1][1]);
      const a=sampleBrushCurve(samples,inkDistance+d);
      // Pressure effects are a preview approximation. LUTs describe only the
      // recorded depth/velocity, never measured force or a multidimensional fit.
      return {distance:inkDistance+d,density:a.density,coverage:a.coverage,width:a.width*(.15+.85*q[2])};
    });
    const depth=stroke.testDepth??p.depth,points=motion.points.map(q=>[q[0],q[1],p.paperZ-depth*q[2]]),length=curveLength(points);
    add({type:'BRUSH_STROKE',strokeId:stroke.id,logicalId:stroke.logicalId,side:stroke.side,space:'artwork',points,...(stops.length?{stops,stopDwell:p.stopDwell}:{}),speed:p.velocity,length,depth,inkBefore:inkDistance,inkAfter:inkDistance+length,modeledElapsedSinceLoad:clock-loadedAt,appearances});
    // Path pins retain Muusia's immersion convention; physical operations
    // carry absolute Z independently. Geometry exports ignore this component.
    paths.push({pts:points.map(q=>[q[0],q[1],p.paperZ-q[2]]),closed:false,layer:p.layer,strokeWidth:p.brushWidth,__brushInk:{id:stroke.id,appearances,...(stops.length?{stops}: {})}});
    stats.waitingMs+=stops.length*p.stopDwell;clock+=stops.length*p.stopDwell/1000;
    inkDistance+=length;stats.paintingDistance+=length;clock+=length/p.velocity*60;up();
    if(p.drying!=='Off')pending.push(stroke);
    if(p.drying==='Dedicated pass'||(p.drying==='Batch pass'&&(pending.length>=p.batchSize||(p.dryBetweenPair&&stroke.side===0&&strokes.some(s=>s.logicalId===stroke.logicalId&&s.side===1)))))dry();
  }
  if(p.drying!=='Off')dry();up();
  stats.contactDistance=stats.paintingDistance+stats.purgeDistance;
  stats.nominalSeconds=clock;stats.lastLoadContactDistance=inkDistance;stats.lastLoadModeledSeconds=clock-loadedAt;
  return {operations,paths,samples,stats};
}
export function buildBrushInkJob({params={},ctx,image,input,profile}) {
  try {
    if(input?.inkDecay||input?.inkDecayInvalid||input?.paths?.some(p=>p.__stamp))throw Error('Use geometry before Stamp / Ink Decay; a stamp plan cannot become a brush plan.');
    const settings=brushSettings(params,ctx);
    let normalized=null;
    if(settings.curveSource==='Calibration LUT'){
      const result=normalizeBrushProfile(profile);if(result.error)throw Error(result.error);normalized=result.profile;
    }
    const strokes=settings.mode==='Artwork'?generateBrushGeometry({image,input,p:settings,ctx}):calibrationBrushGeometry(settings,ctx);
    const plan=planBrushOperations(strokes,settings,normalized);
    const maxWidth=Math.max(settings.brushWidth,...plan.samples.map(s=>s.width));
    if(strokes.some(s=>s.points.some(q=>q[0]<settings.margin+maxWidth/2-1e-8||q[0]>ctx.W-settings.margin-maxWidth/2+1e-8||q[1]<settings.margin+maxWidth/2-1e-8||q[1]>ctx.H-settings.margin-maxWidth/2+1e-8)))throw Error('A complete brush footprint leaves the canvas margin. Move or shorten the source before Brush / Ink Decay.');
    return {paths:plan.paths,brushInk:{version:1,error:'',settings,profile:normalized,strokes,...plan,paths:undefined}};
  } catch(e) { return {paths:[],brushInk:{version:1,error:e.message,settings:{...params},operations:[],strokes:[]}}; }
}
