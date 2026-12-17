// Centre lines, ink on the sheet and tool travel use different boundaries.
// Never edit the drawing or apply bleed to a machine limit.
const EPS=1e-8;
const limits=()=>({left:0,top:0,right:0,bottom:0,count:0});
function check(b,x,y,w,h,r=0) {
  const d=[r-x,r-y,x+r-w,y+r-h];
  if(d.every(v=>v<=EPS)) return;
  b.count++;
  b.left=Math.max(b.left,d[0]);
  b.top=Math.max(b.top,d[1]);
  b.right=Math.max(b.right,d[2]);
  b.bottom=Math.max(b.bottom,d[3]);
}
const maxEdge=b=>Math.max(b.left,b.top,b.right,b.bottom);
export const MAX_OVERLAP_SEGMENTS=100000;

// Group straight, collinear intervals by pen and supporting line. Intersections
// and adjacent endpoints have no common length. Opposite directions do count.
function interval(lines,slot,a,b,d) {
  let ux=(b[0]-a[0])/d,uy=(b[1]-a[1])/d;
  if(ux<0 || (ux===0 && uy<0)) {ux=-ux;uy=-uy;}
  const round=v=>Math.round(v*1e7);
  const key=[slot,round(ux),round(uy),round(ux*a[1]-uy*a[0])].join("/");
  const u=ux*a[0]+uy*a[1],v=ux*b[0]+uy*b[1];
  if(!lines.has(key)) lines.set(key,[]);
  lines.get(key).push([Math.min(u,v),Math.max(u,v)]);
}
function overdraw(lines) {
  let length=0;
  for(const list of lines.values()) {
    if(list.length<2) continue;
    let end=-Infinity;
    for(const [a,b] of list.sort((a,b)=>a[0]-b[0])) {
      const common=Math.min(end,b)-a;
      if(common>EPS) length+=common;
      end=Math.max(end,b);
    }
  }
  return length;
}

export function inspectPaper(ps,ctx,prof,pens,bleed=0) {
  const {W,H}=ctx;
  const paper=limits(),ink=limits();
  const work=prof.workflow!=="svg-external" && prof.workW>0 && prof.workH>0 ? limits():null;
  const slots=new Map(),lines=new Map();
  let segments=0,steps=0,minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  let protectedJob=!!(ps.routed || ps.brushInkInvalid || ps.inkDecayInvalid || ps.needleJob || ps.inkDecay || ps.brushInk || ps.thermalText?.length || ps.receiptText);
  for(const path of ps.paths) {
    const {pts}=path;
    if(!pts.length) continue;
    const slot=path.layer%pens.length;
    const measured=pens[slot]?.measurement?.width;
    const known=Number.isFinite(measured) && measured>=.01 && measured<=20;
    const width=known?measured:.3;
    if(!slots.has(slot)) slots.set(slot,{slot,width,known,dots:0,short:0,zero:0,depth:0});
    const row=slots.get(slot);
    if(path.__service || path.__stop || path.__stamp || path.__brushInk || path.__locked) protectedJob=true;
    let length=0,repeated=0,depth=false;
    for(const [x,y,z] of pts) {
      if(!Number.isFinite(x)||!Number.isFinite(y)) throw Error("Invalid XY point. Check the source.");
      if(z!=null) depth=true;
      steps++;
      check(paper,x,y,W,H);
      if(!ps.needleJob) check(ink,x,y,W,H,width/2);
      if(work) check(work,x+(prof.originX??0),(prof.flipY?H-y:y)+(prof.originY??0),prof.workW,prof.workH);
      const r=ps.needleJob?0:width/2;
      minX=Math.min(minX,x-r); maxX=Math.max(maxX,x+r);
      minY=Math.min(minY,y-r); maxY=Math.max(maxY,y+r);
    }
    for(let i=1;i<pts.length+(path.closed && pts.length>1?1:0);i++) {
      const a=pts[i-1],b=pts[i%pts.length];
      const d=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(d<=EPS) { repeated++; continue; }
      length+=d;
      if(++segments<=MAX_OVERLAP_SEGMENTS) interval(lines,slot,a,b,d);
    }
    if(!length) {
      if(depth || ps.needleJob) { row.depth++; protectedJob=true; }
      else row.dots++;
    } else {
      row.zero+=repeated;
      if(length+EPS<width) row.short++;
    }
  }
  const allowance=Number.isFinite(bleed) && bleed>=0 ? bleed:0;
  const report={paper,work,ink:ps.needleJob?null:ink,slots:[...slots.values()],steps,
    overdraw:overdraw(lines),truncated:segments>MAX_OVERLAP_SEGMENTS,
    allowed:Math.max(maxEdge(ink),maxEdge(paper))<=allowance+EPS};
  if(!protectedJob && steps && !report.allowed) {
    const inset=Math.max(...report.slots.map(r=>r.width))/2-allowance;
    const w=W-2*inset,h=H-2*inset;
    if(inset>=-100 && inset<=400 && w>=.01 && h>=.01 && w<=400 && h<=400)
      report.crop={x:inset,y:inset,w,h,keep:"Inside",sampling:"Exact"};
    if(maxX-minX<=W+2*allowance+EPS && maxY-minY<=H+2*allowance+EPS) {
      const shift=(lo,hi,size)=>lo< -allowance ? -allowance-lo : Math.min(0,size+allowance-hi);
      const dx=shift(minX,maxX,W),dy=shift(minY,maxY,H);
      if(Math.abs(dx)<=400 && Math.abs(dy)<=400) report.move={dx,dy};
    }
  }
  return report;
}
