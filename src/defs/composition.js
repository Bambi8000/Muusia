import { marker } from "./letterforms.js";
import { crossingCount } from "./deformation.js";

// Accumulate in physical paper units. Limit decorations independently of ink.
export function heatMap(size=5) {
  const cells=new Map();
  return {
    add([x,y],weight=1) {
      const key=Math.floor(x/size)+","+Math.floor(y/size);
      if (!cells.has(key)) cells.set(key,{pt:[x,y],value:0});
      cells.get(key).value+=weight;
    },
    show(ctx,threshold=1) {
      const sorted=[...cells.values()].sort((a,b)=>b.value-a.value);
      for (const {pt,value} of sorted.slice(0,200)) {
        if (value<threshold) break;
        marker(ctx,pt,0.5+1.6*Math.sqrt(value/sorted[0].value));
      }
      return sorted[0]?.value || 0;
    }
  };
}

// Analyse centre lines before styling. Ignore crossings within one cable or pen.
export function crossingMap(ctx,paths,byPen=false) {
  const map=heatMap(), pairs=new Map();
  let n=0;
  const complete=crossingCount(paths,(i,j,pt)=>{
    const a=byPen ? paths[i].layer : i, b=byPen ? paths[j].layer : j;
    if (a===b) return;
    const pair=(Math.min(a,b)+1)+" × "+(Math.max(a,b)+1);
    pairs.set(pair,(pairs.get(pair)||0)+1);
    map.add(pt);
    n++;
  },120000,4000000);
  const top=[...pairs].sort((a,b)=>b[1]-a[1])[0];
  const peak=map.show(ctx);
  ctx.report?.((complete===null?"Partial scan · ":"")+n+" crossings · peak "+peak+" per 5 mm square"+
    (top ? " · "+(byPen?"pens ":"cables ")+top[0]+" ("+top[1]+")" : ""));
}

// Minimum distance between two circular strokes, including nested rings.
// Sweep by left extent. Ignore transversal intersections far from tangency.
export function ringClearance(ctx,circles,gap) {
  const map=heatMap();
  circles.sort((a,b)=>(a.x-a.r)-(b.x-b.r));
  let tests=0, near=0;
  outer: for (let i=0;i<circles.length;i++) {
    const a=circles[i];
    for (let j=i+1;j<circles.length;j++) {
      const b=circles[j];
      if (b.x-b.r>a.x+a.r+gap) break;
      if (++tests>750000) break outer;
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
      const external=Math.abs(d-a.r-b.r),internal=Math.abs(d-Math.abs(a.r-b.r));
      if (Math.min(external,internal)>=gap) continue;
      const t=internal<external && a.r<b.r ? -a.r : a.r;
      map.add([a.x+(d ? dx/d : 1)*t,a.y+(d ? dy/d : 0)*t]);
      near++;
    }
  }
  map.show(ctx);
  ctx.report?.((tests>750000?"Partial scan · ":"")+near+" ring pairs within "+gap+" mm of tangency");
}
