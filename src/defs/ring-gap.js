// Minimum separation of two consecutive ring bands in one blob. A band
// includes the extra passes used for stroke weight. Test closed segments,
// including intersections between samples, before the optional stroke style.
function pointDistance(x,y,ax,ay,bx,by) {
  const dx=bx-ax,dy=by-ay;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy || 1)));
  return Math.hypot(x-ax-t*dx,y-ay-t*dy);
}

export function ringDistance(outer,inner,best=Infinity) {
  for(const a of outer) for(const b of inner) {
    for(let i=0;i<a.length;i++) {
      const [x,y]=a[i],[u,v]=a[(i+1)%a.length];
      const left=Math.min(x,u)-best,right=Math.max(x,u)+best;
      const top=Math.min(y,v)-best,bottom=Math.max(y,v)+best;
      for(let j=0;j<b.length;j++) {
        const [p,q]=b[j],[r,s]=b[(j+1)%b.length];
        if(Math.max(p,r)<left || Math.min(p,r)>right || Math.max(q,s)<top || Math.min(q,s)>bottom) continue;
        const cross1=(u-x)*(q-y)-(v-y)*(p-x),cross2=(u-x)*(s-y)-(v-y)*(r-x);
        const cross3=(r-p)*(y-q)-(s-q)*(x-p),cross4=(r-p)*(v-q)-(s-q)*(u-p);
        if(cross1*cross2<0 && cross3*cross4<0) return 0;
        best=Math.min(best,pointDistance(x,y,p,q,r,s),pointDistance(u,v,p,q,r,s),
          pointDistance(p,q,x,y,u,v),pointDistance(r,s,x,y,u,v));
        if(best===0) return 0;
      }
    }
  }
  return best;
}
