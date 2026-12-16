// Cut a polyline at distances measured in the projected drawing. Keep bends
// between gaps and merge overlapping cuts before emitting open pen strokes.
export function cutThread(pts,cuts) {
  if (!cuts.length) return [pts];
  cuts.sort((a,b)=>a[0]-b[0]);
  const gaps=[];
  for(const [a,b] of cuts) {
    const prev=gaps.at(-1);
    if(prev && prev[1]>=a) prev[1]=Math.max(prev[1],b);
    else gaps.push([a,b]);
  }
  const lines=[];
  let run=[], s=0, j=0;
  const flush=()=>{ if(run.length>1) lines.push(run); run=[]; };
  for(let i=1;i<pts.length;i++){
    const [x,y]=pts[i-1], dx=pts[i][0]-x, dy=pts[i][1]-y;
    const length=Math.hypot(dx,dy);
    if(length<1e-9) continue;
    const at=d=>[x+dx*((d-s)/length),y+dy*((d-s)/length)];
    let t=s;
    const end=s+length;
    while(j<gaps.length && gaps[j][0]<end){
      const [a,b]=gaps[j];
      if(b<=t){j++;continue;}
      if(a>t){
        if(!run.length) run.push(at(t));
        run.push(at(a));
      }
      flush();
      t=Math.max(t,b);
      if(t>=end) break;
      j++;
    }
    if(t<end){
      if(!run.length) run.push(at(t));
      run.push(pts[i]);
    }
    s=end;
  }
  flush();
  return lines;
}

// Join Hankin half-edges through the opposite tile, keeping tangents aligned.
// Each V runs from the forward ray of one edge to the reverse ray of the next.
export function joinBraid(rings,gap,ctx,check) {
  const edges=new Map(), parts=[], paths=[];
  for(const {pts,layer} of rings){
    for(let i=0;i<pts.length;i+=2){
      const part={pts:[pts[i],pts[i+1],pts[(i+2)%pts.length]],layer,links:[]};
      for(const end of [0,1]){
        const [x,y]=part.pts[2*end];
        const key=Math.round(x*1e5)+","+Math.round(y*1e5)+":"+end;
        const other=edges.get(key);
        if(other) {
          part.links[end]=other; other.links[end]=part; edges.delete(key);
        } else edges.set(key,part);
      }
      parts.push(part);
    }
  }
  let broken=0;
  const trace=(first,start)=>{
    if(first.used) return;
    let p=first, end=start, closed=false;
    const pts=[p.pts[2*end]], cuts=[];
    let length=0;
    while(p && !p.used){
      p.used=true;
      end=1-end;
      for(const q of [p.pts[1],p.pts[2*end]]){
        length+=Math.hypot(q[0]-pts.at(-1)[0],q[1]-pts.at(-1)[1]);
        pts.push(q);
      }
      const next=p.links[end];
      if(next && check) {
        const [x,y]=pts.at(-1), a=pts.at(-2), b=next.pts[1];
        const dot=(a[0]-x)*(b[0]-x)+(a[1]-y)*(b[1]-y);
        if(dot>=0 || Math.abs((a[0]-x)*(b[1]-y)-(a[1]-y)*(b[0]-x))>1e-5){
          broken++;
          ctx.guide?.([[x-1,y-1],[x+1,y+1]]);
        }
      }
      if(next && gap>0 && end===1) cuts.push([length-gap/2,length+gap/2]);
      p=next;
      if(p===first) closed=true;
    }
    if(!cuts.length){
      if(closed) pts.pop();
      paths.push({pts,closed,layer:first.layer});
    } else {
      // A closed walk starts at end 0, away from a cut. Rejoin its seam.
      const runs=cutThread(pts,cuts);
      if(closed && runs.length>1) runs[0]=runs.pop().slice(0,-1).concat(runs[0]);
      for(const run of runs) paths.push({pts:run,closed:false,layer:first.layer});
    }
  };
  for(const p of parts) for(const end of [0,1]) if(!p.links[end]) trace(p,end);
  for(const p of parts) trace(p,0);
  if(check) ctx.report?.(broken+" broken joins · "+edges.size+" outer ends");
  return {paths};
}

// Work in paper coordinates so a tilted plane still leaves a pen-sized gap.
// Only compare opposite thread families in the same plane.
export function weavePlane(threads,p,ctx) {
  const segments=[];
  for(const thread of threads){
    const {pts}=thread;
    thread.cuts=[];
    let s=0;
    for(let i=1;i<pts.length;i++){
      const [x,y]=pts[i-1],[u,v]=pts[i], dx=u-x, dy=v-y, length=Math.hypot(dx,dy);
      if(length>1e-8) segments.push({thread,x,y,dx,dy,length,s,min:Math.min(x,u),max:Math.max(x,u),lo:Math.min(y,v),hi:Math.max(y,v)});
      s+=length;
    }
  }
  segments.sort((a,b)=>a.min-b.min);
  let work=0;
  for(let i=0;i<segments.length;i++){
    const a=segments[i];
    for(let j=i+1;j<segments.length && segments[j].min<=a.max;j++){
      if(++work>1500000) throw Error("Too many thread pairs. Reduce Bands or increase Cell min.");
      const b=segments[j];
      if(a.thread.fam===b.thread.fam || a.hi<b.lo || b.hi<a.lo) continue;
      const den=a.dx*b.dy-a.dy*b.dx;
      if(Math.abs(den)<1e-10) continue;
      const x=b.x-a.x, y=b.y-a.y;
      const t=(x*b.dy-y*b.dx)/den, u=(x*a.dy-y*a.dx)/den;
      if(t< -1e-8 || t>1+1e-8 || u< -1e-8 || u>1+1e-8) continue;
      const under=(a.thread.li+b.thread.li)%2===a.thread.fam ? a : b;
      const d=under.s+(under===a?t:u)*under.length;
      const gap=(under.thread.fam?p.weftGap:p.warpGap)/2;
      if(gap>0) under.thread.cuts.push([d-gap,d+gap]);
    }
  }
  let closest=Infinity, mark;
  for(const thread of threads){
    const cuts=thread.cuts.sort((a,b)=>a[0]-b[0]);
    for(let i=1;i<cuts.length;i++){
      const distance=cuts[i][0]-cuts[i-1][0];
      if(distance>1e-6 && distance<closest){
        closest=distance;
        mark=[thread,(cuts[i][0]+cuts[i][1])/2];
      }
    }
  }
  if(mark && p.densityGuide){
    const [thread,at]=mark;
    const edge=segments.find(e=>e.thread===thread && at>=e.s && at<=e.s+e.length);
    if(edge){
      const t=(at-edge.s)/edge.length, x=edge.x+t*edge.dx, y=edge.y+t*edge.dy;
      ctx.guide?.([[x-2,y],[x+2,y]]);
      ctx.guide?.([[x,y-2],[x,y+2]]);
    }
  }
  return closest;
}
