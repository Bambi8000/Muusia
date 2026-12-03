import React, { useState } from 'react';

export function BrushStroke({path,ox=0,oy=0,scale=1,color='#23242A',pressure=false}) {
  const samples=path.__brushInk?.appearances;
  if(!samples||samples.length!==path.pts.length)return null;
  return <g>{path.pts.slice(1).map((b,j)=>{
    const a=path.pts[j],u=samples[j],v=samples[j+1];
    return <line key={j} x1={ox+a[0]*scale} y1={oy+a[1]*scale} x2={ox+b[0]*scale} y2={oy+b[1]*scale}
      stroke={pressure?'#D98A5B':color} strokeWidth={(u.width+v.width)/2*scale} strokeLinecap="butt"
      opacity={pressure?1:(u.density*u.coverage+v.density*v.coverage)/2}/>;
  })}</g>;
}
export default function BrushInkPreview({ps,ctx,machine,image}) {
  const [view,setView]=useState('Appearance'),[directions,setDirections]=useState(false);
  const job=ps?.brushInk,p=job?.settings||{},paths=ps?.paths||[],ops=job?.operations||[];
  const operations=view==='Operations',W=operations?(machine?.workW||ctx.W):ctx.W,H=operations?(machine?.workH||ctx.H):ctx.H;
  const map=q=>operations?[q[0]+(machine?.originX||0),(machine?.originY||0)+(machine?.flipY?ctx.H-q[1]:q[1])]:q;
  const point=(q,space)=>space==='machine'?q:map(q);
  const source=[];
  if(view==='Source image'&&image?.g){
    const m=p.margin+p.brushWidth/2,sc=Math.min((ctx.W-2*m)/image.w,(ctx.H-2*m)/image.h),w=image.w*sc,h=image.h*sc,nx=Math.min(48,image.w),ny=Math.min(48,image.h);
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
      const d=image.g[Math.min(image.h-1,Math.floor((y+.5)/ny*image.h))*image.w+Math.min(image.w-1,Math.floor((x+.5)/nx*image.w))];
      source.push(<rect key={x+','+y} x={(ctx.W-w)/2+x*w/nx} y={(ctx.H-h)/2+y*h/ny} width={w/nx+.01} height={h/ny+.01} fill={`rgb(${255*(1-d)},${255*(1-d)},${255*(1-d)})`}/>);
    }
  }
  const drawing=paths.map(path=>({...path,pts:path.pts.map(q=>[...map(q),q[2]])}));
  return <div>
    <label>Preview <select aria-label="Brush preview view" value={view} onChange={e=>setView(e.target.value)}>
      {['Appearance','Pressure','Operations',...(image?['Source image']:[])].map(v=><option key={v}>{v}</option>)}
    </select></label>{' '}<label><input type="checkbox" checked={directions} onChange={e=>setDirections(e.target.checked)}/>Directions / order</label>
    <svg role="img" aria-label="Brush ink and physical operation preview" viewBox={`-3 -3 ${W+6} ${H+6}`} style={{width:'100%',maxHeight:390,display:'block',marginTop:8,background:'#F6F2E7'}}>
      <rect x="0" y="0" width={W} height={H} fill="none" stroke="#b6b0a7" strokeWidth=".3"/>
      {source}
      {operations&&<><rect x={machine?.originX||0} y={machine?.originY||0} width={ctx.W} height={ctx.H} fill="none" stroke="#b6b0a7" strokeWidth=".3"/>
        <circle cx={p.inkX} cy={p.inkY} r={p.brushWidth/2} fill="#E0B341"/><text x={p.inkX+4} y={p.inkY} fontSize="3">Ink</text>
        {p.purgeEnabled&&<rect x={p.purgeX} y={p.purgeY} width={p.purgeWidth} height={p.purgeHeight} fill="none" stroke="#C23A30" strokeWidth=".4"/>}
      </>}
      {view!=='Source image'&&drawing.map((path,i)=><BrushStroke key={i} path={path} pressure={view==='Pressure'}/>)}
      {view!=='Source image'&&drawing.map((path,i)=>(path.__brushInk?.stops||[]).map(j=><circle key={i+':'+j} cx={path.pts[j][0]} cy={path.pts[j][1]} r=".8" fill="#d65b2a"/>))}
      {operations&&ops.map((op,i)=>{
        if(op.type==='PURGE_STROKE')return <polyline key={i} points={op.points.map(q=>q.slice(0,2).join(',')).join(' ')} fill="none" stroke="#9b6542" strokeWidth={p.brushWidth} opacity=".55"/>;
        if(op.type==='DRYING_PASS')return <g key={i}><polyline points={op.points.map(q=>map(q).join(',')).join(' ')} fill="none" stroke="#2A56A8" strokeWidth=".5" strokeDasharray="2 1"/><polyline points={op.points.map(q=>{const a=map(q);return [a[0]-op.nozzle[0],a[1]-op.nozzle[1]].join(',');}).join(' ')} fill="none" stroke="#8753ac" strokeWidth=".3" strokeDasharray="1 2"/></g>;
        if(op.type==='MOVE'&&i){let previous=null;for(let j=i-1;j>=0;j--){const a=ops[j];if(a.points?.length){previous=point(a.points.at(-1),a.space||'artwork');if(a.type==='DRYING_PASS')previous=[previous[0]-a.nozzle[0],previous[1]-a.nozzle[1]];break;}if(a.point){previous=point(a.point,a.space);break;}}
          const end=point(op.point,op.space),q=op.nozzle?[end[0]-op.nozzle[0],end[1]-op.nozzle[1]]:end;
          return previous?<line key={i} x1={previous[0]} y1={previous[1]} x2={q[0]} y2={q[1]} stroke="#b88c87" strokeWidth=".2" strokeDasharray="1 1"/>:null;}
        return null;
      })}
      {directions&&drawing.map((path,i)=>{const a=path.pts[Math.floor(path.pts.length/2)-1]||path.pts[0],b=path.pts[Math.floor(path.pts.length/2)],angle=Math.atan2(b[1]-a[1],b[0]-a[0]),r=2;
        return <g key={i}><path d={`M${b[0]-r*Math.cos(angle-.5)},${b[1]-r*Math.sin(angle-.5)}L${b[0]},${b[1]}L${b[0]-r*Math.cos(angle+.5)},${b[1]-r*Math.sin(angle+.5)}`} fill="none" stroke="#aa3d32" strokeWidth=".4"/><text x={path.pts[0][0]} y={path.pts[0][1]-p.brushWidth/2-1} fontSize="2.5">{i+1}</text></g>;
      })}
      {(job?.strokes||[]).filter(s=>s.label).map(s=><text key={s.id} x={map(s.points[0])[0]} y={map(s.points[0])[1]-p.brushWidth/2-1} fontSize="2.5">{s.label}</text>)}
    </svg>
    {operations&&<div>Blue: air target · purple: offset carriage · brown: conditioning · dashed: lifted travel. Ink and purge use machine coordinates.</div>}
    {p.movement==='Move–stop–move'&&<div>Orange dots: contact stops. The brush stays down; dwell does not consume contact distance. Pause effects on ink are not simulated.</div>}
    {view==='Appearance'&&<div>Density × coverage forms a simulated optical preview. Overlapping strokes combine through transparency; uniform black and a specific drying state are not guaranteed.</div>}
    {view==='Pressure'&&<div>Orange width is a relative pressure preview. Pressure is Z displacement, not measured force.</div>}
  </div>;
}
