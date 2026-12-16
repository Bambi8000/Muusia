import { Delaunay } from 'd3-delaunay';
import { mulberry32 } from './helpers.js';

// Secord-style density-weighted centroidal Voronoi relaxation. Fixed-size dots;
// darkness controls placement density, never the dot diameter.
export function densityStipple(img, fit, options={}) {
  if(!img || !Number.isInteger(img.w) || !Number.isInteger(img.h) || img.w<1 || img.h<1 || img.w*img.h>2560000 || !img.g || img.g.length!==img.w*img.h || !fit || ![fit.x,fit.y,fit.w,fit.h].every(Number.isFinite) || !(fit.w>0&&fit.h>0))return {paths:[]};
  const rng=mulberry32(Math.round(+options.seed||0));
  const radius=Math.max(.025,Math.min(5,(+options.diameter||.5)/2));
  if(fit.w<=2*radius || fit.h<=2*radius)return {paths:[]};
  const n=Math.max(1,Math.min(4000,Math.round(+options.count||1600)));
  const iterations=Math.max(0,Math.min(30,Math.round(options.iterations ?? 12)));
  const gamma=Math.max(.1,Math.min(5,+options.gamma||1)),cut=Math.max(0,Math.min(.99,+options.cutoff||0));
  const ratio=Math.min(1,256/Math.max(img.w,img.h)),w=Math.max(1,Math.round(img.w*ratio)),h=Math.max(1,Math.round(img.h*ratio));
  const samples=[],cdf=[];let total=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const sx=Math.min(img.w-1,Math.floor((x+.5)*img.w/w)),sy=Math.min(img.h-1,Math.floor((y+.5)*img.h/h));
    let d=+img.g[sy*img.w+sx];if(!Number.isFinite(d))d=0;
    d=Math.pow(Math.max(0,Math.min(1,options.invert?1-d:d)),gamma);
    const weight=d<=cut?0:(d-cut)/(1-cut);
    if(weight>0){samples.push([x,y,weight]);total+=weight;cdf.push(total);}
  }
  if(!samples.length)return {paths:[]};
  const project=(x,y)=>[Math.max(radius,Math.min(fit.w-radius,x)),Math.max(radius,Math.min(fit.h-radius,y))];
  const choose=()=>{
    const r=rng()*total;let lo=0,hi=cdf.length-1;
    while(lo<hi){const mid=(lo+hi)>>1;if(cdf[mid]<r)lo=mid+1;else hi=mid;}
    const s=samples[lo];return project((s[0]+rng())*fit.w/w,(s[1]+rng())*fit.h/h);
  };
  let sites=Array.from({length:n},choose);
  const pointWeight=([x,y])=>{
    const sx=Math.max(0,Math.min(img.w-1,Math.floor(x/fit.w*img.w))),sy=Math.max(0,Math.min(img.h-1,Math.floor(y/fit.h*img.h)));
    const d=+img.g[sy*img.w+sx];return Number.isFinite(d)?Math.pow(Math.max(0,Math.min(1,options.invert?1-d:d)),gamma):0;
  };
  for(let iter=0;iter<iterations;iter++){
    const tree=Delaunay.from(sites),mass=new Float64Array(n),xs=new Float64Array(n),ys=new Float64Array(n);let last=0;
    for(const [x,y,weight]of samples){const px=(x+.5)*fit.w/w,py=(y+.5)*fit.h/h;last=tree.find(px,py,last);mass[last]+=weight;xs[last]+=weight*px;ys[last]+=weight*py;}
    sites=sites.map((p,i)=>{if(!mass[i])return choose();const q=project(xs[i]/mass[i],ys[i]/mass[i]);return pointWeight(q)>cut?q:choose();});
  }
  // Reject colliding dots through a spatial hash, retaining the Voronoi result's
  // order and tone. Geometry remains fixed when only the pen changes.
  const gap=Math.max(0,+options.gap||0),cell=2*radius+gap,grid=new Map(),kept=[];
  for(const [x,y]of sites){const ix=Math.floor(x/cell),iy=Math.floor(y/cell);let clear=true;
    for(let j=iy-1;j<=iy+1&&clear;j++)for(let i=ix-1;i<=ix+1&&clear;i++)for(const p of grid.get(i+','+j)||[])if(Math.hypot(x-p[0],y-p[1])<cell-1e-9){clear=false;break;}
    if(!clear || pointWeight([x,y])<=cut)continue;const key=ix+','+iy;if(!grid.has(key))grid.set(key,[]);grid.get(key).push([x,y]);kept.push([x,y]);
  }
  const segments=16,layer=Math.max(0,Math.min(11,Math.round(+options.layer||0)));
  return {paths:kept.map(([x,y])=>({pts:Array.from({length:segments},(_,i)=>[fit.x+x+radius*Math.cos(i*2*Math.PI/segments),fit.y+y+radius*Math.sin(i*2*Math.PI/segments)]),closed:true,layer}))};
}
