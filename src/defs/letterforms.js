import {pathLength} from "./helpers.js";

// Advance by ink distance. Travel between strokes takes no space on the timeline.
// A partial contour must remain open, even on its last edge.
export function writeStrokes(paths, percent = 100) {
  if (percent >= 100) return paths;
  if (!(percent > 0)) return [];
  const lengths = paths.map(p => pathLength(p.pts,p.closed));
  let left = lengths.reduce((a,b)=>a+b,0)*percent/100;
  const visible = [];
  for (const [i,path] of paths.entries()) {
    if (left <= 1e-8) break;
    if (left >= lengths[i]) {
      visible.push(path);
      left -= lengths[i];
      continue;
    }
    const {pts,closed} = path;
    const run = [pts[0]];
    for (let j=1; j<pts.length+Number(!!closed); j++) {
      const [x,y] = pts[j-1], [u,v] = pts[j%pts.length];
      const d = Math.hypot(u-x,v-y);
      if (d > left) {
        if (left>1e-8) run.push([x+(u-x)*left/d,y+(v-y)*left/d]);
        break;
      }
      run.push(pts[j%pts.length]);
      left -= d;
    }
    if (run.length>1) visible.push({...path,pts:run,closed:false});
    break;
  }
  return visible;
}

export function marker(ctx,[x,y],r=1) {
  ctx.guide?.([[x-r,y],[x,y-r],[x+r,y],[x,y+r],[x-r,y]]);
}

export function cycle(degrees) {
  return (((degrees || 0)%360)+360)%360/360;
}

// Short pen flourishes have only a few segments. Check actual point-to-segment
// distances and intersections, including tips that go through another stroke.
export function tailContact(a,b,limit) {
  const close = ([x,y],[u,v],[w,z]) => {
    const dx=w-u, dy=z-v;
    const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy || 1)));
    return Math.hypot(x-u-dx*t,y-v-dy*t)<=limit;
  };
  for (let i=1;i<a.length;i++) for (let j=1;j<b.length;j++) {
    const [x,y]=a[i-1], [u,v]=b[j-1];
    const dx=a[i][0]-x, dy=a[i][1]-y, ex=b[j][0]-u, ey=b[j][1]-v;
    const det=dx*ey-dy*ex;
    if (det) {
      const t=((u-x)*ey-(v-y)*ex)/det, s=((u-x)*dy-(v-y)*dx)/det;
      if (t>=0 && t<=1 && s>=0 && s<=1) return [x+t*dx,y+t*dy];
    }
    for (const k of [0,1]) {
      if (close(a[i-k],b[j-1],b[j])) return a[i-k];
      if (close(b[j-k],a[i-1],a[i])) return b[j-k];
    }
  }
  return null;
}
