// A repeatable strip pattern is independent of the number of source points.
export function readRhythm(text) {
  const values = String(text ?? "").replaceAll("−","-").trim().split(/[\s,;]+/);
  if (values.length > 64 || values.some(v => !v || !Number.isFinite(Number(v)) || Math.abs(Number(v)) > 1))
    throw Error("Use 1–64 rhythm values from −1 to 1, separated by spaces.");
  return values.map(Number);
}

export function rhythmAt(values, step, phase) {
  const n = values.length;
  const u = ((step + phase * n / 360) % n + n) % n;
  const i = Math.floor(u), f = u-i;
  return values[i]*(1-f)+values[(i+1)%n]*f;
}

// Split the drawing into open pen runs. A cut through a closed path should
// never introduce a new straight stroke across the cut.
export function sideRuns(paths, distance) {
  const sides=[[],[]];
  for (const path of paths) {
    const {pts,closed}=path;
    if (pts.length<2) continue;
    const d=pts.map(distance);
    const pos=d.some(v=>v>0), neg=d.some(v=>v<0);
    if (!pos || !neg) {
      sides[neg?0:1].push(path);
      continue;
    }
    const runs=[[],[]];
    let last=-1, run;
    const add=(side,a,b)=>{
      if (Math.hypot(b[0]-a[0],b[1]-a[1])<1e-8) return;
      if (side!==last) {
        run=[a]; runs[side].push(run); last=side;
      }
      run.push(b);
    };
    for(let i=0;i<pts.length-(closed?0:1);i++){
      const j=(i+1)%pts.length, a=pts[i], b=pts[j];
      if(d[i]*d[j]<0){
        const t=d[i]/(d[i]-d[j]);
        const q=a.map((v,k)=>v+((b[k]??v)-v)*t);
        add(+(d[i]>0),a,q);
        add(+(d[j]>0),q,b);
      } else add(+((d[i]||d[j])>=0),a,b);
    }
    for (const [side,list] of runs.entries()){
      if(closed && list.length>1 && list.at(-1).at(-1)===list[0][0]){
        const end=list.pop();
        list[0]=end.slice(0,-1).concat(list[0]);
      }
      for(const line of list) sides[side].push({...path,closed:false,pts:line});
    }
  }
  return sides.map(paths=>({paths}));
}

// Count proper intersections only. Bound the work on dense drawings and
// distinguish an unavailable count from a real zero.
export function crossingCount(paths, visit, limit=18000, testLimit=1500000) {
  const segments=[];
  for(const [id,{pts,closed}] of paths.entries()) {
    for(let i=1;i<pts.length+(closed?1:0);i++){
      if (segments.length>=limit) return null;
      const a=pts[i-1], b=pts[i%pts.length];
      segments.push({id,a,b,x:Math.min(a[0],b[0]),end:Math.max(a[0],b[0]),lo:Math.min(a[1],b[1]),hi:Math.max(a[1],b[1])});
    }
  }
  const side=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  segments.sort((a,b)=>a.x-b.x);
  let count=0, tests=0;
  for(let i=0;i<segments.length;i++){
    const s=segments[i];
    for(let j=i+1;j<segments.length && segments[j].x<=s.end;j++){
      if(++tests>testLimit) return null;
      const t=segments[j];
      if(s.hi<t.lo || s.lo>t.hi) continue;
      const u=side(t.a,t.b,s.a), v=side(t.a,t.b,s.b);
      if(u*v<0 && side(s.a,s.b,t.a)*side(s.a,s.b,t.b)<0) {
        count++;
        if (visit) {
          const f=u/(u-v);
          visit(s.id,t.id,[s.a[0]+f*(s.b[0]-s.a[0]),s.a[1]+f*(s.b[1]-s.a[1])]);
        }
      }
    }
  }
  return count;
}
