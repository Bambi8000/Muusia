import React, { useLayoutEffect, useRef, useState } from "react";
import { frameLoad, seriesLoad, scanFrame } from "./series-load.js";

function Summary({ label, summary }) {
  const { count, peak, total } = summary;
  const counts = row => row.paths+" paths · "+row.points+" points · "+row.lifts+" lifts";
  return <div role="status">
    <strong>{label} × {count}</strong> · {counts(total)}
    <div>Most points · {label === "Outputs" ? "port" : "frame"} {peak.frame} · {counts(peak)}</div>
  </div>;
}

export function SeriesCheck({ request, WorkerClass, evaluate, route, outputs, stopPlaying, disabled }) {
  const job = useRef(null);
  const [state,setState] = useState(null);
  useLayoutEffect(() => {
    setState(null);
    return () => job.current?.stop();
  }, [request]);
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
        worker.postMessage({...request,scan:true});
      } catch (e) { receive({error:e.message}); }
      return;
    }
    const rows = [], indexes = new WeakMap();
    function step() {
      try {
        rows.push(scanFrame(request,rows.length,indexes,evaluate,route));
        if (rows.length === request.ctx.frameCount) receive({summary:seriesLoad(rows)});
        else {
          receive({progress:rows.length});
          timer = setTimeout(step,8);
        }
      } catch (e) { receive({error:"Frame "+(rows.length+1)+" · "+e.message}); }
    }
    timer = setTimeout(step,8);
  }
  const {collected,problem} = React.useMemo(() => {
    if (!outputs) return {};
    try { return {collected:seriesLoad(outputs.map(frameLoad))}; }
    catch (e) { return {problem:e.message}; }
  },[outputs]);
  return <div style={{fontSize:11,lineHeight:1.55,margin:"8px 0",overflowWrap:"anywhere"}}>
    {collected && <><Summary label="Outputs" summary={collected}/>
      <div>Collect Frames pins. Timeline export repeats the selected port.</div></>}
    {problem && <div role="alert">{problem}</div>}
    {state?.progress != null
      ? <button onClick={()=>{job.current?.stop();setState(null);}}>Cancel check · {state.progress}/{request.ctx.frameCount}</button>
      : <button disabled={disabled} onClick={start}>Check all frames</button>}
    {state?.summary && <Summary label="Timeline" summary={state.summary}/>}
    {state?.error && <div role="alert">{state.error}</div>}
    {(collected || state?.summary) && <div>Drawing points before service splits. Lifts between strokes on each sheet{request.byPen ? " per pen pass for timeline export" : ""}.</div>}
  </div>;
}
