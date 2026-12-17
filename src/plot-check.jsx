import React, {useMemo,useState} from "react";
import {PENS} from "./defs/helpers.js";
import {addRecord,localDate,profileTests,recordStatus,routeTests,timingError} from "./plot-records.js";
import {plotTiming,withWaits} from "./plot-timing.js";

const box={display:"grid",gap:6,fontSize:11,lineHeight:1.55,margin:"6px 0",overflowWrap:"anywhere"};
const fmt=v=>+v.toFixed(3);
const field={width:"100%",boxSizing:"border-box",minWidth:0};
const edgeText=b=>b?.count ? b.count+" points outside · "+["left","top","right","bottom"].filter(k=>b[k]>1e-8)
  .map(k=>k+" "+fmt(b[k])+" mm").join(", ") : "inside";
export function PaperCheck({report:r,node,patch,onCorrect,needle,clipped}) {
  const allowance=node.bleedMm || 0;
  return <div style={box} data-paper-check="">
    <strong>{clipped && "Before clipping · "}Sheet · {edgeText(r.paper)}</strong>
    {r.ink && <div>{clipped && "Before clipping · "}Ink footprint · {edgeText(r.ink)}</div>}
    <div role={r.work?.count?"alert":undefined}>{clipped && "After clipping · "}Machine XY · {r.work?edgeText(r.work):"external or unknown"}</div>
    {!needle && <label>Allowed bleed mm <input type="number" min="0" max="100" step="0.1" style={{width:70}}
      value={allowance} onChange={e=>patch({bleedMm:Math.max(0,Math.min(100,+e.target.value))})}/></label>}
    {allowance>0 && <div>{r.allowed?"Within":"Beyond"} allowed bleed. Machine limits stay fixed.</div>}
    {onCorrect && (r.crop || r.move) && <>
      <div>Keep the original output and add a connected node for this frame’s bounds.</div>
      {r.move && <button onClick={()=>onCorrect("move_scale",r.move)}>Add Move / Scale · {fmt(r.move.dx)}, {fmt(r.move.dy)} mm</button>}
      {r.crop && <button onClick={()=>onCorrect("crop",r.crop)}>Add Crop · allow for pen width</button>}
    </>}
    {r.slots.map(s=><div key={s.slot}>
      <strong>Slot {s.slot} · {PENS[s.slot]?.name}</strong>
      {!needle && <div>{s.known?"Measured":"Reference"} width {s.width} mm · {s.short} short strokes</div>}
      <div>{s.depth} stationary Z operations · {s.dots} points · {s.zero} repeated XY intervals</div>
    </div>)}
    {!needle && <div>Same-pen retracing · {r.truncated?"at least ":""}{fmt(r.overdraw)} mm
      {r.truncated?" (first 100,000 segments)":""}. Collinear segments only.</div>}
  </div>;
}

function RecordForm({prof,setProf,timing,job}) {
  const tests=timing?routeTests:profileTests(prof);
  const [values,set]=useState(()=>({test:tests[0],slot:job?.slots[0]??0,date:localDate(),material:"",sample:"",notes:"",result:"",actual:""}));
  const [notice,say]=useState("");
  const input=(key,numeric=false)=>({value:values[key],style:field,onChange:e=>{
    set({...values,[key]:numeric?Number(e.target.value):e.target.value});say("");
  }});
  function save() {
    try {
      const r=timing?{...values,kind:"time",actual:Number(values.actual),estimate:timing.total,job,timing}:
        {...values,kind:"hardware"};
      setProf(addRecord(prof,r,PENS));
      say("Recorded in this profile. Save the project or export the profile to keep the record.");
      set({...values,actual:"",result:"",notes:""});
    } catch(e) { say(e.message); }
  }
  return <details>
    <summary>{timing?"Record actual duration":"Record a physical test"}</summary>
    <div style={box}>
      <label>Test type<select {...input("test")}>{tests.map(t=><option key={t}>{t}</option>)}</select></label>
      <label>Test date<input type="date" max={localDate()} {...input("date")}/></label>
      <label>Material<input maxLength={200} {...input("material")}/></label>
      <label>Test drawing<input maxLength={200} {...input("sample")}/></label>
      <label>Pen slot<select {...input("slot",true)}>{PENS.map((p,i)=>
        (!job || job.slots.includes(i)) && <option key={i} value={i}>{i} · {p.name}</option>)}</select></label>
      {timing?<label>Measured seconds<input type="number" min=".01" step=".01" {...input("actual")}/></label>:
        <label>Observed result<select {...input("result")}><option value="">Choose result</option><option>Pass</option><option>Fail</option></select></label>}
      <label>Observation{timing?" (optional)":""}<input maxLength={200} {...input("notes")}/></label>
      <button onClick={save}>Save observation</button>
      {notice && <span role="status">{notice}</span>}
    </div>
  </details>;
}
function Observations({rows}) {
  if(!rows.length) return null;
  return <details><summary>Observations · {rows.length}</summary>
    {rows.map((r,i)=><div key={i} style={{marginTop:8}}>
      <strong>{r.date} · {r.test} · {r.current?"current":"other settings or pen"}</strong>
      <div>{r.sample} · {r.material} · {r.slot} {r.pen}</div>
      {r.kind==="time"?<div>Estimate {fmt(r.estimate)} s · actual {fmt(r.actual)} s · error {fmt(timingError(r).seconds)} s ({fmt(timingError(r).percent)}%)</div>:
        <div>{r.result}</div>}
      <div>{typeof r.notes==="string"?r.notes:""}</div>
    </div>)}
  </details>;
}
export function MachineChecks({prof,setProf}) {
  const status=recordStatus(prof,PENS);
  if(!status.tests.length) return null;
  return <div style={box} data-machine-checks="">
    <strong>Physical tests · operator records</strong>
    {status.problems.map(t=><div role="alert" key={t}>{t}</div>)}
    {status.tests.map(t=><div key={t.test}>{t.test} · {t.result} {t.date}{t.slot!=null && " · slot "+t.slot}</div>)}
    <div>Records apply only to the listed setup. Software checks cannot verify a machine.</div>
    <RecordForm key={prof.id+status.tests[0].test} {...{prof,setProf}}/>
    <Observations rows={status.rows}/>
  </div>;
}
export function Timing({code,prof,setProf,job}) {
  const [change,setChange]=useState(0),[service,setService]=useState(0);
  const base=useMemo(()=>plotTiming(code,prof),[code,prof]);
  if(base.error) return <div role="alert">{base.error}</div>;
  const {events:e}=base;
  const timing=withWaits(base,change,service);
  const status=recordStatus(prof,PENS,job.slots);
  if(timing.error) return <div role="alert">{timing.error}</div>;
  const s=timing.seconds;
  return <div style={box} data-plot-timing="">
    {status.problems.map(t=><div role="alert" key={t}>{t}</div>)}
    <div>Profile records · {status.tests.filter(t=>e.changes || t.test!=="Pen change").map(t=>t.test+" "+t.result+(t.slot!=null?" (slot "+t.slot+")":"")).join(" · ")}</div>
    <strong>Full drawing · estimate {fmt(timing.total)} s</strong>
    <div>Draw {fmt(s.draw)} s · travel {fmt(s.travel)} s · return {fmt(s.return)} s</div>
    <div>Z lifts and contacts {fmt(s.lift)} s · settle {fmt(s.settle)} s</div>
    <div>{e.changes} pen {e.changes===1?"change":"changes"} · {fmt(s.change)} s</div>
    <div>Service · {e.pauses} pauses · {e.dips} dips · {fmt(s.service)} s</div>
    {e.changes>0 && <label>Seconds per pen change <input style={{width:68}} type="number" min="0" value={change}
      onChange={ev=>setChange(Math.max(0,+ev.target.value))}/></label>}
    {e.pauses>0 && <label>Seconds per service pause <input style={{width:68}} type="number" min="0" value={service}
      onChange={ev=>setService(Math.max(0,+ev.target.value))}/></label>}
    <div>Assumes a start at machine XY zero. Excludes acceleration, homing, rotation and macro time. Zero pause values exclude manual waits.
      {base.partialReturn?" Custom end commands may add time.":""}</div>
    <RecordForm key={job.slots.join(",")} {...{prof,setProf,timing,job}}/>
    <Observations rows={status.rows.filter(r=>r.kind==="time")}/>
  </div>;
}
