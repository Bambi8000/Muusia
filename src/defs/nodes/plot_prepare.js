import _sort from './travelsort.js';
import _join from './joinends.js';
import _simplify from './simplify.js';
import _cull from './cull.js';
import { Pin } from "../helpers.js";
import { travelDistance } from "../../travel-plan.js";

export default {
 key:'plot_prepare',name:'Plot Prepare',cat:'mod',group:'penout',
 desc:'One preparation stage for culling short paths, simplifying, joining ends and sorting travel. The built-in node reuses Muusia Cull, Simplify, Join Ends and Travel Sort. Groups above 600 paths skip the quadratic join stage. Joins are always same-pen, never cross explicit groups; when Preserve direction is on joins and reversals are disabled. Scope chooses the whole pen set or separate explicit path.group groups. Simplify only open paths so a closed contour cannot collapse to two vertices. All operations default off except pen grouping / travel sorting; no duplicate-removal claim is made. Before / After lifts are path count minus one and Travel saved measures straight pen-up travel from page origin in mm, excluding machine start/end macros and physical pen changes. A negative saving is possible because shortening, grouping or sorting changes path endpoints. Outputs are analysis, not machine time estimates.',
 ins:[Pin('paths','Drawing')],outs:[Pin('paths','Prepared'),Pin('value','Before lifts'),Pin('value','After lifts'),Pin('value','Travel saved mm')],params:[
 {key:'scope',label:'Scope',type:'select',options:['Within pen','Within explicit group'],def:'Within pen'},
 {key:'short',label:'Cull below mm (0 = off)',type:'slider',min:0,max:10,step:.1,def:0},
 {key:'tol',label:'Simplify mm (0 = off)',type:'slider',min:0,max:1,step:.05,def:0},
 {key:'preserve',label:'Preserve direction',type:'check',def:true},
 {key:'join',label:'Join gap mm (0 = off)',type:'slider',min:0,max:5,step:.1,def:0,showIf:p=>!p.preserve},
 {key:'sort',label:'Sort travel',type:'check',def:true},
 {key:'rotate',label:'Rotate closed starts',type:'check',def:false,showIf:p=>p.sort&&!p.preserve}
 ],

 compute(ins, p, ctx) {
   const paths = ins[0]?.paths || [];
   const locked = paths.some(q => q.__locked || q.__stop);
   const report = message => ctx?.report?.(message);
   const sort = p.sort && !locked;
   const join = !p.preserve && p.join > 0 && !locked;
   if (locked) report("Order locked · keeping pen order within each layer. Joining and sorting disabled.");
   // A global bucket map would move paths across locked boundaries.
   const buckets = new Map();
   paths.forEach((q,i) => {
     if (!q.pts?.length) return;
     const key = locked ? i : q.layer + "|" + typeof q.group + ":" + String(q.group);
     if (!buckets.has(key)) buckets.set(key,[]);
     buckets.get(key).push(q);
   });
   const route = drawing => _sort.compute([drawing], {
     reverse:!p.preserve, rotate:!p.preserve && p.rotate, bypen:true
   }, ctx);
   let prepared = [];
   for (const group of buckets.values()) {
     let out = {paths:group};
     if (p.short > 0) out = _cull.compute([out],{
       mode:"Shorter than",len:Math.min(10,p.short),invert:false
     });
     if (p.tol > 0) out = {paths:out.paths.map(q=>q.closed ? q :
       {...q,pts:_simplify.compute([{paths:[q]}],{tol:Math.min(1,p.tol)}).paths[0].pts})};
     if (join && out.paths.length > 600)
       report("Join skipped · "+out.paths.length+" paths exceed 600 in a pen group.");
     else if (join && out.paths.some(q=>q.__service))
       report("Join skipped · keep Travel Stop after joins.");
     else if (join) out = _join.compute([out],{
       gap:Math.min(5,p.join),arc:0,angTol:180,samePen:true
     });
     const metadata = group[0].group;
     if (metadata !== undefined) out.paths = out.paths.map(q=>({...q,group:metadata}));
     if (sort && p.scope === "Within explicit group") out = route(out);
     for (const path of out.paths) prepared.push(path);
   }
   if (sort && p.scope !== "Within explicit group") prepared = route({paths:prepared}).paths;
   const before = travelDistance(paths), after = travelDistance(prepared);
   report("Pen-up in pen order · "+before.toFixed(1)+" → "+after.toFixed(1)+" mm");
   return [{paths:prepared, routed:!!(sort || locked)}, Math.max(0,paths.length-1),
     Math.max(0,prepared.length-1), before-after];
 }
};
