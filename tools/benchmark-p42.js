// Built with npm run benchmark:p4.2. No plotter or downloads.
import Preview from "../src/evaluation.worker.js?worker&inline";
import { evaluateAt, toSVG } from "../src/App.jsx";
import { PENS } from "../src/defs/helpers.js";
import { DEFAULT_MACHINE, machineCtx } from "../src/machine.js";

const now = () => performance.timeOrigin + performance.now();
const round = v => Math.round(v*100)/100;
async function digest(text) {
  const bytes = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,"0")).join("");
}
function summary(rows) {
  return Object.fromEntries(Object.keys(rows[0]).map(k=>{
    const a=rows.map(r=>r[k]).sort((a,b)=>a-b);
    return [k,[round((a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2),round(a[Math.ceil(.95*a.length)-1])]];
  }));
}
export async function benchmark() {
  const canvas=document.createElement("canvas");
  canvas.width=891;
  canvas.height=630;
  const g=canvas.getContext("2d",{willReadFrequently:true});
  g.scale(3,3);
  const runs=[];
  for (const type of ["mosaic","fingerprint","growth","text_roll","river"]) {
    let reference;
    for (const mode of ["main","worker","cached","group"]) {
      let worker, peak=0;
      const hashes=[], warm=[], frames=[];
      const node={id:1,type,params:{}};
      const root={nodes:[node],edges:[],bindings:[],outputId:1};
      const graph=mode==="group"?{nodes:[{id:2,type:"group",data:root}],edges:[],outputId:2}:root;
      async function run(frameIdx=0) {
        const ctx={W:297,H:210,frameIdx,frameCount:24,machine:machineCtx(DEFAULT_MACHINE)};
        const req={root:graph,stack:[],ctx,targets:[graph.outputId],pens:PENS,cache:mode!=="worker"};
        const start=now();
        let data;
        if(mode==="main") {
          data={start,result:evaluateAt(graph,[],ctx,req.targets),end:now(),stats:{hits:0}};
        } else {
          worker ??= new Preview();
          data=await new Promise((resolve,reject)=>{
            worker.onmessage=e=>resolve(e.data);
            worker.onerror=e=>reject(Error(e.message));
            worker.postMessage(req);
          });
        }
        const ready=now();
        if(data.error || Object.keys(data.result.errors).length) throw Error(data.error||JSON.stringify(data.result.errors));
        const output=data.result.out[graph.outputId][0];
        g.clearRect(0,0,297,210);
        g.beginPath();
        for(const {pts,closed} of output.paths) {
          pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
          if(closed) g.closePath();
        }
        g.stroke();
        g.getImageData(0,0,1,1);
        const drawn=now();
        const text=toSVG(output,ctx);
        const end=now();
        peak=Math.max(peak,performance.memory?.usedJSHeapSize||0);
        hashes.push(await digest(text));
        return {queue:data.start-start,compute:data.end-data.start,copy:ready-data.end,
          preview:ready-start,draw:drawn-ready,svg:end-drawn,total:end-start,hits:data.stats.hits};
      }
      try {
        const first=await run();
        for(let i=0;i<30;i++) warm.push(await run());
        for(let i=0;i<24;i++) frames.push(await run(i));
        const sha256=await digest(hashes.join(""));
        reference??=sha256;
        if(reference!==sha256) throw Error(type+" output mismatch in "+mode);
        runs.push({type,mode,sha256,first:Object.fromEntries(Object.entries(first).map(([k,v])=>[k,round(v)])),
          warm:summary(warm),frames:summary(frames),sampledMainHeapMiB:round(peak/1048576)});
        console.log(type,mode,JSON.stringify(runs.at(-1).warm));
      } finally { worker?.terminate(); }
    }
  }
  return {browser:navigator.userAgent,threads:navigator.hardwareConcurrency,runs};
}
