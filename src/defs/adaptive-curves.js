// Shared curve sampling in the caller's coordinate units (normally paper mm).
export const pointSegmentDistance=(p,a,b)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;
  const t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0;
  return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);
};
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
export function flattenCubicAdaptive(p0,p1,p2,p3,tolerance=.05,maxPoints=100000){
  const tol=Math.max(1e-8,+tolerance||.05),out=[p0.slice()],stack=[[p0,p1,p2,p3,0]];
  while(stack.length){const [a,b,c,d,depth]=stack.pop();
    if(Math.max(pointSegmentDistance(b,a,d),pointSegmentDistance(c,a,d))<=tol){out.push(d.slice());}
    else{if(depth>=28)throw Error('Curve accuracy exceeds subdivision limit');const ab=mid(a,b),bc=mid(b,c),cd=mid(c,d),abc=mid(ab,bc),bcd=mid(bc,cd),m=mid(abc,bcd);stack.push([m,bcd,cd,d,depth+1],[a,ab,abc,m,depth+1]);}
    if(out.length+stack.length>maxPoints)throw Error('Curve accuracy exceeds point budget; use a larger tolerance');
  }return out;
}
export function sampleCurveAdaptive(evaluate,t0,t1,{tolerance=.05,minSegments=8,maxPoints=100000}={}){
  const tol=Math.max(1e-8,+tolerance||.05),n=Math.max(1,Math.ceil(minSegments)),out=[];
  if(n+1>maxPoints)throw Error('Curve frequency exceeds point budget');
  for(let i=0;i<n;i++){
    const a=t0+(t1-t0)*i/n,b=t0+(t1-t0)*(i+1)/n,pa=evaluate(a),pb=evaluate(b),stack=[[a,b,pa,pb,0]];
    if(!out.length)out.push(pa);
    while(stack.length){const [a,b,p,q,depth]=stack.pop(),m=(a+b)/2,pm=evaluate(m);
      const error=Math.max(pointSegmentDistance(pm,p,q),pointSegmentDistance(evaluate((3*a+b)/4),p,q),pointSegmentDistance(evaluate((a+3*b)/4),p,q));
      if(error<=tol)out.push(q);
      else{if(depth>=24)throw Error('Curve accuracy exceeds subdivision limit');stack.push([m,b,pm,q,depth+1],[a,m,p,pm,depth+1]);}
      if(out.length+stack.length+n-i>maxPoints)throw Error('Curve accuracy exceeds point budget; use a larger tolerance');
    }
  }return out;
}
// SVG transforms. A product preserves order, shear and nonuniform scaling;
// flattening AFTER this transform measures error in the actual output space.
export const matrixMultiply=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
export const transformPoint=(m,p)=>[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]];
export function parseTransformMatrix(text=''){
  let m=[1,0,0,1,0,0];
  for(const match of text.matchAll(/([a-zA-Z]+)\s*\(([^)]*)\)/g)){
    const a=(match[2].match(/[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g)||[]).map(Number),f=match[1].toLowerCase();let b=[1,0,0,1,0,0];
    if(f==='matrix'&&a.length===6)b=a;
    else if(f==='translate')b=[1,0,0,1,a[0]||0,a[1]||0];
    else if(f==='scale')b=[a[0]??1,0,0,a[1]??a[0]??1,0,0];
    else if(f==='rotate'){const r=(a[0]||0)*Math.PI/180,c=Math.cos(r),s=Math.sin(r),x=a[1]||0,y=a[2]||0;b=[c,s,-s,c,x-c*x+s*y,y-s*x-c*y];}
    else if(f==='skewx')b[2]=Math.tan((a[0]||0)*Math.PI/180);
    else if(f==='skewy')b[1]=Math.tan((a[0]||0)*Math.PI/180);
    m=matrixMultiply(m,b);
  }return m;
}
