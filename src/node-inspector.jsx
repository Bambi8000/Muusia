import React, { useEffect, useMemo, useState } from "react";

function Trace({ samples, label }) {
  if (!samples.length) return null;
  let min=0, max=0;
  for (const [,y] of samples) { min=Math.min(min,y); max=Math.max(max,y); }
  const last=samples.at(-1)[0];
  const points=samples.map(([x,y])=>[294*x/(last||1),54-50*(y-min)/(max-min||1)].join(",")).join(" ");
  return <figure style={{margin:0}}>
    <figcaption>{label} · {min.toFixed(2)} … {max.toFixed(2)}</figcaption>
    <svg viewBox="0 0 296 58" width="100%" role="img" aria-label={label}>
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  </figure>;
}

function Signal({ value, frame }) {
  const [values,setValues]=useState([]);
  useEffect(()=>{
    if (Number.isFinite(value)) setValues(prev=>[...prev.slice(-127),value]);
  },[value,frame]);
  return <Trace label="A · last 128 samples" samples={values.map((y,i)=>[i,y])} />;
}

function Pressure({ ps }) {
  const samples=useMemo(()=>{
    const points=[];
    let distance=0;
    for (const pa of ps.paths) {
      let prev;
      for (const pt of pa.pts) {
        if (prev) distance+=Math.hypot(pt[0]-prev[0],pt[1]-prev[1]);
        if (Number.isFinite(pt[2])) points.push([distance,pt[2]]);
        prev=pt;
      }
    }
    const step=Math.ceil(points.length/2500);
    return points.filter((_,i)=>!(i%step) || i===points.length-1);
  },[ps]);
  return <Trace label={"Depth mm · distance 0–"+(samples.at(-1)?.[0]||0).toFixed(1)+" mm"} samples={samples}/>;
}

function Compare({ def, node, params, inputs, ctx, ps, Preview }) {
  const [mode,setMode]=useState("");
  const other=useMemo(()=>{
    if (!mode) return null;
    try { return def.compute(inputs,{...params,mode},ctx,node); }
    catch (e) { return {error:e.message}; }
  },[mode,params,inputs,ctx,node,def]);
  return <div>
    <select aria-label="Compare image mode" value={mode} onChange={e=>setMode(e.target.value)}>
      <option value="">Compare render…</option>
      {def.params.find(p=>p.key==="mode").options.map(m=><option key={m}>{m}</option>)}
    </select>
    {other?.error && <div role="alert">{other.error}</div>}
    {other?.paths && <div style={{display:"flex", gap:4}}>
      {[ps,other].map((image,i)=><div key={i}>{i?mode:params.mode}
        <Preview ps={image} W={ctx.W} H={ctx.H} width={148} height={148*ctx.H/ctx.W}/>
      </div>)}
    </div>}
  </div>;
}

function NeedleMap({def,params,ctx,prof,setProf}) {
  const [row,setRow]=useState(0);
  const labels=def.overlay(params,ctx).filter(g=>g.text?.startsWith("#"));
  if (!labels.length) return null;
  const svg=<svg xmlns="http://www.w3.org/2000/svg" width={ctx.W+"mm"} height={ctx.H+"mm"} viewBox={"0 0 "+ctx.W+" "+ctx.H}>
    {labels.map(g=><text key={g.text} x={g.x} y={g.y} fontSize={g.size}>{g.text}</text>)}
  </svg>;
  const download=()=>{
    const serialized=new XMLSerializer().serializeToString(document.getElementById("needle-paper-map").firstElementChild);
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([serialized],{type:"image/svg+xml"}));
    a.download="needle-paper-map.svg"; a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  };
  return <div>
    <div hidden id="needle-paper-map">{svg}</div>
    <button onClick={download}>Save paper map SVG</button>
    <label> Preview depth row
      <input type="range" min="0" max={Math.round(params.depthSteps)-1} value={row} onChange={e=>setRow(+e.target.value)}/>
    </label>
    {labels.filter(g=>g.text.startsWith("#"+(Math.min(row,Math.round(params.depthSteps)-1)+1)+".")).map(g=><div key={g.text}>{g.text}</div>)}
    {prof.toolMode==="needle" && <label>Needle profile · test results
      <textarea value={prof.needleResults || ""} maxLength={4000} style={{width:"100%"}} onChange={e=>{
        const text=e.target.value;
        setProf(prev=>({...prev,needleResults:text}));
      }}/>
    </label>}
  </div>;
}

export default function NodeInspector(props) {
  switch(props.node.type) {
    case "brush_z": return <Pressure ps={props.ps}/>;
    case "matem": return <Signal value={props.inputs[0] ?? props.params.a} frame={props.ctx.frameIdx}/>;
    case "image": return <Compare {...props}/>;
    case "needletest": return <NeedleMap {...props}/>;
    default: return null;
  }
}
