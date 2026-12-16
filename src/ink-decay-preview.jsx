import React, { useEffect, useMemo, useState } from "react";

const percent = n => `${(100 * n).toFixed(1)}%`;
const finite = (value, fallback) => Number.isFinite(+value) ? +value : fallback;

/* The physical operation sequence is shared by the sidebar and enlarged
   simulator. It must never use polyline routing or treat circles as pen paths. */
export default function InkDecayPreview({ job, machine = {}, ctx = {}, T, mono, maxHeight = 250, showError = true }) {
  const operations = useMemo(() => job?.operations || [], [job]);
  const [cursor, setCursor] = useState(operations.length);
  const [showTravel, setShowTravel] = useState(true);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { setCursor(operations.length); setPlaying(false); }, [operations]);
  useEffect(() => {
    if (!playing) return;
    if (cursor >= operations.length) { setPlaying(false); return; }
    const timer = setTimeout(() => setCursor(value => Math.min(value + 1, operations.length)), 100);
    return () => clearTimeout(timer);
  }, [cursor, operations.length, playing]);

  const position = Math.min(cursor, operations.length);
  const active = position > 0 ? operations[position - 1] : null;
  const curve = job?.curve || [], settings = job?.settings || {};
  const inkStep = active ? active.type === "LOAD_INK" ? 1 : active.inkStep + 1 : null;
  const counts = useMemo(() => {
    const result = { LOAD_INK: 0, STAMP_ARTWORK: 0, STAMP_PURGE: 0 };
    for (let index = 0; index < position; index++) result[operations[index].type]++;
    return result;
  }, [operations, position]);
  const canvasW = Math.max(1, finite(ctx.W, 297)), canvasH = Math.max(1, finite(ctx.H, 210));
  const W = Math.max(1, finite(machine.workW, 0) || canvasW), H = Math.max(1, finite(machine.workH, 0) || canvasH);
  const originX = finite(machine.originX, 0), originY = finite(machine.originY, 0);
  const machinePoint = op => op.space === "machine" ? [op.x, op.y]
    : [originX + op.x, originY + (machine.flipY ? canvasH - op.y : op.y)];
  const trail = operations.slice(Math.max(0, position - 500), position);
  const radius = Math.max(.05, finite(settings.diameter, 6) / 2);
  const jobPoint = op => machinePoint(op).map(n => +n.toFixed(3)).join(",");
  const btn = { background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 4,
    padding: "4px 8px", fontSize: 10, cursor: "pointer", fontFamily: mono };

  return <div style={{ color: T.text, fontSize: 11, lineHeight: 1.5, fontFamily: mono }}>
    {showError && job?.error && <p role="alert" style={{ color: "#f29a82", margin: "4px 0" }}>{job.error}</p>}
    <div style={{ color: T.dim }}>Machine coordinates · latest 500 operations · artwork footprint outlined</div>
    <svg viewBox={`-5 -5 ${W + 10} ${H + 10}`} role="img" aria-label="Machine stamp, ink station and purge operation preview"
      style={{ display: "block", width: "100%", maxHeight, background: "#F6F2E7" }}>
      <rect x="0" y="0" width={W} height={H} fill="none" stroke="#828BA0" strokeWidth=".7" />
      <rect x={originX} y={originY} width={canvasW} height={canvasH} fill="none" stroke="#5B8DEF" strokeWidth=".8" />
      {settings.purgeEnabled && <rect x={settings.purgeX} y={settings.purgeY} width={settings.purgeWidth} height={settings.purgeHeight}
        fill="#e0b34122" stroke="#b48420" strokeWidth=".7" />}
      <circle cx={settings.inkX} cy={settings.inkY} r={radius + 1} fill="#45c4a033" stroke="#258966" strokeWidth=".8" />
      {showTravel && trail.length > 1 && <polyline points={trail.map(jobPoint).join(" ")} fill="none" stroke="#cf776a" strokeWidth=".35" />}
      {trail.filter(op => op.type !== "LOAD_INK").map((op, i) => {
        const [x, y] = machinePoint(op);
        return <circle key={i} cx={x} cy={y} r={radius} fill={op.type === "STAMP_PURGE" ? "#976000" : "black"} opacity={op.density} />;
      })}
      {active && <circle cx={machinePoint(active)[0]} cy={machinePoint(active)[1]} r={radius + 1} fill="none" stroke="#D2483A" strokeWidth="1" />}
    </svg>
    <input aria-label="Stamp operation" type="range" min="0" max={operations.length} step="1" value={position}
      onChange={e => { setPlaying(false); setCursor(+e.target.value); }} style={{ width: "100%", accentColor: T.accent }} />
    <div style={{ display: "flex", gap: 5, alignItems: "center", margin: "3px 0" }}>
      <button style={btn} disabled={!operations.length} onClick={() => {
        if (playing) setPlaying(false);
        else { if (position >= operations.length) setCursor(0); setPlaying(true); }
      }}>{playing ? "Pause" : "Play"}</button>
      <button style={btn} disabled={!operations.length} onClick={() => { setPlaying(false); setCursor(0); }}>Reset</button>
      <span style={{ color: T.dim }}>10 operations / s · preview speed</span>
    </div>
    <div>{position} / {operations.length} · {active?.type || "Not loaded"}</div>
    <div>Next ink step: {inkStep ?? "—"} · estimated next density: {inkStep && curve[inkStep - 1] != null ? percent(curve[inkStep - 1]) : "—"}</div>
    <div>Artwork {counts.STAMP_ARTWORK} · Purge {counts.STAMP_PURGE} · Reloads {counts.LOAD_INK}</div>
    <label><input type="checkbox" checked={showTravel} onChange={e => setShowTravel(e.target.checked)} /> XY travel</label>
    {job?.stats && <div style={{ color: T.dim, marginTop: 6 }}>Purge capacity: {counts.STAMP_PURGE} / {job.stats.purgeCapacity ?? "—"}
      {" · "}Stamp use: {percent(counts.STAMP_ARTWORK / Math.max(1, counts.STAMP_ARTWORK + counts.STAMP_PURGE))}</div>}
  </div>;
}
