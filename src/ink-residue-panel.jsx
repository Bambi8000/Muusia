import React, { useEffect, useMemo, useState } from "react";
import { buildInkResidue, inkResidueJSON, inkResidueSVG } from "./ink-residue.js";

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function InkResiduePanel({ job, T, mono }) {
  const residue = useMemo(() => buildInkResidue(job), [job]);
  const [showOrder, setShowOrder] = useState(false), [error, setError] = useState("");
  const [reveal, setReveal] = useState(residue.stamps.length);
  useEffect(() => { setReveal(residue.stamps.length); setError(""); }, [residue]);
  const count = Math.min(reveal, residue.stamps.length);
  const points = residue.stamps.slice(0, count);
  const btn = { background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 4,
    padding: "5px 8px", fontSize: 10, fontFamily: mono, cursor: "pointer" };
  const exportProof = kind => {
    try {
      download(`ink-residue.${kind === "svg" ? "svg" : "muusia-ink-residue.json"}`,
        kind === "svg" ? inkResidueSVG(job) : inkResidueJSON(job), kind === "svg" ? "image/svg+xml" : "application/json");
      setError("");
    } catch (e) { setError(e.message); }
  };
  return <details open style={{ marginTop: 10, paddingTop: 8, borderTop: `1px solid ${T.line}` }}>
    <summary style={{ cursor: "pointer", fontWeight: 700 }}>INK RESIDUE</summary>
    <p style={{ color: T.dim, margin: "4px 0 7px" }}>The purge impressions form a second artwork. This proof shows the stamps already included in the complete job.</p>
    {residue.error ? <p role="alert" style={{ color: "#f2bf70" }}>{residue.error}</p>
      : residue.empty ? <p style={{ color: T.dim }}>No purge impressions in this plan. Ink Residue is empty.</p>
        : <>
          <div style={{ display: "flex", justifyContent: "center" }}><svg viewBox={`0 0 ${residue.bounds.width} ${residue.bounds.height}`} role="img" aria-label="Ink Residue artwork preview"
            style={{ display: "block", width: "100%", maxWidth: 280 * residue.bounds.width / residue.bounds.height, height: "auto", background: "#fff", border: `1px solid ${T.line}` }}>
            {showOrder && points.length > 1 && <polyline points={points.map(p => `${p.x},${p.y}`).join(" ")} fill="none" stroke={T.accent} strokeWidth=".35" />}
            {points.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.diameter / 2} fill="black" opacity={p.density} />)}
          </svg></div>
          <input type="range" aria-label="Ink Residue reveal" min="0" max={residue.stamps.length} step="1" value={count}
            onChange={e => setReveal(+e.target.value)} style={{ width: "100%", accentColor: T.accent }} />
          <div>{count} / {residue.stamps.length} impressions · {residue.bounds.width} × {residue.bounds.height} mm</div>
          <label style={{ display: "block", margin: "4px 0" }}><input type="checkbox" checked={showOrder} onChange={e => setShowOrder(e.target.checked)} /> Show purge order</label>
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
            <button style={btn} onClick={() => exportProof("svg")}>Download Ink Residue SVG</button>
            <button style={btn} onClick={() => exportProof("json")}>Download operation log</button>
          </div>
          <p style={{ color: T.dim, fontSize: 10, margin: "5px 0" }}>Downloads contain the complete residue. SVG uses local millimetres; the log retains absolute machine positions and the original operation indices. The display overlay is excluded from SVG.</p>
        </>}
    {error && <p role="alert" style={{ color: "#f29a82" }}>{error}</p>}
  </details>;
}
