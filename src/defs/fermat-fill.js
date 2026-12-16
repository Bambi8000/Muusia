import { unionD, intersectD, inflatePathsD, FillRule, JoinType, EndType } from 'clipper2-ts';
import { Boundary, signedArea, pathLength, resample } from './line-growth-engine.js';

const to = rings => rings.map(r=>r.map(([x,y])=>({x,y})));
const from = rings => rings.map(r=>r.map(q=>[q.x,q.y])).filter(r=>r.length>=3&&Math.abs(signedArea(r))>1e-5);
const inside = (p,r) => {let hit=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;};

// Two interleaved arms follow inward offsets, with an inner U-turn. This is a
// bounded contour-based Fermat fill, not a claim to implement the full CFS paper.
// Offset splits/merges become separate chains. Segment clipping prevents any
// connector crossing a hole or leaving a concave region.
export function fermatFill(input, params, ctx) {
  const empty={paths:[]}, W=+ctx.W,H=+ctx.H;
  if(!(W>0&&H>0&&W<=100000&&H<=100000))return empty;
  let rings=(input?.paths||[]).filter(p=>p.closed&&p.pts?.length>=3).map(p=>p.pts);
  if(!rings.length || rings.reduce((n,r)=>n+r.length,0)>5000 || !rings.every(r=>r.every(p=>Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<1e6&&Math.abs(p[1])<1e6)))return empty;
  const margin=Math.max(0,+params.margin||0);if(2*margin>=Math.min(W,H))return empty;
  rings=from(intersectD(unionD(to(rings),[],FillRule.EvenOdd,4),to([[[margin,margin],[W-margin,margin],[W-margin,H-margin],[margin,H-margin]]]),FillRule.NonZero,4));
  if(!rings.length)return empty;
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const r of rings)for(const [x,y]of r){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
  const boundary=new Boundary(rings),pitch=Math.max(.5,+params.pitch||3,Math.min(x1-x0,y1-y0)/256);
  const levels=[];let perimeter=0;
  for(let i=0;i<130;i++){
    const rs=from(inflatePathsD(to(rings),-(i+.5)*pitch,JoinType.Round,EndType.Polygon,2,4,Math.min(.05,pitch/16)));
    if(!rs.length)break;
    levels.push(rs.map(r=>({ring:r,children:[],parent:null,area:signedArea(r)})));
    for(const r of rs)perimeter+=pathLength(r,true);
  }
  if(!levels.length)return empty;
  // Assign each contour to a containing contour of the same orientation at
  // the previous offset. A parent with several children ends a chain.
  for(let i=1;i<levels.length;i++)for(const child of levels[i]){
    const candidates=levels[i-1].filter(p=>Math.sign(p.area)===Math.sign(child.area) && (child.area>0?inside(child.ring[0],p.ring):inside(p.ring[0],child.ring)));
    candidates.sort((a,b)=>Math.abs(a.area-child.area)-Math.abs(b.area-child.area));
    const parent=candidates[0];if(parent){child.parent=parent;parent.children.push(child);}
  }
  const step=Math.max(.15,pitch/6,perimeter/40000),chains=[];
  for(const level of levels)for(const node of level){
    if(node.parent?.children.length===1)continue;
    const chain=[];let current=node,anchor=null;
    while(current){
      let r=resample(current.ring,true,step);
      if(anchor){let best=0;for(let j=1;j<r.length;j++)if(Math.hypot(r[j][0]-anchor[0],r[j][1]-anchor[1])<Math.hypot(r[best][0]-anchor[0],r[best][1]-anchor[1]))best=j;r=[...r.slice(best),...r.slice(0,best)];}
      if(r.length<3)break;
      anchor=r[0];chain.push(r);current=current.children.length===1?current.children[0]:null;
    }
    if(chain.length)chains.push(chain);
  }
  const paths=[],layer=Math.max(0,Math.min(11,Math.round(+params.layer||0)));
  const at=(r,t)=>{const a=t*r.length,i=Math.floor(a),f=a-i,p=r[i%r.length],q=r[(i+1)%r.length];return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];};
  for(const rings of chains){
    const arm=parity=>{const out=[];for(let i=parity;i<rings.length;i+=2){const a=rings[i],b=rings[i+2]||a,n=Math.max(a.length,b.length,16);
      // Final half-turn leaves a U-turn gap instead of closing a loop at centre.
      const end=i+2<rings.length?1:.5,steps=Math.ceil(n*end);
      for(let j=0;j<=steps;j++){if(out.length&&j===0)continue;const t=j/n,p=at(a,t),q=at(b,t);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}}
      return out;};
    const inward=arm(0),outward=arm(1).reverse(),candidate=[...inward,...outward];
    let run=[];const flush=()=>{if(run.length>1)paths.push({pts:run,closed:false,layer});run=[];};
    for(let i=1;i<candidate.length;i++){
      const a=candidate[i-1],b=candidate[i],dx=b[0]-a[0],dy=b[1]-a[1];if(Math.hypot(dx,dy)<1e-9)continue;
      const spans=boundary.clipSegment(a[0],a[1],b[0],b[1]);
      for(const [t0,t1] of spans){const p=[a[0]+t0*dx,a[1]+t0*dy],q=[a[0]+t1*dx,a[1]+t1*dy];
        if(run.length&&Math.hypot(run.at(-1)[0]-p[0],run.at(-1)[1]-p[1])>1e-6)flush();
        if(!run.length)run.push(p);run.push(q);if(t1<1-1e-8)flush();}
      if(!spans.length)flush();
    }flush();
  }
  return {paths};
}
