import React, { useState } from "react";
import { parameterSource } from "./parameter-source.js";

export function ParameterSources({node,def,values,origins,ctx,T}) {
  const [open,setOpen]=useState(false);
  if (!def.params.length) return null;
  if (!values) return <div style={{marginBottom:8,fontSize:10,lineHeight:1.55,color:T.dim}}>Parameter sources · calculating…</div>;
  const rows = def.params.filter(p=>!["file","drawpath","patterngrid"].includes(p.type))
    .map(p=>({p,...parameterSource(node,p,values,origins,ctx)}));
  const other=rows.filter(r=>r.section && r.changed).length;
  return <div style={{marginBottom:8,fontSize:10,lineHeight:1.55}}>
    <button type="button" aria-expanded={open} onClick={()=>setOpen(!open)}
      style={{background:"none",border:0,padding:0,color:other ? T.value : T.dim,cursor:"pointer",font:"inherit"}}>
      {open ? "▾" : "▸"} Parameter sources{other ? " · "+other+" changed on other panels" : ""}
    </button>
    {open && <div style={{maxHeight:190,overflowY:"auto",overflowWrap:"anywhere"}} onWheel={e=>e.stopPropagation()}>
      {rows.map(r=><div key={r.p.key} data-source-key={r.p.key} style={{padding:"3px 0",borderTop:"1px solid "+T.line}}>
        <div>{r.p.label}</div><span style={{color:r.active || r.section || r.automatic ? T.value : T.dim}}>{r.text}</span>
      </div>)}
    </div>}
  </div>;
}
