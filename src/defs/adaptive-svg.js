import { flattenCubicAdaptive, sampleCurveAdaptive, matrixMultiply, transformPoint, parseTransformMatrix } from './adaptive-curves.js';

// Parse path commands independently from the legacy frozen-path SVG importer.
// This pass emits transformed line commands, so the existing layer/colour parser
// can remain the single owner of import metadata and placement behavior.
export function adaptivePath(d,tolerance=.05,matrix=[1,0,0,1,0,0]){
  const tokens=d.match(/[a-df-zA-DF-Z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g)||[];
  let i=0,cmd='',previous='',p=[0,0],start=[0,0],cubic=null,quad=null,current=null;const paths=[];
  const T=p=>transformPoint(matrix,p);
  const num=()=>{const v=+tokens[i++];if(!Number.isFinite(v))throw Error('Invalid SVG path number');return v;};
  const flush=()=>{if(current?.pts.length>1)paths.push(current);current=null;};
  const add=points=>{if(!current)throw Error('SVG path requires Move before drawing');current.pts.push(...points);if(current.pts.length>100000)throw Error('SVG exceeds point budget; increase curve tolerance');};
  while(i<tokens.length){
    if(/^[a-z]$/i.test(tokens[i]))cmd=tokens[i++];
    const C=cmd.toUpperCase(),relative=cmd!==C;
    const point=()=>{const q=[num(),num()];return relative?[q[0]+p[0],q[1]+p[1]]:q;};
    let nextCubic=null,nextQuad=null;
    if(C==='M'){p=point();start=p.slice();flush();current={pts:[T(p)],closed:false};cmd=relative?'l':'L';}
    else if(C==='L'){p=point();add([T(p)]);}
    else if(C==='H'){p=[num()+(relative?p[0]:0),p[1]];add([T(p)]);}
    else if(C==='V'){p=[p[0],num()+(relative?p[1]:0)];add([T(p)]);}
    else if(C==='C'||C==='S'){
      const a=C==='C'?point():['C','S'].includes(previous)&&cubic?[2*p[0]-cubic[0],2*p[1]-cubic[1]]:p;
      const b=point(),q=point();add(flattenCubicAdaptive(T(p),T(a),T(b),T(q),tolerance).slice(1));nextCubic=b;p=q;
    }else if(C==='Q'||C==='T'){
      const a=C==='Q'?point():['Q','T'].includes(previous)&&quad?[2*p[0]-quad[0],2*p[1]-quad[1]]:p;
      const q=point(),b=[p[0]+2*(a[0]-p[0])/3,p[1]+2*(a[1]-p[1])/3],c=[q[0]+2*(a[0]-q[0])/3,q[1]+2*(a[1]-q[1])/3];
      add(flattenCubicAdaptive(T(p),T(b),T(c),T(q),tolerance).slice(1));nextQuad=a;p=q;
    }else if(C==='A'){
      let rx=Math.abs(num()),ry=Math.abs(num());const phi=num()*Math.PI/180,large=num(),sweep=num(),q=point();
      if(Math.hypot(q[0]-p[0],q[1]-p[1])<1e-12){p=q;}
      else if(!rx||!ry){p=q;add([T(p)]);}
      else{
        const co=Math.cos(phi),si=Math.sin(phi),dx=(p[0]-q[0])/2,dy=(p[1]-q[1])/2,x=co*dx+si*dy,y=-si*dx+co*dy;
        const ratio=x*x/(rx*rx)+y*y/(ry*ry);if(ratio>1){rx*=Math.sqrt(ratio);ry*=Math.sqrt(ratio);}
        const factor=(large===sweep?-1:1)*Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*y*y-ry*ry*x*x)/(rx*rx*y*y+ry*ry*x*x)));
        const cxp=factor*rx*y/ry,cyp=-factor*ry*x/rx,cx=co*cxp-si*cyp+(p[0]+q[0])/2,cy=si*cxp+co*cyp+(p[1]+q[1])/2;
        const a=Math.atan2((y-cyp)/ry,(x-cxp)/rx),b=Math.atan2((-y-cyp)/ry,(-x-cxp)/rx);let delta=b-a;
        if(!sweep&&delta>0)delta-=2*Math.PI;if(sweep&&delta<0)delta+=2*Math.PI;
        const evaluate=t=>T([cx+rx*co*Math.cos(t)-ry*si*Math.sin(t),cy+rx*si*Math.cos(t)+ry*co*Math.sin(t)]);
        const pts=sampleCurveAdaptive(evaluate,a,a+delta,{tolerance,minSegments:Math.max(4,Math.ceil(Math.abs(delta)/(Math.PI/4)))});pts[pts.length-1]=T(q);add(pts.slice(1));p=q;
      }
    }else if(C==='Z'){if(current)current.closed=true;p=start.slice();flush();cmd='';}
    else throw Error('Unsupported or malformed SVG path command: '+cmd);
    cubic=nextCubic;quad=nextQuad;previous=C;
  }flush();return paths;
}
export function adaptiveSvgText(text,tolerance=.05){
  if(text.length>2000000)throw Error('SVG exceeds 2 MB');
  const doc=new DOMParser().parseFromString(text,'image/svg+xml');if(doc.querySelector('parsererror'))throw Error('SVG parse failed');
  const root=doc.querySelector('svg');if(!root)throw Error('No SVG element');let total=0;
  function walk(el,parent){
    const m=matrixMultiply(parent,parseTransformMatrix(el.getAttribute('transform')||''));el.removeAttribute('transform');
    for(const child of Array.from(el.children)){
      const tag=child.tagName.toLowerCase();
      if(tag==='g'||tag==='svg'){walk(child,m);continue;}
      const cm=matrixMultiply(m,parseTransformMatrix(child.getAttribute('transform')||''));
      const n=(key,def=0)=>{const a=child.getAttribute(key);return a===null?def:parseFloat(a);};
      let paths=null;
      if(tag==='path')paths=adaptivePath(child.getAttribute('d')||'',tolerance,cm);
      else if(tag==='circle'||tag==='ellipse'){
        const cx=n('cx'),cy=n('cy'),rx=n(tag==='circle'?'r':'rx'),ry=n(tag==='circle'?'r':'ry');
        if(rx<=0||ry<=0)paths=[];else{const pts=sampleCurveAdaptive(t=>transformPoint(cm,[cx+rx*Math.cos(t),cy+ry*Math.sin(t)]),0,2*Math.PI,{tolerance,minSegments:16});pts.pop();paths=[{pts,closed:true}];}
      }else if(tag==='line')paths=[{pts:[[n('x1'),n('y1')],[n('x2'),n('y2')]].map(p=>transformPoint(cm,p)),closed:false}];
      else if(tag==='rect'){const x=n('x'),y=n('y'),w=n('width'),h=n('height');paths=[{pts:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(p=>transformPoint(cm,p)),closed:true}];}
      else if(tag==='polygon'||tag==='polyline'){const ns=(child.getAttribute('points')||'').trim().split(/[ ,\s]+/).filter(Boolean).map(Number),pts=[];for(let i=0;i+1<ns.length;i+=2)pts.push(transformPoint(cm,[ns[i],ns[i+1]]));paths=[{pts,closed:tag==='polygon'}];}
      if(paths){
        const replacement=doc.createElementNS('http://www.w3.org/2000/svg','path');
        for(const a of Array.from(child.attributes))if(a.name!=='d'&&a.name!=='transform')replacement.setAttribute(a.name,a.value);
        const d=paths.filter(p=>p.pts.length>1).map(p=>{total+=p.pts.length;if(total>100000)throw Error('SVG exceeds 100k points; increase curve tolerance');return 'M'+p.pts.map(q=>q.map(v=>{if(!Number.isFinite(v))throw Error('Non-finite SVG coordinate');return v;}).join(',')).join('L')+(p.closed?'Z':'');}).join(' ');
        replacement.setAttribute('d',d);el.replaceChild(replacement,child);
      }
    }
  }
  walk(root,[1,0,0,1,0,0]);return new XMLSerializer().serializeToString(doc);
}
