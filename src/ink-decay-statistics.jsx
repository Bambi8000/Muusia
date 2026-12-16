import React from "react";

const finite = value => typeof value === "number" && Number.isFinite(value);
const pct = value => finite(value) ? `${(value * 100).toFixed(1)}%` : "—";
const distance = value => finite(value) ? value >= 1000 ? `${(value / 1000).toFixed(2)} m` : `${value.toFixed(1)} mm` : "—";
const duration = value => {
  if (!finite(value)) return "—";
  const seconds = Math.round(value);
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60), remainder = seconds % 60;
  return minutes < 60 ? `${minutes} min ${remainder} s` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
};

const briefDuration = value => {
  if (!finite(value)) return "—";
  const seconds = Math.round(value), minutes = Math.floor(seconds / 60);
  return minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : minutes ? `${minutes}m ${seconds % 60}s` : `${seconds}s`;
};

export default function InkDecayStatistics({ job, T }) {
  const stats = job.stats;
  if (!stats || job.error) return null;
  const optimization = job.optimization || {};
  const baseline = optimization.baseline;
  const reference = baseline?.stats || baseline;
  const time = stats.estimateAvailable ? stats.estimatedTimeSeconds : null;
  const beforeTime = reference?.estimateAvailable ? reference.estimatedTimeSeconds : null;
  const delta = (before, after, format) => !finite(before) || !finite(after) ? "—" : Math.abs(before - after) < 1e-8 ? "0" : `${after < before ? "−" : "+"}${format(Math.abs(after - before))}`;
  const rows = [
    ["Artwork stamps", stats.artworkStamps, reference?.artworkStamps, String],
    ["Purge stamps", stats.purgeStamps, reference?.purgeStamps, String],
    ["Ink reloads", stats.reloads, reference?.reloads, String],
    ["XY travel", stats.travelDistance, reference?.travelDistance, distance],
    ["Time (nominal)", time, beforeTime, briefDuration],
  ];
  const cell = { textAlign: "right", padding: "3px 2px", fontWeight: 400 };
  return <div style={{ marginTop: 9, borderTop: `1px solid ${T.line}`, paddingTop: 8 }}>
    <strong>PRINT STATISTICS</strong>
    <div>Toolpath: {optimization.mode || "Sequential"}</div>
    <div style={{ color: T.accent, fontSize: 13, margin: "3px 0" }}>{duration(time)} · {distance(stats.travelDistance)} XY</div>
    {!stats.estimateAvailable && <div style={{ color: "#f2bf70" }}>Time unavailable: {stats.estimateError || "check movement speeds and contact heights."}</div>}
    <div>Artwork {stats.artworkStamps} · Purge {stats.purgeStamps} · Reloads {stats.reloads}</div>
    <div>Stamp use {pct(stats.inkUtilization)} · Purge area {pct(stats.purgeUtilization)}</div>
    <div style={{ color: T.dim }}>Mean tone error {pct(stats.toneError)} · Maximum {pct(stats.maxToneError)}</div>
    {optimization.requestedMode && optimization.requestedMode !== optimization.mode && <div style={{ color: "#f2bf70" }}>Requested {optimization.requestedMode}; using {optimization.mode}.</div>}
    {(optimization.notes || []).map((note, i) => <p key={i} style={{ color: T.dim, margin: "5px 0" }}>{note}</p>)}
    {job.settings.mode !== "Calibration" && reference && <details style={{ marginTop: 6 }} open>
      <summary style={{ cursor: "pointer" }}>Compare with Sequential</summary>
      <table aria-label="Stamp optimization comparison" style={{ width: "100%", borderCollapse: "collapse", fontSize: 10 }}>
        <thead><tr><th style={{ ...cell, textAlign: "left" }}>Metric</th><th style={cell}>Sequential</th><th style={cell}>Plan</th><th style={cell}>Change</th></tr></thead>
        <tbody>{rows.map(([label, value, before, format]) => <tr key={label}>
          <th style={{ ...cell, textAlign: "left" }}>{label}</th><td style={cell}>{finite(before) ? format(before) : "—"}</td><td style={cell}>{finite(value) ? format(value) : "—"}</td><td style={cell}>{delta(before, value, format)}</td>
        </tr>)}</tbody>
      </table>
      {baseline.feasible === false && <p style={{ color: "#f2bf70", margin: "4px 0" }}>Sequential cannot run with these limits: {baseline.error || "insufficient purge capacity."} Counts show its required operations; distance and time are unavailable.</p>}
      <div style={{ color: T.dim }}>Change = plan minus Sequential. Modes trade travel against ink loading and purge; an increase is shown as +.</div>
    </details>}
    {stats.timeBreakdown && stats.estimateAvailable && <details style={{ marginTop: 6 }}>
      <summary style={{ cursor: "pointer" }}>Time estimate breakdown</summary>
      <div>XY travel {duration(stats.timeBreakdown.travelSeconds)}</div>
      <div>Z movements {duration(stats.timeBreakdown.zSeconds)}</div>
      <div>Contact dwell {duration(stats.timeBreakdown.dwellSeconds)}</div>
      <div>Wait after loading {duration(stats.timeBreakdown.loadWaitSeconds)}</div>
    </details>}
    <div style={{ color: T.dim, fontSize: 10, marginTop: 6 }}>Nominal time uses the planned moves, Z cycles and dwell. Initial travel to the ink station, the initial Z lift, acceleration and controller delays are excluded. Actual printing may take longer.</div>
  </div>;
}
