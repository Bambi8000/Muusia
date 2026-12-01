// Independent Zhang–Suen thinning and topology-preserving pixel graph tracing.
// Input g is Muusia darkness (0 = white, 1 = black); output coordinates are mm.
export function centerline(img, fit, options = {}) {
  if(!img || !Number.isInteger(img.w) || !Number.isInteger(img.h) || img.w<1 || img.h<1 || img.w*img.h>2560000 || !img.g || img.g.length!==img.w*img.h || !fit || ![fit.x,fit.y,fit.w,fit.h].every(Number.isFinite) || !(fit.w>0&&fit.h>0))return {paths:[]};
  const limit = Math.max(32, Math.min(512, Math.round(+options.resolution || 384)));
  const scale = Math.min(1, limit / Math.max(img.w, img.h));
  const w = Math.max(1, Math.round(img.w * scale)), h = Math.max(1, Math.round(img.h * scale));
  const W = w + 2, H = h + 2, a = new Uint8Array(W * H);
  const threshold = Math.max(.01, Math.min(.99, +options.threshold || .5));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = Math.min(img.w - 1, Math.floor((x + .5) * img.w / w));
    const sy = Math.min(img.h - 1, Math.floor((y + .5) * img.h / h));
    const d = Number(img.g[sy * img.w + sx]);
    a[(y + 1) * W + x + 1] = Number.isFinite(d) && (options.invert ? 1 - d : d) >= threshold ? 1 : 0;
  }
  const offsets = [-W, -W+1, 1, W+1, W, W-1, -1, -W-1];
  let changed = true;
  for (let pass = 0; changed && pass < Math.max(w, h); pass++) {
    changed = false;
    for (let step = 0; step < 2; step++) {
      const remove = [];
      for (let y = 1; y <= h; y++) for (let x = 1; x <= w; x++) {
        const k = y*W+x; if (!a[k]) continue;
        const n = offsets.map(o => a[k+o]), count = n.reduce((s,v)=>s+v,0);
        if (count < 2 || count > 6) continue;
        let transitions = 0;
        for (let i=0;i<8;i++) if (!n[i] && n[(i+1)%8]) transitions++;
        if (transitions !== 1) continue;
        const [N,,E,,S,,O] = n;
        if (step === 0 ? N*E*S || E*S*O : N*E*O || N*S*O) continue;
        remove.push(k);
      }
      if (remove.length) changed = true;
      for (const k of remove) a[k] = 0;
    }
  }
  // Avoid diagonal shortcuts where an orthogonal edge already connects pixels.
  const neighbors = k => {
    const out=[];
    for(let i=0;i<8;i++) if(a[k+offsets[i]]) {
      if(i%2 && (a[k+offsets[(i+7)%8]] || a[k+offsets[(i+1)%8]])) continue;
      out.push(k+offsets[i]);
    }
    return out;
  };
  const used=new Set(), paths=[], size=a.length;
  const edge=(x,y)=>Math.min(x,y)*size+Math.max(x,y);
  const point=k=>[fit.x+((k%W)-.5)*fit.w/w, fit.y+(Math.floor(k/W)-.5)*fit.h/h];
  const minLength=Math.max(0,+options.minLength||0), layer=options.layer||0;
  const walk=(start,next)=>{
    const ids=[start];let prev=start,k=next;used.add(edge(start,next));
    while(true){ids.push(k);const ns=neighbors(k);if(k===start || ns.length!==2)break;const n=ns[0]===prev?ns[1]:ns[0];if(used.has(edge(k,n)))break;used.add(edge(k,n));prev=k;k=n;}
    const closed=ids.at(-1)===start;if(closed)ids.pop();
    const pts=ids.map(point);let length=0;
    for(let i=1;i<pts.length;i++)length+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    if(closed && pts.length>1)length+=Math.hypot(pts[0][0]-pts.at(-1)[0],pts[0][1]-pts.at(-1)[1]);
    if(pts.length>1 && length>=minLength)paths.push({pts,closed,layer});
  };
  for(let k=W+1;k<size-W-1;k++)if(a[k]){
    const ns=neighbors(k);
    if(ns.length===0 && minLength===0){const [x,y]=point(k),r=Math.min(fit.w/w,fit.h/h)*.25;paths.push({pts:[[x-r,y],[x,y-r],[x+r,y],[x,y+r]],closed:true,layer});}
    if(ns.length!==2)for(const n of ns)if(!used.has(edge(k,n)))walk(k,n);
  }
  for(let k=W+1;k<size-W-1;k++)if(a[k])for(const n of neighbors(k))if(!used.has(edge(k,n)))walk(k,n);
  if(paths.reduce((n,p)=>n+p.pts.length,0)>100000 && limit>32) return centerline(img,fit,{...options,resolution:Math.max(32,Math.floor(limit*.65))});
  return {paths};
}
