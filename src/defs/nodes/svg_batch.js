import { incomplete } from "../work-limits.js";
import {unzipSync,strFromU8} from 'fflate';
import { Pin, applyStyle, fontStrokes, parseSVG } from "../helpers.js";

export default {
 key:'svg_batch',name:'SVG Batch Layout',cat:'gen',group:'textimg',fileBinary:true,fileLabel:'Load SVG / ZIP…',fileAccept:'.svg,.zip,.json,image/svg+xml,application/zip,application/json',
 desc:'Place independent SVG documents on paginated sheets, preserving all paths and colour groups within each document. Source colour groups map to successive Muusia pens per file in encounter order; configure your palette accordingly. Load one SVG, a ZIP of SVGs (alphabetical path order), or a JSON array of {name,svg} entries. Imported geometry is frozen in the patch. Columns, Rows, Cell width / height, Gap and Margin define physical sheet slots. Fit cell scales each document uniformly to its slot; Original mm uses SVG width units and clips nothing, reporting overflow when a motif exceeds its slot or page. Labels and cut marks are optional pen strokes. Copies repeats each document before moving to the next. Page selects one sheet; Timeline advances through pages for SVG frame export. Overflow 1 warns of a cell or sheet mismatch. More than 240k points per page including marks and labels blocks export. Reduce copies or slots. No file is silently dropped: intake rejects over 64 documents, 120k points or 12 MB unpacked data. SVG parser supports vector primitives, not embedded raster, CSS layout or text fonts: convert text to paths first.',
 ins:[Pin('style','Style')],outs:[Pin('paths','Drawing'),Pin('value','Pages'),Pin('value','Overflow')],params:[
 {key:'file',label:'SVG batch',type:'file',def:''},
 {key:'cols',label:'Columns',type:'slider',min:1,max:12,step:1,def:3},
 {key:'rows',label:'Rows',type:'slider',min:1,max:12,step:1,def:2},
 {key:'cellW',label:'Cell width mm',type:'slider',min:10,max:200,step:1,def:80},
 {key:'cellH',label:'Cell height mm',type:'slider',min:10,max:200,step:1,def:80},
 {key:'gap',label:'Gap mm',type:'slider',min:0,max:30,step:.5,def:6},
 {key:'copies',label:'Copies per file',type:'slider',min:1,max:30,step:1,def:1},
 {key:'fit',label:'Sizing',type:'select',options:['Fit cell','Original mm'],def:'Fit cell'},
 {key:'motion',label:'Page source',type:'select',options:['Manual','Timeline'],def:'Manual'},
 {key:'page',label:'Page (1-based)',type:'slider',min:1,max:1920,step:1,def:1,showIf:p=>p.motion!=='Timeline'},
 {key:'labels',label:'Filename labels',type:'check',def:true},
 {key:'marks',label:'Cell cut marks',type:'check',def:false},
 {key:'labelPen',label:'Marks / label pen',type:'pen',def:7,showIf:p=>p.labels||p.marks},
 {key:'margin',label:'Margin mm',type:'slider',min:0,max:60,step:1,def:12}
 ],
 overlay(p,c){const m=Math.max(0,+p.margin||0);return [{kind:'rect',x:m,y:m,w:c.W-2*m,h:c.H-2*m}];},
 onFile(input){let text=String(input),batch=null;if(text.startsWith('data:')){const b=atob(text.slice(text.indexOf(',')+1));if(b.length>12000000)throw Error('Archive exceeds 12 MB');const u=Uint8Array.from(b,x=>x.charCodeAt(0));if(u[0]===80&&u[1]===75){let total=0,count=0;const files=unzipSync(u,{filter:f=>{if(!/\.svg$/i.test(f.name)||f.name.startsWith('__MACOSX/'))return false;count++;total+=f.originalSize;if(count>64||f.originalSize>2000000||total>12000000)throw Error('ZIP exceeds 64 SVGs / 12 MB unpacked');return true;}});batch=Object.keys(files).sort((a,b)=>a.localeCompare(b,'en')).map(name=>({name:name.split('/').at(-1),svg:strFromU8(files[name])}));}else text=strFromU8(u);}const entries=batch||(String(text).trim().startsWith('[')?JSON.parse(text):[{name:'drawing.svg',svg:String(text)}]);if(!Array.isArray(entries)||!entries.length||entries.length>64)throw Error('Load 1–64 SVG documents');let bytes=0,points=0;const files=entries.map((e,i)=>{const text=String(e.svg||'');bytes+=text.length;if(bytes>12000000||text.length>2000000)throw Error('SVG batch exceeds size limit');const data=parseSVG(text);data.paths=data.paths.map(q=>({pts:q.pts,closed:q.closed,layer:Math.max(0,Math.min(11,(+q.colorIdx||0)%12))}));points+=data.paths.reduce((s,q)=>s+q.pts.length,0);if(points>120000)throw Error('SVG batch exceeds 120k points');const doc=new DOMParser().parseFromString(text,'image/svg+xml'),svg=doc.querySelector('svg'),width=String(svg?.getAttribute('width')||''),match=width.match(/^\s*([\d.]+)\s*(mm|cm|in|pt|px)?\s*$/),view=String(svg?.getAttribute('viewBox')||'').trim().split(/[ ,]+/).map(Number),unit={mm:1,cm:10,in:25.4,pt:25.4/72,px:25.4/96},scale=match?+match[1]*(unit[match[2]||'px'])/(view.length===4&&view[2]>0?view[2]:+match[1]||1):25.4/96;return {name:String(e.name||'drawing-'+(i+1)+'.svg').slice(0,120),...data,mm:scale};});return {kind:'svg-batch',files};},
 compute(ins,p,c,node){
  const files=node?.data?.svg?.files;
  if(!Array.isArray(files)||!files.length)return [{paths:[]},0,0];
  const cols=Math.max(1,Math.min(12,Math.round(+p.cols||3)));
  const rows=Math.max(1,Math.min(12,Math.round(+p.rows||2)));
  const copies=Math.max(1,Math.min(30,Math.round(+p.copies||1)));
  const capacity=cols*rows,pages=Math.ceil(files.length*copies/capacity);
  const page=p.motion==='Timeline'
    ? Math.min(pages-1,Math.floor(Math.max(0,c.frameIdx||0)/Math.max(1,(c.frameCount||1)-1)*pages))
    : Math.max(0,Math.min(pages-1,Math.round(+p.page||1)-1));
  const stop=(reason,total,limit,hint)=>[incomplete(c,reason,total,limit,hint),pages,1];
  if(files.length>64)return stop("SVG files",files.length,64,"Split the batch.");
  const sizes=[];
  let points=0;
  for(const f of files){
    if(!Array.isArray(f?.paths)||!f.bbox)return stop("invalid SVG document",null,null,"Reload the batch.");
    const size=f.paths.reduce((s,q)=>s+(q.pts?.length||0),0);
    sizes.push(size);
    points+=size;
  }
  if(points>120000)return stop("SVG source points",points,120000,"Simplify the files or split the batch.");

  // Count just the copies on this page before allocating their coordinates.
  let pagePoints=0;
  const start=page*capacity,end=Math.min(start+capacity,files.length*copies);
  for(let k=start;k<end;k++)pagePoints+=sizes[Math.floor(k/copies)];
  const pageLimit=total=>stop("page "+(page+1)+" of "+pages+" points",total,240000,
    "Reduce Columns, Rows or Copies per file, or simplify the source.");
  if(pagePoints>240000)return pageLimit(pagePoints);
  const m=Math.max(0,+p.margin||0),gap=Math.max(0,+p.gap||0),w=Math.max(10,+p.cellW||80),h=Math.max(10,+p.cellH||80);
  const paths=[],pen=Math.max(0,Math.min(11,Math.round(+p.labelPen||0)));
  let overflow=0;
 for(let j=0;j<capacity;j++){const k=page*capacity+j;if(k>=files.length*copies)break;const f=files[Math.floor(k/copies)],b=f.bbox,x=m+(j%cols)*(w+gap),y=m+Math.floor(j/cols)*(h+gap),label=p.labels?6:0,available=Math.max(1,h-label),scale=p.fit==='Original mm'?Math.max(.00001,+f.mm||25.4/96):Math.min(w/Math.max(.001,b.w),available/Math.max(.001,b.h)),ox=x+(w-b.w*scale)/2,oy=y+(available-b.h*scale)/2;
  const outsideCell=b.w*scale>w+.001||b.h*scale>available+.001;
  const outsideSheet=x+w>c.W-m+.001||y+h>c.H-m+.001;
  if(!overflow && (outsideCell||outsideSheet)){
    overflow=1;
    c.report?.("Overflow · page "+(page+1)+" · "+f.name+" · "+
      (outsideCell?"Artwork exceeds cell. Choose Fit cell. ":"")+
      (outsideSheet?"Cell exceeds sheet margin. Reduce cell size, Columns or Rows.":""));
  }
 for(const q of f.paths)paths.push({...q,group:k,layer:Math.max(0,Math.min(11,Math.round(+q.layer||0))),pts:q.pts.map(a=>[ox+(a[0]-b.x)*scale,oy+(a[1]-b.y)*scale,...a.slice(2)])});
 if(p.labels){const text=f.name.replace(/\.svg$/i,'').slice(0,28),g=fontStrokes(text,2.6,1),sc=Math.min(1,w/Math.max(1,g.width));for(const pts of g.strokes)paths.push({pts:pts.map(a=>[x+a[0]*sc,y+h-3.2+a[1]*sc]),closed:false,layer:pen,group:k});}
 if(p.marks)for(const [X,Y,sx,sy]of [[x,y,1,1],[x+w,y,-1,1],[x+w,y+h,-1,-1],[x,y+h,1,-1]])paths.push({pts:[[X+sx*2,Y],[X,Y],[X,Y+sy*2]],closed:false,layer:pen,group:k});
 }
 if(p.labels||p.marks){
   const total=paths.reduce((sum,q)=>sum+q.pts.length,0);
   if(total>240000)return pageLimit(total);
 }
 return [applyStyle({paths},ins[0]),pages,overflow];
 }
};
