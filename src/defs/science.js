export {marker} from "./letterforms.js";

export function radians(deg) {
  return ((deg || 0)%360)*Math.PI/180;
}

// A finite, repeatable sequence for per-object settings and sampled signals.
export function series(text,label,min,max,limit=128) {
  const values=String(text ?? "").trim().replaceAll("−","-").split(/[\s,]+/).map(s=>s ? Number(s) : NaN);
  if (values.length>limit || values.some(v=>!Number.isFinite(v) || v<min || v>max))
    throw Error(label+" needs 1–"+limit+" numbers between "+min+" and "+max+".");
  return values;
}

// Index short segments in paper coordinates. Queries include the half-width
// of the mark, not just its centre. No raster rounding in the final test.
export function segmentIndex(cell=4) {
  const buckets=new Map();
  function visit(a,b,r,fn) {
    for(let i=Math.floor((Math.min(a[0],b[0])-r)/cell); i<=Math.floor((Math.max(a[0],b[0])+r)/cell);i++)
      for(let j=Math.floor((Math.min(a[1],b[1])-r)/cell);j<=Math.floor((Math.max(a[1],b[1])+r)/cell);j++)
        if (fn(i+","+j)) return true;
    return false;
  }
  return {
    add(a,b=a,r=0,owner) {
      const segment={a,b,r,owner};
      visit(a,b,r,k=>{
        if (!buckets.has(k)) buckets.set(k,[]);
        buckets.get(k).push(segment);
      });
    },
    touches(pt,r,ignore) {
      return visit(pt,pt,r,k=>buckets.get(k)?.some(({a,b,r:pad,owner})=>{
        if (ignore && owner===ignore) return false;
        const dx=b[0]-a[0],dy=b[1]-a[1];
        const u=Math.max(0,Math.min(1,((pt[0]-a[0])*dx+(pt[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
        return Math.hypot(pt[0]-a[0]-u*dx,pt[1]-a[1]-u*dy)<=r+pad;
      }));
    }
  };
}

export function closestPair(points) {
  const sorted=points.slice().sort((a,b)=>a[0]-b[0]);
  let distance=Infinity,pair;
  for (let i=0;i<sorted.length;i++) {
    const a=sorted[i];
    for (let j=i+1;j<sorted.length && sorted[j][0]-a[0]<distance;j++) {
      const b=sorted[j], d=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if (d<distance) { distance=d; pair=[a,b]; }
    }
  }
  return {distance,pair};
}

// Quantised, direction-independent segment keys in projected millimetres.
// Broad tolerance is only for preview. Removal uses micron precision or better.
export function projectedRuns(paths,ctx,{show=false,remove=false,tolerance=.001}={}) {
  if (!show && !remove) return paths;
  const seen=new Set(), result=[];
  const point=([x,y])=>Math.round(x/tolerance)+","+Math.round(y/tolerance);
  let repeats=0;
  for (const q of paths) {
    const {pts}=q;
    let skip=false;
    for (let i=q.closed?0:1;i<pts.length;i++) {
      const a=pts.at(i-1),b=pts[i],u=point(a),v=point(b);
      if (u===v) continue;
      const key=(u<v ? u+"|"+v : v+"|"+u)+(remove?"|"+q.layer:"");
      if (seen.has(key)) {
        if (show && repeats<200) ctx.guide?.([a,b]);
        repeats++;
        if (remove && pts.length===2 && !q.closed) skip=true;
      }
      seen.add(key);
    }
    if (!skip) result.push(q);
  }
  if (show) ctx.report?.(repeats+" projected segment matches");
  return result;
}
