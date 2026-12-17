import React, { useLayoutEffect, useRef, useState } from "react";
import { seriesScan } from "./series-analysis.js";
import { frameLoad, seriesLoad } from "./series-load.js";
import { clipToCanvas } from "./preview-crop.js";

function Summary({ label, summary }) {
  const { count, peak, total } = summary;
  const counts = row => row.paths+" paths · "+row.points+" points · "+row.lifts+" lifts";
  return <div role="status">
    <strong>{label} × {count}</strong> · {counts(total)}
    <div>Most points · {label === "Outputs" ? "port" : "frame"} {peak.frame} · {counts(peak)}</div>
  </div>;
}

function Analysis({ data, onLock, pens, disabled }) {
  const {kind,wrap,restart,step,first,last,next,fit,outside}=data;
  const delta=d=>(d.mm==null?"path layout changed":+d.mm.toFixed(4)+" mm")+
    (d.penChange?" · pen assignment changed":" · same pen assignment");
  const detail=(label,row)=><div>{label} · {row.lifts} lifts · {row.pens.map(([i,n])=>
    (pens[i]?.name || "#"+i)+" × "+n).join(", ") || "no strokes"}</div>;
  return <div data-series-analysis="">
    <strong>{kind} · ordered XY comparison</strong>
    {wrap && <div>Last → first · {delta(wrap)}</div>}
    {kind==="Hold" && <div>Hold · an intentional step is expected.</div>}
    {kind==="End" && <div>End · the final pose is included.</div>}
    {restart && <><div>First → next start · {delta(restart)}</div>
      <div>Last → next start · {delta(step)}</div></>}
    {data.warning && <strong role="alert">{data.warning}</strong>}
    <div>{outside.length ? "Outside sheet · frames "+outside.join(", ")+" · clipped for export" : "Within sheet · XY centre lines"}</div>
    <details><summary>Pen order and lifts</summary>
      {detail("First",first)}{wrap && detail("Last",last)}{next && detail("Next start",next)}
      <div>Timeline restarts at frame 1. Next start continues recorded takes and Frame pulse history.</div>
    </details>
    {onLock && (fit ? <div>
      <div>Input anchor {fit.x.toFixed(2)}, {fit.y.toFixed(2)} mm → sheet centre · ×{fit.scale.toFixed(5)}</div>
      <button disabled={disabled} onClick={()=>onLock(fit)}>Lock series fit</button>
    </div> : <div>Cannot lock an empty drawing or a margin larger than the sheet.</div>)}
  </div>;
}

export function SeriesCheck({ request, onLock, WorkerClass, evaluate, route, outputs, stopPlaying, disabled }) {
  const job = useRef(null);
  const [timing,setTiming] = useState("");
  const [state,setState] = useState(null);
  useLayoutEffect(() => {
    setState(null);
    return () => job.current?.stop();
  }, [request,timing]);
  function start() {
    stopPlaying();
    let worker, timer;
    const token = { stop() {
      worker?.terminate();
      clearTimeout(timer);
      if (job.current === token) job.current = null;
    }};
    job.current = token;
    const receive = data => {
      if (job.current !== token) return;
      if (data.progress == null) token.stop();
      setState(data);
    };
    receive({progress:0});
    if (WorkerClass && typeof Worker !== "undefined") {
      try {
        worker = new WorkerClass();
        worker.onmessage = event => receive(event.data);
        worker.onerror = event => receive({error:event.message || "Series check failed"});
        worker.onmessageerror = () => receive({error:"Cannot read series result"});
        worker.postMessage({...request,timing,scan:true});
      } catch (e) { receive({error:e.message}); }
      return;
    }
    const scan=seriesScan({...request,timing},evaluate,route);
    let index=0;
    function step() {
      try {
        scan.step();
        index++;
        if (index === request.ctx.frameCount) receive(scan.finish());
        else {
          receive({progress:index});
          timer = setTimeout(step,8);
        }
      } catch (e) { receive({error:"Frame "+(index+1)+" · "+e.message}); }
    }
    timer = setTimeout(step,8);
  }
  const {collected,problem} = React.useMemo(() => {
    if (!outputs) return {};
    try { return {collected:seriesLoad(outputs.map((ps,i)=>frameLoad(clipToCanvas(ps,request.ctx),i)))}; }
    catch (e) { return {problem:e.message}; }
  },[outputs,request.ctx]);
  return <div style={{fontSize:11,lineHeight:1.55,margin:"8px 0",overflowWrap:"anywhere"}}>
    {collected && <><Summary label="Outputs" summary={collected}/>
      <div>Collect Frames pins. Timeline export repeats the selected port.</div></>}
    {problem && <div role="alert">{problem}</div>}
    {request.ctx.frameCount>1 && <label style={{display:"block",marginBottom:5}}>Check as{" "}
      <select value={timing} disabled={disabled || state?.progress!=null} onChange={e=>setTiming(e.target.value)}>
        <option value="">Auto · keyframes</option><option>Loop</option><option>Hold</option><option>End</option>
      </select>
    </label>}
    {state?.progress != null
      ? <button onClick={()=>{job.current?.stop();setState(null);}}>Cancel check · {state.progress}/{request.ctx.frameCount}</button>
      : <button disabled={disabled} onClick={start}>Check all frames</button>}
    {state?.summary && <Summary label="Timeline" summary={state.summary}/>}
    {state?.analysis && <Analysis data={state.analysis} onLock={onLock} pens={request.pens} disabled={disabled}/>}
    {state?.error && <div role="alert">{state.error}</div>}
    {(collected || state?.summary) && <div>Drawing points before service splits. Lifts between strokes on each sheet{request.byPen ? " per pen pass for timeline export" : ""}.</div>}
  </div>;
}
