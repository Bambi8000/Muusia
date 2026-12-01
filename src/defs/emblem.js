import { Boundary } from './line-growth-engine.js';

const num=(v,d,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(+v)?+v:d));
export function emblemOutline(params,ctx){
  const W=+ctx.W,H=+ctx.H;if(!(W>0&&H>0))return [];
  const margin=num(params.margin,12,0,Math.min(W,H)/2),w=Math.min(num(params.width,100,1,10000),W-2*margin),h=Math.min(num(params.height,120,1,10000),H-2*margin);
  if(w<1||h<1)return [];
  const cx=W/2,cy=H/2;let ring;
  if(params.shape==='Oval')ring=Array.from({length:128},(_,i)=>[Math.cos(i*Math.PI/64)*.5,Math.sin(i*Math.PI/64)*.5]);
  else if(params.shape==='Diamond')ring=[[0,-.5],[.5,0],[0,.5],[-.5,0]];
  else if(params.shape==='Banner')ring=[[-.5,-.5],[.5,-.5],[.5,.35],[.25,.5],[0,.35],[-.25,.5],[-.5,.35]];
  else{
    const side=[];for(let i=0;i<=32;i++){const t=i/32,u=1-t;side.push([u*u*.5+2*u*t*.5,t*t*.5+2*u*t*.28-u*u*.08]);}
    ring=[[-.5,-.5],[.5,-.5],...side,...side.slice(0,-1).reverse().map(([x,y])=>[-x,y])];
  }
  return ring.map(([x,y])=>[cx+x*w,cy+y*h]);
}
function clipPath(path,boundary){
  const all=path.pts;if(all.length<2)return [];
  const runs=[];let pts=[];const flush=()=>{if(pts.length>1)runs.push({...path,pts,closed:false});pts=[];};
  let intact=true;
  for(let i=1;i<all.length+(path.closed?1:0);i++){
    const a=all[i-1],b=all[i%all.length],dx=b[0]-a[0],dy=b[1]-a[1];if(Math.hypot(dx,dy)<1e-10)continue;
    const spans=boundary.clipSegment(a[0],a[1],b[0],b[1]);
    if(spans.length!==1||spans[0][0]>1e-8||spans[0][1]<1-1e-8)intact=false;
    for(const [t0,t1]of spans){const p=[a[0]+t0*dx,a[1]+t0*dy],q=[a[0]+t1*dx,a[1]+t1*dy];
      if(pts.length&&Math.hypot(pts.at(-1)[0]-p[0],pts.at(-1)[1]-p[1])>1e-6)flush();
      if(!pts.length)pts.push(p);pts.push(q);if(t1<1-1e-8)flush();}
    if(!spans.length)flush();
  }flush();
  if(intact)return [{...path,pts:all.map(p=>p.slice())}];
  if(path.closed&&runs.length>1){const first=runs[0],last=runs.at(-1);if(Math.hypot(first.pts[0][0]-last.pts.at(-1)[0],first.pts[0][1]-last.pts.at(-1)[1])<1e-6){first.pts=[...last.pts.slice(0,-1),...first.pts];runs.pop();}}
  return runs;
}
export function composeEmblem(source,params,ctx){
  const ring=emblemOutline(params,ctx);if(!ring.length)return [{paths:[]},{paths:[]}];
  const outlinePen=Math.round(num(params.outlinePen,0,0,11)),motifPen=Math.round(num(params.motifPen,1,0,11)),fieldPen=Math.round(num(params.fieldPen,2,0,11));
  const boundary=new Boundary([ring]),cx=ctx.W/2,cy=ctx.H/2;
  const xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);
  const paths=[{pts:ring.map(p=>p.slice()),closed:true,layer:outlinePen}];
  if(params.doubleBorder)paths.push({pts:ring.map(([x,y])=>[cx+(x-cx)*.94,cy+(y-cy)*.94]),closed:true,layer:outlinePen});
  const divisions=params.division==='Quartered'?[[[cx,cy-h],[cx,cy+h]],[[cx-w,cy],[cx+w,cy]]]:params.division==='Per pale'?[[[cx,cy-h],[cx,cy+h]]]:params.division==='Per fess'?[[[cx-w,cy],[cx+w,cy]]]:params.division==='Saltire'?[[[cx-w,cy-h],[cx+w,cy+h]],[[cx-w,cy+h],[cx+w,cy-h]]]:[];
  for(const pts of divisions)paths.push(...clipPath({pts,closed:false,layer:fieldPen},boundary));
  let motif=(source?.paths||[]).filter(p=>Array.isArray(p?.pts)&&p.pts.length>1&&p.pts.every(q=>Array.isArray(q)&&Number.isFinite(q[0])&&Number.isFinite(q[1])));
  if(source!=null && !motif.length)return [{paths},{paths:[{pts:ring,closed:true,layer:outlinePen}]}];
  if(!motif.length)motif=[{pts:Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,r=i%2?.22:.5;return [Math.cos(a)*r,Math.sin(a)*r];}),closed:true,layer:motifPen}];
  if(motif.reduce((n,p)=>n+p.pts.length,0)>12000)return [{paths:[]},{paths:[]}];
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const p of motif)for(const [x,y]of p.pts){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
  const mw=Math.max(.01,x1-x0),mh=Math.max(.01,y1-y0),count=Math.round(num(params.copies,1,1,4));
  const positions=count===1?[[0,-.02]]:count===2?[[-.22,-.05],[.22,-.05]]:count===3?[[-.22,-.2],[.22,-.2],[0,.19]]:[[-.22,-.23],[.22,-.23],[-.22,.16],[.22,.16]];
  const size=num(params.motifSize,65,5,150)/100*(count===1?1:.48),sc=Math.min(w*.8/mw,h*.64/mh)*size;
  const angle=num(params.rotate,0,-3600,3600)*Math.PI/180,co=Math.cos(angle),si=Math.sin(angle);
  for(const [px,py]of positions)for(const p of motif){const pts=p.pts.map(([x,y])=>{const dx=(x-(x0+x1)/2)*sc,dy=(y-(y0+y1)/2)*sc;return [cx+px*w+dx*co-dy*si,cy+py*h+dx*si+dy*co];});
    paths.push(...clipPath({pts,closed:!!p.closed,layer:params.keepPens?Math.round(num(p.layer,motifPen,0,11)):motifPen},boundary));}
  return [{paths},{paths:[{pts:ring.map(p=>p.slice()),closed:true,layer:outlinePen}]}];
}
