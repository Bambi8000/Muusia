import { studies } from "./defs/node-studies.js";
import { MotionControls, StudyControls } from "./motion-controls.jsx";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { PENS } from "./defs/helpers.js";
import { PaperCheck, Timing } from "./plot-check.jsx";
import { inspectPaper } from "./plot-inspection.js";
import { printMetrics } from "./travel-plan.js";
import { fields, validMeasurement, readMeasurements, writeMeasurements } from "./pen-measurements.js";

const box = { display: "grid", gap: 6, margin: "8px 0", fontSize: 11, lineHeight: 1.45 };
const row = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 5, flexWrap: "wrap" };
const fmt = (v) => Number(v.toFixed(3));
const defaults = Object.fromEntries(fields.map(([key, , , , v]) => [key, v]));

function PenTests({ params, patch, measurements, save }) {
  const [selected, select] = useState(0);
  const idx = Array.isArray(params.tests) ? (params.layer ?? 0) : selected;
  const [values, set] = useState(measurements[idx] || defaults);
  const [note, say] = useState("");
  return (
    <details>
      <summary>
        Pen measurements · {idx} {PENS[idx]?.name}
      </summary>
      <div style={box}>
        {Array.isArray(params.tests) ? (
          <button
            onClick={() =>
              patch({ params: { ...params, tests: ["Fill swatches", "Line spacing", "Registration"] } })
            }
          >
            Compare tone, gap and registration
          </button>
        ) : (
          <select
            value={idx}
            onChange={(e) => {
              select(+e.target.value);
              set(measurements[+e.target.value] || defaults);
              say("");
            }}
          >
            {PENS.map((p, i) => (
              <option key={i} value={i}>
                {i} {p.name}
              </option>
            ))}
          </select>
        )}
        {fields.map(([key, label, min, max]) => (
          <label key={key} style={row}>
            {label}
            <input
              style={{ width: 75 }}
              type="number"
              step=".01"
              min={min}
              max={max}
              value={values[key]}
              onChange={(e) => set({ ...values, [key]: e.target.value === "" ? "" : Number(e.target.value) })}
            />
          </label>
        ))}
        <label style={row}>Measured line width · mm
          <input style={{width:75}} type="number" step=".01" min=".01" max="20"
            value={values.width ?? ""} placeholder="Optional"
            onChange={e=>set({...values,width:e.target.value===""?undefined:Number(e.target.value)})}/>
        </label>
        <button
          disabled={!validMeasurement(values) || (values.width!=null && !(values.width>=.01 && values.width<=20))}
          onClick={() => {
            const next = measurements.slice();
            next[idx] = values;
            save(next);
            say(
              writeMeasurements(next) ? "Saved for this pen slot on this device." : "Saved for this session only.",
            );
          }}
        >
          Save measured values
        </button>
        <span role="status">{note}</span>
        <span>Enter observed offsets. Applying registration subtracts them from new artwork.</span>
      </div>
    </details>
  );
}
function Metrics({ ps, sourcePS, prof, measurements, routeOpt, preserve, order, node, patch, def, ctx, setProf, machineCode, onCorrect }) {
  const [show, set] = useState(false);
  const stats = useMemo(() => {
    if (!show) return null;
    try {
      const job = routeOpt ? order(ps, preserve) : ps;
      const pens=PENS.map((p,i)=>({...p,measurement:measurements[i]}));
      // Corrections are wired to the original node. Measure travel on the actual export.
      const report=inspectPaper(sourcePS,ctx,prof,pens,node.bleedMm);
      if (ps !== sourcePS) {
        const {work,steps,slots,overdraw,truncated}=inspectPaper(ps,ctx,prof,pens,node.bleedMm);
        Object.assign(report,{work,steps,slots,overdraw,truncated});
      }
      return {
        report,rows:printMetrics(job,prof,pens),
        code:machineCode && ps.paths.length && !["stamp","brush"].includes(prof.toolMode) && !ps.thermalText?.length &&
          !ps.paths.some(p=>p.__brushInk || p.__stamp) && report.steps<=250000 ? machineCode(job,ctx,prof) : null,
      };
    } catch (e) {
      return { error: e.message };
    }
  }, [ps, sourcePS, prof, measurements, show, routeOpt, preserve, order,ctx,machineCode,node.bleedMm]);
  const registered = !!node.registration;
  const slots = [...new Set(ps.paths.map((q) => q.layer % PENS.length))];
  const known = Object.fromEntries(slots.filter((i) => measurements[i]).map((i) => [i, measurements[i]]));
  const spacing = def.params.find((p) => ["spacing", "gap", "pitch"].includes(p.key) && /mm/i.test(p.label));
  return (
    <details onToggle={(e) => set(e.currentTarget.open)}>
      <summary>
        Plot check · {slots.length} pen slots {registered ? "· registration applied" : ""}
      </summary>
      {stats?.error && <span role="alert">{stats.error}</span>}
      {stats?.rows && (
        <div style={box}>
          <PaperCheck report={stats.report} clipped={ps !== sourcePS} needle={ps.needleJob} {...{node,patch,onCorrect}}/>
          {stats.rows.map((r) => {
            const idx = r.layer % PENS.length,
              m = known[idx];
            return (
              <div key={r.layer} style={{ borderLeft: "3px solid " + PENS[idx].c, paddingLeft: 7 }}>
                <strong>
                  {idx} {PENS[idx].name} · routed strokes
                </strong>
                <div>
                  {r.lifts} lifts · {r.stops} scheduled stops
                </div>
                <div>
                  Longest {fmt(r.longest)} mm · draw {fmt(r.draw)} mm
                </div>
                <div>Pen-up {fmt(r.travel)} mm</div>
                {routeOpt && !ps.routed && r.lifts > 3000 && <div>Over 3,000 paths · source order kept</div>}
                {m && (
                  <div>
                    {!ps.needleJob && <div>{r.short} routed strokes shorter than minimum gap {r.threshold} mm</div>}
                    Coverage {m.tone}% · offset {m.dx}, {m.dy} mm
                    {spacing && (
                      <button
                        disabled={m.gap < spacing.min || m.gap > spacing.max}
                        onClick={() => patch({ params: { ...node.params, [spacing.key]: m.gap } })}
                      >
                        Set {spacing.label} to {m.gap}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {stats.code ? <Timing key={prof.id} code={stats.code} prof={prof} setProf={setProf}
            job={{slots,node:node.type,id:node.id,port:node.exportPort??0,frame:ctx.frameIdx+1,W:ctx.W,H:ctx.H,routeOpt,preserve}}/> :
            <div>{stats.report.steps>250000 ? "Time check skipped above 250,000 points." : "No local G-code time estimate."}</div>}
          {!ps.needleJob && (registered || Object.keys(known).length > 0) && node.type !== "testcard" && (
            <button onClick={() => patch({ registration: registered ? undefined : known })}>
              {registered ? "Remove registration" : "Apply measured offsets here"}
            </button>
          )}
        </div>
      )}
    </details>
  );
}

function Take({ node, ctx, params, def, patch, output }) {
  const state = useRef(null);
  const [n, set] = useState(0);
  const [message, say] = useState("");
  const key = (params.layout || "Channels") + ":" + def.outs(node).length;
  const current = useRef(null);
  current.current = { key, output, patch };
  const stop = (save) => {
    const take = state.current;
    if (!take) return;
    clearInterval(take.timer);
    state.current = null;
    set(0);
    if (save && take.frames.length)
      current.current.patch({ take: { layout: take.key, frames: take.frames, play: true } });
  };
  useEffect(
    () => () => {
      clearInterval(state.current?.timer);
      state.current = null;
    },
    [],
  );
  const start = () => {
    const take = { key, frames: [] };
    state.current = take;
    say("");
    const sample = () => {
      const v = current.current;
      if (v.key !== key) {
        stop(false);
        say("Channel layout changed. Take discarded.");
        return;
      }
      if (!v.output?.length || !v.output.every(Number.isFinite)) return;
      take.frames.push([...v.output]);
      set(take.frames.length);
      if (take.frames.length >= ctx.frameCount) stop(true);
    };
    take.timer = setInterval(sample, 170);
    sample();
  };
  return (
    <div style={box}>
      <div>
        Dead zone {params.dead}% · {output?.map(fmt).join(" / ")}
      </div>
      {n ? (
        <div style={row}>
          Recording {n}/{ctx.frameCount}
          <button onClick={() => stop(true)}>Finish</button>
          <button onClick={() => stop(false)}>Discard</button>
        </div>
      ) : (
        <button disabled={!!node.take?.play || !output?.length} onClick={start}>
          Record {ctx.frameCount} frames · 170 ms
        </button>
      )}
      {node.take && !n && (
        <div style={row}>
          <label>
            <input
              type="checkbox"
              checked={!!node.take.play}
              onChange={() => patch({ take: { ...node.take, play: !node.take.play } })}
            />{" "}
            Replay · {node.take.frames?.length ?? 0} frames, loop
          </label>
          <button onClick={() => patch({ take: undefined })}>Clear take</button>
        </div>
      )}
      {message}
    </div>
  );
}
function Clock({ def, ctx, params, node, patch }) {
  const count = ctx.frameCount,
    i = ctx.frameIdx;
  const sample = (k) => def.compute([], params, { ...ctx, frameIdx: k }, node);
  const last = sample(count - 1),
    first = sample(0);
  const phase = node.clock?.phase || 0;
  const cycles = node.clock?.cycles || 1;
  const turn = (k) => ((k / count) * cycles + phase / 360) % 1;
  return (
    <div style={box}>
      <div>
        Frame {i + 1} · t {fmt(i / Math.max(1, count - 1))} · phase {fmt(turn(i))}
      </div>
      <svg viewBox="0 0 280 58" role="img" aria-label="Endpoint time and looping phase">
        <path
          d={"M4 51 L" + (4 + (272 * (count - 1)) / count) + " " + (count > 1 ? 5 : 51)}
          fill="none"
          stroke="#75a6fb"
        />
        <polyline
          fill="none"
          stroke="#49c3a5"
          points={Array.from({ length: count + 1 }, (_, k) =>
            [4 + (272 * k) / count, 51 - 46 * turn(k)].join(","),
          ).join(" ")}
        />
        <path d={"M" + (4 + (272 * i) / count) + " 0v55"} stroke="#fff" />
      </svg>
      <div>t (end) {fmt(last[0])} · phase 0 / N−1 / N</div>
      <div>
        {fmt(turn(0))} → {fmt(turn(count - 1))} → {fmt(turn(count))} · wave Δ {fmt(last[2] - first[2])}
      </div>
      {last[6] === 1 && <div role="status">Odd Bang count. Toggle resets at the loop boundary.</div>}
      {[
        ["phase", "Phase °", 0, 359],
        ["cycles", "Cycles", 1, 32],
        ["pulse", "Bang delay", 0, Math.max(0, count - 1)],
      ].map(([key, title, min, max]) => (
        <label key={key} style={row}>
          {title}
          <input
            type="range"
            min={min}
            max={max}
            value={node.clock?.[key] ?? min}
            onChange={(e) => patch({ clock: { ...node.clock, [key]: +e.target.value } })}
          />
          {node.clock?.[key] ?? min}
        </label>
      ))}
    </div>
  );
}
export function AuditControls({ node, params, def, output, ps, sourcePS=ps, ctx, prof, patch, routeOpt, preserve, order, setProf, machineCode, onCorrect }) {
  const [measurements, save] = useState(readMeasurements);
  const img = node.data?.img;
  return (
    <div className="node-tools" style={box}>
      {node.registration && (!ps.paths.length || ps.needleJob || ps.inkDecay || ps.brushInk || ps.receiptText) && (
        <button onClick={() => patch({ registration: undefined })}>Remove registration</button>
      )}
      {studies[node.type] && <StudyControls spec={studies[node.type]} {...{ node, patch }} />}
      {node.type !== "ctrl" && <MotionControls {...{ node, params, def, ctx, patch }} />}
      {img && (
        <div>
          {node.params.file || "Embedded image"} · {img.w} × {img.h} px
        </div>
      )}
      {node.type === "ctrl" && <Take {...{ node, params, def, output, ctx, patch }} />}
      {node.type === "frame" && <Clock {...{ node, params, def, ctx, patch }} />}
      {["testcard", "cmyk_registration"].includes(node.type) && params.mode !== "Thermal receipt" && (
        <PenTests key={params.layer} {...{ params, patch, measurements, save }} />
      )}
      {!!sourcePS.paths.length && !ps.brushInk && !ps.brushInkInvalid && !ps.inkDecay && !ps.inkDecayInvalid && !ps.receiptText && (
        <Metrics {...{ ps, sourcePS, prof, measurements, routeOpt, preserve, order, node, patch, def, ctx, setProf, machineCode, onCorrect }} />
      )}
    </div>
  );
}
