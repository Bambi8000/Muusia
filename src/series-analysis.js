import { scanFrame, seriesLoad } from "./series-load.js";

const extent = () => ({left:Infinity,top:Infinity,right:-Infinity,bottom:-Infinity});
function include(box,x,y) {
  box.left=Math.min(box.left,x);
  box.right=Math.max(box.right,x);
  box.top=Math.min(box.top,y);
  box.bottom=Math.max(box.bottom,y);
}
function snapshot(paths,row,pens) {
  const box=extent(),counts=new Map();
  for(const path of paths) {
    for(const [x,y] of path.pts) include(box,x,y);
    if(path.pts.length<2) continue;
    const pen=((Math.round(path.layer || 0)%pens.length)+pens.length)%pens.length;
    counts.set(pen,(counts.get(pen)||0)+1);
  }
  return {paths,info:{...row,box:Number.isFinite(box.left)?box:null,
    pens:[...counts].sort(([a],[b])=>a-b)}};
}

// Compare corresponding vertices only. A changed stroke layout cannot be
// represented by one distance, even if its bounding box stayed the same.
export function compareDrawings(a,b) {
  let max=0,penChange=false;
  let same=a.paths.length===b.paths.length;
  for(let i=0;i<Math.min(a.paths.length,b.paths.length);i++) {
    const p=a.paths[i],q=b.paths[i];
    if(p.layer!==q.layer) penChange=true;
    if(!same || !!p.closed!==!!q.closed || p.pts.length!==q.pts.length) {same=false;continue;}
    for(let j=0;j<p.pts.length;j++) {
      const [x,y]=p.pts[j], [u,v]=q.pts[j];
      max=Math.max(max,(x-u)**2+(y-v)**2);
    }
  }
  return {mm:same?Math.sqrt(max):null,penChange:penChange ||
    JSON.stringify(a.info.pens)!==JSON.stringify(b.info.pens)};
}

function fitPlan(box,ctx,margin) {
  if(!Number.isFinite(box.left)) return;
  const w=ctx.W-2*margin,h=ctx.H-2*margin;
  if(w<=0 || h<=0) return;
  const dx=box.right-box.left,dy=box.bottom-box.top;
  const scale=dx || dy ? Math.min(dx?w/dx:Infinity,dy?h/dy:Infinity) : 1;
  return {x:(box.left+box.right)/2,y:(box.top+box.bottom)/2,scale,margin};
}

// Shared between the worker and the interruptible main-thread fallback.
// Retain at most the initial, previous and current drawings, never the series.
export function seriesScan(request,evaluate,route) {
  const {root,stack,ctx,id,pens}=request;
  const level=stack.reduce((l,k)=>l.nodes.find(n=>n.id===k).data,root);
  const target=level.nodes.find(n=>n.id===id);
  const rows=[],indexes=new WeakMap(),outside=[],bounds=extent(),curves=new Set();
  let first,previous,margin=0,largest=0,comparable=true;
  const measureFit=(node,x0,y0,x1,y1,m)=>{
    if(node!==target) return;
    include(bounds,x0,y0);
    include(bounds,x1,y1);
    margin=Math.max(margin,m);
  };
  function sample(index,next=false) {
    const context=next ? {...ctx,cycleOffset:ctx.frameCount} : {...ctx,measureFit};
    let drawing, clipped;
    const row=scanFrame({...request,ctx:context},index,indexes,evaluate,route,(output,result)=>{
      drawing=output;
      clipped=output!==result.out[id][request.port];
      if(!first) for(const node of level.nodes) {
        const key=node.motion?.key;
        if(key && result.origins?.[node.id]?.[key]?.source==="Keyframe") curves.add(node.motion.curve);
      }
    });
    return {...snapshot(drawing.paths,row,pens),clipped};
  }
  function step() {
    const index=rows.length;
    const current=sample(index);
    const {box}=current.info;
    if(current.clipped || (box && (box.left< -1e-7 || box.top< -1e-7 || box.right>ctx.W+1e-7 || box.bottom>ctx.H+1e-7)))
      outside.push(index+1);
    if(previous) {
      const d=compareDrawings(previous,current);
      if(d.mm==null) comparable=false;
      else largest=Math.max(largest,d.mm);
    }
    rows.push({frame:index+1,paths:current.info.paths,points:current.info.points,lifts:current.info.lifts});
    first ??= current;
    previous=current;
  }
  function finish() {
    const summary=seriesLoad(rows);
    const inferred=curves.has("End")?"End":curves.has("Hold")?"Hold":"Loop";
    const kind=rows.length===1?"Single frame":request.timing || inferred;
    const analysis={kind,first:first.info,last:previous.info,outside,
      fit:fitPlan(bounds,ctx,margin),largest:comparable?largest:null};
    if(rows.length>1) {
      analysis.wrap=compareDrawings(previous,first);
      if(kind!=="End") {
        // The timeline wraps, but recorded channels and pulse history can have different periods.
        const next=sample(0,true);
        analysis.next=next.info;
        analysis.restart=compareDrawings(first,next);
        analysis.step=compareDrawings(previous,next);
        const {mm,penChange}=analysis.restart;
        if(mm==null || mm>1e-6 || penChange) analysis.warning="Next cycle differs";
        else if(kind!=="Hold" && comparable && analysis.wrap.mm>Math.max(1e-6,largest*1.5))
          analysis.warning="Return step exceeds the largest internal step by over 50%";
      }
    }
    return {summary,analysis};
  }
  return {step,finish};
}
