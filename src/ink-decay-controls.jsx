import React, { useEffect, useMemo, useState } from "react";
import { normalizeInkProfile, parseInkMeasurements, readInkProfile, summarizeInkMeasurements, writeInkProfile } from "./ink-decay-profile.js";
import { inkDecayExportError } from "./ink-decay-export.js";
import InkDecayPreview from "./ink-decay-preview.jsx";
import InkDecayStatistics from "./ink-decay-statistics.jsx";
import InkResiduePanel from "./ink-residue-panel.jsx";

const STORE = "muusia-ink-decay-profiles-v1";
const percent = n => `${(100 * n).toFixed(1)}%`;
const mechanics = ["diameter", "stampZ", "stampDepth", "stampDwell", "inkZ", "inkDepth", "inkDwell", "inkRepetitions", "loadWait", "travelZ", "travelSpeed", "zSpeed", "spacing"];
function download(name, text, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function savedProfiles() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) || "[]");
    return Array.isArray(raw) ? raw.map(p => normalizeInkProfile(p).profile).filter(Boolean) : [];
  } catch { return []; }
}

export default function InkDecayControls({ node, job, ps, onDataChange, onParamsChange, machine, ctx, T, mono }) {
  const storedProfile = node.data?.inkProfile;
  const profile = useMemo(() => normalizeInkProfile(storedProfile).profile, [storedProfile]);
  const [name, setName] = useState(profile?.name || "My stamp calibration");
  const [text, setText] = useState("");
  const [units, setUnits] = useState("Darkness %");
  const [white, setWhite] = useState(255), [black, setBlack] = useState(0);
  const [notes, setNotes] = useState(profile?.metadata?.notes || "");
  const [saved, setSaved] = useState(savedProfiles), [selection, setSelection] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    setName(profile?.name || "My stamp calibration");
    setNotes(profile?.metadata?.notes || "");
    setText((profile?.measurements || (profile?.curve ? [profile.curve] : [])).map(row => row.map(n => +(100 * n).toFixed(3)).join(" ")).join("\n"));
    setUnits("Darkness %");
  }, [profile]);
  const style = { width: "100%", boxSizing: "border-box", background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "5px 6px", fontSize: 11, fontFamily: mono };
  const btn = { background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 4, padding: "5px 7px", fontSize: 10, cursor: "pointer", fontFamily: mono };
  const row = { display: "flex", gap: 5, flexWrap: "wrap", marginTop: 6 };
  const persist = next => {
    try { localStorage.setItem(STORE, JSON.stringify(next)); setSaved(next); setError(""); return true; }
    catch { setError("Browser storage is unavailable. Export the profile file instead."); return false; }
  };
  const apply = p => {
    const result = normalizeInkProfile(p);
    if (result.error) { setError(result.error); return; }
    onDataChange({ inkProfile: result.profile }); onParamsChange({ curveSource: "Calibration LUT" }); setError("");
  };
  const applyMeasurements = () => {
    const result = parseInkMeasurements(text, { percent: units === "Darkness %" });
    let values = result.measurements;
    if (units === "Scanner gray 0–255") {
      if (!(Number.isFinite(+white) && Number.isFinite(+black) && +white > +black && +white <= 255 && +black >= 0)) { setError("White reference must be greater than black reference, both within 0–255."); return; }
      // The shared parser deliberately accepts only normalized densities.
      const raw = text.trim().split(/\r?\n/).filter(s => s.trim()).map(s => s.trim().split(/[\s,;]+/).map(token => /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(token) ? Number(token) : NaN));
      if (text.length > 250000 || !raw.length || raw.some(r => r.length !== raw[0].length || r.some(n => !Number.isFinite(n) || n < 0 || n > 255))) { setError("Enter equal-length rows of scanner gray values from 0 to 255."); return; }
      values = raw.map(r => r.map(n => Math.max(0, Math.min(1, (+white - n) / (+white - +black)))));
    } else if (result.error) { setError(result.error); return; }
    apply({ name, measurements: values, metadata: { notes, settings: Object.fromEntries(mechanics.map(k => [k, job.settings[k]])), ...(units === "Scanner gray 0–255" ? { references: { white: +white, black: +black } } : {}) } });
  };
  const summary = useMemo(() => profile?.measurements ? summarizeInkMeasurements(profile.measurements) : null, [profile]);
  const exportError = useMemo(() => inkDecayExportError(ps, ctx, machine), [ps, ctx, machine]);
  const curve = job?.curve || [], tones = job?.tones || [];
  const mismatch = profile?.metadata?.settings ? mechanics.filter(k => profile.metadata.settings[k] != null && profile.metadata.settings[k] !== job.settings[k]) : [];
  return <div style={{ padding: 12, borderBottom: `1px solid ${T.line}`, color: T.text, fontSize: 11, lineHeight: 1.5 }}>
    <strong>STAMP / INK DECAY</strong>
    <div style={{ color: T.dim }}>{job.settings.curveSource === "Calibration LUT" ? `Measured LUT: ${profile?.name || "missing"}` : "Simulated curve · not physically measured"}</div>
    {job.error && <p role="alert" style={{ color: "#f29a82" }}>{job.error}</p>}
    {exportError && !job.error && <p style={{ color: "#f2bf70" }}>G-code: {exportError}</p>}
    <svg viewBox="0 0 300 90" role="img" aria-label="Ink density by physical stamp index" style={{ width: "100%", marginTop: 6, background: T.panel2 }}>
      <path d="M12 8V75H292" fill="none" stroke={T.dim} />
      <polyline points={curve.map((v, i) => `${12 + i / Math.max(1, curve.length - 1) * 280},${75 - (typeof v === "number" ? v : v.density) * 65}`).join(" ")} stroke={T.accent} fill="none" strokeWidth="2" />
      <text x="13" y="87" fontSize="8" fill={T.dim}>1</text><text x="280" y="87" fontSize="8" fill={T.dim}>{curve.length}</text>
    </svg>
    <div style={{ display: "flex", gap: 2, marginTop: 5 }}>{tones.map((t, i) => <div key={i} title={`Step ${t.inkStep}: ${percent(t.density)}`} style={{ flex: 1, height: 22, background: `rgb(${Math.round(255 * (1 - t.density))},${Math.round(255 * (1 - t.density))},${Math.round(255 * (1 - t.density))})`, border: `1px solid ${T.line}` }} />)}</div>
    <div style={{ color: T.dim }}>{tones.length} selected tones / {curve.length} physical steps · constant {job.settings.diameter} mm diameter</div>
    <InkDecayStatistics job={job} T={T} />
    <InkResiduePanel job={job} T={T} mono={mono} />
    <details style={{ marginTop: 8 }} open>
      <summary style={{ cursor: "pointer" }}>Physical operation preview</summary>
      <InkDecayPreview job={job} machine={machine} ctx={ctx} T={T} mono={mono} showError={false} />
    </details>
    {job.stats?.toneDistribution?.length > 0 && <details style={{ marginTop: 6 }}><summary>Tone distribution · mean error {percent(job.stats.toneError)}</summary>{job.stats.toneDistribution.map(t => <div key={t.inkStep} style={{ display: "flex", gap: 5, alignItems: "center" }}><span style={{ width: 80 }}>#{t.inkStep} {percent(t.density)}</span><span style={{ background: T.accent, height: 5, width: `${Math.max(1, 55 * t.count / Math.max(1, job.stats.artworkStamps))}%` }} /><span>{t.count}</span></div>)}</details>}
    {job.calibration?.labels?.length > 0 && <div style={row}>
      <button style={btn} onClick={() => download("stamp-measurements.csv", "repeat," + Array.from({ length: job.settings.calibrationStamps }, (_, i) => `step_${i + 1}`).join(",") + "\n" + Array.from({ length: job.settings.calibrationRepeats }, (_, i) => `${i + 1},${Array(job.settings.calibrationStamps).fill("").join(",")}`).join("\n"), "text/csv")}>Measurement CSV template</button>
    </div>}
    <details style={{ marginTop: 10 }}>
      <summary style={{ cursor: "pointer" }}>Calibration LUT & profiles</summary>
      <p style={{ color: T.dim }}>Print Calibration mode with fixed ink, stamp and paper. Measure each numbered stamp. Paste one repeat per line, physical stamp indices left to right. Darkness: 0 = paper, 100 = solid black. Rows are averaged without reordering physical steps.</p>
      <label>Profile name<input aria-label="Ink profile name" style={style} value={name} onChange={e => setName(e.target.value)} /></label>
      <label>Stamp / ink / paper / conditions<textarea aria-label="Ink calibration notes" style={{ ...style, height: 55 }} value={notes} onChange={e => setNotes(e.target.value)} /></label>
      <select aria-label="Measurement units" style={style} value={units} onChange={e => setUnits(e.target.value)}><option>Darkness %</option><option>Scanner gray 0–255</option></select>
      {units === "Scanner gray 0–255" && <div style={row}><label>Paper white<input aria-label="White reference" type="number" style={{ ...style, width: 90 }} value={white} onChange={e => setWhite(e.target.value)} /></label><label>Black reference<input aria-label="Black reference" type="number" style={{ ...style, width: 90 }} value={black} onChange={e => setBlack(e.target.value)} /></label></div>}
      <textarea aria-label="Ink density measurements" placeholder={units === "Darkness %" ? "100 83 68 56 46 …\n98 81 70 55 47 …" : "28 58 82 112 …\n30 56 85 110 …"} value={text} onChange={e => setText(e.target.value)} style={{ ...style, minHeight: 95, marginTop: 6 }} />
      <button style={{ ...btn, marginTop: 5 }} onClick={applyMeasurements}>Apply measured values</button>
      {summary && <p>{summary.repeatCount} repeat(s) · {summary.assessed ? `mean SD ${percent(summary.meanStdDev)}, max SD ${percent(summary.maxStdDev)}` : "One repeat: repeatability not assessed."}</p>}
      {summary?.assessed && <div style={{ maxHeight: 120, overflowY: "auto" }}><table style={{ width: "100%", fontSize: 10 }}><thead><tr><th>Step</th><th>Mean</th><th>SD</th><th>Min–max</th></tr></thead><tbody>{summary.spread.map((s, i) => <tr key={i}><td>{i + 1}</td><td>{percent(s.mean)}</td><td>{percent(s.stdDev)}</td><td>{percent(s.min)}–{percent(s.max)}</td></tr>)}</tbody></table></div>}
      {mismatch.length > 0 && <p style={{ color: "#f2bf70" }}>Settings differ from this calibration: {mismatch.join(", ")}. Recalibrate or restore the recorded conditions.</p>}
      <div style={row}>
        <button style={btn} disabled={!profile} onClick={() => { const result = normalizeInkProfile({ ...profile, name, metadata: { ...profile.metadata, notes } }); if (result.error) { setError(result.error); return; } if (persist([...saved.filter(p => p.name !== result.profile.name), result.profile])) { setSelection(result.profile.name); onDataChange({ inkProfile: result.profile }); } }}>Save named profile</button>
        <button style={btn} disabled={!profile} onClick={() => { try { download("calibration.muusia-ink.json", writeInkProfile({ ...profile, name, metadata: { ...profile.metadata, notes } })); setError(""); } catch (e) { setError(e.message); } }}>Export profile</button>
        <label style={btn}>Import profile<input type="file" accept=".json,.muusia-ink.json" style={{ display: "none" }} onChange={async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; if (f.size > 1000000) { setError("Profile file exceeds 1 MB."); return; } try { const r = readInkProfile(await f.text()); if (r.error) setError(r.error); else apply(r.profile); } catch (err) { setError(err.message); } }} /></label>
      </div>
      <div style={row}><select aria-label="Saved ink profile" style={{ ...style, flex: 1, width: 120 }} value={selection} onChange={e => setSelection(e.target.value)}><option value="">Saved profiles…</option>{saved.map(p => <option key={p.name}>{p.name}</option>)}</select><button style={btn} disabled={!selection} onClick={() => { const p = saved.find(p => p.name === selection); if (p) apply(p); }}>Load</button><button style={btn} disabled={!selection} onClick={() => { if (persist(saved.filter(p => p.name !== selection))) setSelection(""); }}>Delete</button></div>
      <p style={{ color: T.dim }}>The active profile and image are included in the saved Muusia project. Named profiles stay in this browser; export a file to transfer them.</p>
      {error && <p role="alert" style={{ color: "#f29a82" }}>{error}</p>}
    </details>
  </div>;
}
