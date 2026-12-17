import { exampleStart, isLesson } from "./example-start.js";
import { ParameterSources } from "./parameter-sources.jsx";
import { parameterSource } from "./parameter-source.js";
import { checkedOutput } from "./export-check.js";
import { runStudy } from "./defs/node-studies.js";
import { motionValue } from "./defs/motion.js";
import { MachineChecks } from "./plot-check.jsx";
import { AuditControls } from "./audit-controls.jsx";
import { registerPaths } from "./pen-measurements.js";
import { stageParameter, openStudioRecipe } from "./defs/type-studio.js";
import { readReplay, replaySettings, sealBatch } from "./series-manifest.js";
import { SeriesCheck } from "./series-check.jsx";
import { planStops, orderPaths, routeNotice } from "./travel-plan.js";
import React, { useState, useRef, useMemo, useEffect } from "react";
import { useEvaluation } from "./use-evaluation.js";
import TileEditor from "./tile-editor.jsx";
import DrawnPathEditor from "./drawn-path-editor.jsx";
import PatternTileEditor from "./pattern-tile-editor.jsx";
import { isParameterActive, parameterPresentation } from "./defs/parameter-visibility.js";
import { DEFS_NODES } from "./defs/index.js";
import { EXAMPLES } from "./examples.js";
import { CATALOG } from "./defs/catalog.js";
const CATALOG_TAGS = Object.entries(
  Object.values(CATALOG).reduce((m, e) => { for (const t of e.tags || []) m[t] = (m[t] || 0) + 1; return m; }, {})
).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
import { PENS_DEFAULT, PENS, savePens, resetPens, mulberry32, hash2, noise2, EMPTY, pathLength, resample, applyStyle, Pin, parseSVG, signedArea, SFONT, fontStrokes, isStyle } from "./defs/helpers.js";
import DroPanel from "./dro.jsx";
import InkDecayControls from "./ink-decay-controls.jsx";
import BrushInkControls from "./brush-ink-controls.jsx";
import BrushInkPreview, { BrushStroke } from "./brush-ink-preview.jsx";
import { brushInkGcode, brushInkSVG } from "./brush-ink-export.js";
import { hasBrushPlan, withBrushPlanGuard } from "./brush-ink-guard.js";
import InkDecayPreview from "./ink-decay-preview.jsx";
import { inkDecayGcode } from "./ink-decay-export.js";
import LiveInput from "./live-input.jsx";
import { makeAnalyzeButton, intakeImage } from "./analyze.js";
import CatalogBrowser from "./catalog-browser.jsx";
import { compareNodeRecency, nodeRecencyLabel } from "./node-recency.js";
import NodeInspector from "./node-inspector.jsx";
import StackView from "./stack-view.jsx";
import SurfaceComposer from "./surface-composer.jsx";
import { generateComposition } from "./surface-layouts.js";
import { createSurfaceSession, readSurfaceSession, readSurfaceLayouts, surfaceGraphLevel } from "./surface-session.js";
import { splitFramePens, penFrameName, finishPenPasses } from "./frame-export.js";
import { clipToCanvas, cropTestPiece, testCropRect, DEFAULT_TEST_MARGIN } from "./preview-crop.js";
import PreviewCropControls from "./preview-crop-controls.jsx";
import { directionPassFiles } from "./direction-pass-export.js";
import DirectionPassControls from "./direction-pass-controls.jsx";
import MuusiaGuide from "./muusia-guide.jsx";
import { joinReceiptFrames } from "./receipt-animation.js";
import { asciiReceipt, asciiLayers, encodeAsciiReceipt, RECEIPT_FONTS } from "./receipt-ascii.js";
import { renderReceipt, renderAnimationReceipt, sendReceipt, nativeFontTests, nativeFontTest, nativeFontBinary, sendNativeFontTest, nativePageCatalog, nativePageGlyphs, previewNativeComposition, nativeCompositionBinary, sendNativeComposition, RECEIPT_MAX_HEIGHT_DOTS, RECEIPT_DOTS_PER_MM } from "./thermal-print.js";
import { DEFAULT_STAMP_MACHINE, DEFAULT_NEEDLE_MACHINE, needleExportError, upgradeNeedleProfile, DEFAULT_MACHINE, DEFAULT_MACHINE_B, DEFAULT_MACHINE_C, DEFAULT_SVG_MACHINE, MACHINE_FILE_VERSION, MACHINE_MIN_APP, SVG_WORKFLOW_HELP, isGcodeWorkflow, gcodeRefusal, normalizeMachine, normalizeMachines, readMachineFile, writeMachineFile, convertWorkflow, machineCtx, nextId, assignIds } from "./machine.js";
const AnalyzeButton = makeAnalyzeButton(React);

/* ============================================================
   MUUSIA v2.20
   - Nodejen minimointi (esikatselu/parametrit piiloon)
   - Param-portit samoilla riveillä kuin faderit (mitatut ankkurit)
   - Esc / nappi: tyhjennä monivalinta
   - Johdon irrotus: tartu sisääntuloporttiin (raahaa pois = poista)
   - Grid: viivojen määrät suoraan
   - Pensselin pyöritys: koneprofiilissa (MANUAL_STEPPER suunnasta)
   - Kasto: huoltopiste canvasin ulkopuolella, matkaväli-laukaisu
   ============================================================ */

/* ---------- Design tokens ---------- */
const T = {
  bg: "#171A20", panel: "#1E222B", panel2: "#232834", line: "#2C3240",
  text: "#CBD1DE", dim: "#828BA0", accent: "#5B8DEF",
  paper: "#F6F2E7", paperLine: "#E4DECE", group: "#E0B341",
  value: "#45C4A0", style: "#B07CE8", terra: "#D98A5B",
};

const mono = "'IBM Plex Mono','SFMono-Regular',Consolas,monospace";
const disp = "'Space Grotesk','Segoe UI',sans-serif";

const TYPE_COLOR = { paths: T.accent, value: T.value, style: T.style, mesh: T.terra };

/* ---------- RNG + noise ---------- */

/* ---------- Path helpers ---------- */
function totalStats(ps) {
  let n = 0, pts = 0, L = 0;
  for (const p of ps.paths) { n++; pts += p.pts.length; L += pathLength(p.pts, p.closed); }
  return { n, pts, L };
}
/* ---------- Tyyli ---------- */
const SOLID_STYLE = { kind: "style", mode: "Solid" };

/* ============================================================
   NODE-REKISTERI
   ============================================================ */
const GEN_GROUPS = {
  geometric:  "Geometric",
  organic:    "Organic & Flow",
  machines:   "Drawing Machines",
  nature:     "Nature",
  creatures:  "Creatures",
  space:      "Space",
  scientific: "Scientific",
  structural: "Structural",
  textimg:    "Text & Image",
};
const MOD_GROUPS = {
  transform: "Transform",
  deform:    "Deform",
  pathops:   "Path Ops",
  cutsplit:  "Cut & Split",
  fillstyle: "Fill & Style",
  penout:    "Pen & Output",
};
const CATS = {
  gen: { label: "Generators", color: "#5B8DEF" },
  mod: { label: "Modifiers", color: "#D2A21E" },
  dec: { label: "Decorators", color: "#4FBF8B" },
  duo: { label: "Combiners", color: "#C25CB0" },
  math: { label: "Math", color: "#45C4A0" },
  route: { label: "Routing", color: "#8B93A5" },
};

/* reitin optimointi: nearest-neighbor, valinnainen suunnan sailytys */
function routeOptimize(ps, preserve) {
  if (ps.brushInk || ps.brushInkInvalid || ps.paths.some(p => p.__brushInk)) return ps;
  if (ps.inkDecay || ps.inkDecayInvalid || ps.paths.some(p => p.__stamp)) return ps;
  if (ps.routed || ps.needleJob || ps.paths.some(pa => pa.__stop || pa.__locked)) return ps;
  return { ...ps, paths:orderPaths(ps.paths, { bypen:true, reverse:!preserve, rotate:false }) };
}


/* yksiviivafontin renderointi: palauttaa vedot origossa (y 0..10 -ruudukko skaalattuna) */

const DEFS = {
  ...DEFS_NODES,
  group: {
    name: "Group", cat: "duo", hidden: true,
    ins: (node) => (node && node.data ? node.data.bindings.map((b, i) => Pin(bindingType(node, b), "In " + (i + 1))) : []),
    outs: node => groupPins(node),
    params: [],
    compute() { return EMPTY; },
  

  },
































































































  reititys: {
    name: "Route", cat: "route", hidden: true, ins: [Pin("paths")], outs: [Pin("paths")],
    params: [{ key: "preserve", label: "Preserve direction", type: "check", def: true }],
    compute(ins, p, ctx) {
      const src = ins[0] || EMPTY;
      if (src.routed) ctx.report?.("Already routed. Preserving the existing path order.");
      const out = routeOptimize(src, p.preserve);
      return out === src ? src : { ...out, routed:true };
    },
  },

};

/* ============================================================
   CUSTOM NODE PLUGINS — maaritelmat ladataan ajonaikaisesti
   Katso MUUSIA-NODE-API.md
   ============================================================ */
const NODE_HELPERS = { noise2, mulberry32, hash2, resample, pathLength, applyStyle, isStyle, signedArea, EMPTY, PENS, Pin, SFONT, fontStrokes, parseSVG };
let BUILTIN_KEYS = null;
function evaluateNodeDef(code) {
  if (!BUILTIN_KEYS) BUILTIN_KEYS = new Set(Object.keys(DEFS).filter((k) => !DEFS[k].custom));
  const names = Object.keys(NODE_HELPERS);
  const fn = new Function(...names, `"use strict"; return (${code});`);
  const def = fn(...names.map((n) => NODE_HELPERS[n]));
  if (!def || typeof def !== "object") throw new Error("definition must evaluate to an object");
  if (!def.key || typeof def.key !== "string" || !/^[a-z][a-z0-9_]*$/.test(def.key)) throw new Error("missing/invalid 'key' (lowercase identifier)");
  if (BUILTIN_KEYS.has(def.key) ) throw new Error(`key '${def.key}' collides with a built-in node`);
  if (!def.name) throw new Error("missing 'name'");
  if (typeof def.compute !== "function") throw new Error("missing 'compute' function");
  if (!Array.isArray(def.params)) def.params = [];
  if (!Array.isArray(def.ins) && typeof def.ins !== "function") def.ins = [];
  if (!Array.isArray(def.outs) && typeof def.outs !== "function") def.outs = [Pin("paths")];
  if (!["gen", "mod", "dec", "duo", "math", "route"].includes(def.cat)) def.cat = "gen";
  def.custom = true;
  return def;
}

function bindingType(gnode, b) {
  const inner = gnode.data.nodes.find((n) => n.id === b.nodeId);
  if (!inner) return "paths";
  const pins = defIns(inner);
  return (pins[b.port] && pins[b.port].type) || "value";
}
function defIns(node) {
  const def = DEFS[node.type];
  if (!def) return [];
  if (node.type==="type_studio" && node.studioStage) return [def.ins[0],{type:"paths",label:node.studioStage==="Placement"?"Treatment":"Letters / motif"}];
  return typeof def.ins === "function" ? def.ins(node) : def.ins || [];
}
function defOuts(node) {
  const def = DEFS[node.type];
  if (!def) return [];
  return typeof def.outs === "function" ? def.outs(node) : def.outs || [];
}
function groupPorts(level) {
  return level?.outputs?.length ? level.outputs : [{ id:level?.outputId, port:level?.outputPort ?? 0 }];
}
function groupPins(node) {
  return groupPorts(node?.data).map(({id, port, name}, i) => {
    const n = node?.data?.nodes.find(n => n.id === id);
    const pin = n && defOuts(n)[port];
    return { type:pin?.type || "paths", label:name || pin?.label || "Out " + (i+1) };
  });
}
function numericParams(node) {
  const def = DEFS[node.type];
  if (!def) return [];
  return def.params.flatMap((p) => p.type === "multi"
    ? p.options.map((option, i) => ({ ...p, key: `${p.key}[${i}]`, label: `${p.label} · ${option}`, type: "check", def: (p.def || []).includes(option), multiKey: p.key, multiOption: option, multiDefault: p.def }))
    : p.type === "slider" || p.type === "number" || p.type === "seed" || p.type === "check" ? [p] : []);
}

/* ============================================================
   SUORITUS
   ============================================================ */
function defaultFor(type) {
  if (type === "value") return 0;
  if (type === "style") return SOLID_STYLE;
  if (type === "mesh") return null;
  return EMPTY;
}
// A request owns the index. Frame fan-out reuses wiring, never computed values.
function indexLevel(level, indexes) {
  if (!indexes.has(level)) {
    const incoming = new Map(level.edges.map(e => [e.to + "|" + e.toPort, e]));
    const bindings = new Map((level.bindings || []).map((b, i) => [b.nodeId + "|" + b.port, i]));
    const byId = Object.fromEntries(level.nodes.map(n => [n.id, n]));
    indexes.set(level, { incoming, bindings, byId });
  }
  return indexes.get(level);
}
function evaluateAt(root, stack, ctx, targets, indexes = new WeakMap()) {
  let level = root, bound;
  for (const gid of stack) {
    const { incoming, byId } = indexLevel(level, indexes);
    const group = byId[gid];
    if (!group?.data) throw new Error("Missing group #" + gid);
    const edges = group.data.bindings.map((_, k) => incoming.get(gid + "|" + k));
    const r = evalLevel(level, ctx, bound, edges.filter(Boolean).map(e => e.from), indexes);
    bound = edges.map(e => e && (r.errors[e.from] ? {boundError:r.errors[e.from]} : r.out[e.from]?.[e.fromPort ?? 0]));
    level = group.data;
  }
  return evalLevel(level, ctx, bound, targets, indexes);
}
function evalLevel(level, ctx, boundIns, targetId, indexes = new WeakMap()) {
  const issues = {}, errors = {}, ghosts = {}, work = {}, origins = {};
  const { incoming, bindings, byId } = indexLevel(level, indexes);
  const cache = {}, visiting = new Set(), pvals = {};
  function outsOf(id) {
    if (cache[id]) return cache[id];
    const node = byId[id];
    if (!node) { errors[id] = "Missing node #" + id + " · frame " + ((ctx.frameIdx || 0)+1); return [EMPTY]; }
    const outSpec = defOuts(node);
    const def = DEFS[node.type];
    const fail = message => {
      errors[id] ??= (def?.name || node.type) + " #" + id + " · frame " + ((ctx.frameIdx || 0) + 1) + " · " + message;
    };
    const report = message => {
      const messages = issues[id] ??= [];
      if (messages.length < 24 && !messages.includes(message)) messages.push(message);
    };
    const workStatus = entry => {
      const list = work[id] ??= [];
      if (list.length < 24 && !list.some(v=>v.message===entry.message)) list.push(entry);
      report(entry.message);
    };
    const inherit = entries => {
      for (const entry of entries || []) if (entry.state!=="empty") workStatus(entry);
    };
    const local = { ...ctx, report, workStatus, guide: pts => { if ((ghosts[id]?.length || 0) < 500) (ghosts[id] ??= []).push({ pts }); } };
    if (visiting.has(id)) {
      fail("Cycle in graph");
      return outSpec.map(o => defaultFor(o.type));
    }
    const source = edge => {
      const result = outsOf(edge.from);
      inherit(work[edge.from]);
      if (errors[edge.from]) { errors[id] ??= errors[edge.from]; return undefined; }
      if (!byId[edge.from] || !Number.isInteger(edge.fromPort ?? 0) || edge.fromPort < 0 || (edge.fromPort || 0) >= result.length) fail("Missing source port");
      return result[edge.fromPort || 0];
    };
    visiting.add(id);
    const origin = (key,source) => ((origins[id] ??= {})[key] = {source});
    const merged = Object.fromEntries((def?.params || []).map(pd=>[pd.key,pd.def]));
    Object.assign(merged, node.params);
    if (node.motion && def) {
      const v=motionValue(def,node.motion,ctx);
      if (v==null) report("Missing keyframe control. Select an animated parameter.");
      else { merged[node.motion.key]=v; origin(node.motion.key,"Keyframe"); }
    }
    for (const np of numericParams(node)) {
      const key = id + "|p:" + np.key;
      const e = incoming.get(key);
      const bound = bindings.get(key);
      const structural = np.key === "count" && (typeof def.ins === "function" || typeof def.outs === "function");
      if (structural && (e || bound != null)) {
        report("Port count is fixed. Disconnect the old count wire to edit it.");
        continue;
      }
      const v = e ? source(e) : boundIns?.[bound];
      if (typeof v === "number" && !Number.isFinite(v)) fail(np.label + " received a non-finite value");
      if (v?.boundError) errors[id] ??= v.boundError;
      if (typeof v === "number" && isFinite(v)) {
        const sourceName = e ? "Wire #"+e.from+" · port "+((e.fromPort ?? 0)+1) : "Group input "+(bound+1);
        origin(np.multiKey || np.key,sourceName+(np.multiKey ? " · "+np.multiOption : "")+
          (origins[id]?.[np.key]?.source==="Keyframe" ? " · overrides keyframe" : ""));
        if (np.multiKey) {
          const selected = Array.isArray(merged[np.multiKey]) ? merged[np.multiKey] : np.multiDefault || [];
          merged[np.multiKey] = v >= 0.5 ? selected.includes(np.multiOption) ? [...selected] : [...selected, np.multiOption] : selected.filter((option) => option !== np.multiOption);
        } else merged[np.key] = np.type === "check" ? v >= 0.5 : v;
      }
    }
    // Range extensions are saved explicitly. A wire must not turn a positive step into zero.
    for (const pd of def?.params || []) {
      if (!["slider","number"].includes(pd.type)) continue;
      if (merged[pd.key] == null) {
        if (pd.def != null) { fail(pd.label + " has no value"); merged[pd.key] = pd.def; }
        continue;
      }
      const value = merged[pd.key];
      if (!Number.isFinite(value)) { fail(pd.label + " is not finite"); merged[pd.key] = pd.def; continue; }
      if (node.type === "needlepunch" && pd.key === "depth" && (value > pd.max || value < pd.min))
        fail("Needle depth must be " + pd.min + "–" + pd.max + " mm.");
      if (node.type === "needletest" && pd.key === "maxDepth" && (value > pd.max || value < pd.min))
        fail("Needle test depth must be " + pd.min + "–" + pd.max + " mm.");
      // Rotation controls have a finite slider range, but a timeline can
      // pass the end of a full turn without holding its last visible value.
      if (pd.continuousAngle) continue;
      const limit = node.pmax?.[pd.key];
      const portCount = pd.key === "count" && (typeof def.ins === "function" || typeof def.outs === "function");
      const max = !portCount && Number.isFinite(limit) ? Math.max(pd.max ?? limit, limit) : pd.max;
      const next = Math.min(max ?? Infinity, Math.max(pd.min ?? -Infinity, portCount ? Math.round(value) : value));
      if (next !== value) {
        const entry = origins[id]?.[pd.key] || origin(pd.key,"Manual");
        entry.corrected = true;
        entry.requested = value;
        merged[pd.key] = next;
        report(pd.label + " · " + value + " → " + next);
      }
    }
    pvals[id] = merged;
    const pins = defIns(node);
    const ins = pins.map((pin, port) => {
      const e = incoming.get(id + "|" + port);
      if (e && port === 0 && !ctx._ff && def?.frameFan && (def.frameFan === true || def.frameFan(node, merged))) return undefined;
      if (e) return source(e);
      const bi = bindings.get(id + "|" + port);
      if (boundIns?.[bi]?.boundError) errors[id] ??= boundIns[bi].boundError;
      if (bi != null && boundIns) return boundIns[bi];
      return undefined;
    });
    visiting.delete(id);
    // Only the preview worker supplies a cross-request cache. Always resolve
    // input ports and upstream errors before consulting it.
    const reuse = !errors[id] && indexes.lookup?.(level,node,ctx,merged,ins,[issues[id],work[id]]);
    if (reuse?.result) {
      const hit = reuse.result;
      if (hit.issues) issues[id] = hit.issues;
      if (hit.ghosts) ghosts[id] = hit.ghosts;
      if (hit.work) work[id] = hit.work;
      return cache[id] = hit.outs;
    }
    const stampSources = [...ins];
    let outs;
    try {
      if (errors[id]) throw new Error(errors[id]);
      if (!def) throw new Error("Missing node definition");
      if (node.type !== "group" && node.type !== "merge" && ins.some(v => v?.receiptText))
        throw new Error("Native receipt text cannot be used as paths. Select vector output first.");
      if (!["group","merge","thermal_text"].includes(node.type) && ins.some(v => v?.thermalText?.length))
        throw new Error("Place Thermal Text after the geometry edits.");
      if (node.type !== "group" && ins.some(v => v?.needleJob))
        throw new Error("Needle operations must be last. Edit the source paths instead.");
      if (ctx._ff && def?.frameFan && (def.frameFan === true || def.frameFan(node, merged)))
        throw new Error("Nested frame collection is not supported.");
      if (node.type === "group") {
        const ports = groupPorts(node.data);
        const inner = evalLevel(node.data, ctx, ins, ports.map(p => p.id), indexes);
        outs = ports.map(({id: sourceId, port}) => {
          if (inner.errors[sourceId]) throw new Error(inner.errors[sourceId]);
          inherit(inner.work[sourceId]);
          const values = inner.out[sourceId];
          if (!Number.isInteger(port) || !values || port < 0 || port >= values.length) throw new Error("Missing group output");
          if (inner.ghosts[sourceId]) ghosts[id] = inner.ghosts[sourceId];
          return values[port];
        });
        for (const messages of Object.values(inner.issues)) for (const message of messages) report(message);
      } else if (DEFS[node.type] && DEFS[node.type].frameFan && !ctx._ff) {
        /* frameFan seam v2: re-evaluate the level once per animation frame
           and collect this node's input across the runs. frameFan: true
           fans the frames out as the node's own outputs (Collect Frames);
           frameFan as a function (node, params) => N hands the N collected
           frames to compute as the ins array (Frame Grid Animate) —
           returning 0 opts out for the current parameter state. */
        const ff = DEFS[node.type].frameFan;
        const nF = typeof ff === "function"
          ? Math.max(0, Math.min(64, Math.round(ff(node, merged) || 0)))
          : outSpec.length;
        if (!nF) {
          const r = node.study?.enabled ? runStudy(def,ins,merged,local,node) : def.compute(ins, merged, local, node);
          outs = outSpec.length > 1 ? (Array.isArray(r) ? r : [r]) : [r];
        } else {
          const eF = incoming.get(id + "|0");
          const frames = Array(nF).fill(EMPTY);
          const cells = node.type === "frame_grid" ? Math.max(1, def._layout(merged, ctx).cells.length) : nF;
          const pages = Math.ceil(nF / cells);
          const page = Math.min(pages - 1, ctx.frameIdx || 0);
          const begin = page * cells, end = Math.min(nF, begin + cells);
          report("Sheet " + (page + 1) + "/" + pages + " · frames " + (begin + 1) + "–" + end + "/" + nF +
            (end-begin<cells ? " · " + (cells-end+begin) + " empty cells" : ""));
          const frozen = boundIns?.map((v,i)=>v!=null ? i+1 : null).filter(Boolean);
          if (frozen?.length) report("Frozen at outer frame · group inputs " + frozen.join(", "));
          for (let f = begin; f < end; f++) {
            if (!eF) { frames[f] = ins[0] || EMPTY; continue; }
            const sub = evalLevel(level, { ...ctx, frameIdx: f, frameCount: nF, _ff: true }, boundIns, eF.from, indexes);
            if (sub.errors[eF.from]) throw new Error(sub.errors[eF.from]);
            inherit(sub.work[eF.from]?.map(entry=>({...entry,message:"Frame "+(f+1)+" · "+entry.message})));
            for (const list of Object.values(sub.issues)) for (const message of list)
              if (/limit|budget|exceed|fit ·|→/.test(message) && (issues[id]?.length || 0)<12) report("Frame "+(f+1)+" · "+message);
            const v = sub.out[eF.from]?.[eF.fromPort || 0];
            stampSources.push(v);
            if (v?.needleJob || v?.receiptText || v?.thermalText?.length || v?.brushInk || v?.brushInkInvalid)
              throw new Error("Collect paths before converting to tool operations.");
            frames[f] = v?.paths ? v : EMPTY;
          }
          if (typeof ff === "function") {
            const r = DEFS[node.type].compute(frames, merged, local, node);
            outs = outSpec.length > 1 ? (Array.isArray(r) ? r : [r]) : [r];
          } else {
            outs = frames;
          }
        }
      } else {
        const r = node.study?.enabled ? runStudy(def,ins,merged,local,node) : def.compute(ins, merged, local, node);
        outs = outSpec.length > 1 ? (Array.isArray(r) ? r : [r]) : [r];
      }
      if (node.registration && (["needlepunch","needletest","brushink","inkdecay"].includes(node.type) ||
          outs.some(v=>v?.needleJob || v?.inkDecay || v?.brushInk || v?.receiptText || v?.thermalText?.length))) throw Error("Register artwork before creating tool operations.");
      if (node.registration) outs=outs.map(v=>registerPaths(v,node.registration,PENS.length));
      if (outs.length !== outSpec.length) throw new Error("Output count does not match ports.");
      for (let i = 0; i < outs.length; i++) {
        const v = outs[i];
        if (outSpec[i].type === "value" && !Number.isFinite(v)) throw new Error("Non-finite numeric output.");
        if (v?.limitError) throw new Error(v.limitError);
        if (!v?.paths) continue;
        if (v.paths.some(pa => !Number.isInteger(pa.layer) || pa.layer < 0 ||
            pa.pts.some(pt => !Number.isFinite(pt[0]) || !Number.isFinite(pt[1]) || (pt[2] != null && !Number.isFinite(pt[2])))))
          throw new Error("Invalid point or pen in output.");
        if (node.type === "brush_z" && merged.ghost) {
          ghosts[id] = v.paths.filter(pa => pa.__ghost);
          outs[i] = { ...v, paths: v.paths.filter(pa => !pa.__ghost) };
        }
        if (node.type === "needlepunch" || node.type === "needletest")
          outs[i] = { ...v, needleJob: true };
      }
      const sourcePaths = ins.filter(v => v?.paths?.length);
      const allDepth = sourcePaths.length && sourcePaths.every(v => v.paths.every(pa => pa.pts.every(pt=>pt[2]!=null)));
      const hasDepth = v => v.paths.some(pa => pa.pts.some(pt=>pt[2]!=null));
      const carriesDepth = sourcePaths.some(hasDepth);
      const carriesService = sourcePaths.some(v=>v.paths.some(pa=>pa.__service));
      const geometry = outs.filter(v=>v?.paths?.length);
      // A partition may put the plain and depth-bearing paths on different ports.
      // The brush guard already marks edited physical plans invalid. Preserve
      // that marker through downstream nodes so every export route refuses it.
      if (geometry.length && !geometry.every(v => v.brushInkInvalid) && carriesDepth && (!geometry.some(hasDepth) ||
          geometry.some(v=>v.paths.some(pa=>
            (allDepth || pa.pts.some(pt=>pt[2]!=null)) && pa.pts.some(pt=>pt[2]==null)))))
        throw new Error("Depth lost. Move this operation before Brush Z.");
      // Independent Merge branches can deliberately have different schedules.
      // A fully scheduled input must never silently become partly scheduled.
      if (geometry.length && carriesService && (!geometry.some(v=>v.paths.some(pa=>pa.__service)) ||
          (sourcePaths.every(v=>v.paths.every(pa=>pa.__service)) &&
           geometry.some(v=>v.paths.some(pa=>!pa.__service)))))
        throw new Error("Service schedule lost. Place Travel Stop after this operation.");
    } catch (err) {
      fail(err.message || String(err));
      outs = outSpec.map((o) => defaultFor(o.type));
    }
    // A failed frame must stay failed even if a study replaced its empty output.
    const incomplete = work[id]?.find(v=>v.state==="incomplete");
    if (incomplete && !errors[id]) {
      fail(incomplete.message);
      outs = outSpec.map(o=>defaultFor(o.type));
    }
    // A physical sequence cannot survive arbitrary geometry edits or merging.
    const stampInputs = stampSources.filter(v => v?.inkDecay || v?.inkDecayInvalid);
    if (stampInputs.length && node.type !== "inkdecay" && outs.some(v=>v?.paths && !stampInputs.includes(v))) {
      report("Stamp sequence changed by " + def.name + ". Rebuild the stamp plan after this operation.");
      outs = outs.map(v =>
        v?.paths && !stampInputs.includes(v) ? { ...v, inkDecay: undefined, inkDecayInvalid: true } : v);
    }
    // Generators bound their own work. Combining existing path sets must retain
    // every input: a prefix point cap here erased later pens and Merge branches.
    if (!errors[id]) reuse?.save?.({ outs, issues:issues[id], ghosts:ghosts[id], work:work[id] });
    cache[id] = outs;
    return outs;
  }
  const out = {};
  if (targetId != null) for (const id of Array.isArray(targetId) ? targetId : [targetId]) out[id] = outsOf(id);
  else for (const n of level.nodes) out[n.id] = outsOf(n.id);
  return { out:Array.isArray(targetId)?{...cache,...out}:out, pvals, errors, issues, ghosts, work, origins };
}

/* ============================================================
   G-CODE — raaka, suunta-tietoinen, pyöritys + kasto
   ============================================================ */
/* Node help texts — generated from MUUSIA-NODES.md. Custom imported nodes
   can override with a def-level desc field. */
const NODE_HELP = {
  aaltoilu: "sinusoidal displacement along/across paths.",
  adsr: "a multi-segment envelope for t: attack, decay, sustain level and release as fractions of the loop. Starts and ends at zero, ideal for animations that appear, hold, and fade.",
  align: "snaps the content bounding box left/centre/right and top/middle/bottom within margins.",
  array: "grid/linear repetition of the input with per-copy deltas.",
  arvo: "A constant number you can wire into any numeric parameter (green ports). Useful for driving several parameters from one place, or as a labelled control for a patch.",
  asteroids: "vector-game asteroids: irregular polygons with in/out spikes (the classic silhouette), plus an optional player ship (triangle) and stray bullets. Jaggedness and vertex count shape the rocks.",
  attractor: "Clifford / De Jong maps or a Lorenz x-z projection iterated thousands of times, fitted to the sheet. Polyline mode gives one chaotic thread, Dashes the classic attractor dust (capped for the pen).",
  barcode: "vertical bars of varying width filled with boustrophedon strokes; a stark rhythm generator (feed it to Stretch).",
  bitcrush: "sample-rate and bit-depth reduction: coarse resampling makes paths angular, grid quantization snaps coordinates. Consecutive duplicate points are removed.",
  cables: "tangled wires: inertia-driven noise walks with soft edge steering. *Edges* layout (cables enter and leave) or *Pile*; optional pen per cable.",
  cagewarp: "a seeded 2-6-cell FFD lattice bends everything smoothly; Pin edges keeps the canvas border still. Output clamped to the sheet.",
  carve: "parametric window t0..t1 of every path by arc length, with interpolated cut points. Wire Frame t into End t for a write-on animation; Invert keeps the complement, wrapping correctly on closed paths.",
  caustics: "top-down shallow-water light caustics: the surface is a sum of crossing noise wave trains, brightness is its curvature (Laplacian), and the bright focus ridges are traced as marching-squares iso-contours stitched into flowing threads. Focus gain, brightness threshold, contour bands, ripple scale, depth stretch, minimum line length.",
  cellular_mosaic: "assigns points to lattice cells, splits paths at cell borders and displaces each fragment by its cell's seeded offset; optional sub-lattice quantize snap for a crystalline look. Duplicate points cleaned.",
  chop: "cuts paths into arc-length pieces (length \u00b1 variation, optional physical gap) and deals the pieces across 1\u20136 pens, cycling or randomly. Multi-colour within a single stroke.",
  circpack: "non-overlapping circles grown by rejection sampling; size range and optional noise-weighted density.",
  clouds: "realistic clouds by type (not cartoon lobes): outlines are noise-modulated so edges are billowy but not jagged. *Cumulus* (puffy, flat-based), *Stratus* (low layered fog band with internal striations), *Cirrus* (thin feathery spine + fallstreak wisps, no solid outline), *Cumulonimbus* (towering storm body + spreading anvil + rain streaks), *Altocumulus* (\"sheep\" \u2014 a regular patch field). Shading a",
  coil: "replaces the line with a trochoid: overlapping loops when pitch < 2\u03c0r (cursive eee / phone cord), stretched waves otherwise; constant loop density thanks to arc-length sampling.",
  concrete: "text as image, using the built-in single-stroke font. Layouts: *Fill region* (repeating text rows clipped glyph-by-glyph to any closed shape wired into the Region input \u2014 a poem in the shape of anything), *Spiral* (text winds inward along an Archimedean spiral, letters rotated to the tangent), *Wave* (undulating baselines, letters lean with the slope), *Scatter words* (seeded dada scatter with siz",
  conway: "Game of Life replayed deterministically from a seeded board for N generations per compute; wire a value into Generations to animate growth. Live cells drawn as squares, dots or diamonds, with optional edge wrap.",
  copypoints: "instances the Motif input onto the Points input's path points (resampled at a spacing, or raw vertices): per-copy scale and rotation jitter, tangent-aligned or random rotation, keep probability, point budget.",
  crop: "Exact rectangular clipping. The second output contains removed segments. Both outputs interpolate point depth.",
  cull: "drop paths by criterion: Random keep-probability (seeded), Every Nth, or Shorter/Longer than a length, with Invert.",
  cycloidm: "simulation of the classic wooden drawing machine: two cranks, two linkage rods, the pen at the rods' circle-intersection, paper on a slowly rotating table. Continuity-safe branch selection; auto-fits to canvas.",
  dazzle: "WWI razzle-dazzle: recursive straight-chord splits carve the sheet into convex patches; each patch gets hatching at a quantized clashing angle (never repeating its neighbor), with blank, cross-hatch and wavy patch styles, and optional bold outlines. Serpentine stripe order.",
  delaunay: "triangulation of input path points (resampled or raw vertices) or seeded random sites; the dual of Voronoi. Shared edges emitted once. Feed any artwork in for a low-poly version.",
  diffgrowth: "the classic organic-growth algorithm: a seed circle whose points repel neighbours and split stretched edges until the line fills space like coral. Deterministic (position-hashed chaos); wire Iterations to animate. Heavier at high iteration counts.",
  displaceimg: "a loaded raster (fileImage) displaces paths: darkness pushes along a chosen angle, or the darkness gradient makes lines flow toward tonal edges (emboss). Untouched passthrough when no image is loaded.",
  echo: "1-12 progressive copies where translate, rotate and scale compound per copy; pivot at canvas center or path centroid; optional pen cycling per echo.",
  endcaps: "arrows, dots, circles or ticks at open-path ends (start/end/both), oriented by the path's final direction. Flow Field's missing arrowheads.",
  explosion: "rigid per-shape translation preserving Brush Z on each stroke. Blast from a point (*Outward/Inward* with distance falloffs) or *Directional* at a fixed angle; effect limited to a circle or rectangle zone, and in rectangle mode movement can be constrained to the horizontal or vertical axis only. Jitter + angular spread keep it organic. Guide overlay with arrows.",
  fabric: "warp and weft lines deformed by one shared displacement field (so the weave stays coherent): *Curtain* folds deepening downward with sag, *Flag* traveling wave, *Silk* pure noise flow; plus fine rumple.",
  fan: "Fix the number of outputs before wiring. Animate Step to spread the channels around the input with Symmetric.",
  filterpath: "a state-variable audio filter run along each path, x and y as two signals. Lowpass smooths like an analog channel; highpass keeps only the detail re-centered; resonance makes the line ring with decaying oscillation after every feature, because the filter is causal.",
  fit_canvas: "scales and centres content into the margins: contain, stretch, fit-width or fit-height. The \"fix my composition\" node.",
  flow: "streamlines traced through a noise vector field. Scale sets feature size, steps set line length. The classic organic-flow workhorse.",
  fmrose: "FM synthesis as a polar curve: a modulator warps the carrier that shapes the radius. Low index gives rosettes, high index chaotic flowers; rings and twist stack scaled copies.",
  fold: "a wavefolder for geometry: points beyond the window reflect back inside, repeatedly. Gain drives the shape outward before folding, exactly like input gain on a synth wavefolder, multiplying the creases.",
  followlines: "the \"follow the previous stroke\" marker technique: iterative offsets whose distance varies along the length (*Drift*), so bundles pinch into dense ridges and fan into light sheets; *Relax* straightens successive lines. One-sided or both; multiple generated wave bands, or wire any curve as the Spine.",
  fourier: "Reconstruct closed shapes from 256 samples. Animate Harmonics for detail or Epicycle phase for motion. Epicycles has its own output pen. Include epicycles in Drawing keeps the original pen.",
  frame: "the animation clock. Outputs: `t 0\u21921` linear ramp (last frame = 1), `frame #` integer, `wave loop` and `ping-pong` (seamless: frame N continues into frame 0). Reads the ANIMATE panel's frame state.",
  fresnel: "lens refraction that resets per concentric zone, exactly like a real Fresnel lens: within each groove the radial mapping is monotonic (no folds), and the groove boundaries produce the characteristic concentric shear discontinuities. Circular or linear (sheet-lens) mode, groove pitch, smooth-lens or prism profile, edge falloff; overlay shows the lens and a few grooves.",
  fur: "short hairs along the path edge: spacing, length \u00b1 jitter, angle jitter, side (left/right/both alternating or random).",
  glitch: "segment displacement/slicing artifacts.",
  glitch_loom: "slices paths at horizontal loom rows and shifts each row by a seeded warp offset (clamped to the sheet); torn ends may spawn frayed threads that drip downward. Pitch, max shift, fray probability and length.",
  granulate: "granular synthesis for paths: the line is chopped into grains that each get jitter, rotation and scale, dissolving geometry into a cloud of its own fragments. Density thins the cloud.",
  gravity_cascade: "a particle per orbit integrated through three seeded gravity wells with softened cores and friction decay: collapsing, wrapping, slingshotting arcs. Paths end at the sheet edge; points are decimated so tight orbits don't crawl.",
  grid: "vertical/horizontal line grid. The plain sheet of paper of generative art; feed it to Warp, Stretch or Lens to bend space itself.",
  group: "a subgraph in a box (created with Cmd+G); double-click to enter.",
  growth: "differential growth: a loop that grows (random edge splits + long-edge splits) while short-range repulsion keeps it self-avoiding and cohesion keeps it smooth \u2014 the organic meander classic. Circle or canvas bounds (guide overlay), optional history rings every N iterations for the nested look. Point-capped.",
  hairs: "area fill of short curved hairs. Direction: noise flow / fixed angle / radial; curl with random handedness; gravity droop. Optional **Region input**: wire closed shapes (Text outlines, silhouettes) and hairs grow only inside (even-odd).",
  halftone: "dot/pattern shading driven by a noise field.",
  harmonograph: "the classic twin-pendulum drawing machine: two damped oscillators per axis trace one continuous stroke that spirals inward as it dies. Near-integer frequency ratios plus a small detune give the iconic almost-closing loops.",
  hatch: "fills closed shapes with hatching (angle, spacing, inset from both edges with parity checking); *Outside* region mode inverts via a synthetic frame ring.",
  hersheytext: "single-stroke plotter typography: built-in geometric uppercase font (A\u2013Z 0\u20139 **\u00c4\u00d6\u00c5** punctuation), `|` for new lines, size = cap height, tracking, line height, alignment, canvas centring. Every letter is pen strokes, not outlines.",
  hyperbolic_truchet: "Truchet tiles on concentric rings: arcs join edge midpoints so strands continue seamlessly across cells (the original corner-diagonal style remains as an option). Ring-crowding slider packs rings toward the center (event-horizon look) or the rim.",
  image: "raster import (PNG/JPG, downsampled to grayscale). Render modes: *Scanline wave* (darkness raises amplitude and frequency of horizontal waves), *Halftone dots*, *Hatch levels* (four cross-hatch passes gated by darkness), and *Flow shade* (noise streamlines seeded and lengthened by darkness), plus *Contours (trace)* — 1-6 tonal threshold levels traced as vector contour lines with a minimum-contour speck filter (the former Trace Image node; gamma/strength/cutoff/seed have no effect in this mode). Gamma, invert, white cutoff.",
  interference: "marching-squares contour lines over fBm terrain or wave interference; segments are chained into long polylines.",
  jitter: "per-point random displacement (densifies first).",
  joinends: "connects nearby path endpoints into longer polylines (distance \u00d7 angle scoring, rounds of batch pairing, optional same-pen-only). Run before export to reduce pen lifts.",
  julia: "escape-time fractal contours of the Julia or Mandelbrot set, banded by normalized iteration count. The c-parameters accept value wires, so an LFO turns the fractal into a living, loop-seamless organism.",
  kaleidoscope: "clips the source to one wedge around the canvas center and replicates it N times, mirroring alternate copies. A mandala from anything.",
  kierto: "rotates content around a point.",
  lace: "classic lace in three patterns: *Doily* (center flower, ring bands with seed-picked motifs \u2014 plain/double rings, zigzag diamond mesh, sector fans, picot loops \u2014 and a scalloped picot edge), *Edging* (header lines, mesh strip, scallops with fans and picots), *Mesh ground* (torchon diamond net with hashed spiders). Sectors, rings, detail, picots on/off, edging depth.",
  lathe: "revolved profile rendered as stacked ellipses (\"Rings\"), a mirrored silhouette (\"Profile\"), or both. Shed shapes: *Skirt* (the ceramic high-voltage insulator default), round wave, sharp zigzag; view tilt; ends taper automatically.",
  lens: "bulge/pinch distortion inside a circle (guide overlay).",
  lfo: "a value oscillator for animation: Sine / Triangle / Saw / Square / Noise loop, an integer number of cycles per loop (so wired Frame t stays loop-seamless), phase, and min/max output range.",
  lissajous: "x/y sinusoids with frequency ratio and phase; the *damping* parameter turns it into a harmonograph decay spiral.",
  lsystem: "turtle-graphics rewriting systems. Presets (plant, Koch, dragon, Sierpinski, Lightning with midpoint displacement) plus editable rules, angle jitter and stochastic rule choice.",
  macrame: "knotted cordwork: top bar with lark's-head loops, vertical cords pinching into square knots (oval + wrap line), seeded wiggly fringe. Patterns: *Alternating net*, *Diamonds* (knots travel edge-to-center), *Sinnet columns*. Cords, rows, knot size, fringe length and wiggle.",
  magnet: "attracts/repels points within a radius (guide overlay).",
  mask: "Legacy even-odd mask. Check the dashed Container preview before converting this node.",
  matem: "Arithmetic and Clamp 0…B. The preview tracks input A. Undefined powers and division by zero stop this branch.",
  mathknot: "mathematical decorative knots: *Torus p\u00b7q* (2\u00b73 trefoil, 2\u00b75 cinquefoil\u2026) and *Lissajous* (three frequencies, seeded phases). Crossing gap cuts the under strand at every planar self-intersection using the 3-D z-order, producing a true over-under weave; gap 0 draws the unbroken curve. Tube ratio, rotation, sample step.",
  merge: "Set the number of inputs before wiring. Interleave takes one path from each branch in turn. Machine export groups paths by pen.",
  mesh: "jittered structural grid with selectable diagonals (none, \\\\, /, alternating, random) \u2014 truss look (compare Fabric/Net for cloth).",
  metaballs: "a blob field (sum of r\u00b2/d\u00b2) contoured with marching squares into 1-5 nested iso-bands; segments are stitched into closed organic loops that merge where blobs meet.",
  mirror8: "reflection orbits around a movable centre: left-right, up-down, quad (4), or full 8-way D4 (cardinal + diagonal). Axes shown as guides. Mirrored copies honestly reverse stroke direction.",
  mountains: "fBm heightfield rendered as ridge lines with true hidden-line removal (screen-space horizon buffer). Perspective (rows converge and compress with depth), oblique skew, island edge-fade, optional cross-line mesh.",
  move_scale: "Translate and scale around content, canvas or a custom point. Motion Sway, Orbit and Breathe follow ANIMATE with Timeline; Manual scrubs Phase. Use small Travel amplitudes for moire.",
  murmuration: "a closed-form starling flock: every bird is a deterministic function of (time, index) \u2014 flock center follows a guide path, the flock breathes (pulse), swirls and stretches along travel. All time terms are sampled on a circle, so t=0 \u2261 t=1: wire Frame's *t* into Time for a seamless loop. Flock paths: Wander / Oval / Figure-8 / Lissajous 2:3 / Trefoil, with a wander-mix for organic drift. Bird shape",
  myco_net: "hyphal growth: queued tips step through noise-steered incremental turns and split into binary branches at a seeded rate; edge and point budgets end strands. Spore count, growth cycles, split rate, wander, internode, spawn radius.",
  net: "netting with selectable mesh: Diamond (fishing net), Square, Triangle, Hexagon (chicken wire, drawn without doubled edges). Whole net sags like it hangs; irregularity jitters the knots; strands are subdivided so they bend smoothly.",
  occlude: "hidden-line removal. Wire closed shapes into the Occluders input to hide the Lines input behind them, or leave it unwired for painter mode where later closed shapes in the set hide earlier paths. Gap grows (+) or shrinks (-) the occlusion region so lines die cleanly before an edge.",
  offset: "parallel copies at a distance, with *Clean corners* cusp removal.",
  origami: "crease-pattern style folded-paper facets.",
  origami_glitch_fold: "mirrors everything on one side of an adjustable fold line back across it, with a distance-proportional crease warp; optional Keep Original for layered folds. The fold pivots around a movable point (Pivot X/Y, or the canvas center) and Axis Position slides the line along its normal; dashed guides show the fold line, pivot and mirrored side. Output clamped to the sheet.",
  outline: "encloses each stroke in a closed capsule (offset both sides + semicircle caps); closed paths become two-ring bands. Turns strokes into fillable shapes: Outline \u2192 Hatch Fill = fat filled lines.",
  panelka: "brutalist Soviet panel block: floors \u00d7 sections (stairwells), panel seams every floor/section, windows (some lit with diagonals), balconies (none / alternating columns / all) with railing lines, doors with canopies, roof machine room and antennas, and an optional oblique side face with its own seams and end windows.",
  pencycle: "assigns pens to whole paths in rotation.",
  pendulum: "chained damped oscillator arms (1\u20133). Each arm's pivot rides the previous tip; *Coupling* modulates an arm's frequency by the previous arm's angle (real interaction: 0 = pure epicycles, high = chaos); rotating table; exponential damping. One continuous stroke.",
  phyllo: "sunflower-seed spiral (golden angle); dot size can grow with index.",
  planets: "a chosen solar-system body drawn as line art: Sun (corona spikes + spots), Mercury/Moon (craters), Venus/Jupiter/Saturn/Uranus/Neptune (latitude bands, Jupiter's Great Red Spot, Neptune's dark spot), Earth (continent blobs + polar cap), Mars (craters, bands, ice cap). Rings for Saturn/Uranus, optional shadow terminator for a crescent.",
  potato: "asymmetric blobs (low-frequency harmonics + random squash); No overlap placement keeps potatoes fully separated (default), Loose allows touching; optional eyes as dots or arcs.",
  radat: "concentric rings (athletics-track offsets) around a centre. Ring count, spacing, start radius.",
  randlines: "Moln\u00e1r-style random segments: free endpoints or fixed length with angle constraints (any / H+V / diagonals / 45\u00b0 quantized).",
  reactdiff: "Gray-Scott Turing patterns (spots, stripes, mazes) replayed deterministically from seeded spots; contours traced with marching squares. Wire a value into Iterations to grow the pattern. Heavier compute.",
  regmarks: "registration marks in selectable corners (+ optional centre): cross, printer's circle-and-cross, or inward corner-L; adjustable insets. For multi-pen registration and scan alignment.",
  reititys: "legacy in-graph route optimizer (hidden from the palette; routing now lives in the export panel as *Optimize route* + *Preserve direction*).",
  reverse: "flips path direction: all, every 2nd (manual boustrophedon), or random. Because direction is data.",
  ribbon: "a wandering backbone with parallel companion lines (1\u201360). At lines = 1 it is a clean single guide curve \u2014 a good Spine for Ruler or Follow Lines.",
  ruler: "tick scales with a minor/medium/major hierarchy. Linear or logarithmic (slide-rule) spacing; numbers (built-in single-stroke font) or cycling symbols at majors; ticks up/down/both. Optional **Spine input**: the ruler follows any path \u2014 feed a Ribbon or Tracks ring to get curved measuring tape.",
  sand_line_hatch: "broken multi-segment scanlines whose ink probability is noise \u00d7 density, producing grain-gradient fields; runs collapse to 2-point segments and lines alternate direction (serpentine).",
  satunnainen: "a seeded random number in a range; re-rolls per seed, not per frame.",
  scan: "medical & scientific imaging aesthetics, drawn as procedural specimens: *X-ray* (ribcage: vertebra stack, double-line rib arcs, clavicles), *CT slice* (skin/fat rings, organ blobs \u2014 one hatch-filled, vertebra with beam star, R/L markers), *MRI head* (the iconic sagittal: face profile, skull, gyri meanders inside the brain ellipse, cerebellum folds, brainstem), *Ultrasound* (sector beam, noise-gate",
  scatter: "breaks paths into displaced fragments.",
  shaper: "easing curves for t: Linear, Smoothstep, Ease in/out/in-out, Bounce, Reverse, Triangle, with an integer repeat. End-inclusive: t=1 maps to the end of the curve, so a Frame-driven write-on never snaps back on its final frame; use Triangle for seamless loops.",
  simplify: "Reduce points within tolerance. Closed loops retain their winding and pressure samples stay intact.",
  skew: "X/Y shear in degrees (italicise Text, axonometry from Grid).",
  skyline: "horizon silhouettes in 1\u20134 receding layers. *Forest*: fBm hills with conifer-spike tops and optional trunk texture; *City*: stepped building skyline with height distribution, antennas and window dashes (some dark). Shares its Horizon Y convention with Water.",
  smooth: "Relax: arc-length moving average (Radius mm) that visibly smooths dense paths, endpoints pinned. Round corners: Chaikin corner-cutting for sparse polylines.",
  solar: "the whole system in one node: pick which planets to include (checkbox list), each on its orbit (tilted ellipse) at a phase angle, with major moons on their own sub-orbits \u2014 orbit paths, moons and moon-orbits each toggle independently. Even or log-ish spacing, view tilt, planet-size multiplier; Saturn/ Uranus get rings. Orbits and planets can go on separate pens.",
  solids: "wireframe 3-D: Sphere (lat/lon rings; *Solid* hides the back hemisphere, *Transparent* shows all), Cube, Tetra/Octa/Icosa/Dodecahedron (edges derived from geometry). *Fit canvas* keeps the object visible and centered when paper size changes, including older patches; switch it off to use the exact Center X/Y millimetres. Rotate X/Y/Z and perspective are value-drivable.",
  spiro: "hypo/epitrochoid gear curves: ring/wheel teeth ratio and pen offset.",
  split: "Set output count before wiring. Animate Active outputs to reveal transformed copies without moving ports.",
  stamp: "repeats a motif (or built-in marks; Line + Perpendicular = railway sleepers) along paths, with per-path variation. Takes a Motif input.",
  starfield: "stars (uniform or noise-clustered, size variation) plus connection modes: none, all pairs within a distance, k-nearest, or *Constellations* (chained 3\u20139-star figures). Separate star and line pens.",
  stencil: "pick ONE closed region from the Regions input (index wraps, so the slider steps next/previous \u2014 or wire Steps to animate the selection) and clip the Content input inside it, with an edge inset. All-regions mode, outline preview, and browse mode when Content is unwired.",
  steps: "quantized step sequencer: t is split into N steps patterned as Ramp up/down, Ping-pong or seeded Random, scaled to min/max.",
  stone: "faceted rocks/boulders: irregular polygon outline with interior facet lines from a highlight point (3-D chunk look) and optional hatch shadow (own pen). Layouts: Scatter, Pile (gravity-stacked), Wall (grid \u2014 dry-stone look). Angularity from smooth pebble to sharp shard.",
  stretch: "monotonic band remap: geometry entering the band stretches uniformly along it and everything beyond shifts by the amount \u2014 no folds, straight smears. Directional or vanishing-point perspective mode; edge falloff shapes; per-path jitter. The pixel-smear effect, done right. Guide overlay.",
  stringpluck: "a plucked string rendered as stacked time frames: modal sum with e^(-d k^2 t) damping, so high harmonics die first and the stack smooths downward, exactly like a real string. Serpentine rows for plotting.",
  superformula: "the Gielis superformula: one equation spanning stars, flowers, polygons and diatoms via m/n1/n2/n3. Rings with twist fill the shape concentrically.",
  svgimport: "Import SVG paths with per-layer visibility. Drag the drawing in Preview; use the corner and top handles to resize and rotate it. Text and CSS styling are not converted.",
  pdfimport: "Import vector paths from a PDF page. Choose the page, then drag, resize and rotate the drawing in Preview. Embedded images and text are skipped.",
  switch: "a selector gate: the Select value picks which of the wired path inputs passes through; unwired inputs are skipped and the index wraps. Wire Steps into Select for per-frame scene switching.",
  symmetry: "mirror/radial kaleidoscope repetition.",
  tangle: "melts geometry into wandering tangle inside a zone, anchored at the zone edge (guide overlay).",
  tape_saturation: "parallel sinusoidal signal tracks hard-clipped at a saturation threshold, with low-frequency wow drift and fine flutter noise; clamped to the sheet, serpentine track order. Moir\u00e9-ribbon fields.",
  testcard: "Calibration sheets for pen tests. Card → Thermal receipt makes a 72 × 100 mm Epson TM-T88V stress pattern with fine grids, arcs, small detail, ordered black/white halftone swatches and thermal-load bars. Use the Receipt size preset and DOWNLOAD RECEIPT FILE to inspect it in LATU before printing.",
  thermal_text: "Print Epson's own Font A or B before or after the image on the same receipt. Wire the image into Thermal Text and select its output for PRINT RECEIPT. For text only, leave the input unwired. Choose alignment, width and height (1–8×), bold, underline, reverse, character page and international set. Use | for a new line; enter hex bytes to use glyphs without Unicode conversion. The native text appears on paper, not in the canvas or SVG/G-code preview.",
  textpath: "single-stroke text laid along a wired spine (same font as Text): each glyph sits at its arc-length position rotated to the local tangent. Align Start/Center/End, start offset %, baseline offset along the normal, Flip side, Repeat-to-fill with gap, curve sampling. Open and closed spines; falls back to a horizontal line when unwired.",
  tiles: "grid of tiles, each a separate closed path. Shapes: parametric",
  tileshuffle: "the canvas is cut into a grid and tiles are permuted with optional flips/180s (bounds-safe). Cuts at tile borders are exact, so no ink is lost at the seams. Amount selects how many tiles join the shuffle.",
  topolar: "cartesian-to-polar remap: x becomes angle, y becomes radius, bending any horizontal composition into rings, discs or fans. Turns, start angle and inner radius shape the wrap.",
  traceimg: "legacy alias hidden from the palette since 2.51 — merged into Image as the *Contours (trace)* render mode. Old patches keep loading and rendering unchanged. Threshold contours of a loaded raster image: 1-6 tonal levels traced as vector contours fitted to the margin box, with invert and a minimum-contour filter for specks.",
  travelsort: "Sort paths within stop boundaries. The preview compares pen-up distance by pen. Lock source order keeps the input sequence across frames.",
  travelstop: "Schedule maintenance after routing, by pen. Split long strokes pauses at the requested distance and resumes at the same point.",
  trimext: "shortens or lengthens path ends.",
  truchet: "tiled quarter-circle patterns. *Tiles* mode draws arc tiles (lines/spread/gap per tile); *Loop* mode grows a spanning tree and emits **one single closed line** that fills the canvas \u2014 a maze you can plot without lifting the pen.",
  trunks: "birch trunks only, no branches: two wandering edge lines per trunk. Smoothness (edge waver), lean, upward taper, and *Artifacts*: horizontal bark dashes (some doubled), on their own pen if desired.",
  tvnoise: "animated analog-TV snow. *Patent TV* draws an antenna-free CRT in patent-style lines. Wire a path node into the blue Program input to show it on the rounded screen; *Screen signal* selects program, snow or both. *Invert screen* reverses black and white inside the glass, so black frames become white. *Black frame chance* adds repeatable interruptions. Timeline follows ANIMATE, Manual picks a frame and Still freezes it.",
  tyylita: "applies a Stroke style to existing paths.",
  viiva: "Wire this style into a Style input. Phase shifts the start in mm. Dot stroke sets the length of each dot.",
  voronoi: "seeded sites carved into cells by half-plane clipping, with optional Lloyd relaxation (0-3) for even cell sizes. Shared edges are emitted exactly once, so no line is drawn twice. Optional site crosses.",
  warp: "4-corner perspective or full lattice grid deformation.",
  water: "lake/sea surface: ripple rows compressed toward a horizon (perspective), wave + slower swell + noise, and *Choppiness* that breaks lines into glinting dashes via a noise gate.",
  wood: "tree cross-section: growth rings with year-width variation grouped by slow noise, shared angular wobble (rings never cross), eccentric reaction-wood stretch, radial drying cracks, rough bark, pith. *Grain* mode instead renders the split-face cathedral flame arches with vertical checks.",
  worm: "worm or centipede: an inertia-walk spine dressed in flattened cross-hoops with a tapered width profile (round head, pointed tail). *Centipede* adds two-joint leg pairs with alternating gait; optional antennae.",
};

/* --- Minimal ZIP builder (STORE, no compression) so multi-tile export is ONE
   download — browsers block sequential programmatic downloads. --- */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function buildZip(files) { /* files: [{name, text}] -> Uint8Array */
  const enc = new TextEncoder();
  const parts = [], central = [];
  let offset = 0;
  const u16 = (v) => [v & 255, (v >> 8) & 255];
  const u32 = (v) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = enc.encode(f.text);
    const crc = crc32(data);
    const local = new Uint8Array([
      0x50, 0x4B, 0x03, 0x04, ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0),
      ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0)
    ]);
    parts.push(local, name, data);
    central.push({ name, data, crc, offset });
    offset += local.length + name.length + data.length;
  }
  const cdStart = offset;
  for (const e of central) {
    const hdr = new Uint8Array([
      0x50, 0x4B, 0x01, 0x02, ...u16(20), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0),
      ...u32(e.crc), ...u32(e.data.length), ...u32(e.data.length), ...u16(e.name.length),
      ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(e.offset)
    ]);
    parts.push(hdr, e.name);
    offset += hdr.length + e.name.length;
  }
  const end = new Uint8Array([
    0x50, 0x4B, 0x05, 0x06, ...u16(0), ...u16(0), ...u16(central.length), ...u16(central.length),
    ...u32(offset - cdStart), ...u32(cdStart), ...u16(0)
  ]);
  parts.push(end);
  let total = 0;
  for (const p of parts) total += p.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const p of parts) { out.set(p, pos); pos += p.length; }
  return out;
}

/* --- Mega canvas slicer: clips mega-space paths into per-sheet tiles.
   mode Overlap: tile regions share a seam-wide strip (cut through it, butt-join).
   mode Gap: a seam-wide strip between regions is skipped (mount with spacing).
   marks: L-shaped crop marks at the corners of each tile's cut rectangle. --- */
function sliceMega(ps, sw, sh, C, R, seam, mode, marks, markPen = 0, labels = false) {
  const gap = mode === "Gap";
  const strideX = gap ? sw + seam : sw - seam;
  const strideY = gap ? sh + seam : sh - seam;
  const tiles = [];
  for (let r = 0; r < R; r++) {
    for (let c = 0; c < C; c++) {
      const x0 = c * strideX, y0 = r * strideY;
      const { paths } = cropTestPiece(ps, { x: x0, y: y0, w: sw, h: sh });
      if (marks) {
        const iL = (!gap && c > 0) ? seam / 2 : 0;
        const iR = (!gap && c < C - 1) ? seam / 2 : 0;
        const iT = (!gap && r > 0) ? seam / 2 : 0;
        const iB = (!gap && r < R - 1) ? seam / 2 : 0;
        const cx0 = iL, cx1 = sw - iR, cy0 = iT, cy1 = sh - iB;
        const MK = 4;
        const LP = Math.max(0, Math.round(markPen));
        const corner = (x, y, dxs, dys) => {
          paths.push({ pts: [[x, y], [x + MK * dxs, y]], closed: false, layer: LP });
          paths.push({ pts: [[x, y], [x, y + MK * dys]], closed: false, layer: LP });
        };
        corner(cx0, cy0, 1, 1); corner(cx1, cy0, -1, 1);
        corner(cx1, cy1, -1, -1); corner(cx0, cy1, 1, -1);
      }
      if (labels) {
        const LP = Math.max(0, Math.round(markPen));
        const txt = (r * C + c + 1) + " R" + (r + 1) + "C" + (c + 1);
        const fsx = fontStrokes(txt, 4, 1);
        for (const st of fsx.strokes) {
          paths.push({ pts: st.map(([gx, gy]) => [6 + gx, sh - 11 + gy]), closed: false, layer: LP });
        }
      }
      tiles.push({ paths });
    }
  }
  return tiles;
}

/* --- Wallpaper roll slicer: C adjacent strips of fixed roll width (seam join in X,
   Overlap = wall overlap + double-cut, Gap = hang with spacing), each strip cut into
   pieces along the roll with NO seam in Y - the roll is advanced between pieces and
   re-registered. marks: registration ticks on both roll edges at every internal piece
   boundary (piece r draws them at its bottom edge, piece r+1 redraws them at y=0 -
   after advancing the roll, align the pen/laser at y=0 with the plotted ticks).
   labels: "S{strip} P{piece}" bottom-left, mark pen. Tiles carry their own W/H (the
   last piece may be shorter) and are returned row-major like sliceMega. --- */
function sliceRoll(ps, rw, segH, C, totalLen, seam, mode, marks, markPen = 0, labels = false) {
  const gap = mode === "Gap";
  const strideX = gap ? rw + seam : rw - seam;
  const R = Math.max(1, Math.ceil(totalLen / Math.max(1, segH)));
  const tiles = [];
  for (let r = 0; r < R; r++) {
    const y0 = r * segH;
    const th = Math.min(segH, totalLen - y0);
    for (let c = 0; c < C; c++) {
      const x0 = c * strideX;
      const { paths } = cropTestPiece(ps, { x: x0, y: y0, w: rw, h: th });
      if (marks) {
        const LP = Math.max(0, Math.round(markPen));
        const MK = 4;
        const tick = (y) => {
          paths.push({ pts: [[0, y], [MK, y]], closed: false, layer: LP });
          paths.push({ pts: [[rw - MK, y], [rw, y]], closed: false, layer: LP });
        };
        if (r > 0) tick(0);
        if (r < R - 1) tick(th);
      }
      if (labels) {
        const LP = Math.max(0, Math.round(markPen));
        const txt = "S" + (c + 1) + " P" + (r + 1);
        const fsx = fontStrokes(txt, 4, 1);
        for (const st of fsx.strokes) {
          paths.push({ pts: st.map(([gx, gy]) => [6 + gx, th - 11 + gy]), closed: false, layer: LP });
        }
      }
      tiles.push({ paths, W: rw, H: th });
    }
  }
  return tiles;
}

/* ---- Magnet placement: grid cells, exact clearance, chamfer ranking ---- */
function magnetPlacement(ps, sw, sh, opts) {
  const N = Math.max(1, Math.round(opts.magnets || 5));
  const G = Math.max(2, opts.grid || 10);
  const CLR = Math.max(0, opts.clearance || 12);
  const MRG = Math.max(0, opts.magnetMargin || 10);
  const SPC = Math.max(0, opts.minSpacing || 40);
  const cols = Math.floor(sw / G), rows = Math.floor(sh / G);
  if (cols < 1 || rows < 1) return { positions: [], error: "sheet smaller than one grid cell" };
  /* segments */
  const segs = [];
  for (const pa of (ps && ps.paths) || []) {
    const pts = pa.closed ? [...pa.pts, pa.pts[0]] : pa.pts;
    for (let i = 1; i < pts.length; i++) segs.push([pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]]);
  }
  /* segment buckets for exact near-queries */
  const bs = Math.max(G, CLR) + 1;
  const buckets = new Map();
  segs.forEach((s, i) => {
    const sx0 = Math.min(s[0], s[2]) - CLR, sx1 = Math.max(s[0], s[2]) + CLR;
    const sy0 = Math.min(s[1], s[3]) - CLR, sy1 = Math.max(s[1], s[3]) + CLR;
    for (let by = Math.floor(sy0 / bs); by <= Math.floor(sy1 / bs); by++)
      for (let bx = Math.floor(sx0 / bs); bx <= Math.floor(sx1 / bs); bx++) {
        const k = bx + "," + by;
        let a = buckets.get(k); if (!a) { a = []; buckets.set(k, a); }
        a.push(i);
      }
  });
  const segDist2 = (x, y, s) => {
    const dx = s[2] - s[0], dy = s[3] - s[1];
    const L2 = dx * dx + dy * dy;
    let t = L2 > 0 ? ((x - s[0]) * dx + (y - s[1]) * dy) / L2 : 0;
    t = Math.max(0, Math.min(1, t));
    const ddx = x - (s[0] + dx * t), ddy = y - (s[1] + dy * t);
    return ddx * ddx + ddy * ddy;
  };
  const clearOf = (x, y) => { /* exact: no segment within CLR */
    const a = buckets.get(Math.floor(x / bs) + "," + Math.floor(y / bs));
    if (!a) return true;
    for (const i of a) if (segDist2(x, y, segs[i]) < CLR * CLR) return false;
    return true;
  };
  /* occupancy raster for chamfer ranking distance */
  const occ = new Uint8Array(cols * rows);
  const mark = (x, y) => {
    const c = Math.floor(x / G), r = Math.floor(y / G);
    if (c >= 0 && c < cols && r >= 0 && r < rows) occ[r * cols + c] = 1;
  };
  for (const s of segs) {
    const len = Math.hypot(s[2] - s[0], s[3] - s[1]);
    const n = Math.max(1, Math.ceil(len / (G * 0.5)));
    for (let i = 0; i <= n; i++) mark(s[0] + ((s[2] - s[0]) * i) / n, s[1] + ((s[3] - s[1]) * i) / n);
  }
  /* two-pass chamfer distance (grid units, 1 / 1.414) */
  const INF = 1e9;
  const D = new Float32Array(cols * rows).fill(INF);
  for (let i = 0; i < cols * rows; i++) if (occ[i]) D[i] = 0;
  const at = (r, c) => (r < 0 || r >= rows || c < 0 || c >= cols ? INF : D[r * cols + c]);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c;
    D[i] = Math.min(D[i], at(r, c - 1) + 1, at(r - 1, c) + 1, at(r - 1, c - 1) + 1.414, at(r - 1, c + 1) + 1.414);
  }
  for (let r = rows - 1; r >= 0; r--) for (let c = cols - 1; c >= 0; c--) {
    const i = r * cols + c;
    D[i] = Math.min(D[i], at(r, c + 1) + 1, at(r + 1, c) + 1, at(r + 1, c + 1) + 1.414, at(r + 1, c - 1) + 1.414);
  }
  /* candidates: margins + exact clearance */
  const cand = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = (c + 0.5) * G, y = (r + 0.5) * G;
    if (x < MRG || x > sw - MRG || y < MRG || y > sh - MRG) continue;
    if (!clearOf(x, y)) continue;
    /* empty drawing: rank by distance to sheet edge so magnets spread from center */
    const d = segs.length ? D[r * cols + c] * G : Math.min(x, y, sw - x, sh - y);
    cand.push({ x, y, d, i: r * cols + c });
  }
  if (!cand.length) {
    return { positions: [], error: "not enough safe space — reduce clearance / magnet margin / magnet count" };
  }
  /* greedy: farthest-from-art first, stable tie-break by cell index */
  cand.sort((a, b) => (b.d - a.d) || (a.i - b.i));
  const chosen = [];
  for (const q of cand) {
    if (chosen.length >= N) break;
    let ok = true;
    for (const c of chosen) if (Math.hypot(q.x - c[0], q.y - c[1]) < SPC) { ok = false; break; }
    if (ok) chosen.push([q.x, q.y]);
  }
  const error = chosen.length < N
    ? `only ${chosen.length} of ${N} safe positions found — reduce magnet margin / clearance / spacing or magnet count`
    : null;
  return { positions: chosen, error };
}

/* ---- Jig g-code: pen up, laser on, visit each position, M0 stops ---- */
function jigGcode(positions, prof, sheetW, sheetH, label) {
  if (prof.toolMode === "stamp") return { text: "; MUUSIA: Laser jig export is disabled in stamp mode.\n", warnings: ["Laser jig export is disabled in stamp mode"] };
  if (prof.toolMode === "needle") return { text: "; MUUSIA: Laser jig export is disabled in needle mode.\n", warnings: ["Laser jig export is disabled in needle mode"] };
  const f2 = (v) => Math.round(v * 100) / 100;
  const oX = prof.originX || 0, oY = prof.originY || 0;
  const fx = (x) => x + oX;
  const fy = (y) => (prof.flipY ? sheetH - y : y) + oY;
  const lx = prof.laserOffX || 0, ly = prof.laserOffY || 0;
  const lines = [];
  const warnings = [];
  lines.push(`; Muusia v${APP_VERSION} — MAGNET JIG (no pen-down moves)`);
  lines.push(`; ${label || "sheet"} — ${positions.length} magnet position${positions.length === 1 ? "" : "s"}`);
  lines.push(`; Machine: ${prof.name || "unnamed"} — laser offset X${f2(lx)} Y${f2(ly)} from pen tip`);
  lines.push(`; Workflow: laser points at each magnet spot — drop a magnet, press continue (${prof.pauseCmd || "M0"})`);
  for (const l of String(prof.startG || "").split("\n")) if (l.trim()) lines.push(l);
  if ((prof.zMode || "bed") === "servo") lines.push(`SET_SERVO SERVO=${prof.servoName || "pen"} ANGLE=${f2(prof.servoUp)} ; pen up (stays up)`);
  else lines.push(`G1 Z${f2(prof.penUp)} F${prof.zFeed || 600} ; pen up (stays up)`);
  for (const l of String(prof.laserOnCmd || "").split("\n")) if (l.trim()) lines.push(l);
  positions.forEach(([x, y], k) => {
    const px = x - lx, py = y - ly; /* pen goes to position minus offset */
    const gx = fx(px), gy = fy(py);
    if (![gx,gy,prof.workW,prof.workH,prof.originX??0,prof.originY??0,prof.laserOffX??0,prof.laserOffY??0].every(Number.isFinite)
        || prof.workW <= 0 || prof.workH <= 0 || gx < 0 || gx > prof.workW || gy < 0 || gy > prof.workH) {
      warnings.push(`magnet ${k + 1}: pen target X${f2(gx)} Y${f2(gy)} outside work area`);
      lines.push(`; WARNING: next move outside work area (laser offset pushes pen off-bed)`);
    }
    lines.push(`G1 X${f2(gx)} Y${f2(gy)} F${prof.feedTravel || 6000} ; laser on magnet ${k + 1}/${positions.length} at ${f2(x)},${f2(y)}`);
    lines.push(`${prof.pauseCmd || "M0"} ; MAGNET ${k + 1}/${positions.length}: place magnet at laser dot, then continue`);
  });
  for (const l of String(prof.laserOffCmd || "").split("\n")) if (l.trim()) lines.push(l);
  for (const l of String(prof.endG || "").split("\n")) if (l.trim()) lines.push(l);
  if (warnings.length || lines.some(line=>/NaN|Infinity|undefined/.test(line.split(";")[0])))
    return {text:"; Magnet jig export blocked. Check work area and offsets.",warnings};
  return { text: lines.join("\n") + "\n", warnings };
}

const APP_VERSION = "2.234"; /* single source: shown in the UI header and stamped into G-code */

function toGcode(ps, ctx, prof) {
  if (ps.inkDecay || ps.inkDecayInvalid || prof.toolMode === "stamp" || ps.paths.some(p => p.__stamp))
    return "; MUUSIA: Stamp G-code export blocked.\n; Use the original Stamp / Ink Decay operation plan; ordinary path exports cannot preserve physical ink order.\n";
  if (ps.needleJob && prof.toolMode !== "needle") return "; Needle export blocked. Select the Needle Z profile.";
  if (ps.paths.some(pa => pa.__service)) {
    try { ps = { ...ps, paths: planStops(ps.paths.slice().sort((a,b) => a.layer-b.layer)) }; }
    catch (err) { return "; Travel Stop export blocked. " + err.message; }
  }
  const needleError = needleExportError(ps, prof);
  if (needleError) return `; MUUSIA: Needle G-code export blocked.\n; ${needleError}\n`;
  const f2 = (v) => Math.round(v * 100) / 100;
  const oX = prof.originX || 0, oY = prof.originY || 0;
  const fx = (x) => x + oX;
  const fy = (y) => (prof.flipY ? ctx.H - y : y) + oY;
  if (![ctx.W, ctx.H, prof.workW, prof.workH, prof.feedDraw, prof.feedTravel].every(n => Number.isFinite(n) && n > 0) ||
      ![prof.originX ?? 0, prof.originY ?? 0].every(Number.isFinite))
    return "; G-code export blocked. Check machine dimensions, speeds and origin.";
  for (const path of ps.paths) {
    if (!Number.isInteger(path.layer) || path.layer < 0) return "; G-code export blocked. Invalid pen.";
    for (const [x,y,z] of path.pts) {
      if (!Number.isFinite(x) || !Number.isFinite(y) || (z != null && !Number.isFinite(z)))
        return "; G-code export blocked. Non-finite coordinate.";
      if (fx(x) < -1e-8 || fx(x) > prof.workW + 1e-8 || fy(y) < -1e-8 || fy(y) > prof.workH + 1e-8)
        return "; G-code export blocked. Outside work area at X" + f2(fx(x)) + " Y" + f2(fy(y)) + ".";
    }
  }
  const lines = [];
  lines.push(`; Muusia v${APP_VERSION} — raw G-code`);
  lines.push(`; Machine: ${prof.name || "unnamed"} — work area ${prof.workW} x ${prof.workH} mm`);
  lines.push(`; Canvas ${ctx.W} x ${ctx.H} mm at origin X${oX} Y${oY} — paths ${ps.paths.length}${prof.flipY ? " — Y flipped" : ""}`);
  if (oX < 0 || oY < 0 || oX + ctx.W > prof.workW || oY + ctx.H > prof.workH) lines.push("; WARNING: canvas (with origin) exceeds machine work area!");
  /* piirtoajan arvio */
  {
    let draw = 0, travel = 0, lx = 0, ly = 0;
    for (const pa of ps.paths.slice().sort((a,b)=>a.layer-b.layer)) {
      if (pa.pts.length < 2) continue;
      travel += Math.hypot(pa.pts[0][0] - lx, pa.pts[0][1] - ly);
      draw += pathLength(pa.pts, pa.closed);
      const lastP = pa.closed ? pa.pts[0] : pa.pts[pa.pts.length - 1];
      lx = lastP[0]; ly = lastP[1];
    }
    const mins = draw / Math.max(1, prof.feedDraw) + travel / Math.max(1, prof.feedTravel);
    lines.push(`; Draw ${(draw / 1000).toFixed(2)} m, travel ${(travel / 1000).toFixed(2)} m — est. ${Math.ceil(mins)} min (+ pen lifts & pauses)`);
  }
  if (prof.rotOn) lines.push(`; Brush rotation: ${prof.rotStepper}, threshold ${prof.rotThresh}°`);
  if (prof.dipOn) lines.push(`; Dip: X${prof.dipX} Y${prof.dipY}, every ${prof.dipEvery} mm`);
  if ((prof.zMode || "bed") === "servo") lines.push(`; Z mode: SERVO "${prof.servoName || "pen"}" — up ${prof.servoUp}° / down ${prof.servoDown}° (bed-Z untouched)`);
  else if (prof.zHopOn) lines.push(`; Z-hop travel lift: ${f2(prof.penDown + prof.zHop)} mm (saves bed-Z time)`);
  if (prof.maintOn) lines.push(`; Maintenance pause every ${prof.maintEvery} mm: "${prof.maintMsg}"`);
  if (ps.paths.some((p) => p.__stop)) lines.push(`; Travel Stop markers present \u2014 scheduled in pen order`);
  lines.push(`; Pen settle: down ${prof.penDelayDown}ms / up ${prof.penDelayUp}ms`);
  for (const l of String(prof.startG || "").split("\n")) if (l.trim()) lines.push(l);
  /* canvas check: laser-framed bounds before plotting (CANVAS_CHECK macro in
     klipper/canvas-check.cfg). Bounds in machine coords via fx/fy so origin +
     flipY are baked in; laser offset comes from the profile. Opt-in. */
  if (prof.canvasCheckOn) {
    let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
    for (const pa of ps.paths) {
      for (const q of pa.pts) {
        const gx = fx(q[0]), gy = fy(q[1]);
        if (gx < bx0) bx0 = gx;
        if (gx > bx1) bx1 = gx;
        if (gy < by0) by0 = gy;
        if (gy > by1) by1 = gy;
      }
    }
    if (isFinite(bx0)) lines.push(`CANVAS_CHECK X_MIN=${f2(bx0)} X_MAX=${f2(bx1)} Y_MIN=${f2(by0)} Y_MAX=${f2(by1)} LASER_OFF_X=${f2(prof.laserOffX || 0)} LASER_OFF_Y=${f2(prof.laserOffY || 0)} ; frame the job, pause for confirm`);
  }
  /* nostotaso siirroille: matala z-hop jos paalla, muuten taysi penUp.
     petiplotterille z-hop saastaa valtavasti aikaa kun ei nosteta koko matkaa. */
  const zServo = (prof.zMode || "bed") === "servo";
  if (zServo && ps.paths.some(pa=>pa.pts.some(q=>q[2]!=null && q[2]!==0)))
    lines.push("; WARNING: Servo mode ignores brush pressure. Select Bed Z to reproduce point depths.");
  const travelZ = () => (prof.zHopOn ? f2(Math.min(prof.penUp, prof.penDown + prof.zHop)) : f2(prof.penUp));
  /* Pisteen 3. komponentti = upotus mm pen-downin alle (Brush Z; negatiivinen
     = nosto pen-downin ylle, Fade Out -hannat). Vain bed-Z-tilassa; klampattu
     ±6 mm, tulos katkaistaan penUp-tasoon. */
  const brushZ = (q) => (!zServo && typeof q[2] === "number" && isFinite(q[2]))
    ? ` Z${f2(Math.min(prof.penUp, prof.penDown - Math.max(-6, Math.min(6, q[2]))))}`
    : "";
  /* servomoodi (profiili A): kynan nosto servolla, peti-Z jaa rauhaan */
  const servoTo = (ang, note) => {
    lines.push(`SET_SERVO SERVO=${prof.servoName || "pen"} ANGLE=${f2(ang)}${note ? ` ; ${note}` : ""}`);
  };
  const penUpFull = () => {
    if (zServo) servoTo(prof.servoUp, "pen up");
    else lines.push(`G1 Z${f2(prof.penUp)} F${prof.zFeed}`);
    if (prof.penDelayUp > 0) lines.push(`G4 P${Math.round(prof.penDelayUp)} ; settle after lift`);
  };
  const penUpTravel = () => {
    if (zServo) servoTo(prof.servoUp);
    else lines.push(`G1 Z${travelZ()} F${prof.zFeed}`);
    if (prof.penDelayUp > 0) lines.push(`G4 P${Math.round(prof.penDelayUp)} ; settle`);
  };
  const penDownContact = () => {
    if (zServo) servoTo(prof.servoDown, "pen down");
    else lines.push(`G1 Z${f2(prof.penDown)} F${prof.zFeed}`);
    if (prof.penDelayDown > 0) lines.push(`G4 P${Math.round(prof.penDelayDown)} ; settle before draw`);
  };
  if (zServo) servoTo(prof.servoUp, "pen up (servo)");
  else lines.push(`G1 Z${f2(prof.penUp)} F${prof.zFeed} ; pen up (bed-Z)`);
  /* the servo must have ARRIVED before the first travel: without this the
     first G0 left with the tip still on the Z block (MECH-HANDOFF 9.3) */
  if (prof.penDelayUp > 0) lines.push(`G4 P${Math.round(prof.penDelayUp)} ; settle before first travel`);

  let rotCur = null;
  const rot = (angDeg, note) => {
    if (!prof.rotOn) return;
    let a = angDeg;
    if (rotCur !== null) {
      while (a - rotCur > 180) a -= 360;
      while (a - rotCur < -180) a += 360;
    }
    rotCur = a;
    lines.push(`MANUAL_STEPPER STEPPER=${prof.rotStepper} MOVE=${f2(a)} SPEED=30 ; ${note}`);
  };
  const dip = () => {
    lines.push("; --- dip ---");
    if (zServo) servoTo(prof.servoUp);
    else lines.push(`G1 Z${prof.penUp} F${prof.zFeed}`);
    lines.push(`G0 X${f2(prof.dipX)} Y${f2(prof.dipY)} F${prof.feedTravel}`);
    if (zServo) servoTo(prof.servoDown, "plunge");
    else lines.push(`G1 Z${f2(prof.dipZ)} F${prof.zFeed} ; plunge`);
    lines.push(`G4 P${Math.round(prof.dipDwell)} ; dwell ms`);
    if (zServo) servoTo(prof.servoUp);
    else lines.push(`G1 Z${prof.penUp} F${prof.zFeed}`);
    lines.push("; --- dip done ---");
  };
  /* maintenance pause: kuluvalle medialle (liitu/hiili). nostaa kynan, valinnaisesti
     ajaa huoltoasemaan, pysayttaa custom-viestilla liidun siirtoa/terotusta varten.
     jos ei parkkia, kone jaa paikalleen -> kohdistus sailyy taydellisesti. */
  const maint = () => {
    lines.push("; --- maintenance pause ---");
    penUpFull();
    if (prof.maintPark) {
      lines.push(`SAVE_GCODE_STATE NAME=maint ; remember position`);
      lines.push(`G0 X${f2(prof.maintX)} Y${f2(prof.maintY)} F${prof.feedTravel}`);
    }
    lines.push(`${prof.pauseCmd || "M0"} ; MAINTENANCE: ${prof.maintMsg || "service tool"}`);
    if (prof.maintPark) lines.push(`RESTORE_GCODE_STATE NAME=maint MOVE=1 ; return to work`);
    lines.push("; --- resume ---");
  };

  const layers = [...new Set(ps.paths.map((p) => p.layer))].sort((a, b) => a - b);
  let first = true;
  let drawn = 0;
  let maintDrawn = 0;
  if (prof.dipOn) dip();

  for (const L of layers) {
    if (!first) {
      penUpFull();
      /* the phone needs the colour; the comment below is only ever read on screen */
      if (prof.tgPen) lines.push(`RESPOND PREFIX=tgalarm MSG="Pen ${L % PENS.length}: ${PENS[L % PENS.length].name}"`);
      lines.push(`${prof.pauseCmd || "M0"} ; CHANGE PEN -> ${L % PENS.length}: ${PENS[L % PENS.length].name}`);
      if (prof.dipOn) { dip(); drawn = 0; }
    } else lines.push(`; Pen ${L % PENS.length}: ${PENS[L % PENS.length].name}`);
    first = false;

    for (const path of ps.paths.filter((p) => p.layer === L)) {
      let pts = path.closed ? [...path.pts, path.pts[0]] : path.pts;
      if (pts.length < 2) continue;
      pts = pts.map((q) => [q[0], fy(q[1]), q[2]]);

      if (prof.dipOn && drawn >= prof.dipEvery) { dip(); drawn = 0; }
      if (prof.maintOn && maintDrawn >= prof.maintEvery) { maint(); maintDrawn = 0; }
      /* Travel Stop -node: polkuun merkitty stop -> nosto + tauko/kynanvaihto ennen sita */
      if (path.__stop) {
        penUpFull();
        if (path.__stop.mode === "Pen change") {
          lines.push(`${prof.pauseCmd || "M0"} ; TRAVEL STOP \u2014 PEN CHANGE: ${path.__stop.msg || ""}`);
        } else {
          lines.push(`${prof.pauseCmd || "M0"} ; TRAVEL STOP: ${path.__stop.msg || "service"}`);
        }
      }

      const ang0 = (Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]) * 180) / Math.PI;
      lines.push(`G0 X${f2(fx(pts[0][0]))} Y${f2(pts[0][1])} F${prof.feedTravel}`);
      rot(ang0, "align to path start");
      penDownContact();
      if (brushZ(pts[0])) lines.push(`G1${brushZ(pts[0])} F${prof.zFeed} ; brush pressure`);
      let lastAng = ang0;
      for (let i = 1; i < pts.length; i++) {
        if (prof.rotOn && i < pts.length - 1) {
          const a = (Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]) * 180) / Math.PI;
          let dA = a - lastAng;
          while (dA > 180) dA -= 360;
          while (dA < -180) dA += 360;
          if (Math.abs(dA) >= prof.rotThresh) {
            lines.push(`G1 X${f2(fx(pts[i][0]))} Y${f2(pts[i][1])}${brushZ(pts[i])} F${prof.feedDraw}`);
            const _seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
            drawn += _seg; maintDrawn += _seg;
            rot(a, "direction change");
            lastAng = a;
            continue;
          }
        }
        lines.push(`G1 X${f2(fx(pts[i][0]))} Y${f2(pts[i][1])}${brushZ(pts[i])} F${prof.feedDraw}`);
        const segment = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        drawn += segment;
        maintDrawn += segment;
      }
      penUpTravel();
    }
  }
  penUpFull();
  for (const l of String(prof.endG || "").split("\n")) if (l.trim()) lines.push(l);
  /* Pre-flight bounds guard. Scanning the finished lines rather than the path
     data means start/end G-code and macro-driven moves are covered too. Klipper
     would reject these anyway, but mid-plot rather than before the pen moves. */
  {
    const bad = [];
    for (let i = 0; i < lines.length; i++) {
      const code = String(lines[i]).split(";")[0];
      if (!/^G[0-3]\b/.test(code.trim())) continue;
      const mx = code.match(/(?:^|\s)X(-?\d+(?:\.\d+)?)/);
      const my = code.match(/(?:^|\s)Y(-?\d+(?:\.\d+)?)/);
      if (mx) { const v = parseFloat(mx[1]); if (v < 0 || v > prof.workW) bad.push(`line ${i + 1}: X${f2(v)} outside 0..${prof.workW}`); }
      if (my) { const v = parseFloat(my[1]); if (v < 0 || v > prof.workH) bad.push(`line ${i + 1}: Y${f2(v)} outside 0..${prof.workH}`); }
    }
    if (bad.length) {
      if (prof.toolMode === "needle") return "; MUUSIA: Needle G-code export blocked.\n; XY moves exceed the machine work area. Check origin and work area.\n";
      return "; G-code export blocked. Outside work area.\n" + bad.slice(0,8).map(s => "; " + s).join("\n");
    }
  }
  if (lines.some(line => /(?:NaN|Infinity|undefined)/.test(String(line).split(";")[0])))
    return "; G-code export blocked. Invalid machine command.";
  lines.push("; done");
  return lines.join("\n");
}

/* ============================================================
   SVG EXPORT — layerit ryhminä, kynävärit, mm-yksiköt
   ============================================================ */
function toSVG(ps, ctx) {
  const f2 = (v) => Math.round(v * 100) / 100;
  const layers = [...new Set(ps.paths.map((p) => p.layer))].sort((a, b) => a - b);
  const groups = layers.map((L) => {
    const pen = PENS[L % PENS.length];
    const d = ps.paths
      .filter((p) => p.layer === L)
      .map((p) => {
        if (p.pts.length < 2) return "";
        const dd = "M" + p.pts.map(([x, y]) => `${f2(x)},${f2(y)}`).join("L") + (p.closed ? "Z" : "");
        const width = Number.isFinite(+p.strokeWidth) && +p.strokeWidth > 0 ? ` stroke-width="${Math.min(10, +p.strokeWidth)}"` : "";
        const stamp = p.__stamp;
        return stamp ? `    <path d="${dd}" fill="${pen.c}" stroke="none" opacity="${stamp.density}"/>` : `    <path d="${dd}"${width}/>`;
      })
      .filter(Boolean)
      .join("\n");
    return `  <g id="pen-${L}-${pen.name.toLowerCase()}" fill="none" stroke="${pen.c}" stroke-width="0.3" stroke-linecap="round" stroke-linejoin="round">\n${d}\n  </g>`;
  });
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${ctx.W}mm" height="${ctx.H}mm" viewBox="0 0 ${ctx.W} ${ctx.H}">`,
    `  <!-- Muusia — ${ps.paths.length} paths, ${ctx.W}x${ctx.H} mm -->`,
    ...(ps.inkDecay?.calibration?.labels || []).map(l => `  <text x="${f2(l.x)}" y="${f2(l.y)}" font-size="${l.size || 2}" fill="black">${String(l.text).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c])}</text>`),
    ...groups,
    `</svg>`,
  ].join("\n");
}

/* --- DXF R12 export: POLYLINE entities on per-pen layers (PEN_0..PEN_11), y
   flipped to DXF's y-up so the file matches the SVG/preview orientation, mm
   units implied, layer colors as the nearest ACI match of the pen color.
   R12 with an explicit LTYPE/LAYER table = maximum laser-software
   compatibility (LightBurn, RDWorks, Inkscape). Optional point z (pen plunge)
   is ignored - laser cutting is 2D. --- */
function toDXF(ps, ctx) {
  const f3 = (v) => {
    const r = Math.round(v * 1000) / 1000;
    return Object.is(r, -0) ? "0" : String(r); /* -0 breaks naive DXF parsers and dedupe keys */
  };
  const ACI = [
    [1, 255, 0, 0], [2, 255, 255, 0], [3, 0, 255, 0], [4, 0, 255, 255], [5, 0, 0, 255],
    [6, 255, 0, 255], [7, 0, 0, 0], [8, 128, 128, 128], [9, 192, 192, 192],
    [30, 255, 127, 0], [34, 189, 126, 94], [40, 191, 255, 0], [92, 38, 140, 89],
    [140, 61, 96, 133], [200, 142, 61, 189],
  ];
  const aciOf = (hex) => {
    const n = parseInt(String(hex).slice(1), 16) || 0;
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    let best = 7, bd = Infinity;
    for (const [code, ar, ag, ab] of ACI) {
      const d = (r - ar) * (r - ar) + (g - ag) * (g - ag) + (b - ab) * (b - ab);
      if (d < bd) { bd = d; best = code; }
    }
    return best;
  };
  const drawable = ps.paths.filter((p) => p.pts.length >= 2);
  const layers = [...new Set(drawable.map((p) => p.layer))].sort((a, b) => a - b);
  const L = [];
  const P = (code, val) => { L.push(String(code)); L.push(String(val)); };
  P(0, "SECTION"); P(2, "HEADER");
  P(9, "$ACADVER"); P(1, "AC1009");
  P(9, "$EXTMIN"); P(10, "0"); P(20, "0"); P(30, "0");
  P(9, "$EXTMAX"); P(10, f3(ctx.W)); P(20, f3(ctx.H)); P(30, "0");
  P(0, "ENDSEC");
  P(0, "SECTION"); P(2, "TABLES");
  P(0, "TABLE"); P(2, "LTYPE"); P(70, 1);
  P(0, "LTYPE"); P(2, "CONTINUOUS"); P(70, 0); P(3, "Solid line"); P(72, 65); P(73, 0); P(40, "0");
  P(0, "ENDTAB");
  P(0, "TABLE"); P(2, "LAYER"); P(70, layers.length);
  for (const li of layers) {
    const pen = PENS[li % PENS.length];
    P(0, "LAYER"); P(2, "PEN_" + li); P(70, 0); P(62, aciOf(pen.c)); P(6, "CONTINUOUS");
  }
  P(0, "ENDTAB"); P(0, "ENDSEC");
  P(0, "SECTION"); P(2, "ENTITIES");
  for (const pa of drawable) {
    const name = "PEN_" + pa.layer;
    P(0, "POLYLINE"); P(8, name); P(66, 1); P(70, pa.closed ? 1 : 0);
    for (const [x, y] of pa.pts) {
      P(0, "VERTEX"); P(8, name); P(10, f3(x)); P(20, f3(ctx.H - y)); P(30, "0");
    }
    P(0, "SEQEND"); P(8, name);
  }
  P(0, "ENDSEC"); P(0, "EOF");
  return L.join("\n") + "\n";
}

/* ============================================================
   REITTISIMULAATTORI — piirtojarjestyksen animaatio
   ============================================================ */
function SimView({ ps, W, H, width, height, machine }) {
  if (ps.brushInk) return <div style={{width,maxHeight:height,overflowY:"auto"}}><BrushInkPreview ps={ps} ctx={{W,H}} machine={machine}/></div>;
  if (ps.brushInkInvalid) return <div>Select Brush / Ink Decay last to inspect its physical sequence.</div>;
  if (ps.inkDecay) return <div style={{ width, maxHeight: height, overflowY: "auto", padding: 8, boxSizing: "border-box" }}>
    <InkDecayPreview job={ps.inkDecay} machine={machine} ctx={{ W: ps.inkDecay.settings.artworkWidth, H: ps.inkDecay.settings.artworkHeight }} T={T} mono={mono} maxHeight={Math.max(100, height - 190)} />
  </div>;
  if (ps.inkDecayInvalid || ps.paths.some(p => p.__stamp)) return <div style={{ color: T.text, padding: 20 }}>Select the original Stamp / Ink Decay node to simulate its physical operation sequence.</div>;
  return <PathSimView ps={ps} W={W} H={H} width={width} height={height} />;
}
function PathSimView({ ps, W, H, width, height }) {
  const [pos, setPos] = useState(0);          /* mm ajettua matkaa */
  const [play, setPlay] = useState(false);
  const [speed, setSpeed] = useState(60);     /* mm/s */
  const [showTravel, setShowTravel] = useState(true);
  const geo = useMemo(() => {
    let prev = [0, 0];
    let total = 0;
    const items = [];
    for (const pa of ps.paths) {
      const pts = pa.closed ? [...pa.pts, pa.pts[0]] : pa.pts;
      if (pts.length < 2) continue;
      const tLen = Math.hypot(pts[0][0] - prev[0], pts[0][1] - prev[1]);
      const cum = [0];
      for (let i = 1; i < pts.length; i++) {
        cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      }
      items.push({ tFrom: prev, pts, cum, tLen, dLen: cum[cum.length - 1], layer: pa.layer, start: total });
      total += tLen + cum[cum.length - 1];
      prev = pts[pts.length - 1];
    }
    return { items, total: Math.max(1, total) };
  }, [ps]);
  useEffect(() => { setPos(0); setPlay(false); }, [ps]);
  useEffect(() => {
    if (!play) return;
    let raf, last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      setPos((p) => {
        const n = p + speed * dt;
        if (n >= geo.total) { setPlay(false); return geo.total; }
        return n;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [play, speed, geo.total]);

  const pad = 16;
  const sc = Math.min((width - 2 * pad) / W, (height - 2 * pad) / H);
  const mx = (v) => pad + v * sc, my = (v) => pad + v * sc;
  const els = [];
  let head = null;
  let drawnMM = 0;
  for (let i = 0; i < geo.items.length; i++) {
    const it = geo.items[i];
    const local = pos - it.start;
    if (local <= 0) break;
    const col = PENS[it.layer % PENS.length].c;
    if (local >= it.tLen + it.dLen) {
      /* kokonaan piirretty */
      if (showTravel && it.tLen > 0.01) {
        els.push(<line key={"t" + i} x1={mx(it.tFrom[0])} y1={my(it.tFrom[1])} x2={mx(it.pts[0][0])} y2={my(it.pts[0][1])}
          stroke="#D2483A" strokeWidth={0.8} strokeDasharray="3 3" opacity={0.55} />);
      }
      els.push(<polyline key={"d" + i} points={it.pts.map(([x, y]) => mx(x) + "," + my(y)).join(" ")}
        fill="none" stroke={col} strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" />);
      drawnMM += it.dLen;
      continue;
    }
    if (local < it.tLen) {
      /* siirtyma kesken */
      const f = it.tLen ? local / it.tLen : 1;
      const hx = it.tFrom[0] + (it.pts[0][0] - it.tFrom[0]) * f;
      const hy = it.tFrom[1] + (it.pts[0][1] - it.tFrom[1]) * f;
      if (showTravel) {
        els.push(<line key={"tp" + i} x1={mx(it.tFrom[0])} y1={my(it.tFrom[1])} x2={mx(hx)} y2={my(hy)}
          stroke="#D2483A" strokeWidth={0.8} strokeDasharray="3 3" opacity={0.55} />);
      }
      head = [hx, hy, true];
    } else {
      /* piirto kesken: binaarihaku kumulatiivisesta */
      if (showTravel && it.tLen > 0.01) {
        els.push(<line key={"t" + i} x1={mx(it.tFrom[0])} y1={my(it.tFrom[1])} x2={mx(it.pts[0][0])} y2={my(it.pts[0][1])}
          stroke="#D2483A" strokeWidth={0.8} strokeDasharray="3 3" opacity={0.55} />);
      }
      const dl = local - it.tLen;
      let lo = 0, hi = it.cum.length - 1;
      while (lo < hi - 1) {
        const mid = (lo + hi) >> 1;
        if (it.cum[mid] <= dl) lo = mid; else hi = mid;
      }
      const segLen = it.cum[hi] - it.cum[lo] || 1;
      const f = (dl - it.cum[lo]) / segLen;
      const hx = it.pts[lo][0] + (it.pts[hi][0] - it.pts[lo][0]) * f;
      const hy = it.pts[lo][1] + (it.pts[hi][1] - it.pts[lo][1]) * f;
      const partial = it.pts.slice(0, lo + 1).concat([[hx, hy]]);
      els.push(<polyline key={"dp" + i} points={partial.map(([x, y]) => mx(x) + "," + my(y)).join(" ")}
        fill="none" stroke={col} strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" />);
      drawnMM += dl;
      head = [hx, hy, false];
    }
    break;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <svg width={width} height={height} style={{ background: "#F4F1E8", borderRadius: 4, display: "block" }}>
        <rect x={pad} y={pad} width={W * sc} height={H * sc} fill="none" stroke="#D8D2C0" strokeWidth={1} />
        {els}
        {head && <circle cx={mx(head[0])} cy={my(head[1])} r={4} fill={head[2] ? "#D2483A" : "#1B4B9B"} stroke="#fff" strokeWidth={1.5} />}
      </svg>
      <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 11, color: T.dim }}>
        <button onClick={() => setPlay((v) => !v)}
          style={{ background: T.accent, border: "none", color: "#0D1117", borderRadius: 4, fontSize: 11, padding: "4px 14px", cursor: "pointer", fontFamily: mono, fontWeight: 700 }}>
          {play ? "❚❚" : "▶"}
        </button>
        <input type="range" min={0} max={geo.total} step={geo.total / 2000} value={pos}
          onChange={(e) => { setPos(+e.target.value); }}
          style={{ flex: 1, accentColor: T.accent }} />
        <select value={speed} onChange={(e) => setSpeed(+e.target.value)}
          style={{ background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, fontSize: 10, padding: "2px 4px", fontFamily: mono }}>
          {[15, 30, 60, 120, 300, 800].map((s) => <option key={s} value={s}>{s} mm/s</option>)}
        </select>
        <label style={{ display: "flex", alignItems: "center", gap: 4, cursor: "pointer" }}>
          <input type="checkbox" checked={showTravel} onChange={(e) => setShowTravel(e.target.checked)} style={{ accentColor: T.accent }} />
          Travel
        </label>
        <div style={{ minWidth: 90, textAlign: "right" }}>{(drawnMM / 1000).toFixed(2)} m</div>
      </div>
    </div>
  );
}

function ZoomBox({ children, width, height }) {
  const [z, setZ] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const drag = useRef(null);
  const onWheel = (e) => {
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    const nz = Math.max(1, Math.min(16, z * Math.exp(-e.deltaY * 0.0015)));
    const k = nz / z;
    setZ(nz);
    setTx(nz === 1 ? 0 : mx - (mx - tx) * k);
    setTy(nz === 1 ? 0 : my - (my - ty) * k);
  };
  const onMouseDown = (e) => {
    if (z <= 1) return;
    const t = (e.target.tagName || "").toLowerCase();
    if (t === "circle" || t === "text") return; /* magnet handles keep their own drag */
    drag.current = { x: e.clientX, y: e.clientY, tx, ty };
  };
  const onMouseMove = (e) => {
    if (!drag.current) return;
    setTx(drag.current.tx + (e.clientX - drag.current.x));
    setTy(drag.current.ty + (e.clientY - drag.current.y));
  };
  const end = () => { drag.current = null; };
  return (
    <div onWheel={onWheel} onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={end} onMouseLeave={end}
      onDoubleClick={() => { setZ(1); setTx(0); setTy(0); }}
      style={{ overflow: "hidden", width, height, cursor: z > 1 ? "grab" : "default", position: "relative" }}>
      <div style={{ transform: "translate(" + tx + "px, " + ty + "px) scale(" + z + ")", transformOrigin: "0 0", width, height }}>
        {children}
      </div>
      {z > 1 && (
        <div style={{ position: "absolute", right: 4, bottom: 4, fontSize: 9, color: T.dim, background: T.panel2 + "cc", padding: "1px 5px", borderRadius: 3, pointerEvents: "none" }}>
          {z.toFixed(1)}x · dblclick reset
        </div>
      )}
    </div>
  );
}
function PathsSVG({ ps, W, H, width, height, arrows = false, pad = 4, guides = null, magnets = null, onMagnets = null, placing = false, bg = null, measure = null, onMeasure = null, measuring = false, testCrop = null, onTestCrop = null, importEdit = null }) {
  const sx = (width - pad * 2) / W, sy = (height - pad * 2) / H;
  const s = Math.min(sx, sy);
  const ox = (width - W * s) / 2, oy = (height - H * s) / 2;
  const dragRef = useRef(-1);
  const measDragRef = useRef(-1);
  const cropDragRef = useRef(null);
  const importDragRef = useRef(null);
  const toMM = (e) => {
    const svg = e.currentTarget.ownerSVGElement || e.currentTarget;
    const r = svg.getBoundingClientRect();
    const k = r.width / width; /* CSS transform aware (ZoomBox) */
    return [((e.clientX - r.left) / k - ox) / s, ((e.clientY - r.top) / k - oy) / s];
  };
  const q1 = (v) => Math.round(v * 10) / 10;
  const els = [];
  asciiLayers(ps.receiptText).forEach((receipt, index) => {
    const metrics = RECEIPT_FONTS[receipt.font], size = receipt.size || 1;
    const scale = W / 512 * s;
    els.push(<g key={`receipt-text-${index}`} transform={`translate(${ox},${oy}) scale(${scale})`} fill="black" fontFamily="'Courier New', monospace" fontSize={metrics.height * size}>
      {receipt.lines.map((line, row) => line.trim() ? <text key={row} x={receipt.left} y={row * receipt.lineSpacing + metrics.height * size * 0.8}
        xmlSpace="preserve" textLength={line.length * metrics.width * size} lengthAdjust="spacingAndGlyphs">{line}</text> : null)}
    </g>);
  });
  (ps.paths || []).forEach((p, i) => {
    if (p.pts.length < 2) return;
    if (p.__brushInk) { els.push(<BrushStroke key={i} path={p} ox={ox} oy={oy} scale={s} color={PENS[p.layer % PENS.length].c}/>); return; }
    if (p.__stamp) {
      const stamp = p.__stamp;
      els.push(<circle key={i} cx={ox + stamp.x * s} cy={oy + stamp.y * s} r={stamp.diameter * s / 2} fill={PENS[p.layer % PENS.length].c} opacity={stamp.density} />);
      return;
    }
    const d = "M" + p.pts.map(([x, y]) => `${(ox + x * s).toFixed(1)},${(oy + y * s).toFixed(1)}`).join("L") + (p.closed ? "Z" : "");
    els.push(
      <path key={i} d={d} fill="none" stroke={PENS[p.layer % PENS.length].c}
        strokeWidth={Math.max(0.7, s * (Number.isFinite(+p.strokeWidth) && +p.strokeWidth > 0 ? Math.min(10, +p.strokeWidth) : 0.35))} strokeLinecap="round" strokeLinejoin="round" opacity="0.92" />
    );
    if (arrows && p.pts.length > 4) {
      const mid = Math.floor(p.pts.length / 2);
      const a = p.pts[mid - 1], b = p.pts[mid];
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const bx = ox + b[0] * s, by = oy + b[1] * s, r = 4;
      els.push(
        <path key={"a" + i}
          d={`M${bx},${by} L${bx - r * Math.cos(ang - 0.45)},${by - r * Math.sin(ang - 0.45)} M${bx},${by} L${bx - r * Math.cos(ang + 0.45)},${by - r * Math.sin(ang + 0.45)}`}
          stroke={PENS[p.layer % PENS.length].c} strokeWidth="1.1" fill="none" strokeLinecap="round" />
      );
    }
  });
  for (const [i, label] of (ps.inkDecay?.calibration?.labels || []).entries()) {
    els.push(<text key={"stamp-label-" + i} x={ox + label.x * s} y={oy + label.y * s} fill="#444" fontSize={(label.size || 2) * s}>{label.text}</text>);
  }
  /* apuviivat: nodejen overlay-oppaat (vyohyke, pakopiste, suunta) */
  const G = "#E2574A";
  const gEls = [];
  (guides || []).forEach((g, i) => {
    if (g.kind === "rect") {
      gEls.push(<rect key={"g" + i} x={ox + (g.x) * s} y={oy + (g.y) * s} width={g.w * s} height={g.h * s}
        fill="none" stroke={G} strokeWidth="1.2" strokeDasharray="5 4" opacity="0.85" />);
    } else if (g.kind === "text") {
      gEls.push(<text key={"g" + i} x={ox + g.x * s} y={oy + g.y * s} fontSize={(g.size || 2.2) * s} fill={G}>{g.text}</text>);
    } else if (g.kind === "circle") {
      gEls.push(<circle key={"g" + i} cx={ox + g.cx * s} cy={oy + g.cy * s} r={g.r * s}
        fill="none" stroke={G} strokeWidth="1.2" strokeDasharray="5 4" opacity="0.85" />);
    } else if (g.kind === "point") {
      const px = ox + g.x * s, py = oy + g.y * s;
      gEls.push(<g key={"g" + i} stroke={G} strokeWidth="1.2" opacity="0.95">
        <line x1={px - 6} y1={py} x2={px + 6} y2={py} />
        <line x1={px} y1={py - 6} x2={px} y2={py + 6} />
        <circle cx={px} cy={py} r={2.6} fill={G} stroke="none" />
      </g>);
    } else if (g.kind === "poly") {
      const d = "M" + g.pts.map(([x, y]) => `${ox + x * s},${oy + y * s}`).join("L") + (g.open ? "" : "Z");
      gEls.push(<path key={"g" + i} d={d} fill="none" stroke={g.color || G} strokeWidth="1.2" strokeDasharray="5 4" opacity="0.85" />);
    } else if (g.kind === "arrow") {
      const x1 = ox + g.x1 * s, y1 = oy + g.y1 * s, x2 = ox + g.x2 * s, y2 = oy + g.y2 * s;
      const ang = Math.atan2(y2 - y1, x2 - x1), r = 7;
      gEls.push(<g key={"g" + i} stroke={G} strokeWidth="1.4" fill="none" opacity="0.95" strokeLinecap="round">
        <line x1={x1} y1={y1} x2={x2} y2={y2} />
        <path d={`M${x2},${y2} L${x2 - r * Math.cos(ang - 0.4)},${y2 - r * Math.sin(ang - 0.4)} M${x2},${y2} L${x2 - r * Math.cos(ang + 0.4)},${y2 - r * Math.sin(ang + 0.4)}`} />
      </g>);
    }
  });
  /* magneettikerros: suora interaktiivinen overlay (ei guides-kanavaa) */
  const M = "#3FA7FF";
  const mEls = [];
  (magnets || []).forEach(([mx, my], i) => {
    const px = ox + mx * s, py = oy + my * s;
    const rr = Math.max(7, 6 * s);
    mEls.push(
      <g key={"m" + i}
        onPointerDown={onMagnets ? (e) => {
          e.stopPropagation();
          dragRef.current = i;
          const svg = e.currentTarget.ownerSVGElement;
          if (svg && svg.setPointerCapture) try { svg.setPointerCapture(e.pointerId); } catch (err) {}
        } : undefined}
        onDoubleClick={onMagnets ? (e) => { e.stopPropagation(); onMagnets(magnets.filter((_, k) => k !== i)); } : undefined}
        style={{ cursor: onMagnets ? "grab" : "default" }}
        stroke={M} strokeWidth="1.6" opacity="0.95">
        <circle cx={px} cy={py} r={rr} fill="rgba(63,167,255,0.16)" />
        <line x1={px - 4.5} y1={py} x2={px + 4.5} y2={py} />
        <line x1={px} y1={py - 4.5} x2={px} y2={py + 4.5} />
        <text x={px + rr + 3} y={py + 3.5} fontSize="10" fill={M} stroke="none" fontFamily="ui-monospace, monospace">{i + 1}</text>
      </g>
    );
  });
  /* measure layer: up to two draggable points, dashed line, live mm readout */
  const MC = "#FFC24D";
  const msEls = [];
  if (measure && measure.length) {
    const P = measure.map(([x, y]) => [ox + x * s, oy + y * s]);
    if (P.length === 2) {
      const dmm = Math.hypot(measure[1][0] - measure[0][0], measure[1][1] - measure[0][1]);
      msEls.push(<line key="msl" x1={P[0][0]} y1={P[0][1]} x2={P[1][0]} y2={P[1][1]}
        stroke={MC} strokeWidth="1.4" strokeDasharray="6 4" opacity="0.95" pointerEvents="none" />);
      const lbl = dmm.toFixed(1) + " mm";
      const lx = (P[0][0] + P[1][0]) / 2, ly = (P[0][1] + P[1][1]) / 2;
      msEls.push(<g key="mst" pointerEvents="none">
        <rect x={lx - lbl.length * 3.1 - 4} y={ly - 19} width={lbl.length * 6.2 + 8} height={14} rx={3}
          fill="rgba(13,17,23,0.85)" stroke={MC} strokeWidth="0.8" />
        <text x={lx} y={ly - 8.5} textAnchor="middle" fontSize="10" fill={MC}
          fontFamily="ui-monospace, monospace">{lbl}</text>
      </g>);
    }
    measure.forEach(([qx, qy], i) => {
      const px = ox + qx * s, py = oy + qy * s;
      msEls.push(
        <g key={"ms" + i}
          onPointerDown={onMeasure ? (e) => {
            e.stopPropagation();
            measDragRef.current = i;
            const svg = e.currentTarget.ownerSVGElement;
            if (svg && svg.setPointerCapture) try { svg.setPointerCapture(e.pointerId); } catch (err) {}
          } : undefined}
          onDoubleClick={onMeasure ? (e) => { e.stopPropagation(); onMeasure(measure.filter((_, k) => k !== i)); } : undefined}
          style={{ cursor: onMeasure ? "grab" : "default" }}
          stroke={MC} strokeWidth="1.6" opacity="0.95">
          <circle cx={px} cy={py} r={6.5} fill="rgba(255,194,77,0.16)" />
          <line x1={px - 4.5} y1={py} x2={px + 4.5} y2={py} />
          <line x1={px} y1={py - 4.5} x2={px} y2={py + 4.5} />
        </g>
      );
    });
  }
  return (
    <svg width={width} height={height}
      style={{ display: "block", background: T.paper, borderRadius: 4, touchAction: "none", cursor: (measuring && onMeasure && (measure || []).length < 2) || (placing && onMagnets) ? "crosshair" : "default" }}
      onMouseDown={testCrop && onTestCrop ? e => e.stopPropagation() : undefined}
      onPointerDown={testCrop && onTestCrop ? (e) => {
        const [x, y] = toMM(e);
        if (x < 0 || x > W || y < 0 || y > H) return;
        e.stopPropagation();
        onTestCrop({ x: q1(x - testCrop.w / 2), y: q1(y - testCrop.h / 2) });
      } : (placing && onMagnets) || (measuring && onMeasure) ? (e) => {
        const [mx, my] = toMM(e);
        if (mx < 0 || mx > W || my < 0 || my > H) return;
        if (measuring && onMeasure) {
          if ((measure || []).length < 2) onMeasure([...(measure || []), [q1(mx), q1(my)]]);
          return;
        }
        onMagnets([...(magnets || []), [q1(mx), q1(my)]]);
      } : undefined}
      onPointerMove={onMagnets || onMeasure || onTestCrop || importEdit ? (e) => {
        if (importDragRef.current && importEdit) {
          const d = importDragRef.current;
          const [x, y] = toMM(e);
          if (d.kind === "move") importEdit.onChange({ offx: q1(d.offx + x - d.x), offy: q1(d.offy + y - d.y) });
          else if (d.kind === "size") {
            const radius = Math.hypot(x - d.cx, y - d.cy);
            importEdit.onChange({ editScale: Math.max(1, Math.min(500, Math.round(d.size * radius / Math.max(0.001, d.radius)))) });
          } else if (d.kind === "rotate") {
            const angle = Math.atan2(y - d.cy, x - d.cx);
            const delta = Math.atan2(Math.sin(angle - d.angle), Math.cos(angle - d.angle));
            importEdit.onChange({ rotation: Math.max(-180, Math.min(180, Math.round(d.rotation + delta * 180 / Math.PI))) });
          }
          return;
        }
        if (cropDragRef.current && onTestCrop) {
          const [x, y] = toMM(e), d = cropDragRef.current;
          onTestCrop({ x: q1(d.x + x - d.px), y: q1(d.y + y - d.py) });
          return;
        }
        const i = dragRef.current, j = measDragRef.current;
        if (i < 0 && j < 0) return;
        const [mx, my] = toMM(e);
        const cx = q1(Math.min(W, Math.max(0, mx))), cy = q1(Math.min(H, Math.max(0, my)));
        if (j >= 0 && onMeasure) { onMeasure((measure || []).map((q, k) => k === j ? [cx, cy] : q)); return; }
        if (i >= 0 && onMagnets) onMagnets(magnets.map((q, k) => k === i ? [cx, cy] : q));
      } : undefined}
      onPointerUp={onMagnets || onMeasure || onTestCrop || importEdit ? () => { dragRef.current = -1; measDragRef.current = -1; cropDragRef.current = null; importDragRef.current = null; } : undefined}
      onPointerCancel={() => { cropDragRef.current = null; dragRef.current = -1; measDragRef.current = -1; importDragRef.current = null; }}>
      <rect x={ox} y={oy} width={W * s} height={H * s} fill="none" stroke={T.paperLine} strokeWidth="1" />
      {bg && bg.src ? (
        <image key="bg" href={bg.src}
          x={ox + (bg.cx - bg.w / 2) * s} y={oy + (bg.cy - bg.h / 2) * s}
          width={Math.max(0, bg.w * s)} height={Math.max(0, bg.h * s)}
          transform={`rotate(${bg.rotDeg || 0} ${ox + bg.cx * s} ${oy + bg.cy * s})`}
          opacity={bg.opacity == null ? 0.4 : bg.opacity}
          style={bg.gray ? { filter: "grayscale(1)" } : undefined}
          preserveAspectRatio="none" />
      ) : null}
      {els}
      {gEls}
      {mEls}
      {msEls}
      {importEdit && (() => {
        const b = importEdit.bbox;
        const x = ox + b.x * s, y = oy + b.y * s, w = Math.max(4, b.w * s), h = Math.max(4, b.h * s);
        const sizeX = Math.min(width - 9, x + w), sizeY = Math.min(height - 9, y + h);
        const rotY = y < 30 ? y + 20 : y - 20;
        const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
        const begin = (e, kind) => {
          e.stopPropagation();
          const [mx, my] = toMM(e);
          importDragRef.current = { kind, x: mx, y: my, cx, cy,
            offx: Number(importEdit.params.offx) || 0, offy: Number(importEdit.params.offy) || 0,
            size: Number(importEdit.params.editScale) || 100, rotation: Number(importEdit.params.rotation) || 0,
            radius: Math.hypot(mx - cx, my - cy), angle: Math.atan2(my - cy, mx - cx) };
          try { e.currentTarget.ownerSVGElement.setPointerCapture(e.pointerId); } catch (err) {}
        };
        return <g data-import-edit="true" stroke={T.accent}>
          <rect aria-label="Drag imported drawing" x={x} y={y} width={w} height={h}
            fill="rgba(226,87,74,0.025)" strokeWidth="1.4" strokeDasharray="5 4" style={{ cursor: "move" }}
            onMouseDown={e => e.stopPropagation()} onPointerDown={e => begin(e, "move")} />
          <circle aria-label="Scale imported drawing" cx={sizeX} cy={sizeY} r="8"
            fill={T.paper} strokeWidth="2" style={{ cursor: "nwse-resize" }}
            onMouseDown={e => e.stopPropagation()} onPointerDown={e => begin(e, "size")} />
          <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={rotY} pointerEvents="none" />
          <circle aria-label="Rotate imported drawing" cx={x + w / 2} cy={rotY} r="8"
            fill={T.paper} strokeWidth="2" style={{ cursor: "grab" }}
            onMouseDown={e => e.stopPropagation()} onPointerDown={e => begin(e, "rotate")} />
        </g>;
      })()}
      {testCrop && testCrop.fits && <g data-test-crop="true">
        <path d={`M${ox},${oy}h${W * s}v${H * s}h${-W * s}Z M${ox + (testCrop.x + testCrop.margin) * s},${oy + (testCrop.y + testCrop.margin) * s}h${(testCrop.w - 2 * testCrop.margin) * s}v${(testCrop.h - 2 * testCrop.margin) * s}h${-(testCrop.w - 2 * testCrop.margin) * s}Z`}
          fill="rgba(23,26,32,0.3)" fillRule="evenodd" pointerEvents="none" />
        <rect aria-label="Test crop frame" x={ox + testCrop.x * s} y={oy + testCrop.y * s} width={testCrop.w * s} height={testCrop.h * s}
          fill="transparent" stroke={T.accent} strokeWidth="1" style={{ cursor: onTestCrop ? "move" : "default" }}
          onDoubleClick={e => e.stopPropagation()}
          onPointerDown={onTestCrop ? (e) => {
            e.stopPropagation();
            const [px, py] = toMM(e);
            cropDragRef.current = { px, py, x: testCrop.x, y: testCrop.y };
            try { e.currentTarget.ownerSVGElement.setPointerCapture(e.pointerId); } catch (err) {}
          } : undefined} />
        <rect aria-label="Test crop drawing area" x={ox + (testCrop.x + testCrop.margin) * s} y={oy + (testCrop.y + testCrop.margin) * s}
          width={(testCrop.w - 2 * testCrop.margin) * s} height={(testCrop.h - 2 * testCrop.margin) * s}
          fill="none" stroke={T.accent} strokeWidth="1.5" strokeDasharray="8 4" pointerEvents="none" />
        <text x={ox + testCrop.x * s + 5} y={oy + testCrop.y * s + 15} fill={T.accent} fontSize="11" fontFamily={mono} pointerEvents="none">
          {testCrop.label} · 1:1
        </text>
      </g>}
    </svg>
  );
}

function OutPreview({ out, W, H, width, arrows }) {
  const v = out ? out[0] : undefined;
  const drawing = useMemo(() => v?.paths ? clipToCanvas(v, { W, H }) : null, [v, W, H]);
  if (drawing) return <PathsSVG ps={drawing} W={W} H={H} width={width} height={width * (H / W)} arrows={arrows} />;
  if (isStyle(v)) {
    const sample = { paths: [{ pts: Array.from({ length: 80 }, (_, i) => [4 + (i / 79) * 92, 12 + Math.sin(i / 8) * 6]), closed: false, layer: 0 }] };
    const styled = applyStyle(sample, v);
    return <PathsSVG ps={styled} W={100} H={24} width={width} height={Math.max(40, width * 0.24)} />;
  }
  if (out && out.length && out.every((x) => typeof x === "number")) {
    return (
      <div style={{ background: "#12151B", borderRadius: 4, padding: "10px 12px", display: "flex", gap: 12, flexWrap: "wrap" }}>
        {out.map((n, i) => (
          <div key={i} style={{ textAlign: "center" }}>
            {out.length > 1 && <div style={{ fontSize: 8, color: T.dim }}>{i + 1}</div>}
            <div style={{ fontSize: 17, color: T.value, fontVariantNumeric: "tabular-nums" }}>
              {Math.abs(n) >= 100 ? n.toFixed(1) : n.toFixed(2)}
            </div>
          </div>
        ))}
      </div>
    );
  }
  return <div style={{ background: "#12151B", borderRadius: 4, padding: 12, fontSize: 10, color: T.dim }}>—</div>;
}

/* ============================================================
   PARAMETRI-UI
   ============================================================ */
function NumBox({ value, onChange, width = 52, disabled, min, max }) {
  const [txt, setTxt] = useState(String(value));
  useEffect(() => setTxt(typeof value === "number" ? String(Math.round(value * 100) / 100) : String(value)), [value]);
  const commit = () => {
    let v = parseFloat(String(txt).replace(",", "."));
    if (!isNaN(v)) {
      if (typeof min === "number") v = Math.max(min, v);
      if (typeof max === "number") v = Math.min(max, v);
      onChange(v);
      setTxt(String(v));
    } else setTxt(String(value));
  };
  return (
    <input type="text" value={txt} inputMode="decimal" disabled={disabled}
      onChange={(e) => setTxt(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => { if (e.key === "Enter") { commit(); e.target.blur(); } }}
      style={{
        width, background: disabled ? "#1A1E27" : T.panel2, color: disabled ? T.value : T.text,
        border: `1px solid ${T.line}`, borderRadius: 3, fontSize: 11, padding: "3px 5px",
        textAlign: "right", fontFamily: "inherit", fontVariantNumeric: "tabular-nums",
      }} />
  );
}

function ParamRow({ def, sourceInfo, value, onChange, wired, inactive, liveVal, portRef, portProps, optionInputs, onFileText, fileMode, fileLabel, fileAccept, onPromote }) {
  if (value === undefined) value = def.def;
  const lbl = { fontSize: 10, color: T.dim, letterSpacing: "0.02em" };
  const dot = portRef ? (
    <div ref={portRef} {...portProps}
      style={{
        position: "absolute", left: -17, top: 4, width: 9, height: 9, borderRadius: "50%",
        background: wired ? T.value : T.bg, border: `2px solid ${T.value}`, cursor: "crosshair", zIndex: 2,
      }} />
  ) : null;
  if (inactive && wired && def.type !== "multi") return (
    <div data-inactive-parameter={def.key} title={sourceInfo?.text || "Drag the port to disconnect."}
      style={{ marginBottom: 7, position: "relative", display: "flex", gap: 6, alignItems: "center", minHeight: 18 }}>
      {dot}<span style={{ ...lbl, flex: 1 }}>{def.label} ◈</span>
      <span style={{ ...lbl, fontSize: 9 }}>{sourceInfo?.text || "Not used in this mode"}</span>
    </div>
  );
  if (def.type === "slider" || def.type === "number") {
    const shown = wired && typeof liveVal === "number" ? Math.round(liveVal * 100) / 100 : value;
    return (
      <div style={{ marginBottom: 7, position: "relative" }}>
        {dot}
        <div style={{ display: "flex", alignItems: "center", marginBottom: 2, gap: 6 }}>
          <div style={{ ...lbl, flex: 1 }}>
            {def.label}
            {wired && <span style={{ color: T.value, marginLeft: 5 }}>◈</span>}
            {onPromote && (
              <span onClick={onPromote} title="Promote to group face"
                style={{ marginLeft: 6, cursor: "pointer", color: T.dim, fontSize: 11 }}>☆</span>
            )}
          </div>
          <NumBox value={shown} onChange={onChange} disabled={wired} min={def.min} max={def.max} />
        </div>
        <input type="range" min={def.min} max={def.max} step={def.step}
          value={Math.min(def.max, Math.max(def.min, shown))}
          disabled={wired}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          style={{ width: "100%", accentColor: wired ? T.value : T.accent, height: 14, display: "block", opacity: wired ? 0.55 : 1 }} />
      </div>
    );
  }
  const rowS = { display: "flex", alignItems: "center", gap: 6, marginBottom: 6, position: "relative" };
  if (def.type === "select") {
    return (
      <div style={rowS}>
        <div style={{ ...lbl, width: 100, flexShrink: 0 }}>{def.label}</div>
        <select value={value} onChange={(e) => onChange(e.target.value)}
          style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, fontSize: 10, padding: "3px 4px" }}>
          {def.options.map((o) => <option key={o} value={o}>{def.optionLabel?.(o) ?? o}</option>)}
        </select>
      </div>
    );
  }
  if (def.type === "multi") {
    const cur = Array.isArray(value) ? value : [];
    const toggle = (o) => onChange(cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o]);
    return (
      <div style={{ marginBottom: 6 }}>
        <div style={{ ...lbl, marginBottom: 3 }}>{def.label}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {def.options.map((o, i) => inactive && !optionInputs?.[i]?.wired ? null : (
            <ParamRow key={o} def={{ key: `${def.key}[${i}]`, label: o, type: "check" }}
              value={cur.includes(o)} onChange={() => toggle(o)} inactive={inactive}
              liveVal={Array.isArray(liveVal) ? liveVal.includes(o) : undefined} {...optionInputs?.[i]} />
          ))}
        </div>
      </div>
    );
  }
  if (def.type === "check") {
    return (
      <div style={rowS}>
        {dot}
        <div style={{ ...lbl, flex: 1 }}>{def.label}{wired && <span style={{ color: T.value, marginLeft: 5 }}>◈</span>}</div>
        <input type="checkbox" aria-label={def.label} checked={wired && typeof liveVal === "boolean" ? liveVal : !!value} disabled={wired}
          title={wired ? "Controlled by wire: below 0.5 Off, 0.5 or above On" : undefined}
          onChange={(e) => onChange(e.target.checked)} style={{ accentColor: wired ? T.value : T.accent }} />
      </div>
    );
  }
  if (def.type === "seed") {
    const shown = wired && typeof liveVal === "number" ? liveVal : value;
    return (
      <div style={rowS}>
        {dot}
        <div style={{ ...lbl, flex: 1 }}>
          {def.label}
          {wired && <span style={{ color: T.value, marginLeft: 5 }}>◈</span>}
        </div>
        <NumBox value={shown} onChange={(v) => onChange(Math.round(v))} width={56} disabled={wired} min={def.min} max={def.max} />
        <button onClick={() => !wired && onChange(Math.floor(Math.random() * 9999))}
          style={{ background: T.panel2, border: `1px solid ${T.line}`, color: T.text, borderRadius: 3, fontSize: 11, cursor: wired ? "default" : "pointer", padding: "2px 7px", opacity: wired ? 0.4 : 1 }}>
          ⚄
        </button>
      </div>
    );
  }
  if (def.type === "tilepoints") return <TileEditor value={value} onChange={onChange} label={def.label} theme={T} />;
  if (def.type === "drawpath") return <DrawnPathEditor pointsOnly={def.pointsOnly} maxPoints={def.maxPoints} value={value} onChange={onChange} label={def.label} closed={def.closed} smoothness={def.smoothness} paperW={def.paperW} paperH={def.paperH} margin={def.margin} theme={T} />;
  if (def.type === "patterngrid") return <PatternTileEditor value={value} onChange={onChange} label={def.label} grid={def.grid} theme={T} />;
  if (def.type === "text") {
    return (
      <div style={{ marginBottom: 6 }}>
        <div style={{ ...lbl, marginBottom: 2 }}>{def.label}</div>
        <input type="text" value={value || ""} onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          style={{
            width: "100%", background: T.panel2, color: T.text, border: `1px solid ${T.line}`,
            borderRadius: 3, fontSize: 10, padding: "3px 6px", fontFamily: "inherit",
          }} />
      </div>
    );
  }
  if (def.type === "file") {
    const readFile = (e) => {
      const f = e.target.files && e.target.files[0];
      if (f && onFileText) {
        const r = new FileReader();
        r.onload = () => onFileText(String(r.result), f.name);
        if (fileMode === "dataurl") r.readAsDataURL(f);
        else r.readAsText(f);
      }
      e.target.value = "";
    };
    const pickerStyle = {
      background: T.panel2, border: `1px solid ${T.accent}55`, color: T.text, borderRadius: 3,
      fontSize: 10, padding: "4px 9px", cursor: "pointer", flexShrink: 0,
    };
    return (
      <div style={{ ...rowS, gap: 8 }}>
        <label style={pickerStyle}>
          {fileLabel || "Choose SVG…"}
          <input type="file" accept={fileAccept || (fileMode === "dataurl" ? "image/*" : ".svg,image/svg+xml")} style={{ display: "none" }}
            onChange={readFile} />
        </label>
        <div style={{ ...lbl, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: value ? T.text : T.dim }}>
          {value || "no file"}
        </div>
      </div>
    );
  }
  if (def.type === "pen") {
    return (
      <div style={rowS}>
        <div style={{ ...lbl, width: 100, flexShrink: 0 }}>{def.label}</div>
        <div style={{ display: "flex", gap: 3, flex: 1, flexWrap: "wrap" }}>
          {PENS.map((pen, i) => (
            <div key={i} onClick={() => onChange(i)} title={i + ": " + pen.name}
              style={{
                width: 13, height: 13, borderRadius: "50%", background: pen.c, cursor: "pointer",
                border: value === i ? "2px solid " + T.accent : "2px solid transparent",
                boxShadow: value === i ? "0 0 0 1px " + T.accent : "none",
              }} />
          ))}
        </div>
      </div>
    );
  }
  return null;
}

/* ============================================================
   PÄÄSOVELLUS
   ============================================================ */
let NEXT_ID = 300;
const NODE_W = 272;
const PORT_Y0 = 46;
const PORT_DY = 17;
const AREA_W = 3000, AREA_H = 2000;

function defaults(type) {
  const o = {};
  DEFS[type].params.forEach((p) => (o[p.key] = p.def));
  return o;
}
function levelOf(root, stack) {
  let lvl = root;
  for (const gid of stack) {
    const g = lvl.nodes.find((n) => n.id === gid);
    if (!g || !g.data) return lvl;
    lvl = g.data;
  }
  return lvl;
}
function updateAt(level, stack, fn) {
  if (!stack.length) return { ...level, ...fn(level) };
  const [gid, ...rest] = stack;
  return { ...level, nodes: level.nodes.map((n) => (n.id === gid ? { ...n, data: updateAt(n.data, rest, fn) } : n)) };
}

export { evaluateAt, toSVG, routeOptimize };
export default function App({ previewWorker } = {}) {
  const [canvasW, setCanvasW] = useState(300);
  const [canvasH, setCanvasH] = useState(200);
  /* --- Mega canvas: compose works larger than one sheet; export slices into numbered tiles --- */
  const [megaOn, setMegaOn] = useState(false);
  const [megaC, setMegaC] = useState(2);   /* columns of sheets */
  const [megaR, setMegaR] = useState(2);   /* rows of sheets */
  const [megaSeam, setMegaSeam] = useState(5);
  const [megaLabels, setMegaLabels] = useState(false);
  const [megaMode, setMegaMode] = useState("Overlap"); /* Overlap: sheets repeat the seam strip (cut & butt-join). Gap: seam strip is skipped (mount with spacing). */
  const [megaMarks, setMegaMarks] = useState(true);
  const [megaMarkPen, setMegaMarkPen] = useState(0); /* own pen for marks: pencil / fine liner */
  const [megaKind, setMegaKind] = useState("Sheets"); /* Sheets: grid of paper sheets | Roll: wallpaper strips */
  const [rollW, setRollW] = useState(530);         /* wallpaper roll width mm */
  const [rollLen, setRollLen] = useState(2400);    /* strip length mm (e.g. wall height) */
  const [rollStrips, setRollStrips] = useState(2); /* adjacent strips */
  const [rollSeg, setRollSeg] = useState(800);     /* plotted piece length per machine setup mm */
  const [jigN, setJigN] = useState(5);
  const [jigShow, setJigShow] = useState(false); /* auto magnet positions in preview */
  const [jigMode, setJigMode] = useState("Auto"); /* Auto | Manual */
  const [manualMags, setManualMags] = useState([]); /* [[x,y] mm], mega: mega-coords */
  const [jigPlace, setJigPlace] = useState(false); /* click-to-place armed */
  const [measureOn, setMeasureOn] = useState(false); /* preview measure tool armed */
  const [measurePts, setMeasurePts] = useState([]); /* 0..2 points [x,y] mm, preview coords */
  const [testCrop, setTestCrop] = useState({ active: false, paper: "a4-portrait", margin: DEFAULT_TEST_MARGIN });
  const [testCropError, setTestCropError] = useState("");
  const [directionPassError, setDirectionPassError] = useState("");
  const [previewViewport, setPreviewViewport] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const resize = () => setPreviewViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  const [jigGrid, setJigGrid] = useState(10);
  const [jigClear, setJigClear] = useState(12);
  const [jigMargin, setJigMargin] = useState(10);
  const [jigSpacing, setJigSpacing] = useState(40);
  const megaRoll = megaOn && megaKind === "Roll";
  const rollPieces = Math.max(1, Math.ceil(rollLen / Math.max(1, rollSeg)));
  const megaCols = megaRoll ? rollStrips : megaC;
  const megaRows = megaRoll ? rollPieces : megaR;
  const megaW = megaOn
    ? (megaRoll
      ? (megaMode === "Gap" ? rollStrips * rollW + (rollStrips - 1) * megaSeam : rollStrips * rollW - (rollStrips - 1) * megaSeam)
      : (megaMode === "Gap" ? megaC * canvasW + (megaC - 1) * megaSeam : megaC * canvasW - (megaC - 1) * megaSeam))
    : canvasW;
  const megaH = megaOn ? (megaRoll ? rollLen : (megaMode === "Gap" ? megaR * canvasH + (megaR - 1) * megaSeam : megaR * canvasH - (megaR - 1) * megaSeam)) : canvasH;
  const testRect = testCropRect(testCrop, megaW, megaH);
  /* machine templates live in src/machine.js (DEFAULT_MACHINE, DEFAULT_MACHINE_B, DEFAULT_MACHINE_C, DEFAULT_SVG_MACHINE) */
  const [machines, setMachines] = useState(() => assignIds([DEFAULT_MACHINE, DEFAULT_MACHINE_B, DEFAULT_MACHINE_C, DEFAULT_NEEDLE_MACHINE, DEFAULT_STAMP_MACHINE]));
  const [helpFor, setHelpFor] = useState(null); /* node id whose help tooltip is open */
  const [setupFor, setSetupFor] = useState(null); /* node id in slider-setup mode */
  const [nodeNicks, setNodeNicks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("muusia-nicks") || "{}") || {}; } catch (e) { return {}; }
  }); /* per node TYPE, user-level */
  const setNick = (type, nick) => setNodeNicks((m) => {
    const n = { ...m };
    if (nick && nick.trim()) n[type] = nick.trim(); else delete n[type];
    try { localStorage.setItem("muusia-nicks", JSON.stringify(n)); } catch (e) {}
    return n;
  });
  const [nodeFavs, setNodeFavs] = useState(() => {
    try { const a = JSON.parse(localStorage.getItem("muusia-favs") || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }); /* favorite node TYPE keys in user pick order, user-level */
  const toggleFav = (type) => setNodeFavs((a) => {
    const n = a.includes(type) ? a.filter((t) => t !== type) : [...a, type];
    try { localStorage.setItem("muusia-favs", JSON.stringify(n)); } catch (e) {}
    return n;
  });
  const [nodeUse, setNodeUse] = useState(() => {
    try { return JSON.parse(localStorage.getItem("muusia-use") || "{}") || {}; } catch (e) { return {}; }
  }); /* per node TYPE add counter, user-level */
  const bumpUse = (type) => setNodeUse((m) => {
    const n = { ...m, [type]: (m[type] || 0) + 1 };
    try { localStorage.setItem("muusia-use", JSON.stringify(n)); } catch (e) {}
    return n;
  });
  const [machineIdx, setMachineIdx] = useState(0);
  const prof = machines[Math.min(machineIdx, machines.length - 1)];
  const setProf = (fn) => setMachines((ms) => ms.map((m, i) =>
    i === Math.min(machineIdx, ms.length - 1) ? (typeof fn === "function" ? fn(m) : fn) : m));
  /* export-workflow gate: every G-code route goes through these two; an svg-external profile gets the refusal text */
  const gcodeProf = isGcodeWorkflow(prof);
  const toGcodeGated = (ps, c) => {
    if (!gcodeProf) return gcodeRefusal(prof);
    if (primaryPS.needleJob && !ps.needleJob) return "; Needle export blocked. Use the complete original job.";
    if (ps.brushInk || ps.brushInkInvalid || primaryPS.brushInk || primaryPS.brushInkInvalid || prof.toolMode === "brush" || ps.paths.some(p => p.__brushInk))
      return brushInkGcode(ps, c, prof, {allowPlan: !megaOn && !testCrop.active});
    if (ps.inkDecayInvalid || ((primaryPS.inkDecay || primaryPS.inkDecayInvalid) && !ps.inkDecay)
      || (ps.paths.some(p => p.__stamp) && !ps.inkDecay))
      return "; MUUSIA: Stamp G-code export blocked.\n; Select Stamp / Ink Decay last. Cropping, tiling, merging and downstream edits require a new stamp plan.\n";
    if (ps.inkDecay) return inkDecayGcode(ps, c, prof);
    if (prof.toolMode === "stamp") return "; MUUSIA: Stamp G-code export blocked.\n; Select the Stamp / Ink Decay node for this machine profile.\n";
    return toGcode(ps, c, prof);
  };
  const jigGcodeGated = (positions, pr, w, h, label) => (gcodeProf ? jigGcode(positions, pr, w, h, label) : { text: gcodeRefusal(prof), warnings: ["G-code export is disabled for an External SVG profile"] });
  const setWorkflow = (wf) => setProf((pr) => convertWorkflow(pr, wf));
  const exportMachine = () => {
    const blob = new Blob([writeMachineFile(prof)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (prof.name || "machine").replace(/[^a-z0-9]+/gi, "-").toLowerCase() + ".muusia-machine.json";
    a.click();
  };
  const importMachine = (text) => {
    try {
      const data = JSON.parse(text);
      const r = readMachineFile(data);           /* v1 / bare -> legacy gcode; v2 -> as declared; invalid -> error, list untouched */
      if (r.error) { alert("Could not read machine profile: " + r.error); return; }
      setMachines((ms) => [...ms, { ...r.prof, id: nextId(ms) }]);
      setMachineIdx(machines.length);
    } catch (e) { alert("Could not read machine profile: " + e.message); }
  };
  const addMachine = () => {
    setMachines((ms) => [...ms, { ...prof, id: nextId(ms), name: (prof.name || "machine") + " copy" }]);
    setMachineIdx(machines.length);
  };
  const deleteMachine = () => {
    if (machines.length < 2) return;
    setMachines((ms) => ms.filter((_, i) => i !== machineIdx));
    setMachineIdx((i) => Math.max(0, i - 1));
  };
  const [projName, setProjName] = useState("patch");
  const [mchOpen, setMchOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  const [root, setRoot] = useState(() => ({
    nodes: [
      { id: 1, type: "viiva", x: 40, y: 60, params: defaults("viiva") },
      { id: 2, type: "grid", x: 380, y: 40, params: defaults("grid") },
      { id: 3, type: "aaltoilu", x: 730, y: 90, params: defaults("aaltoilu") },
      { id: 4, type: "radat", x: 380, y: 620, params: defaults("radat") },
      { id: 5, type: "mask", x: 1080, y: 260, params: defaults("mask") },
      { id: 6, type: "arvo", x: 40, y: 620, params: defaults("arvo") },
      { id: 7, type: "fan", x: 40, y: 800, params: defaults("fan") },
    ],
    edges: [
      { id: "e1", from: 1, fromPort: 0, to: 2, toPort: 0 },
      { id: "e2", from: 2, fromPort: 0, to: 3, toPort: 0 },
      { id: "e3", from: 3, fromPort: 0, to: 5, toPort: 0 },
      { id: "e4", from: 4, fromPort: 0, to: 5, toPort: 1 },
      { id: "e5", from: 6, fromPort: 0, to: 7, toPort: 0 },
      { id: "e6", from: 7, fromPort: 0, to: 3, toPort: "p:amp" },
    ],
  }));
  const [stack, setStack] = useState([]);
  const [selIds, setSelIds] = useState([5]);
  const [showArrows, setShowArrows] = useState(false);
  const [bigPreview, setBigPreview] = useState(false);
  const [pensOpen, setPensOpen] = useState(false);
  const [kbOpen, setKbOpen] = useState(false); /* keyboard shortcuts popover */
  const [guideOpen, setGuideOpen] = useState(false);
  const toolbarRef = useRef(null);
  const [focusOn, setFocusOn] = useState(false);        /* Focus mode (F): node strip + big preview */
  const [focusWatch, setFocusWatch] = useState(null);   /* locked WATCH node id; null = follow EDIT */
  const [focusGuides, setFocusGuides] = useState(true); /* overlay guides toggle in focus preview */
  const [lastSel, setLastSel] = useState(null);         /* last selected node id: preview fallback */
  const [pensVer, setPensVer] = useState(0);
  const [gcode, setGcode] = useState(null);

  const lvl = levelOf(root, stack);
  const primary = selIds.length ? selIds[selIds.length - 1]
    : (lastSel != null && lvl.nodes.some((n) => n.id === lastSel) ? lastSel : null);
  const setLevel = (fn) => setRoot((r) => updateAt(r, stack, fn));
  const setNodesL = (up) => setLevel((l) => ({ nodes: typeof up === "function" ? up(l.nodes) : up }));
  const setEdgesL = (up) => setLevel((l) => ({ edges: typeof up === "function" ? up(l.edges) : up }));
  useEffect(() => { if (selIds.length) setLastSel(selIds[selIds.length - 1]); }, [selIds]);

  /* --- animaatio: freimit --- */
  const fileLoadRef = useRef(new Map());
  const [frameCount, setFrameCount] = useState(12);
  const [animBusy, setAnimBusy] = useState(0);
  const [includeReplay,setIncludeReplay] = useState(false);
  const [frameExportOrder, setFrameExportOrder] = useState("frames");
  const [frameNotice,setFrameNotice] = useState("");
  const [animExportError, setAnimExportError] = useState("");
  const [frameIdx, setFrameIdx] = useState(0);
  const [animPlay, setAnimPlay] = useState(false);
  const ctx = useMemo(() => ({ W: megaW, H: megaH, frameIdx, frameCount, machine: machineCtx(prof) }), [megaW, megaH, frameIdx, frameCount, prof]);
  const [customNodes, setCustomNodes] = useState([]); /* [{key, source}] */
  const evalResult = useEvaluation({ root, stack, ctx, pensVer, primary, focusWatch, previewWorker:customNodes.length ? null : previewWorker, evaluateAt, pens:PENS });
  useEffect(() => {
    if (!animPlay || evalResult.pending || evalResult.failure) return;
    const timer = setTimeout(() => setFrameIdx(i => (i + 1) % Math.max(1,frameCount)),170);
    return () => clearTimeout(timer);
  }, [animPlay,frameCount,frameIdx,evalResult.pending,evalResult.failure]);
  const results = evalResult.out;
  const pvals = evalResult.pvals;

  /* --- porttien mitatut sijainnit (johtoja varten) --- */
  const portEls = useRef({});
  const cardEls = useRef({});
  const [portPos, setPortPos] = useState({});
  const lastPosStr = useRef("");
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const regPort = (key) => (el) => { if (el) portEls.current[key] = el; else delete portEls.current[key]; };
  const regCard = (id) => (el) => { if (el) cardEls.current[id] = el; else delete cardEls.current[id]; };
  useEffect(() => {
    const m = {};
    for (const key of Object.keys(portEls.current)) {
      const el = portEls.current[key];
      const id = key.split("|")[0];
      const card = cardEls.current[id];
      if (!card || !el || !el.isConnected) continue;
      const cr = card.getBoundingClientRect(), pr = el.getBoundingClientRect();
      m[key] = Math.round((pr.top - cr.top + pr.height / 2) / zoomRef.current);
    }
    const s = JSON.stringify(m);
    if (s !== lastPosStr.current) { lastPosStr.current = s; setPortPos(m); }
  });
  const portY = (id, portKey, fallbackIdx) => {
    const v = portPos[id + "|" + portKey];
    return v !== undefined ? v : PORT_Y0 + (fallbackIdx || 0) * PORT_DY;
  };

  /* --- valinta --- */
  const selectNode = (id, shift) => {
    setSelIds((cur) => {
      if (shift) return cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      return cur.includes(id) && cur.length === 1 ? cur : [id];
    });
  };
  useEffect(() => { setSelIds([]); setGcode(null); }, [stack.length]);

  /* --- raahaus + johdotus --- */
  const drag = useRef(null);
  const pending = useRef(null);
  const [pendingWire, setPendingWire] = useState(null);
  const areaRef = useRef(null);

  const areaXY = (e) => {
    const rect = areaRef.current.getBoundingClientRect();
    return [
      (e.clientX - rect.left + areaRef.current.scrollLeft) / zoomRef.current,
      (e.clientY - rect.top + areaRef.current.scrollTop) / zoomRef.current,
    ];
  };
  const onNodeMouseDown = (e, id) => {
    const shift = e.shiftKey;
    const [mx, my] = areaXY(e);
    setSelIds((cur) => {
      const next = shift ? (cur.includes(id) ? cur : [...cur, id]) : cur.includes(id) ? cur : [id];
      const list = next.map((nid) => {
        const n = lvl.nodes.find((q) => q.id === nid);
        return n ? { id: nid, dx: mx - n.x, dy: my - n.y } : null;
      }).filter(Boolean);
      drag.current = { ids: list };
      return next;
    });
    e.preventDefault();
  };
  const onAreaMouseMove = (e) => {
    if (!(e.buttons & 1) && (drag.current || pending.current)) {
      drag.current = null; pending.current = null; setPendingWire(null);
      return;
    }
    if (drag.current) {
      const [mx, my] = areaXY(e);
      const map = Object.fromEntries(drag.current.ids.map((d) => [d.id, d]));
      setNodesL((ns) => ns.map((n) => (map[n.id] ? { ...n, x: Math.max(0, mx - map[n.id].dx), y: Math.max(0, my - map[n.id].dy) } : n)));
    } else if (pending.current) {
      const fromNode = lvl.nodes.find((n) => n.id === pending.current.from);
      if (fromNode) {
        const [mx, my] = areaXY(e);
        setPendingWire({
          x1: fromNode.x + NODE_W,
          y1: fromNode.y + portY(fromNode.id, "out:" + (pending.current.fromPort || 0), pending.current.fromPort || 0),
          x2: mx, y2: my, type: pending.current.type,
        });
      }
    }
  };
  const onAreaMouseUp = () => { drag.current = null; pending.current = null; setPendingWire(null); };
  /* Release anywhere: mouseup used to be handled only on the area div, so
     releasing over the palette / panels / outside the window left
     drag.current set and the node followed the mouse on re-entry. Bubble
     phase: port finishWire handlers run before this, wiring unaffected. */
  useEffect(() => {
    const upAnywhere = () => { drag.current = null; pending.current = null; setPendingWire(null); };
    window.addEventListener("mouseup", upAnywhere);
    window.addEventListener("blur", upAnywhere);
    return () => {
      window.removeEventListener("mouseup", upAnywhere);
      window.removeEventListener("blur", upAnywhere);
    };
  }, []);
  const onAreaClick = (e) => { if (e.target === e.currentTarget || e.target.tagName === "svg") setSelIds([]); };

  const startWire = (e, fromId, fromPort, type) => {
    pending.current = { from: fromId, fromPort, type };
    e.stopPropagation(); e.preventDefault();
  };
  const finishWire = (e, toId, toPort, expectType) => {
    const target = toPort === "p:count" && DEFS[lvl.nodes.find(n=>n.id===toId)?.type];
    const structural = typeof target?.ins === "function" || typeof target?.outs === "function";
    if (!structural && pending.current && pending.current.from !== toId && pending.current.type === expectType) {
      const { from, fromPort } = pending.current;
      setEdgesL((es) => [
        ...es.filter((ed) => !(ed.to === toId && ed.toPort === toPort)),
        { id: "e" + NEXT_ID++, from, fromPort, to: toId, toPort },
      ]);
    }
    pending.current = null; setPendingWire(null);
    e.stopPropagation();
  };
  /* tartu kytkettyyn sisääntuloporttiin: irrota johto käteen */
  const detachWire = (e, toId, toPort) => {
    const edge = lvl.edges.find((ed) => ed.to === toId && ed.toPort === toPort);
    if (!edge) return false;
    const src = lvl.nodes.find((n) => n.id === edge.from);
    const t = src ? (defOuts(src)[edge.fromPort || 0] || {}).type : "paths";
    setEdgesL((es) => es.filter((x) => x.id !== edge.id));
    pending.current = { from: edge.from, fromPort: edge.fromPort || 0, type: t };
    e.stopPropagation(); e.preventDefault();
    return true;
  };

  /* --- zoom --- */
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const onWheel = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      const z = zoomRef.current;
      const nz = Math.min(2.2, Math.max(0.3, z * (e.deltaY < 0 ? 1.12 : 0.9)));
      if (nz === z) return;
      const sl = el.scrollLeft, st = el.scrollTop;
      setZoom(nz);
      requestAnimationFrame(() => {
        el.scrollLeft = ((sl + mx) * nz) / z - mx;
        el.scrollTop = ((st + my) * nz) / z - my;
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);
  const zoomBtn = (dir) => {
    const z = zoomRef.current;
    setZoom(Math.min(2.2, Math.max(0.3, dir > 0 ? z * 1.2 : z / 1.2)));
  };

  /* --- toiminnot --- */
  const cardBoxH = (id) => (cardEls.current[id] && cardEls.current[id].offsetHeight) || 300;
  const addNode = (type) => {
    const sl = areaRef.current ? areaRef.current.scrollLeft / zoom : 0;
    const st = areaRef.current ? areaRef.current.scrollTop / zoom : 0;
    const vw = areaRef.current ? areaRef.current.clientWidth / zoom : 900;
    const vh = areaRef.current ? areaRef.current.clientHeight / zoom : 600;
    /* find empty space in the visible viewport: coarse grid scan against
       measured card boxes (+14 air); fall back to the old stagger when full */
    const boxes = lvl.nodes.map((n) => ({ x: n.x, y: n.y, w: NODE_W, h: cardBoxH(n.id) }));
    const free = (x, y) =>
      boxes.every((b) => x + NODE_W + 14 <= b.x || b.x + b.w + 14 <= x || y + 314 <= b.y || b.y + b.h + 14 <= y);
    let px = sl + 80 + (lvl.nodes.length % 4) * 40;
    let py = st + 80 + (lvl.nodes.length % 5) * 40;
    outer:
    for (let ry = st + 24; ry < st + vh - 120; ry += 40) {
      for (let rx = sl + 24; rx < sl + vw - NODE_W - 8; rx += 46) {
        if (free(rx, ry)) { px = rx; py = ry; break outer; }
      }
    }
    addNodeAt(type, Math.max(0, Math.min(AREA_W - NODE_W - 10, px)), Math.max(0, Math.min(AREA_H - 60, py)));
  };
  /* Tidy: left-to-right dependency columns (longest-path depth), barycenter
     row order within a column, measured card heights. 2+ selected = selection only. */
  const tidyNodes = () => {
    const sel = selIds.length >= 2 ? new Set(selIds) : null;
    const pick = lvl.nodes.filter((n) => !sel || sel.has(n.id));
    if (pick.length < 2) return;
    const ids = new Set(pick.map((n) => n.id));
    const preds = {};
    for (const n of pick) preds[n.id] = [];
    for (const e of lvl.edges) if (ids.has(e.from) && ids.has(e.to)) preds[e.to].push(e.from);
    const depth = {};
    const dep = (id, guard) => {
      if (depth[id] !== undefined) return depth[id];
      if (guard.has(id)) return 0; /* cycle safety */
      guard.add(id);
      const d = preds[id].length ? 1 + Math.max(...preds[id].map((q) => dep(q, guard))) : 0;
      guard.delete(id);
      depth[id] = d;
      return d;
    };
    for (const n of pick) dep(n.id, new Set());
    const cols = {};
    for (const n of pick) (cols[depth[n.id]] = cols[depth[n.id]] || []).push(n);
    const oldY = {};
    for (const n of pick) oldY[n.id] = n.y;
    const GAPX = 56, GAPY = 26, X0 = 60, Y0 = 60;
    const pos = {};
    for (const d of Object.keys(cols).map(Number).sort((a, b) => a - b)) {
      const col = cols[d];
      col.sort((a, b) => {
        const key = (n) => preds[n.id].length
          ? preds[n.id].reduce((s, q) => s + (pos[q] ? pos[q].y : oldY[q]), 0) / preds[n.id].length
          : oldY[n.id];
        return key(a) - key(b);
      });
      let y = Y0;
      for (const n of col) {
        pos[n.id] = {
          x: Math.min(AREA_W - NODE_W - 10, X0 + d * (NODE_W + GAPX)),
          y: Math.min(AREA_H - 60, y),
        };
        y += cardBoxH(n.id) + GAPY;
      }
    }
    setNodesL((ns) => ns.map((n) => (pos[n.id] ? { ...n, x: pos[n.id].x, y: pos[n.id].y } : n)));
  };
  /* --- aloittelijaesimerkit: src/examples.js; make(defaults) saa defaults-funktion tästä --- */
  const [lessonHint,setLessonHint] = useState(null);
  const startExample = (name,level,count) => {
    const hint = exampleStart(name,level,count,DEFS);
    setLessonHint(hint);
    setSelIds(hint.id == null ? [] : [hint.id]);
    setAnimPlay(false);
    setFrameIdx((hint.frame || 1)-1);
  };
  const loadExample = (ex) => {
    const data = ex.make(defaults);
    fileLoadRef.current.clear();
    if (Number.isInteger(ex.frames) && ex.frames >= 1 && ex.frames <= 999) {
      setAnimPlay(false); setFrameIdx(0); setFrameCount(ex.frames);
    }
    setSurfaceSession(readSurfaceSession(data.surface));
    setSurfaceLayouts(readSurfaceLayouts());
    setSurfaceFamily("Strips");
    setSurfaceOpen(false);
    NEXT_ID = 9500;
    setStack([]);
    setMegaOn(false);
    setRoot({ nodes:data.nodes, edges:data.edges, outputId:data.outputId, tutorial:data.tutorial });
    if (ex.canvas) { setCanvasW(ex.canvas.W || 300); setCanvasH(ex.canvas.H || 200); }
    if (ex.animation?.frames) {
      setAnimPlay(false); setFrameIdx(0);
      setFrameCount(Math.max(1, Math.min(999, Math.round(ex.animation.frames))));
    }
    startExample(ex.name,data,ex.animation?.frames || ex.frames || frameCount);
    setTestCrop({ active: false, paper: "a4-portrait", margin: DEFAULT_TEST_MARGIN });
    setTestCropError("");
    setGcode(null);
    setHelpOpen(false);
  };

  const addNodeAt = (type, x, y) => {
    bumpUse(type);
    const id = NEXT_ID++;
    setNodesL((ns) => [...ns, { id, type, x: Math.max(0, x), y: Math.max(0, y), params: defaults(type) }]);
    setSelIds([id]);
  };
  const addPaperCorrection = (type,params) => {
    const id=NEXT_ID++;
    const edge={id:"e"+NEXT_ID++,from:primary,fromPort:port,to:id,toPort:0};
    const node={id,type,x:primaryNode.x+NODE_W+45,y:primaryNode.y,
      params:{...defaults(type),...params},bleedMm:primaryNode.bleedMm || 0};
    setLevel(level=>({nodes:[...level.nodes,node],edges:[...level.edges,edge]}));
    setSelIds([id]);
  };
  const removeSelected = () => {
    if (!selIds.length) return;
    const del = new Set(selIds);
    setLevel((l) => ({
      nodes: l.nodes.filter((n) => !del.has(n.id)),
      edges: l.edges.filter((e) => !del.has(e.from) && !del.has(e.to)),
    }));
    setSelIds([]);
  };
  const duplicateIds = (ids) => {
    if (!ids.length) return;
    const sel = new Set(ids);
    const idMap = {};
    const copies = lvl.nodes.filter((n) => sel.has(n.id)).map((n) => {
      const nid = NEXT_ID++;
      idMap[n.id] = nid;
      return { ...n, id: nid, x: n.x + 44, y: n.y + 44, params: { ...n.params }, data: n.data ? JSON.parse(JSON.stringify(n.data)) : undefined };
    });
    const copyEdges = lvl.edges
      .filter((e) => sel.has(e.from) && sel.has(e.to))
      .map((e) => ({ id: "e" + NEXT_ID++, from: idMap[e.from], fromPort: e.fromPort || 0, to: idMap[e.to], toPort: e.toPort }));
    setLevel((l) => ({ nodes: [...l.nodes, ...copies], edges: [...l.edges, ...copyEdges] }));
    setSelIds(copies.map((c) => c.id));
  };
  const duplicateSelected = () => duplicateIds(selIds);
  const duplicateNode = (id) => duplicateIds([id]);
  const groupSelected = () => {
    if (selIds.length < 2) return;
    const sel = new Set(selIds);
    const inner = lvl.nodes.filter((n) => sel.has(n.id));
    const innerEdges = lvl.edges.filter((e) => sel.has(e.from) && sel.has(e.to));
    const inEdges = lvl.edges.filter((e) => !sel.has(e.from) && sel.has(e.to));
    const outEdges = lvl.edges.filter((e) => sel.has(e.from) && !sel.has(e.to));
    let outputId;
    if (outEdges.length) outputId = outEdges[0].from;
    else {
      const consumed = new Set(innerEdges.map((e) => e.from));
      const sinks = inner.filter((n) => !consumed.has(n.id));
      outputId = (sinks.length ? sinks[sinks.length - 1] : inner[inner.length - 1]).id;
    }
    const dataIn = inEdges;
    const outputs = [];
    const outputIndex = e => {
      const port = e.fromPort ?? 0;
      const i = outputs.findIndex(o => o.id === e.from && o.port === port);
      if (i !== -1) return i;
      const n = inner.find(n => n.id === e.from);
      outputs.push({ id:e.from, port, name:(DEFS[n.type]?.name || n.type) + " · " + (defOuts(n)[port]?.label || port + 1) });
      return outputs.length - 1;
    };
    const externalPorts = outEdges.map(outputIndex);
    if (!outputs.length) outputIndex({from:outputId, fromPort:inner.find(n=>n.id===outputId)?.exportPort});
    const bindings = dataIn.map((e) => ({ nodeId: e.to, port: e.toPort }));
    const gid = NEXT_ID++;
    const gx = inner.reduce((s, n) => s + n.x, 0) / inner.length;
    const gy = inner.reduce((s, n) => s + n.y, 0) / inner.length;
    const gnode = {
      id: gid, type: "group", x: gx, y: gy, params: {},
      data: { nodes: inner.map((n) => ({ ...n })), edges: innerEdges.map((e) => ({ ...e })), bindings, outputId, outputs },
    };
    setLevel((l) => ({
      nodes: [...l.nodes.filter((n) => !sel.has(n.id)), gnode],
      edges: [
        ...l.edges.filter((e) => !sel.has(e.from) && !sel.has(e.to)),
        ...dataIn.map((e, i) => ({ id: "e" + NEXT_ID++, from: e.from, fromPort: e.fromPort || 0, to: gid, toPort: i })),
        ...outEdges.map((e,i) => ({ id: "e" + NEXT_ID++, from: gid, fromPort: externalPorts[i], to: e.to, toPort: e.toPort })),
      ],
    }));
    setSelIds([gid]);
  };
  const ungroupSelected = () => {
    const g = lvl.nodes.find((n) => n.id === primary && n.type === "group");
    if (!g) return;
    const idMap = {};
    const base = g.data.nodes[0];
    const restored = g.data.nodes.map((n) => {
      const nid = NEXT_ID++;
      idMap[n.id] = nid;
      return { ...n, id: nid, x: g.x + (n.x - base.x) * 0.6, y: g.y + (n.y - base.y) * 0.6 };
    });
    const restoredEdges = g.data.edges.map((e) => ({ id: "e" + NEXT_ID++, from: idMap[e.from], fromPort: e.fromPort || 0, to: idMap[e.to], toPort: e.toPort }));
    setLevel((l) => {
      const external = [];
      for (const e of l.edges) {
        if (e.to === g.id) {
          const b = g.data.bindings[e.toPort];
          if (b) external.push({ id: "e" + NEXT_ID++, from: e.from, fromPort: e.fromPort || 0, to: idMap[b.nodeId], toPort: b.port });
        } else if (e.from === g.id) {
          const o = groupPorts(g.data)[e.fromPort ?? 0];
          if (!o) throw new Error("Missing group output");
          external.push({ id: "e" + NEXT_ID++, from: idMap[o.id], fromPort: o.port, to: e.to, toPort: e.toPort });
        } else external.push(e);
      }
      return { nodes: [...l.nodes.filter((n) => n.id !== g.id), ...restored], edges: [...external, ...restoredEdges] };
    });
    setSelIds(restored.map((r) => r.id));
  };
  const enterGroup = (gid) => setStack((s) => [...s, gid]);
  const exitTo = (depth) => setStack((s) => s.slice(0, depth));
  const setAsOutput = id => setLevel(level => {
    const n = level.nodes.find(n => n.id === id);
    const port = n?.exportPort ?? 0;
    return { outputId:id, outputPort:port, outputs:[{id,port},...groupPorts(level).slice(1)] };
  });
  const toggleCollapse = (id) =>
    setNodesL((ns) => ns.map((n) => (n.id === id ? { ...n, collapsed: !n.collapsed } : n)));

  const setParam = (id, key, val) =>
    setNodesL((ns) => ns.map((n) => (n.id === id ? { ...n, params: { ...n.params, [key]: val } } : n)));
  /* batched sibling of setParam: a live-input frame writes every channel at once */
  const setParamsMulti = (id, obj) =>
    setNodesL((ns) => ns.map((n) => (n.id === id ? { ...n, params: { ...n.params, ...obj } } : n)));

  /* --- z-jarjestys: klikattu node nousee paallimmaiseksi (vain nakyma, ei undo-historiaa) --- */
  const [zOrder, setZOrder] = useState({});
  const zTopRef = useRef(1);
  const raiseNode = (id) => {
    setZOrder((z) => (z[id] === zTopRef.current - 1 && zTopRef.current > 1) ? z : { ...z, [id]: zTopRef.current++ });
  };

  /* --- undo/redo: snapshot-historia koko graafista --- */
  const histRef = useRef({ past: [], future: [], last: 0, applying: false });
  const prevRootRef = useRef(root);
  const [histLens, setHistLens] = useState([0, 0]);
  useEffect(() => {
    const h = histRef.current;
    if (h.applying) { h.applying = false; prevRootRef.current = root; return; }
    /* live input (Controller): ONE undo step per gesture. The 400 ms
       coalescing below is far too short for a continuous stream and would
       flush real history out of the 60-entry buffer. live-input.jsx raises
       h.live while a gesture runs and drops it after the quiet period. */
    if (h.live) {
      if (!h.liveOpen && prevRootRef.current !== root) {
        h.past.push(prevRootRef.current);
        if (h.past.length > 60) h.past.shift();
        h.future = [];
        h.liveOpen = true;
        setHistLens([h.past.length, 0]);
      }
      prevRootRef.current = root;
      return;
    }
    if (prevRootRef.current !== root) {
      const now = Date.now();
      /* niputa nopeat perakkaiset muutokset (liukurivedot) yhdeksi askeleeksi */
      if (!(now - h.last < 400 && h.past.length)) {
        h.past.push(prevRootRef.current);
        if (h.past.length > 60) h.past.shift();
      }
      h.last = now;
      h.future = [];
      prevRootRef.current = root;
      setHistLens([h.past.length, 0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root]);
  const undo = () => {
    const h = histRef.current;
    if (!h.past.length) return;
    const prev = h.past.pop();
    h.future.push(root);
    h.applying = true;
    h.last = 0;
    setRoot(prev);
    setSelIds([]);
    setStack([]);
    setHistLens([h.past.length, h.future.length]);
  };
  const redo = () => {
    const h = histRef.current;
    if (!h.future.length) return;
    const next = h.future.pop();
    h.past.push(root);
    h.applying = true;
    h.last = 0;
    setRoot(next);
    setSelIds([]);
    setStack([]);
    setHistLens([h.past.length, h.future.length]);
  };

  /* --- Focus mode (F): EDIT node docked left, big WATCH preview beside it.
     Arrow navigation over the wire graph: left/right = first-input upstream /
     first-consumer downstream, up/down = sibling inputs of the same consumer
     (fallback: cycle all nodes in level order). Only data edges (numeric
     toPort) count — param wires are not navigation. --- */
  const focusNav = (key) => {
    if (primary == null) return;
    const dataEdges = lvl.edges.filter((e) => typeof e.toPort === "number");
    const go = (id) => { if (id != null && lvl.nodes.some((n) => n.id === id)) setSelIds([id]); };
    if (key === "ArrowLeft") {
      const ins = dataEdges.filter((e) => e.to === primary).sort((a, b) => a.toPort - b.toPort);
      if (ins.length) go(ins[0].from);
    } else if (key === "ArrowRight") {
      const outs = dataEdges.filter((e) => e.from === primary);
      if (outs.length) go(outs[0].to);
    } else {
      const dir = key === "ArrowDown" ? 1 : -1;
      const consumer = dataEdges.find((e) => e.from === primary);
      if (consumer) {
        const sibs = [...new Set(dataEdges.filter((e) => e.to === consumer.to).sort((a, b) => a.toPort - b.toPort).map((e) => e.from))];
        if (sibs.length > 1) {
          const i = sibs.indexOf(primary);
          go(sibs[(i + dir + sibs.length) % sibs.length]);
          return;
        }
      }
      const ids = lvl.nodes.map((n) => n.id);
      const i = ids.indexOf(primary);
      if (ids.length > 1 && i >= 0) go(ids[(i + dir + ids.length) % ids.length]);
    }
  };
  useEffect(() => {
    if (!focusOn || primary == null || !areaRef.current) return;
    const fn = lvl.nodes.find((x) => x.id === primary);
    if (!fn) return;
    areaRef.current.scrollLeft = Math.max(0, fn.x * zoom - 20);
    areaRef.current.scrollTop = Math.max(0, fn.y * zoom - 20);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusOn, primary, zoom]);

  /* --- nappaimisto --- */
  useEffect(() => {
    const onKey = (e) => {
      if (surfaceOpen) return; // Surface Composer owns its keyboard interaction.
      const tag = (e.target.tagName || "").toLowerCase();
      const ityp = tag === "input" ? (e.target.type || "").toLowerCase() : "";
      if (tag === "input" && ityp === "range") { const rk = e.key.toLowerCase(); const rArrow = focusOn && e.key.startsWith("Arrow"); if (rk !== " " && rk !== "f" && rk !== "l" && rk !== "escape" && !rArrow) return; }
      else if (tag === "input" || tag === "textarea" || tag === "select") return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
      }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "d") { e.preventDefault(); duplicateSelected(); }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "g") { e.preventDefault(); groupSelected(); }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setQuickAdd({ cat: null, query: "", sel: 0 }); }
      else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); removeSelected(); }
      else if (e.key === "Escape") { if (guideOpen) setGuideOpen(false); else if (focusOn) { setFocusOn(false); setFocusWatch(null); } else { setBigPreview(false); setSelIds([]); } }
      else if (e.key === " ") {
        e.preventDefault();
        if (!focusOn) setBigPreview((v) => (v ? false : !!(primaryPS.receiptText || primaryPS.paths.length)));
      }
      else if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "f") {
        e.preventDefault();
        if (focusOn) { setFocusOn(false); setFocusWatch(null); }
        else if (primary != null) { setBigPreview(false); setFocusOn(true); setFocusWatch(null); }
      }
      else if (focusOn && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        setFocusWatch((w) => (w != null ? null : primary));
      }
      else if (focusOn && (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        focusNav(e.key);
      }
      else if (!e.metaKey && !e.ctrlKey && !e.altKey && e.shiftKey && e.key.toLowerCase() === "n") { e.preventDefault(); setQuickAdd({ cat: null, recent: true, query: "", sel: 0 }); }
      else if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "t") { e.preventDefault(); tidyNodes(); }
      else if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "b") { e.preventDefault(); setCatalogOpen((v) => !v); }
      else if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "a") { e.preventDefault(); setQuickAdd({ cat: null, fav: true, query: "", sel: 0 }); }
      else if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "s") { e.preventDefault(); setStackOpen((v) => !v); }
      else if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key === "?") { e.preventDefault(); setKbOpen((v) => !v); }
      else if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        const map = { g: "gen", m: "mod", d: "dec", c: "duo", x: "math", n: null };
        const k = e.key.toLowerCase();
        if (k in map) {
          e.preventDefault();
          setQuickAdd({ cat: map[k], query: "", sel: 0 });
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const primaryNode = lvl.nodes.find((n) => n.id === primary);
  const primaryOut = primary != null ? results[primary] : null;
  const port = primaryNode?.exportPort ?? 0;
  const sourcePS = primaryOut?.[port]?.paths ? primaryOut[port] : EMPTY;
  const primaryPS = useMemo(() => clipToCanvas(sourcePS, ctx), [sourcePS, ctx]);
  const stampExportWasActive = useRef(false);
  useEffect(() => {
    const active = !!(primaryPS.inkDecay || primaryPS.inkDecayInvalid || primaryPS.brushInk || primaryPS.brushInkInvalid);
    if (active || stampExportWasActive.current) setGcode(null);
    stampExportWasActive.current = active;
  }, [primaryPS, prof]);
  const nativeReceipt = primaryPS.receiptText;
  const hasReceiptContent = !!nativeReceipt || primaryPS.paths.length > 0 || (Array.isArray(primaryPS.thermalText) && primaryPS.thermalText.length > 0);
  const importEdit = primaryNode && (primaryNode.type === "svgimport" || primaryNode.type === "pdfimport") && sourcePS.paths.length
    && !testCrop.active && !measureOn && !jigPlace ? (() => {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const path of sourcePS.paths) for (const [x, y] of path.pts) {
        minX = Math.min(minX, x); minY = Math.min(minY, y);
        maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
      }
      return { bbox: { x: minX, y: minY, w: maxX - minX, h: maxY - minY },
        params: primaryNode.params, onChange: (delta) => setParamsMulti(primaryNode.id, delta) };
    })() : null;
  /* --- Pop-out preview window (two-monitor workflow). No portal dependency:
     the drawing is written into the popup as an SVG string (toSVG), which keeps
     the file free of extra dependencies. CSS scales it to the window. --- */
  const [popout, setPopout] = useState(null);      /* Window object or null */
  const openPopout = () => {
    if (popout && !popout.closed) { popout.focus(); return; }
    const w = window.open("", "MuusiaPreview", "width=880,height=1140");
    if (!w) return;
    w.document.title = "Muusia — Preview";
    w.document.head.innerHTML = "<style>body{margin:0;background:#0D1117;display:flex;align-items:flex-start;justify-content:center;overflow:auto;}#muusia-pop{padding:10px;width:100%;flex:0 0 auto;}#muusia-pop svg{width:100%;height:auto;display:block;background:#FCFAF4;border-radius:4px;}</style>";
    w.document.body.innerHTML = '<div id="muusia-pop"></div>';
    let zw = 100;
    let pd = null;
    const sc = () => w.document.scrollingElement || w.document.documentElement;
    w.document.addEventListener("wheel", (e) => {
      e.preventDefault();
      const el2 = w.document.getElementById("muusia-pop");
      if (!el2) return;
      const oldW = el2.offsetWidth;
      zw = Math.max(100, Math.min(1600, zw * Math.exp(-e.deltaY * 0.0015)));
      el2.style.width = zw + "%";
      w.document.body.style.justifyContent = zw > 100.5 ? "flex-start" : "center";
      const k = el2.offsetWidth / oldW; /* layout is sync after the width write */
      sc().scrollLeft = (sc().scrollLeft + e.clientX) * k - e.clientX;
      sc().scrollTop = (sc().scrollTop + e.clientY) * k - e.clientY;
    }, { passive: false });
    w.document.addEventListener("mousedown", (e) => {
      if (zw <= 100.5) return;
      pd = { x: e.clientX, y: e.clientY, sl: sc().scrollLeft, st: sc().scrollTop };
      w.document.body.style.cursor = "grabbing";
      e.preventDefault();
    });
    w.document.addEventListener("mousemove", (e) => {
      if (!pd) return;
      sc().scrollLeft = pd.sl - (e.clientX - pd.x);
      sc().scrollTop = pd.st - (e.clientY - pd.y);
    });
    w.document.addEventListener("mouseup", () => { pd = null; w.document.body.style.cursor = ""; });
    w.document.addEventListener("dblclick", () => {
      zw = 100;
      const el2 = w.document.getElementById("muusia-pop");
      if (el2) el2.style.width = "100%";
      w.document.body.style.justifyContent = "center";
      sc().scrollLeft = 0; sc().scrollTop = 0;
    });
    const poll = setInterval(() => { if (w.closed) { clearInterval(poll); setPopout(null); } }, 800);
    setPopout(w);
  };
  useEffect(() => {
    if (!popout || popout.closed) return;
    const el = popout.document.getElementById("muusia-pop");
    if (el) el.innerHTML = primaryPS.brushInk ? brushInkSVG(primaryPS, {W:megaW,H:megaH}) : toSVG(primaryPS, { W: megaW, H: megaH });
  }, [popout, primaryPS, megaW, megaH]);
  useEffect(() => () => { if (popout && !popout.closed) popout.close(); }, [popout]);
  const stats = totalStats(primaryPS);
  const primaryError = evalResult.failure || evalResult.errors[primary] ||
    (primaryOut && !(port in primaryOut) ? "Selected output no longer exists. Choose another port." : null);
  const needleProblem = primaryPS.needleJob && prof.toolMode !== "needle"
    ? "Select the Needle Z profile before G-code export."
    : needleExportError(sourcePS, prof);
  const primaryIsGroup = primaryNode && primaryNode.type === "group";
  const primaryInputs = useMemo(() => primaryNode ? defIns(primaryNode).map((_,port) => {
    const edge = lvl.edges.find(e => e.to === primary && e.toPort === port);
    return edge ? results[edge.from]?.[edge.fromPort || 0] : undefined;
  }) : [], [primaryNode, primary, lvl, results]);
  const primaryGuides = (() => {
    if (!primaryNode || primaryIsGroup) return null;
    const def = DEFS[primaryNode.type];
    const guides = (evalResult.ghosts[primary] || []).map(pa => ({ kind: "poly", open: !pa.closed, color:PENS[pa.layer]?.c, pts: pa.pts }));
    if (!def?.overlay && primaryNode.type !== "mask") return guides;
    const merged = { ...primaryNode.params, ...((pvals && pvals[primaryNode.id]) || {}) };
    const oins = primaryInputs;
    try {
      if (primaryNode.type === "mask" && !primaryError) {
        const modern = DEFS.container.compute(oins, { ...defaults("container"), keep:merged.keep, rule:"Even-odd" }, ctx);
        return modern.paths.slice(0,500).map(pa => ({ kind:"poly", open:!pa.closed, pts:pa.pts }));
      }
      return guides.concat(def.overlay?.(merged, ctx, oins, primaryNode) || []);
    } catch { return guides; }
  })();

  /* background underlay: first bgImage node with a loaded photo (one at a time by design) */
  const previewBg = (() => {
    for (const n of lvl.nodes) {
      const bdef = DEFS[n.type];
      if (!bdef || !bdef.bgImage || !bdef.bgRender) continue;
      if (!n.data || !n.data.src) continue;
      const bmerged = { ...n.params, ...((pvals && pvals[n.id]) || {}) };
      if (bmerged.show === false) continue;
      try { const bgv = bdef.bgRender(bmerged, ctx, n); if (bgv && bgv.src) return bgv; } catch (e) {}
    }
    return null;
  })();

  const [copied, setCopied] = useState(false);
  const [exportKind, setExportKind] = useState("gcode");
  const [printUrl, setPrintUrl] = useState("http://127.0.0.1:8633");
  const [printCut, setPrintCut] = useState(true);
  const [printBusy, setPrintBusy] = useState(false);
  const [printStatus, setPrintStatus] = useState("");
  const [nativeTests, setNativeTests] = useState([]);
  const [nativeTestId, setNativeTestId] = useState("");
  const [nativePreview, setNativePreview] = useState(null);
  const [nativeBusy, setNativeBusy] = useState(false);
  const [nativeStatus, setNativeStatus] = useState("");
  const [glyphCatalog, setGlyphCatalog] = useState(null);
  const [glyphDetail, setGlyphDetail] = useState(null);
  const [glyphConfig, setGlyphConfig] = useState({ page: 0, country: 0, font: "A", width: 1, height: 1, bold: false, underline: false, reverse: false, cut: true, text: "", hex: "" });
  const [glyphPick, setGlyphPick] = useState("");
  const [glyphPreview, setGlyphPreview] = useState(null);
  const [glyphBusy, setGlyphBusy] = useState(false);
  const [glyphStatus, setGlyphStatus] = useState("");
  const [printToken, setPrintToken] = useState("");
  const gcodeRef = useRef(null);
  const loadRef = useRef(null);
  const [simOn, setSimOn] = useState(false);
  const [quickAdd, setQuickAdd] = useState(null); /* {cat: null|'gen'|..., query, sel} */
  const [catalogOpen, setCatalogOpen] = useState(false); /* visual node catalog overlay */
  const [stackOpen, setStackOpen] = useState(false); /* 3D layer stack overlay */
  const [surfaceOpen, setSurfaceOpen] = useState(false);
  const [surfaceSession, setSurfaceSession] = useState(createSurfaceSession);
  const [surfaceLayouts, setSurfaceLayouts] = useState(() => readSurfaceLayouts());
  const [surfaceFamily, setSurfaceFamily] = useState("Strips");
  const activeSurfaceSession = surfaceFamily === "Strips" ? surfaceSession : surfaceLayouts[surfaceFamily];
  const composedSurface = megaOn ? surfaceLayouts[megaKind] : null;
  const customSurfaceOutput = !!composedSurface && (composedSurface.mode === "freeform" || composedSurface.source.kind !== "graph" || composedSurface.source.nodeId !== primary || JSON.stringify(composedSurface.source.graphPath) !== JSON.stringify(stack));
  useEffect(() => {
    const g = composedSurface?.composition?.generated;
    if (!g) return;
    setCanvasW(g.sheetWidthMm); setCanvasH(g.sheetHeightMm); setMegaC(g.columns); setMegaR(g.rows);
    const current = composedSurface.composition.settings;
    setMegaSeam(g.seamMm); setMegaMode(g.join); setMegaMarks(current.marks); setMegaMarkPen(current.markPen); setMegaLabels(current.labels);
    setRollW(g.rollWidthMm); setRollLen(g.rollLengthMm); setRollStrips(g.rollCount); setRollSeg(current.pieceLengthMm);
  }, [composedSurface?.composition]);
  const changeActiveSurface = value => {
    if (surfaceFamily === "Strips") setSurfaceSession(value);
    else setSurfaceLayouts(old => ({ ...old, [surfaceFamily]: typeof value === "function" ? value(old[surfaceFamily]) : value }));
  };
  const surfaceEvaluate = useMemo(() => (W, H, graphPath, nodeId, surface) => {
    const n = surfaceGraphLevel(root, graphPath)?.nodes.find(n=>n.id===nodeId);
    if (!n) throw Error("The selected source no longer exists.");
    const result = evaluateAt(root, graphPath, { W, H, frameIdx, frameCount, machine: machineCtx(prof), ...(surface ? { surface } : {}) }, nodeId);
    const output = checkedOutput(result,nodeId,n.exportPort ?? 0,"tile",{W,H});
    if (!output?.paths) throw new Error("Choose an output that contains drawing paths.");
    if (hasBrushPlan(output)) throw new Error("Brush jobs require their original operation plan. Place geometry before Brush / Ink Decay and export that node directly.");
    if (output.inkDecay || output.inkDecayInvalid || output.paths.some(path => path.__stamp))
      throw new Error("Stamp jobs keep their original operation plan. Set placement before Stamp / Ink Decay and export that node directly.");
    return output;
  }, [root, frameIdx, frameCount, prof]);
  const surfaceCurrent = primaryNode && defOuts(primaryNode)[0]?.type === "paths" ? { id: primaryNode.id, path: stack } : null;
  const switchSurfaceFamily = (family, mode) => {
    if (family === "Strips") {
      setMegaOn(false);
      if (mode) setSurfaceSession(old => ({ ...old, mode }));
      if (surfaceSession.source.kind === "graph" && !surfaceGraphLevel(root, surfaceSession.source.graphPath)?.nodes.some(n => n.id === surfaceSession.source.nodeId) && surfaceCurrent) setSurfaceSession(old => ({ ...old, source: { ...old.source, nodeId: surfaceCurrent.id, graphPath: [...surfaceCurrent.path] } }));
    } else {
      if (!surfaceLayouts[family]) {
        const base = createSurfaceSession();
        base.source = { ...base.source, nodeId: surfaceCurrent?.id ?? null, graphPath: [...stack] };
        let created;
        try { created = generateComposition(base, family, { sheetWidthMm: canvasW, sheetHeightMm: canvasH, columns: megaC, rows: megaR, rollWidthMm: rollW, rollLengthMm: rollLen, rollCount: rollStrips, pieceLengthMm: rollSeg, seamMm: megaSeam, join: megaMode, marks: megaMarks, markPen: megaMarkPen, labels: megaLabels }); }
        catch (error) { alert(`Cannot open this paper layout: ${error.message} Check the paper size first.`); return; }
        setSurfaceLayouts(old => old[family] ? old : { ...old, [family]: created });
      }
      setMegaKind(family); setMegaOn(true);
    }
    setSurfaceFamily(family); setSurfaceOpen(true); setGcode(null);
  };
  const openSurface = () => switchSurfaceFamily(megaOn ? megaKind : "Strips");
  const [helpOpen, setHelpOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState({ geometric: true });
  const [flatAZ, setFlatAZ] = useState(false);
  const [routeOpt, setRouteOpt] = useState(true);
  const [preserveDir, setPreserveDir] = useState(true);
  useEffect(() => { setGcode(null); }, [primaryPS, prof, routeOpt, preserveDir]);
  const seriesRequest = useMemo(() => ({
    root, stack, ctx, id:primary, port, optimize:routeOpt, preserve:preserveDir,
    pens:PENS.map(p=>({...p})), byPen:frameExportOrder==="pens"
  }),[root,stack,ctx,primary,port,routeOpt,preserveDir,pensVer,frameExportOrder]);
  const frameJob = useRef(null);
  function cancelFrames() {
    frameJob.current = null;
    setAnimBusy(0);
    setFrameNotice("Export cancelled. No file created.");
  }
  React.useLayoutEffect(() => {
    if (frameJob.current) cancelFrames();
  },[seriesRequest,printCut,projName]);
  useEffect(() => () => { frameJob.current = null; },[]);
  const changeTestCrop = patch => {
    setTestCropError("");
    setDirectionPassError("");
    if (patch.active) { setMeasureOn(false); setMeasurePts([]); setJigPlace(false); setSimOn(false); }
    setTestCrop(old => {
      const next = { ...old, ...patch };
      if (patch.paper && patch.paper !== old.paper) {
        const prev = testCropRect(old, megaW, megaH), paper = testCropRect(next, megaW, megaH);
        next.x = prev.x + prev.w / 2 - paper.w / 2;
        next.y = prev.y + prev.h / 2 - paper.h / 2;
      }
      const rect = testCropRect(next, megaW, megaH);
      return { ...next, x: rect.x, y: rect.y, margin: rect.margin };
    });
  };
  const testOut = focusOn && focusWatch != null && lvl.nodes.some(n => n.id === focusWatch) ? results[focusWatch] : primaryOut;
  const testPort = testOut === primaryOut ? port : lvl.nodes.find(n=>n.id===focusWatch)?.exportPort ?? 0;
  const watchPS = testOut?.[testPort]?.paths ? testOut[testPort] : EMPTY;
  const testSourcePS = useMemo(() => watchPS === sourcePS ? primaryPS : clipToCanvas(watchPS, ctx),
    [watchPS, sourcePS, primaryPS, ctx]);
  const downloadTestCrop = kind => {
    if (!testRect.fits || !testSourcePS.paths.length || (kind === "gcode" && !gcodeProf)) return;
    if (kind === "gcode" && hasBrushPlan(testSourcePS)) { setTestCropError("Brush jobs require the complete physical plan; cropping would change ink and drying order."); return; }
    if (kind === "gcode" && (testSourcePS.inkDecay || testSourcePS.inkDecayInvalid)) {
      setTestCropError("Stamp jobs require their complete operation plan. Set the artwork canvas size before generating stamp points."); return;
    }
    try {
      checkedOutput(evalResult,testOut === primaryOut ? primary : focusWatch,testPort,"crop");
      const cropped = cropTestPiece(testSourcePS, testRect);
      if (!cropped.paths.length) { setTestCropError("No lines in this crop. Move the frame."); return; }
      const ordered = routeOpt ? routeOptimize(cropped, preserveDir) : cropped;
      const testCtx = { ...ctx, W: testRect.w, H: testRect.h };
      const text = kind === "svg" ? toSVG(ordered, testCtx) : kind === "dxf" ? toDXF(ordered, testCtx) : toGcodeGated(ordered, testCtx);
      if (kind === "gcode" && text.includes("export blocked")) throw new Error(text);
      const url = URL.createObjectURL(new Blob([text], { type: kind === "svg" ? "image/svg+xml" : "text/plain" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${projName || "patch"}-test-${testRect.id}-x${testRect.x.toFixed(1)}-y${testRect.y.toFixed(1)}-m${testRect.margin.toFixed(1)}.${kind}`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setTestCropError("");
    } catch (err) { setTestCropError(`Test export failed: ${err.message || err}`); }
  };
  const testCropControls = <PreviewCropControls active={testCrop.active} rect={testRect} onChange={changeTestCrop} onDownload={downloadTestCrop}
    hasPaths={testSourcePS.paths.length > 0} gcodeEnabled={gcodeProf} error={testCropError} T={T} mono={mono} />;
  const directionNodeId = focusOn && focusWatch != null && lvl.nodes.some(n => n.id === focusWatch) ? focusWatch : primary;
  const directionNode = lvl.nodes.find(n => n.id === directionNodeId);
  const rawPasses = directionNode?.type === "direction_passes" ? results[directionNodeId] : null;
  const directionOutputs = useMemo(() => rawPasses?.map(ps => clipToCanvas(ps, ctx)), [rawPasses, ctx]);
  const downloadDirectionPasses = (pass, sample) => {
    if (!directionOutputs || !gcodeProf || (sample && !testRect.fits)) return;
    if (prof.toolMode === "brush" || directionOutputs.some(hasBrushPlan)) { setDirectionPassError("Brush jobs require their original physical sequence; direction passes cannot preserve it."); return; }
    if (prof.toolMode === "stamp" || directionOutputs.some(out => out?.inkDecay || out?.inkDecayInvalid)) {
      setDirectionPassError("Stamp jobs require the original Stamp / Ink Decay sequence. Direction passes cannot preserve ink order."); return;
    }
    try {
      directionOutputs.forEach((_,i)=>checkedOutput(evalResult,directionNodeId,i,"passes"));
      const passCtx = sample ? { ...ctx, W: testRect.w, H: testRect.h } : ctx;
      const files = directionPassFiles(directionOutputs, passCtx,
        (ps, c) => toGcode(ps, c, { ...prof, rotOn: false }),
        ps => {
          const clipped = sample ? cropTestPiece(ps, testRect) : ps;
          return routeOpt ? routeOptimize(clipped, preserveDir) : clipped;
        });
      const jobs = files.filter(file => file.pass);
      const rejected = jobs.find(file => file.text.includes("export blocked"));
      if (rejected) throw new Error(rejected.text);
      if (!jobs.length) { setDirectionPassError(sample ? "No lines in this test crop. Move the frame." : "No drawing paths to export."); return; }
      const chosen = pass === "all" ? null : jobs.find(file => file.pass === pass);
      if (pass !== "all" && !chosen) return;
      const blob = pass === "all" ? new Blob([buildZip(files)], { type: "application/zip" }) : new Blob([chosen.text], { type: "text/plain" });
      const url = URL.createObjectURL(blob), a = document.createElement("a");
      const prefix = (projName || "patch").replace(/[^a-zA-Z0-9_-]+/g, "-");
      a.href = url;
      a.download = pass === "all" ? `${prefix}-direction-passes${sample ? `-test-${testRect.id}-m${testRect.margin.toFixed(1)}` : ""}.zip` : `${prefix}-${chosen.name}`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setDirectionPassError("");
    } catch (err) { setDirectionPassError(`Pass export failed: ${err.message || err}`); }
  };
  const directionPassControls = directionOutputs ? <DirectionPassControls outputs={directionOutputs} onDownload={downloadDirectionPasses}
    gcodeEnabled={gcodeProf} crop={{ ...testRect, active: testCrop.active }} error={directionPassError} T={T} mono={mono} /> : null;
  const exportPS = () => (routeOpt ? routeOptimize(primaryPS, preserveDir) : primaryPS);
  const megaTiles = () => megaRoll
    ? sliceRoll(exportPS(), rollW, rollSeg, rollStrips, rollLen, megaSeam, megaMode, megaMarks, megaMarkPen, megaLabels)
    : sliceMega(exportPS(), canvasW, canvasH, megaC, megaR, megaSeam, megaMode, megaMarks, megaMarkPen, megaLabels).map((t) => ({ ...t, W: canvasW, H: canvasH }));
  const tileTag = (i) => {
    const rr = Math.floor(i / megaCols) + 1, cc = (i % megaCols) + 1;
    return megaRoll
      ? `strip-${String(cc).padStart(2, "0")}-piece-${String(rr).padStart(2, "0")}`
      : `tile-${String(i + 1).padStart(2, "0")}-r${rr}c${cc}`;
  };
  const autoJigPositions = (() => {
    if (jigMode !== "Auto" || !jigShow || !primaryPS.paths.length) return null;
    const opts = { magnets: jigN, grid: jigGrid, clearance: jigClear, magnetMargin: jigMargin, minSpacing: jigSpacing };
    const gs = [];
    try {
      if (megaOn) {
        const dx = megaRoll ? (megaMode === "Gap" ? rollW + megaSeam : rollW - megaSeam) : (megaMode === "Gap" ? canvasW + megaSeam : canvasW - megaSeam);
        const dy = megaRoll ? rollSeg : (megaMode === "Gap" ? canvasH + megaSeam : canvasH - megaSeam);
        megaTiles().forEach((t, i) => {
          const rr = Math.floor(i / megaCols), cc = i % megaCols;
          const r = magnetPlacement(t, t.W ?? canvasW, t.H ?? canvasH, opts);
          for (const q of r.positions) gs.push([cc * dx + q[0], rr * dy + q[1]]);
        });
      } else {
        const r = magnetPlacement(exportPS(), canvasW, canvasH, opts);
        for (const q of r.positions) gs.push([q[0], q[1]]);
      }
    } catch (e) {}
    return gs;
  })();
  const previewMagnets = jigMode === "Manual" ? manualMags : autoJigPositions;
  const megaPreview = (kind) => {
    const tiles = megaTiles();
    const t0 = tiles[0];
    const sheetCtx = { W: t0.W ?? canvasW, H: t0.H ?? canvasH, frameIdx, frameCount };
    const note = megaRoll
      ? `MEGA CANVAS ROLL \u2014 previewing strip 1 piece 1. Download saves all ${tiles.length} pieces (${rollStrips} strips \u00d7 ${rollPieces}).`
      : `MEGA CANVAS \u2014 previewing tile 1/${tiles.length}. Download saves all ${tiles.length} numbered tiles.`;
    if (kind === "dxf") return `999\n${note}\n` + toDXF(t0, sheetCtx);
    return kind === "svg"
      ? toSVG(t0, sheetCtx).replace("?>\n", `?>\n<!-- ${note} -->\n`)
      : `; ${note}\n` + toGcodeGated(t0, sheetCtx);
  };
  const [exportProblem,setExportProblem] = useState("");
  useEffect(()=>setExportProblem(""),[evalResult,primary,port,megaOn]);
  const allowExport = () => {
    try {
      checkedOutput(evalResult,primary,port,megaOn ? "tile" : "single");
      setExportProblem("");
      return true;
    } catch (error) {
      setExportProblem(error.message);
      setGcode(null);
      return false;
    }
  };
  const doExport = () => { if (!allowExport()) return; setGcode(megaOn && primaryPS.inkDecay ? "; MUUSIA: Stamp G-code export blocked.\n; Turn off Mega Canvas; stamp sequences require a single physical sheet.\n" : megaOn ? megaPreview("gcode") : toGcodeGated(exportPS(), ctx)); setExportKind("gcode"); setCopied(false); };
  const doExportSVG = () => { if (!allowExport()) return; setGcode(primaryPS.brushInk && !megaOn ? brushInkSVG(primaryPS, ctx) : megaOn ? megaPreview("svg") : toSVG(exportPS(), ctx)); setExportKind("svg"); setCopied(false); };
  const doExportDXF = () => { if (!allowExport()) return; setGcode(megaOn ? megaPreview("dxf") : toDXF(exportPS(), ctx)); setExportKind("dxf"); setCopied(false); };
  const doReceiptPrint = async () => {
    setPrintBusy(true);
    setPrintStatus(nativeReceipt ? "Preparing ASCII receipt…" : "Preparing 512-dot receipt…");
    try {
      checkedOutput(evalResult,primary,port,"receipt");
      if (nativeReceipt && (primaryPS.paths.length || primaryPS.thermalText?.length)) throw new Error("Print ASCII layers separately from vector artwork or Thermal Text.");
      const receipt = nativeReceipt ? asciiReceipt(nativeReceipt) : renderReceipt(primaryPS.paths, canvasW, canvasH, null, primaryPS.thermalText);
      setPrintStatus(nativeReceipt ? `Sending ${asciiLayers(receipt).length} ASCII layer(s)…` : receipt.thermalText?.length
        ? `Sending receipt with ${receipt.thermalText.length} Epson text block${receipt.thermalText.length === 1 ? "" : "s"}…`
        : `Sending ${Math.round(receipt.height / RECEIPT_DOTS_PER_MM)} mm receipt…`);
      const job = await sendReceipt(printUrl, receipt, printCut, printToken);
      setPrintStatus(`Printed · job ${job.id.slice(0, 8)}`);
    } catch (err) {
      setPrintStatus(`Print failed: ${err.message || err}`);
    } finally {
      setPrintBusy(false);
    }
  };
  const chooseNativeTest = async (id) => {
    setNativeTestId(id);
    setNativePreview(null);
    const detail = await nativeFontTest(printUrl, id);
    setNativePreview(detail);
  };
  const openNativeLab = async () => {
    setNativeBusy(true);
    setNativeStatus("Loading Epson font tests…");
    try {
      const [tests, catalog] = await Promise.all([nativeFontTests(printUrl), nativePageCatalog(printUrl)]);
      setNativeTests(tests);
      setGlyphCatalog(catalog);
      if (tests.length) await chooseNativeTest(tests[0].id);
      if (catalog.pages.length) await chooseGlyphPage(catalog.pages[0].id);
      setNativeStatus("");
    } catch (err) { setNativeStatus(`Printer Lab: ${err.message || err}`); }
    finally { setNativeBusy(false); }
  };
  const printNativeTest = async () => {
    if (!nativeTestId) return;
    setNativeBusy(true);
    setNativeStatus("Printing with Epson's internal font…");
    try {
      const job = await sendNativeFontTest(printUrl, nativeTestId);
      setNativeStatus(`Font test printed · job ${job.id.slice(0, 8)}`);
    } catch (err) { setNativeStatus(`Font test failed: ${err.message || err}`); }
    finally { setNativeBusy(false); }
  };
  const downloadNativeTest = async () => {
    if (!nativeTestId) return;
    setNativeBusy(true);
    try {
      const blob = await nativeFontBinary(printUrl, nativeTestId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `muusia-${nativeTestId}.bin`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setNativeStatus("ESC/POS binary saved.");
    } catch (err) { setNativeStatus(`Download failed: ${err.message || err}`); }
    finally { setNativeBusy(false); }
  };
  const updateGlyph = (key, value) => setGlyphConfig(previous => ({ ...previous, [key]: value }));
  const chooseGlyphPage = async (page) => {
    const detail = await nativePageGlyphs(printUrl, Number(page));
    setGlyphDetail(detail);
    setGlyphConfig(previous => ({ ...previous, page: Number(page), text: detail.unicodeInput ? previous.text : "" }));
    setGlyphPick("");
    setGlyphPreview(null);
  };
  const addGlyphByte = () => {
    if (!glyphPick) return;
    setGlyphConfig(previous => ({ ...previous, hex: `${previous.hex.trim()} ${glyphPick}`.trim() }));
  };
  const previewGlyphComposition = async () => {
    setGlyphBusy(true);
    setGlyphStatus("");
    try { setGlyphPreview(await previewNativeComposition(printUrl, glyphConfig)); }
    catch (err) { setGlyphStatus(`Glyph preview: ${err.message || err}`); }
    finally { setGlyphBusy(false); }
  };
  const downloadGlyphComposition = async () => {
    setGlyphBusy(true);
    try {
      const blob = await nativeCompositionBinary(printUrl, glyphConfig);
      const url = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = url; a.download = `muusia-page-${glyphConfig.page}.bin`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setGlyphStatus("Native glyph ESC/POS binary saved.");
    } catch (err) { setGlyphStatus(`Glyph download: ${err.message || err}`); }
    finally { setGlyphBusy(false); }
  };
  const printGlyphComposition = async () => {
    setGlyphBusy(true);
    setGlyphStatus("Sending native glyphs to Epson…");
    try {
      const job = await sendNativeComposition(printUrl, glyphConfig);
      setGlyphStatus(`Native glyphs printed · job ${job.id.slice(0, 8)}`);
    } catch (err) { setGlyphStatus(`Glyph print: ${err.message || err}`); }
    finally { setGlyphBusy(false); }
  };
  const downloadReceiptFile = () => {
    try {
      checkedOutput(evalResult,primary,port,"receipt");
      if (nativeReceipt && (primaryPS.paths.length || primaryPS.thermalText?.length)) throw new Error("Print ASCII layers separately from vector artwork or Thermal Text.");
      const receipt = nativeReceipt ? asciiReceipt(nativeReceipt) : renderReceipt(primaryPS.paths, canvasW, canvasH, null, primaryPS.thermalText);
      const data = nativeReceipt ? encodeAsciiReceipt(receipt, printCut) : JSON.stringify({ format: "muusia-receipt", version: 1, ...receipt, cut: printCut });
      const blob = new Blob([data], { type: nativeReceipt ? "application/octet-stream" : "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${projName || "patch"}.${nativeReceipt ? "escpos" : "muusia-receipt.json"}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setPrintStatus(nativeReceipt ? `ESC/POS saved · ${asciiLayers(receipt).length} ASCII layer(s)` : `Receipt file saved · ${receipt.width} × ${receipt.height} dots${receipt.thermalText?.length ? ` · ${receipt.thermalText.length} Epson text block${receipt.thermalText.length === 1 ? "" : "s"}` : ""}`);
    } catch (err) {
      setPrintStatus(`Receipt export failed: ${err.message || err}`);
    }
  };
  const downloadMega = (kind) => {
    /* browsers block sequential programmatic downloads -> bundle everything in one zip */
    const tiles = megaTiles();
    const files = tiles.map((t, i) => {
      const sheetCtx = { W: t.W ?? canvasW, H: t.H ?? canvasH, frameIdx, frameCount };
      return {
        name: `${projName || "patch"}-${tileTag(i)}${kind === "svg" ? ".svg" : kind === "dxf" ? ".dxf" : ".gcode"}`,
        text: kind === "svg" ? toSVG(t, sheetCtx) : kind === "dxf" ? toDXF(t, sheetCtx) : toGcodeGated(t, sheetCtx)
      };
    });
    const rejected = files.find(file => file.text.includes("export blocked"));
    if (kind === "gcode" && rejected) { setGcode("; " + rejected.name + "\n" + rejected.text); return; }
    const blob = new Blob([buildZip(files)], { type: "application/zip" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${projName || "patch"}-tiles-${kind}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const downloadMegaFull = () => {
    if (!allowExport()) return;
    const svg = toSVG(exportPS(), { W: megaW, H: megaH, frameIdx, frameCount })
      .replace("?>\n", "?>\n<!-- MEGA CANVAS - composed full work " + Math.round(megaW) + "x" + Math.round(megaH) + " mm. Proofing reference; the numbered tiles are the plottable output. -->\n");
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (projName || "patch") + "-mega-full.svg";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const downloadJig = () => {
    const opts = { magnets: jigN, grid: jigGrid, clearance: jigClear, magnetMargin: jigMargin, minSpacing: jigSpacing };
    const notes = [];
    const files = [];
    const blocked = () => {
      const bad = files.find(f => f.text.includes("export blocked"));
      if (!bad) return false;
      setGcode(bad.text+"\n"+notes.map(n=>"; "+n).join("\n"));
      setExportKind("gcode"); setCopied(false);
      return true;
    };
    if (jigMode === "Manual") {
      if (!manualMags.length) { setGcode("; MAGNET JIG: no magnets placed - use + Place magnets in the preview"); setExportKind("gcode"); setCopied(false); return; }
      if (megaOn) {
        const tileW = megaRoll ? rollW : canvasW;
        const dx = megaMode === "Gap" ? tileW + megaSeam : tileW - megaSeam;
        const dy = megaRoll ? rollSeg : (megaMode === "Gap" ? canvasH + megaSeam : canvasH - megaSeam);
        const rowH = (rr) => megaRoll ? Math.min(rollSeg, rollLen - rr * rollSeg) : canvasH;
        const perTile = Array.from({ length: megaCols * megaRows }, () => []);
        for (const [x, y] of manualMags) {
          const cc = Math.max(0, Math.min(megaCols - 1, Math.floor(x / dx)));
          const rr = Math.max(0, Math.min(megaRows - 1, Math.floor(y / dy)));
          const lx = Math.max(0, Math.min(tileW, x - cc * dx));
          const ly = Math.max(0, Math.min(rowH(rr), y - rr * dy));
          perTile[rr * megaCols + cc].push([Math.round(lx * 10) / 10, Math.round(ly * 10) / 10]);
        }
        perTile.forEach((pos, i) => {
          if (!pos.length) return;
          const rr = Math.floor(i / megaCols);
          const g = jigGcodeGated(pos, prof, tileW, rowH(rr), `manual - ${tileTag(i)} (${i + 1}/${megaCols * megaRows})`);
          g.warnings.forEach((w) => notes.push(`tile ${i + 1}: ${w}`));
          files.push({ name: `${projName || "patch"}-${tileTag(i)}-jig.gcode`, text: g.text });
        });
      } else {
        const g = jigGcodeGated(manualMags.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]), prof, canvasW, canvasH, "manual - sheet 1/1");
        g.warnings.forEach((w) => notes.push(w));
        files.push({ name: `${projName || "patch"}-jig.gcode`, text: g.text });
      }
      if (blocked()) return;
      const head0 = notes.length ? notes.map((n) => `; MAGNET JIG: ${n}`).join("\n") + "\n" : "";
      setGcode(head0 + (files[0] ? files[0].text : "") + (files.length > 1 ? `\n; ... ${files.length - 1} more jig file(s) in the zip` : ""));
      setExportKind("gcode"); setCopied(false);
      try {
        if (files.length > 1) {
          const blob = new Blob([buildZip(files)], { type: "application/zip" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = `${projName || "patch"}-jigs.zip`;
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        } else if (files.length === 1) {
          const blob = new Blob([files[0].text], { type: "text/plain" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = files[0].name;
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        }
      } catch (err) {}
      return;
    }
    if (megaOn) {
      const tiles = megaTiles();
      tiles.forEach((t, i) => {
        const r = magnetPlacement(t, t.W ?? canvasW, t.H ?? canvasH, opts);
        if (r.error) notes.push(`tile ${i + 1} ${tileTag(i)}: ${r.error}`);
        if (r.positions.length) {
          const g = jigGcodeGated(r.positions, prof, t.W ?? canvasW, t.H ?? canvasH, `${tileTag(i)} (${i + 1}/${tiles.length})`);
          g.warnings.forEach((w) => notes.push(`tile ${i + 1}: ${w}`));
          files.push({ name: `${projName || "patch"}-${tileTag(i)}-jig.gcode`, text: g.text });
        }
      });
    } else {
      const r = magnetPlacement(exportPS(), canvasW, canvasH, opts);
      if (r.error) notes.push(r.error);
      if (r.positions.length) {
        const g = jigGcodeGated(r.positions, prof, canvasW, canvasH, "sheet 1/1");
        g.warnings.forEach((w) => notes.push(w));
        files.push({ name: `${projName || "patch"}-jig.gcode`, text: g.text });
      }
    }
    if (blocked()) return;
    const head = notes.length ? notes.map((n) => `; MAGNET JIG: ${n}`).join("\n") + "\n" : "";
    if (!files.length) { setGcode(head || "; MAGNET JIG: no positions"); setExportKind("gcode"); setCopied(false); return; }
    setGcode(head + files[0].text + (files.length > 1 ? `\n; ... ${files.length - 1} more jig file(s) in the zip` : ""));
    setExportKind("gcode"); setCopied(false);
    try {
      const single = files.length === 1;
      const blob = single
        ? new Blob([files[0].text], { type: "text/plain" })
        : new Blob([buildZip(files)], { type: "application/zip" });
      const el = document.createElement("a");
      el.href = URL.createObjectURL(blob);
      el.download = single ? files[0].name : `${projName || "patch"}-jigs.zip`;
      document.body.appendChild(el);
      el.click();
      document.body.removeChild(el);
      setTimeout(() => URL.revokeObjectURL(el.href), 2000);
    } catch (err) { /* sandbox may block downloads; preview still shows the jig */ }
  };
  /* --- kaikkien freimien vienti: uudelleenevaluointi per freimi --- */
  const exportAllFrames = (kind,replayFile) => {
    if (!primaryNode || evalResult.pending || primaryError || animBusy || (kind === "gcode" && !gcodeProf) || (kind === "receipt" && megaOn)) return;
    let optimize=routeOpt,preserve=preserveDir,expected,settings;
    let byPen = kind !== "receipt" && frameExportOrder === "pens" && !primaryPS.inkDecay && !primaryPS.needleJob && !primaryPS.brushInk;
    const palette = PENS.map(p => ({ ...p }));
    const n = Math.max(1, frameCount);
    let f = 0;
    let files = [];
    const indexes = new WeakMap();
    const token = frameJob.current = {};
    const doOne = async () => {
      if (token !== frameJob.current) return;
      try {
      if (!f && (includeReplay || replayFile)) {
        if (replayFile) {
          if (replayFile.size>16*1024*1024) throw Error("Replay manifest exceeds 16 MB.");
          expected=JSON.parse(await replayFile.text());
          ({kind,byPen,optimize,preserve}=readReplay(expected));
          if(kind==="gcode" && !gcodeProf) throw Error("Select the original G-code machine profile.");
        }
        settings=await replaySettings({...seriesRequest,byPen,optimize,preserve},kind,APP_VERSION,prof,projName,expected);
        if(token!==frameJob.current) return;
      }
      const ctxF = { W: megaW, H: megaH, frameIdx: f, frameCount: n, machine: machineCtx(prof) };
      const res = evaluateAt(root, stack, ctxF, primaryNode.id, indexes);
      const ps = checkedOutput(res,primaryNode.id,port,byPen ? "pens" : kind==="receipt" ? "raster" : "frame",ctxF);
      const notice = res.work?.[primaryNode.id]?.find(s=>s.state!=="empty");
      if (notice) {
        const message = "Frame "+(f+1)+" · "+notice.message;
        setFrameNotice(previous=>previous || message);
      }
      const serialize = output => {
        if (kind === "receipt") return JSON.stringify({ format: "muusia-receipt", version: 1, ...renderAnimationReceipt(output.paths, canvasW, canvasH, f + 1, n), cut: true });
        const ordered = optimize ? routeOptimize(output, preserve) : output;
        const text = kind === "svg" ? (ordered.brushInk ? brushInkSVG(ordered, ctxF) : toSVG(ordered, ctxF)) : kind === "dxf" ? toDXF(ordered, ctxF) : toGcodeGated(ordered, ctxF);
        if (kind==="gcode" && text.includes("export blocked")) throw new Error("Frame " + (f+1) + " · " + text);
        return text;
      };
      if (byPen) {
        for (const { pen, ps: part } of splitFramePens(ps, palette)) {
          files.push({ name: penFrameName(projName, pen, f, kind), text: serialize(part), pen, frame: f, pathCount: part.paths.length });
        }
      } else {
        files.push({ name: `${projName || "patch"}-f${String(f + (kind === "receipt" ? 1 : 0)).padStart(3, "0")}.${kind === "receipt" ? "muusia-receipt.json" : kind}`, text: serialize(ps) });
      }

      f++;
      setAnimBusy(f / n);
      if (f < n) { setTimeout(doOne, 8); return; }
      if (byPen) files = finishPenPasses(files, { frameCount: n, W: megaW, H: megaH, pens: palette, kind, outputPort:port });
        if (settings) {
          await sealBatch(files,settings,expected);
          if(token!==frameJob.current) return;
          if(expected) setFrameNotice("Replay verified · "+n+" frames · "+kind.toUpperCase()+" · "+(byPen?"by pen":"by frame"));
        }
        setAnimBusy(0);
        const single = !byPen && files.length === 1;
        const blob = single
          ? new Blob([files[0].text], { type: kind === "svg" ? "image/svg+xml" : kind === "receipt" ? "application/json" : "text/plain" })
          : new Blob([buildZip(files)], { type: "application/zip" });
        frameJob.current = null;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = single ? files[0].name : `${projName || "patch"}-${byPen ? "pen-passes" : "frames"}-${kind}.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      } catch (err) {
        if(token!==frameJob.current) return;
        frameJob.current = null;
        setAnimBusy(0);
        setAnimExportError(`Export failed: ${err.message || err}`);
      }
    };
    setAnimPlay(false);
    setAnimExportError("");
    setFrameNotice("");
    setAnimBusy(0.001);
    doOne();
  };
  const exportReceiptFrames = (continuous = false) => {
    if (!primaryNode || evalResult.pending || primaryError || animBusy || megaOn) return;
    const n = Math.max(1, frameCount);
    let f = 0;
    const files = [];
    const receipts = [];
    const indexes = new WeakMap();
    const token = frameJob.current = {};
    const doOne = () => {
      if (token !== frameJob.current) return;
      try {
        const ctxF = { W: canvasW, H: canvasH, frameIdx: f, frameCount: n, machine: machineCtx(prof) };
        const res = evaluateAt(root, stack, ctxF, primaryNode.id, indexes);
        const ps = checkedOutput(res,primaryNode.id,port,"receipt-frame",ctxF);
        const notice = res.work?.[primaryNode.id]?.find(s=>s.state!=="empty");
        if (notice) {
          const message = "Frame "+(f+1)+" · "+notice.message;
          setFrameNotice(previous=>previous || message);
        }
        const receipt = renderReceipt(ps.paths, canvasW, canvasH, { number: f + 1, count: n }, ps.thermalText);
        if (continuous) {
          if (receipt.thermalText?.length) throw new Error("Continuous strips do not support Thermal Text. Disconnect it or use separate receipt frames.");
          if (receipt.height * n > RECEIPT_MAX_HEIGHT_DOTS) throw new Error("The animation strip exceeds 50 m. Reduce Frames or canvas height.");
          receipts.push(receipt);
        } else files.push({ name: `${projName || "patch"}-f${String(f + 1).padStart(3, "0")}.muusia-receipt.json`,
          text: JSON.stringify({ format: "muusia-receipt", version: 1, ...receipt, cut: printCut, frame: f + 1, frameCount: n }) });
        f++;
        setAnimBusy(f < n ? f / n : 0);
        if (f < n) { setTimeout(doOne, 8); return; }
        if (continuous) files.push({ name: `${projName || "patch"}-animation-strip.muusia-receipt.json`,
          text: JSON.stringify({ format: "muusia-receipt", version: 1, ...joinReceiptFrames(receipts), cut: printCut }) });
        const single = files.length === 1;
        const blob = single
          ? new Blob([files[0].text], { type: "application/json" })
          : new Blob([buildZip(files)], { type: "application/zip" });
        frameJob.current = null;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = single ? files[0].name : `${projName || "patch"}-frames-receipt.zip`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      } catch (err) {
        frameJob.current = null;
        setAnimBusy(0);
        setAnimExportError(`Receipt export failed: ${err.message || err}`);
      }
    };
    setAnimPlay(false);
    setAnimExportError("");
    setFrameNotice("");
    setAnimBusy(0.001);
    doOne();
  };
  const download = () => {
    if (!allowExport()) return;
    if (megaOn) { downloadMega(exportKind); return; }
    try {
      const blob = new Blob([gcode], { type: exportKind === "svg" ? "image/svg+xml" : "text/plain" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = (projName || "patch") + (exportKind === "svg" ? ".svg" : exportKind === "dxf" ? ".dxf" : ".gcode");
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch (err) {
      copyGcode(); // hiekkalaatikko estää lataukset -> kopioi leikepöydälle
    }
  };
  /* --- patchin tallennus / lataus --- */
  /* a generated file belongs to the profile that made it: switching profile or workflow clears the preview */
  useEffect(() => { setGcode(null); }, [machineIdx, prof.workflow]);
  const buildPatchJSON = () =>
    JSON.stringify({ app: "muusia", v: 1, name: projName, canvas: { W: canvasW, H: canvasH }, animation: { frames: frameCount }, jig: { mode: jigMode, magnets: manualMags }, mega: megaOn ? { C: megaC, R: megaR, seam: megaSeam, mode: megaMode, marks: megaMarks, markPen: megaMarkPen, labels: megaLabels, kind: megaKind, rollW, rollLen, rollStrips, rollSeg } : null, surface: surfaceSession, surfaceLayouts, prof, machines, machineIdx, machineFormat: MACHINE_FILE_VERSION, customNodes, root }, null, 1);
  const savePatch = () => {
    const data = buildPatchJSON();
    try {
      const blob = new Blob([data], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = (projName || "patch") + ".muusia.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch (err) {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(data);
    }
  };
  const loadPatch = (text, silent) => {
    try {
      const data = JSON.parse(text);
      if (!data || data.app !== "muusia" && data.app !== "plotter-patcher" || !data.root) throw new Error("bad file");
      const restoredSurface = readSurfaceSession(data.surface);
      const restoredLayouts = readSurfaceLayouts(data.surfaceLayouts);
      /* rekisteroi custom nodet ennen graafin latausta */
      if (Array.isArray(data.customNodes)) {
        for (const c of data.customNodes) if (c && c.source) registerCustomNode(c.source, true);
      }
      /* palauta NEXT_ID: suurin id koko puusta (myös ryhmien sisältä) */
      let maxId = 100;
      const scan = (lvl) => {
        for (const n of lvl.nodes || []) {
          if (n.type === "splitpens" && n.params?.preview !== "All" && !/^pen:\d+$/.test(n.params?.preview)) {
            const current = PENS.findIndex(pen => pen.name === n.params?.preview);
            const i = current >= 0 ? current : PENS_DEFAULT.findIndex(pen=>pen.name===n.params?.preview);
            if (i >= 0) n.params.preview = "pen:" + i;
          }
          if (typeof n.id === "number" && n.id > maxId) maxId = n.id;
          if (n.data && n.data.nodes) scan(n.data);
        }
        for (const e of lvl.edges || []) {
          const m = /^e(\d+)$/.exec(e.id || "");
          if (m && +m[1] > maxId) maxId = +m[1];
        }
      };
      scan(data.root);
      fileLoadRef.current.clear();
      if (Number.isInteger(data.animation?.frames) && data.animation.frames >= 1 && data.animation.frames <= 999) {
        setAnimPlay(false); setFrameIdx(0); setFrameCount(data.animation.frames);
      }
      NEXT_ID = maxId + 1;
      setStack([]);
      setSelIds([]);
      setRoot(data.root);
      setLessonHint(null);
      if (!silent && isLesson(data.name,data.root))
        startExample(data.name,data.root,data.animation?.frames || frameCount);
      setSurfaceSession(restoredSurface);
      setSurfaceLayouts(restoredLayouts);
      setSurfaceFamily(data.mega?.kind === "Roll" ? "Roll" : data.mega ? "Sheets" : "Strips");
      setSurfaceOpen(false);
      if (data.canvas) { setCanvasW(data.canvas.W || 300); setCanvasH(data.canvas.H || 200); }
      if (data.mega) { setMegaOn(true); setMegaC(data.mega.C || 2); setMegaR(data.mega.R || 2); setMegaSeam(data.mega.seam ?? 5); setMegaMode(data.mega.mode || "Overlap"); setMegaMarks(!!data.mega.marks); setMegaMarkPen(data.mega.markPen || 0); setMegaLabels(!!data.mega.labels); setMegaKind(data.mega.kind || "Sheets"); setRollW(data.mega.rollW || 530); setRollLen(data.mega.rollLen || 2400); setRollStrips(data.mega.rollStrips || 2); setRollSeg(data.mega.rollSeg || 800); } else { setMegaOn(false); }
      {
        /* machines (non-empty) wins, else legacy prof, else the current list stays; invalid entries are skipped, never emptying the list */
        const nm = normalizeMachines(data.machines, data.machineIdx, data.machineFormat);
        const unsupported = !nm.machines && nm.errors.some((e) => /Unsupported machine format/.test(e));
        if (nm.machines) { setMachines(nm.machines); setMachineIdx(nm.machineIdx); }
        else if (data.prof && !unsupported) { const r = normalizeMachine(data.prof); if (r.prof) { setMachines(assignIds([r.prof])); setMachineIdx(0); } else nm.errors.push(r.error); }
        if (nm.errors.length && !silent) alert("Machine profiles in this patch were skipped:\n" + nm.errors.join("\n"));
      }
      if (data.jig) { setJigMode(data.jig.mode === "Manual" ? "Manual" : "Auto"); setManualMags(Array.isArray(data.jig.magnets) ? data.jig.magnets.filter((q) => Array.isArray(q) && q.length === 2) : []); }
      else { setJigMode("Auto"); setManualMags([]); }
      setJigPlace(false);
      setTestCrop({ active: false, paper: "a4-portrait", margin: DEFAULT_TEST_MARGIN });
      setTestCropError("");
      if (data.name) setProjName(data.name);
      setGcode(null);
    } catch (err) {
      if (!silent) alert("Could not load patch: " + err.message);
    }
  };
  /* --- oletuspatch: selaimen storage (toimii omalla koneella; previewissa ei saatavilla) --- */
  const DKEY = "plotterpatcher-default";
  const [hasDefault, setHasDefault] = useState(() => {
    try { return !!window.localStorage.getItem(DKEY); } catch (e) { return false; }
  });
  useEffect(() => {
    try {
      const s = window.localStorage.getItem(DKEY);
      if (s) loadPatch(s, true);
    } catch (e) { /* storage ei kaytettavissa -> demo-patch */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const setDefaultPatch = () => {
    try {
      window.localStorage.setItem(DKEY, buildPatchJSON());
      setHasDefault(true);
    } catch (e) {
      alert("Default patch needs browser storage — run the app locally (Vite). In this preview it isn't available.");
    }
  };
  const clearDefaultPatch = () => {
    try { window.localStorage.removeItem(DKEY); } catch (e) {}
    setHasDefault(false);
  };
  /* --- custom nodet: maaritelman tuonti ajonaikaisesti --- */
  const nodeLoadRef = useRef(null);
  const registerCustomNode = (code, silent) => {
    try {
      const def = evaluateNodeDef(code);
      DEFS[def.key] = withBrushPlanGuard(def);
      setCustomNodes((cs) => [...cs.filter((c) => c.key !== def.key), { key: def.key, source: code }]);
      if (!silent) setSelIds([]); /* pakota render -> paletti paivittyy */
      return def.key;
    } catch (err) {
      if (!silent) alert("Node definition error: " + err.message);
      return null;
    }
  };

  const removeCustomNode = (key) => {
    /* estetaan poisto jos instansseja on graafissa (myos ryhmien sisalla) */
    let count = 0;
    const scan = (level) => {
      for (const n of level.nodes || []) {
        if (n.type === key) count++;
        if (n.data && n.data.nodes) scan(n.data);
      }
    };
    scan(root);
    if (count > 0) {
      alert(`Cannot remove: ${count} instance(s) of this node exist in the patch. Delete them first.`);
      return;
    }
    delete DEFS[key];
    setCustomNodes((cs) => cs.filter((c) => c.key !== key));
  };

  /* --- modulit: valinnan vienti / tuonti aliverkkona --- */
  const modLoadRef = useRef(null);
  const exportModule = () => {
    if (!selIds.length) return;
    const sel = new Set(selIds);
    const nodes = lvl.nodes.filter((n) => sel.has(n.id)).map((n) => ({
      ...n, params: { ...n.params }, data: n.data ? JSON.parse(JSON.stringify(n.data)) : undefined,
    }));
    const edges = lvl.edges.filter((e) => sel.has(e.from) && sel.has(e.to)).map((e) => ({ ...e }));
    const data = JSON.stringify({ app: "muusia-module", v: 1, nodes, edges }, null, 1);
    try {
      const blob = new Blob([data], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = (projName || "patch") + "-module.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch (err) {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(data);
    }
  };
  const importModule = (text) => {
    try {
      const data = JSON.parse(text);
      if (!data || data.app !== "muusia-module" && data.app !== "plotter-patcher-module" || !Array.isArray(data.nodes)) throw new Error("not a module file");
      const idMap = {};
      const sl = areaRef.current ? areaRef.current.scrollLeft / zoom : 0;
      const st = areaRef.current ? areaRef.current.scrollTop / zoom : 0;
      const minX = Math.min(...data.nodes.map((n) => n.x));
      const minY = Math.min(...data.nodes.map((n) => n.y));
      const nodes = data.nodes.map((n) => {
        const nid = NEXT_ID++;
        idMap[n.id] = nid;
        return {
          ...n, id: nid,
          x: n.x - minX + sl + 90, y: n.y - minY + st + 90,
          params: { ...n.params },
          data: n.data ? JSON.parse(JSON.stringify(n.data)) : undefined,
        };
      });
      const edges = (data.edges || [])
        .filter((e) => idMap[e.from] !== undefined && idMap[e.to] !== undefined)
        .map((e) => ({ id: "e" + NEXT_ID++, from: idMap[e.from], fromPort: e.fromPort || 0, to: idMap[e.to], toPort: e.toPort }));
      setLevel((l) => ({ nodes: [...l.nodes, ...nodes], edges: [...l.edges, ...edges] }));
      setSelIds(nodes.map((n) => n.id));
    } catch (err) {
      alert("Could not import module: " + err.message);
    }
  };
  const copyGcode = () => {
    const done = () => { setCopied(true); setTimeout(() => setCopied(false), 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(gcode).then(done).catch(() => {
        if (gcodeRef.current) { gcodeRef.current.select(); document.execCommand("copy"); done(); }
      });
    } else if (gcodeRef.current) {
      gcodeRef.current.select();
      document.execCommand("copy");
      done();
    }
  };

  const wireD = (x1, y1, x2, y2) => {
    const dx = Math.max(40, Math.abs(x2 - x1) * 0.5);
    return `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
  };

  const toolBtn = (enabled) => ({
    background: T.panel2, border: `1px solid ${T.line}`, color: enabled ? T.text : T.dim,
    borderRadius: 4, fontSize: 10, padding: "4px 10px", cursor: enabled ? "pointer" : "default",
    fontFamily: mono, opacity: enabled ? 1 : 0.55,
  });
  const profNum = (k, label) => (
    <div key={k} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
      <div style={{ fontSize: 10, color: T.dim, width: 110 }}>{label}</div>
      <input type="number" value={prof[k]} onChange={(e) => setProf((pr) => ({ ...pr, [k]: +e.target.value || 0 }))}
        style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 11, fontFamily: mono }} />
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: T.bg, color: T.text, fontFamily: mono, fontSize: 12, overflow: "hidden" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;700&display=swap');
        *{box-sizing:border-box} ::-webkit-scrollbar{width:8px;height:8px} ::-webkit-scrollbar-thumb{background:${T.line};border-radius:4px}`}</style>

      {/* ---------- Yläpalkki ---------- */}
      <div ref={toolbarRef} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderBottom: `1px solid ${T.line}`, background: T.panel, flexWrap: "wrap" }}>
        <div style={{ fontFamily: disp, fontWeight: 700, fontSize: 15, letterSpacing: "0.02em", marginRight: 6, color: T.text }}>
          MUUSIA
          <span style={{ color: T.dim, fontWeight: 500, fontSize: 11, marginLeft: 8 }}>{"v" + APP_VERSION}</span>
        </div>
        <DroPanel url={gcodeProf ? prof.moonrakerUrl : ""} />
        <LiveInput nodes={lvl.nodes} selIds={selIds} setParam={setParam} setParams={setParamsMulti} histRef={histRef} overlay={bigPreview} />
        <button style={toolBtn(selIds.length > 0)} onClick={duplicateSelected} title="Cmd/Ctrl+D">Duplicate ({selIds.length})</button>
        <button style={toolBtn(selIds.length >= 2)} onClick={groupSelected} title="Cmd/Ctrl+G">Group</button>
        <button style={toolBtn(!!primaryIsGroup)} onClick={ungroupSelected}>Ungroup</button>
        <button style={toolBtn(!!primaryIsGroup)} onClick={() => primaryIsGroup && enterGroup(primary)}>Open ⤵</button>
        <button style={toolBtn(selIds.length > 0)} onClick={removeSelected} title="Delete">Delete</button>
        <button style={toolBtn(selIds.length > 0)} onClick={() => setSelIds([])} title="Esc">Clear selection</button>
        <div style={{ width: 1, height: 18, background: T.line }} />
        <button style={toolBtn(histLens[0] > 0)} onClick={undo} title="Undo (Cmd/Ctrl+Z)">↶</button>
        <button style={toolBtn(histLens[1] > 0)} onClick={redo} title="Redo (Cmd/Ctrl+Shift+Z)">↷</button>
        <button style={toolBtn(lvl.nodes.length > 1)} onClick={tidyNodes} title="T — arrange nodes left→right by dataflow · 2+ selected: tidy only the selection">Tidy</button>
        <button style={toolBtn(true)} onClick={() => setQuickAdd({ cat: null, recent: true, query: "", sel: 0 })} title="Shift+N — all nodes, most recently updated first">Latest nodes</button>
        <button style={toolBtn(true)} onClick={() => setCatalogOpen(true)} title="B — browse every node as a live thumbnail: deep search, category + tag filters, Surprise me">Catalog</button>
        <button style={toolBtn(true)} onClick={() => setStackOpen(true)} title="S — 3D layer stack: preview frames or pens as stacked plexi/glass sheets">Stack</button>
        <button style={toolBtn(true)} onClick={openSurface} title="Compose physical paper strips on a large surface">Surface Composer</button>
        <div style={{ width: 1, height: 18, background: T.line }} />
        <input type="text" value={projName} onChange={(e) => setProjName(e.target.value)}
          title="Project name (used for filenames)"
          style={{ width: 110, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 10, fontFamily: mono }} />
        <button style={toolBtn(true)} onClick={savePatch}>Save</button>
        <button style={toolBtn(true)} onClick={() => loadRef.current && loadRef.current.click()}>Load</button>
        <input type="file" ref={loadRef} accept=".json,application/json" style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files && e.target.files[0];
            if (f) {
              const r = new FileReader();
              r.onload = () => loadPatch(String(r.result));
              r.readAsText(f);
            }
            e.target.value = "";
          }} />
        <button style={toolBtn(selIds.length > 0)} onClick={exportModule} title="Export selected nodes as a reusable module">Mod ⇡</button>
        <button style={toolBtn(true)} onClick={() => modLoadRef.current && modLoadRef.current.click()} title="Import module into this patch">Mod ⇣</button>
        <input type="file" ref={modLoadRef} accept=".json,application/json" style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files && e.target.files[0];
            if (f) {
              const r = new FileReader();
              r.onload = () => importModule(String(r.result));
              r.readAsText(f);
            }
            e.target.value = "";
          }} />
        <button style={toolBtn(true)} onClick={() => nodeLoadRef.current && nodeLoadRef.current.click()} title="Import a custom node definition (.js) — see NODE-API doc">Node ⇣</button>
        <input type="file" ref={nodeLoadRef} accept=".js,.txt,.plotternode" style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files && e.target.files[0];
            if (f) {
              const r = new FileReader();
              r.onload = () => {
                const key = registerCustomNode(String(r.result));
                if (key) alert("Node '" + DEFS[key].name + "' added to the palette (" + DEFS[key].cat + ").");
              };
              r.readAsText(f);
            }
            e.target.value = "";
          }} />
        <button onClick={() => setHelpOpen((v) => !v)} title="Help & examples"
          style={{
            background: helpOpen ? T.accent + "33" : T.panel2, border: `1px solid ${T.accent}88`, color: T.text,
            borderRadius: 4, fontSize: 10, padding: "4px 10px", cursor: "pointer", fontFamily: mono, fontWeight: 700,
          }}>? Help</button>
        <button aria-expanded={guideOpen} onClick={() => { setGuideOpen(v => !v); setHelpOpen(false); setBigPreview(false); setKbOpen(false); }} title="Guide for the selected node, patch connections and test plotting"
          style={{ ...toolBtn(true), borderColor: T.accent, background: guideOpen ? T.accent + "33" : T.panel2 }}>Guide</button>
        <button style={toolBtn(true)} onClick={setDefaultPatch} title="Current patch loads on startup">
          {hasDefault ? "Update default" : "Set default"}
        </button>
        {hasDefault && (
          <button style={toolBtn(false)} onClick={clearDefaultPatch} title="Remove startup patch">✕</button>
        )}
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <button style={toolBtn(true)} onClick={() => zoomBtn(-1)}>−</button>
          <div style={{ fontSize: 10, color: T.dim, width: 40, textAlign: "center" }}>{Math.round(zoom * 100)}%</div>
          <button style={toolBtn(true)} onClick={() => zoomBtn(1)}>+</button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, color: T.dim, fontSize: 11 }}>
          <select defaultValue="" onChange={(e) => { const v = e.target.value; if (!v) return; const wh = v.split("x"); setCanvasW(Number(wh[0])); setCanvasH(Number(wh[1])); e.target.value = ""; }}
            title="Paper size presets"
            style={{ background: T.panel2, color: T.text, border: "1px solid " + T.line, borderRadius: 3, padding: "2px 4px", fontSize: 10 }}>
            <option value="">Size preset</option>
            <option value="72x100">Receipt · 72 × 100 mm</option>
            <option value="72x250">Receipt strip · 72 × 250 mm</option>
            <option value="210x148">A5 wide</option>
            <option value="148x210">A5 tall</option>
            <option value="297x210">A4 wide</option>
            <option value="210x297">A4 tall</option>
            <option value="420x297">A3 wide</option>
            <option value="297x420">A3 tall</option>
            <option value="594x420">A2 wide</option>
            <option value="420x594">A2 tall</option>
            <option value="841x594">A1 wide</option>
            <option value="594x841">A1 tall</option>
            <option value="80x1000">Receipt 80 mm × 1 m</option>
          </select>
          Canvas
          <NumBox value={canvasW} onChange={(v) => setCanvasW(Math.max(10, v))} min={10} width={56} />
          ×
          <NumBox value={canvasH} onChange={(v) => setCanvasH(Math.max(10, v))} min={10} width={56} />
          mm
        </div>
        <button style={toolBtn(true)} onClick={() => setKbOpen((v) => !v)} title="? — keyboard shortcuts">Keys</button>
        {kbOpen && (
          <div onClick={() => setKbOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 400 }}>
            <div onClick={(e) => e.stopPropagation()}
              style={{ position: "absolute", top: 44, right: 260, width: 296, background: T.panel, border: "1px solid " + T.line, borderRadius: 7, padding: 12, boxShadow: "0 8px 30px rgba(0,0,0,0.5)" }}>
              <div style={{ fontSize: 10, color: T.dim, letterSpacing: "0.08em", marginBottom: 8 }}>KEYBOARD SHORTCUTS</div>
              {[
                ["Add nodes", [
                  ["G / M / D / C / X", "quick-add: Gen / Mod / Dec / Comb / Math"],
                  ["N or Cmd/Ctrl+K", "quick-add: all nodes (deep search)"],
                  ["Shift+N", "latest nodes: recently updated first"],
                  ["\u2191 \u2193 + Enter", "pick and place in quick-add"],
                  ["A", "favorites + most used (\u2606/\u2605, Tab)"],
                  ["B", "visual node catalog"],
                ]],
                ["Edit", [
                  ["Cmd/Ctrl+Z", "undo"],
                  ["Shift+Cmd/Ctrl+Z", "redo"],
                  ["Cmd/Ctrl+D", "duplicate selection"],
                  ["Cmd/Ctrl+G", "group selection"],
                  ["Delete / Backspace", "remove selection"],
                  ["Esc", "clear selection / close preview"],
                ]],
                ["View", [
                  ["Space", "big preview on/off"],
                  ["F", "focus mode: node docked left + big preview"],
                  ["\u2190 \u2192", "focus: edit upstream / downstream"],
                  ["\u2191 \u2193", "focus: cycle sibling inputs"],
                  ["L", "focus: lock/unlock watched node"],
                  ["T", "tidy nodes by dataflow"],
                  ["S", "3D layer stack view"],
                  ["?", "this list"],
                ]],
              ].map(([title, rows]) => (
                <div key={title} style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 9, color: T.accent, letterSpacing: "0.08em", marginBottom: 3, textTransform: "uppercase" }}>{title}</div>
                  {rows.map(([k, what]) => (
                    <div key={k} style={{ display: "flex", gap: 8, fontSize: 10, marginBottom: 2 }}>
                      <div style={{ width: 128, color: T.text, fontFamily: mono, flexShrink: 0 }}>{k}</div>
                      <div style={{ color: T.dim }}>{what}</div>
                    </div>
                  ))}
                </div>
              ))}
              <div style={{ fontSize: 9, color: T.dim, marginTop: 4 }}>Shortcuts pause while typing in a field. Wheel = zoom, drag = pan, dblclick = reset in previews.</div>
            </div>
          </div>
        )}
        <button style={toolBtn(true)} onClick={() => setPensOpen((v) => !v)} title="Edit pen colors (preview / SVG)">Pens</button>
        {pensOpen && (
          <div onClick={() => setPensOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 400 }}>
            <div onClick={(e) => e.stopPropagation()}
              style={{ position: "absolute", top: 44, right: 352, width: 236, background: T.panel, border: "1px solid " + T.line, borderRadius: 7, padding: 10, boxShadow: "0 8px 30px rgba(0,0,0,0.5)" }}>
              <div style={{ fontSize: 10, color: T.dim, letterSpacing: "0.08em", marginBottom: 6 }}>PENS — preview / SVG colors</div>
              {PENS.map((pen, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <div style={{ fontSize: 9, color: T.dim, width: 14, textAlign: "right", fontFamily: mono }}>{i}</div>
                  <input type="color" value={pen.c}
                    onChange={(e) => { pen.c = e.target.value; savePens(); setPensVer((v) => v + 1); }}
                    style={{ width: 26, height: 20, padding: 0, border: "none", background: "none", cursor: "pointer" }} />
                  <input type="text" value={pen.name}
                    onChange={(e) => { pen.name = e.target.value.slice(0, 16); savePens(); setPensVer((v) => v + 1); }}
                    style={{ flex: 1, background: T.panel2, color: T.text, border: "1px solid " + T.line, borderRadius: 3, padding: "2px 5px", fontSize: 10, fontFamily: mono }} />
                </div>
              ))}
              <button style={toolBtn(true)} onClick={() => { resetPens(); setPensVer((v) => v + 1); }}>Reset defaults</button>
            </div>
          </div>
        )}
      </div>

      {/* ---------- Murupolku ---------- */}
      {stack.length > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 14px", background: "#221F14", borderBottom: `1px solid ${T.group}44`, fontSize: 10 }}>
          <span onClick={() => exitTo(0)} style={{ color: T.accent, cursor: "pointer" }}>Root</span>
          {stack.map((gid, i) => (
            <React.Fragment key={i}>
              <span style={{ color: T.dim }}>›</span>
              <span onClick={() => exitTo(i + 1)} style={{ color: i === stack.length - 1 ? T.group : T.accent, cursor: "pointer" }}>
                Group {gid}
              </span>
            </React.Fragment>
          ))}
          <div style={{ flex: 1 }} />
          <span style={{ color: T.dim }}>Editing group contents · ◎ = set as output · IN ports shown in gold</span>
        </div>
      )}

      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {/* ---------- Paletti ---------- */}
        <div style={{ width: 168, borderRight: `1px solid ${T.line}`, background: T.panel, padding: 10, overflowY: "auto", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
            <div style={{ fontSize: 10, color: T.dim, letterSpacing: "0.08em", flex: 1 }}>ADD NODE</div>
            <label title="List every node alphabetically, ignoring folders" style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 8.5, color: T.dim, cursor: "pointer" }}>
              <input type="checkbox" checked={flatAZ} onChange={(e) => setFlatAZ(e.target.checked)} style={{ accentColor: T.accent, width: 11, height: 11 }} />
              All nodes
            </label>
          </div>
          {(() => {
            const nodeBtn = (type, d, meta) => (
              <button key={type} onClick={() => addNode(type)}
                draggable
                onDragStart={(e) => { e.dataTransfer.setData("text/node-type", type); e.dataTransfer.effectAllowed = "copy"; }}
                style={{
                  display: "flex", alignItems: "center", width: "100%", textAlign: "left", marginBottom: 4, padding: "5px 8px",
                  background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderLeft: `3px solid ${meta.color}`,
                  borderRadius: 4, cursor: "grab", fontSize: 11, fontFamily: mono,
                }}>
                <span style={{ flex: 1 }}>{d.name}{nodeNicks[type] && <span style={{ color: T.accent, marginLeft: 5, fontSize: 10 }}>· {nodeNicks[type]}</span>}</span>
                {d.custom && (
                  <span title="Remove custom node" onClick={(e) => { e.stopPropagation(); removeCustomNode(type); }}
                    style={{ color: T.dim, fontSize: 12, padding: "0 2px", cursor: "pointer" }}>×</span>
                )}
              </button>
            );
            if (flatAZ) {
              /* A-Z per kategoria: generaattorit aakkosissa, sitten mod, jne. */
              return Object.entries(CATS).map(([cat, meta]) => {
                const items = Object.entries(DEFS).filter(([, d]) => d.cat === cat && !d.hidden)
                  .sort((a, b) => a[1].name.localeCompare(b[1].name));
                if (!items.length) return null;
                return (
                  <div key={cat} style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 9, color: meta.color, letterSpacing: "0.08em", marginBottom: 4, textTransform: "uppercase" }}>{meta.label}</div>
                    {items.map(([type, d]) => nodeBtn(type, d, meta))}
                  </div>
                );
              });
            }
            return Object.entries(CATS).map(([cat, meta]) => (
              <div key={cat} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 9, color: meta.color, letterSpacing: "0.08em", marginBottom: 4, textTransform: "uppercase" }}>{meta.label}</div>
                {(cat === "gen" || cat === "mod") ? (
                  Object.entries({ ...(cat === "gen" ? GEN_GROUPS : MOD_GROUPS), other:"Other" }).map(([gk, glabel]) => {
                    const items = Object.entries(DEFS).filter(([, d]) => d.cat === cat && !d.hidden && (gk === "other" ? !Object.hasOwn(cat === "gen" ? GEN_GROUPS : MOD_GROUPS, d.group) : d.group === gk));
                    if (!items.length) return null;
                    const open = !!openGroups[gk];
                    return (
                      <div key={gk} style={{ marginBottom: 4 }}>
                        <div onClick={() => setOpenGroups((s) => ({ ...s, [gk]: !s[gk] }))}
                          style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer", padding: "3px 4px", fontSize: 10, color: T.text, userSelect: "none" }}>
                          <span style={{ color: T.dim, fontSize: 8, width: 8 }}>{open ? "\u25BC" : "\u25B6"}</span>
                          <span style={{ flex: 1 }}>{glabel}</span>
                          <span style={{ color: T.dim, fontSize: 8 }}>{items.length}</span>
                        </div>
                        {open && <div style={{ paddingLeft: 4 }}>{items.map(([type, d]) => nodeBtn(type, d, meta))}</div>}
                      </div>
                    );
                  })
                ) : (
                  Object.entries(DEFS).filter(([, d]) => d.cat === cat && !d.hidden).map(([type, d]) => nodeBtn(type, d, meta))
                )}
              </div>
            ));
          })()}
          <div style={{ fontSize: 9, color: T.dim, lineHeight: 1.6, marginTop: 10 }}>
            <span style={{ color: T.accent }}>●</span> paths · <span style={{ color: T.value }}>●</span> value · <span style={{ color: T.style }}>●</span> style<br /><br />
            Detach a wire: grab a connected input port and drag away (drop on empty = delete).<br /><br />
            Shift-click multi-select · Esc clear selection · Cmd/Ctrl+D duplicate · Cmd/Ctrl+G group · Delete remove · Ctrl/Cmd+wheel zoom
          </div>
        </div>

        {/* ---------- Patch-alue ---------- */}
        <div ref={areaRef} onMouseMove={onAreaMouseMove} onMouseUp={onAreaMouseUp} onClick={onAreaClick}
          onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; }}
          onDrop={(e) => {
            e.preventDefault();
            const type = e.dataTransfer.getData("text/node-type");
            if (type && DEFS[type]) {
              const [x, y] = areaXY(e);
              addNodeAt(type, x - NODE_W / 2, y - 14);
            }
          }}
          style={{ flex: focusOn ? "0 0 " + Math.round((NODE_W + 56) * zoom) + "px" : 1, overflow: "auto", position: "relative", backgroundColor: T.bg }}>
          <div style={{ width: AREA_W * zoom, height: AREA_H * zoom, position: "relative" }}>
            <div style={{
              width: AREA_W, height: AREA_H, position: "absolute", transformOrigin: "0 0", transform: `scale(${zoom})`,
              background: `radial-gradient(circle, ${T.line} 1px, transparent 1px)`, backgroundSize: "26px 26px",
            }}>
              <svg width={AREA_W} height={AREA_H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
                {lvl.edges.map((e) => {
                  const a = lvl.nodes.find((n) => n.id === e.from), b = lvl.nodes.find((n) => n.id === e.to);
                  if (!a || !b) return null;
                  const outs = defOuts(a);
                  const fp = e.fromPort || 0;
                  if (fp >= outs.length) return null;
                  if (typeof e.toPort === "number" && e.toPort >= defIns(b).length) return null;
                  const tKey = typeof e.toPort === "number" ? "in:" + e.toPort : e.toPort;
                  const col = TYPE_COLOR[outs[fp].type] || T.accent;
                  const d = wireD(
                    a.x + NODE_W, a.y + portY(a.id, "out:" + fp, fp),
                    b.x, b.y + portY(b.id, tKey, typeof e.toPort === "number" ? e.toPort : 0)
                  );
                  return (
                    <g key={e.id}>
                      {/* leveä osumapinta */}
                      <path d={d} fill="none" stroke="transparent" strokeWidth="12"
                        style={{ pointerEvents: "stroke", cursor: "pointer" }}
                        onClick={() => setEdgesL((es) => es.filter((x) => x.id !== e.id))} />
                      <path d={d} fill="none" stroke={col} strokeWidth="2" strokeLinecap="round" opacity="0.75" style={{ pointerEvents: "none" }} />
                    </g>
                  );
                })}
                {pendingWire && (
                  <path d={wireD(pendingWire.x1, pendingWire.y1, pendingWire.x2, pendingWire.y2)}
                    fill="none" stroke={TYPE_COLOR[pendingWire.type] || T.accent} strokeWidth="2" strokeDasharray="5 4" opacity="0.6" />
                )}
              </svg>

              {lvl.nodes.map((node) => {
                const def = DEFS[node.type];
                if (!def) return null;
                const isGroup = node.type === "group";
                const meta = isGroup ? { color: T.group } : CATS[def.cat];
                const dataIns = defIns(node);
                const dynamicPorts = typeof def.ins === "function" || typeof def.outs === "function";
                const outSpec = defOuts(node);
                const outArr = results[node.id] || [];
                const isSel = selIds.includes(node.id);
                const isOut = lvl.outputId === node.id && stack.length > 0;
                const collapsed = !!node.collapsed;
                const wiredParams = new Set(
                  [...lvl.edges.filter((e) => e.to === node.id && typeof e.toPort === "string").map((e) => e.toPort.slice(2)),
                    ...(lvl.bindings || []).filter((b) => b.nodeId === node.id && typeof b.port === "string" && b.port.startsWith("p:")).map((b) => b.port.slice(2))]
                );
                const nParams = numericParams(node).filter(pd=>pd.key!=="count" || !dynamicPorts || wiredParams.has(pd.key));
                return (
                  <div key={node.id} data-node-id={node.id} ref={regCard(node.id)}
                    onMouseDownCapture={() => raiseNode(node.id)}
                    style={{
                      position: "absolute", left: node.x, top: node.y, width: NODE_W,
                      zIndex: zOrder[node.id] || 0,
                      background: T.panel,
                      border: `1px solid ${isSel ? (isGroup ? T.group : T.accent) : isOut ? T.group : T.line}`,
                      borderRadius: 7,
                      boxShadow: isSel ? `0 0 0 1px ${isGroup ? T.group : T.accent}, 0 6px 20px rgba(0,0,0,0.4)` : "0 3px 12px rgba(0,0,0,0.35)",
                      userSelect: "none",
                    }}>
                    {/* Otsikko */}
                    <div onMouseDown={(e) => onNodeMouseDown(e, node.id)}
                      onDoubleClick={() => isGroup && enterGroup(node.id)}
                      style={{
                        display: "flex", alignItems: "center", gap: 6, padding: "6px 8px",
                        borderBottom: collapsed ? "none" : `1px solid ${T.line}`, cursor: "grab",
                        background: T.panel2, borderRadius: collapsed ? 7 : "7px 7px 0 0",
                      }}>
                      <div style={{ width: 8, height: 8, borderRadius: isGroup ? "50%" : 2, background: meta.color, flexShrink: 0 }} />
                      <div style={{ fontFamily: disp, fontWeight: 700, fontSize: 12, flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {isGroup ? `Group ${node.id} (${node.data.nodes.length})` : (node.studioStage || nodeNicks[node.type] || def.name)}
                        {isOut && <span style={{ color: T.group, marginLeft: 5 }}>OUT</span>}
                      </div>
                      {!isGroup && (
                        <div onClick={(ev) => { ev.stopPropagation(); setHelpFor((h) => h === node.id ? null : node.id); }}
                          onMouseDown={(ev) => ev.stopPropagation()}
                          title={def.desc || NODE_HELP[node.type] || def.name}
                          style={{ cursor: "help", color: helpFor === node.id ? T.accent : T.dim, fontSize: 10, lineHeight: 1, padding: "0 2px", fontWeight: 700, border: `1px solid ${helpFor === node.id ? T.accent : T.line}`, borderRadius: "50%", width: 13, height: 13, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>?</div>
                      )}
                      {!isGroup && (
                        <div onClick={(ev) => { ev.stopPropagation(); setSetupFor((s) => s === node.id ? null : node.id); }}
                          onMouseDown={(ev) => ev.stopPropagation()}
                          title="Slider setup: set per-node fader ranges"
                          style={{ cursor: "pointer", color: setupFor === node.id ? T.accent : T.dim, fontSize: 11, lineHeight: 1, padding: "0 2px", flexShrink: 0 }}>⚙</div>
                      )}
                      <div onClick={(ev) => { ev.stopPropagation(); duplicateNode(node.id); }}
                        onMouseDown={(ev) => ev.stopPropagation()}
                        title="Duplicate this node"
                        style={{ cursor: "pointer", color: T.dim, fontSize: 10, lineHeight: 1, padding: "0 2px", fontWeight: 700, flexShrink: 0 }}>D</div>
                      <div onClick={(ev) => { ev.stopPropagation(); toggleCollapse(node.id); }}
                        title={collapsed ? "Expand" : "Minimize"}
                        style={{ cursor: "pointer", color: T.dim, fontSize: 11, lineHeight: 1, padding: "0 2px" }}>
                        {collapsed ? "▢" : "–"}
                      </div>
                      {stack.length > 0 && !isGroup && (
                        <div onClick={(ev) => { ev.stopPropagation(); setAsOutput(node.id); }}
                          title="Set as group output"
                          style={{ cursor: "pointer", color: isOut ? T.group : T.dim, fontSize: 12, lineHeight: 1 }}>◎</div>
                      )}
                      {isGroup && (
                        <div onClick={(ev) => { ev.stopPropagation(); enterGroup(node.id); }}
                          title="Open group" style={{ cursor: "pointer", color: T.group, fontSize: 11, lineHeight: 1 }}>⤵</div>
                      )}
                      <div onClick={(ev) => { ev.stopPropagation(); setSelIds([node.id]); setTimeout(removeSelected, 0); }}
                        style={{ cursor: "pointer", color: T.dim, fontSize: 12, padding: "0 2px", lineHeight: 1 }}>×</div>
                    {helpFor === node.id && !isGroup && (
                      <div onMouseDown={(ev) => ev.stopPropagation()}
                        style={{ padding: "7px 9px", fontSize: 10, lineHeight: 1.55, color: T.text, background: "#12151B", borderBottom: `1px solid ${T.line}`, whiteSpace: "normal" }}>
                        {def.desc || NODE_HELP[node.type] || "No description yet."}
                      </div>
                    )}
                    </div>

                    {/* Data-sisääntuloportit (pino ylhäällä) */}
                    {dataIns.map((pin, i) => {
                      const bound = lvl.bindings && lvl.bindings.some((b) => b.nodeId === node.id && b.port === i);
                      return (
                        <div key={"in" + i} ref={regPort(node.id + "|in:" + i)}
                          onMouseDown={(e) => detachWire(e, node.id, i)}
                          onMouseUp={(e) => finishWire(e, node.id, i, pin.type)}
                          title={(pin.label || "In " + (i + 1)) + (bound ? " · group input" : "")}
                          style={{
                            position: "absolute", left: -7, top: PORT_Y0 - 6 + i * PORT_DY,
                            width: 13, height: 13, borderRadius: "50%",
                            background: bound ? T.group : T.bg,
                            border: `2.5px solid ${bound ? T.group : TYPE_COLOR[pin.type]}`,
                            cursor: "crosshair", zIndex: 2,
                          }} />
                      );
                    })}
                    {dataIns.length > 0 && (
                      <div style={{ position: "absolute", left: 10, top: PORT_Y0 - 7, fontSize: 7.5, color: T.dim, lineHeight: `${PORT_DY}px`, pointerEvents: "none" }}>
                        {dataIns.map((pin, i) => <div key={i} style={{ height: PORT_DY }}>{pin.label || ""}</div>)}
                      </div>
                    )}
                    {/* Minimoituna: param-portit pinona data-porttien alla */}
                    {collapsed && nParams.map((pd, pi) => (
                      <div key={"pp" + pd.key} ref={regPort(node.id + "|p:" + pd.key)}
                        onMouseDown={(e) => detachWire(e, node.id, "p:" + pd.key)}
                        onMouseUp={(e) => finishWire(e, node.id, "p:" + pd.key, "value")}
                        title={pd.label + " (parameter)"}
                        style={{
                          position: "absolute", left: -5, top: PORT_Y0 - 4 + (dataIns.length + pi) * 13,
                          width: 9, height: 9, borderRadius: "50%",
                          background: wiredParams.has(pd.key) ? T.value : T.bg,
                          border: `2px solid ${T.value}`, cursor: "crosshair", zIndex: 2,
                        }} />
                    ))}
                    {/* Ulostuloportit */}
                    {outSpec.map((pin, oi) => (
                      <div key={"out" + oi} ref={regPort(node.id + "|out:" + oi)}
                        onMouseDown={(e) => startWire(e, node.id, oi, pin.type)}
                        title={pin.label ? "Out " + pin.label : "Out"}
                        style={{
                          position: "absolute", right: -7, top: PORT_Y0 - 6 + oi * PORT_DY,
                          width: 13, height: 13, borderRadius: "50%",
                          background: TYPE_COLOR[pin.type], border: `2.5px solid ${T.bg}`, cursor: "crosshair", zIndex: 2,
                        }} />
                    ))}
                    {outSpec.length > 1 && !collapsed && (
                      <div style={{ position: "absolute", right: 10, top: PORT_Y0 - 7, fontSize: 7.5, color: T.dim, lineHeight: `${PORT_DY}px`, textAlign: "right", pointerEvents: "none" }}>
                        {outSpec.map((pin, i) => <div key={i} style={{ height: PORT_DY }}>{pin.label}</div>)}
                      </div>
                    )}

                    {/* Runko (piilossa jos minimoitu) */}
                    {!collapsed && (
                      <>
                        <div style={{ padding: `${Math.max(8, Math.max(dataIns.length, outSpec.length) * PORT_DY - 24)}px 8px 4px` }}>
                          {evalResult.errors[node.id] && <div role="alert" style={{color:T.accent}}>{evalResult.errors[node.id]}</div>}
                          {evalResult.issues[node.id]?.map((s,i) => <div style={{fontSize:10, overflowWrap:"anywhere"}} key={i}>{s}</div>)}
                          <OutPreview out={outArr} W={megaW} H={megaH} width={NODE_W - 16} />
                        </div>
                        <div style={{ padding: "4px 12px 10px" }}>
                          {!isGroup && setupFor !== node.id && <ParameterSources key={node.id} node={node} def={def}
                            values={pvals[node.id]} origins={evalResult.origins?.[node.id]} ctx={ctx} T={T}/>}
                          {isGroup ? (
                            <div>
                              <div style={{ fontSize: 9, color: T.dim, lineHeight: 1.5, marginBottom: (node.promoted || []).length ? 8 : 0 }}>
                                {node.data.nodes.map((n) => (DEFS[n.type] ? DEFS[n.type].name : n.type)).join(" · ")}
                                <br />Double-click / ⤵ opens contents {(node.promoted || []).length ? "· ☆ params below" : "· ☆ a param inside to expose it here"}
                              </div>
                              {(node.promoted || []).map((q) => {
                                const inner = node.data.nodes.find((n) => n.id === q.nodeId);
                                const idef = inner && DEFS[inner.type];
                                const pdef = idef && idef.params.find((pp) => pp.key === q.key);
                                if (!inner || !pdef || !isParameterActive(pdef, inner.params)) return null;
                                return (
                                  <div key={q.nodeId + "|" + q.key} style={{ position: "relative" }}>
                                    <span onClick={(e) => {
                                      e.stopPropagation();
                                      setNodesL((ns) => ns.map((n) => n.id === node.id
                                        ? { ...n, promoted: n.promoted.filter((w) => !(w.nodeId === q.nodeId && w.key === q.key)) }
                                        : n));
                                    }} title="Remove from group face"
                                      style={{ position: "absolute", right: 0, top: 0, cursor: "pointer", color: T.dim, fontSize: 10, zIndex: 3 }}>×</span>
                                    <ParamRow
                                      def={{ ...pdef, label: (idef.name) + " · " + pdef.label }}
                                      value={inner.params[q.key]}
                                      wired={false}
                                      onChange={(v) => setNodesL((ns) => ns.map((n) => n.id === node.id
                                        ? { ...n, data: { ...n.data, nodes: n.data.nodes.map((m) => m.id === q.nodeId ? { ...m, params: { ...m.params, [q.key]: v } } : m) } }
                                        : n))} />
                                  </div>
                                );
                              })}
                            </div>
                          ) : setupFor === node.id ? (
                            <div>
                              <div style={{ fontSize: 10, color: T.accent, marginBottom: 6, letterSpacing: "0.04em" }}>NODE SETUP</div>
                              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                                <div style={{ fontSize: 10, color: T.dim, width: 56, flexShrink: 0 }}>Nickname</div>
                                <input type="text" value={nodeNicks[node.type] || ""} placeholder={def.name}
                                  onChange={(e) => setNick(node.type, e.target.value)}
                                  style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, fontSize: 11, padding: "3px 6px", fontFamily: "inherit" }} />
                                {nodeNicks[node.type] && (
                                  <span title="Clear nickname" onClick={() => setNick(node.type, "")}
                                    style={{ cursor: "pointer", color: T.accent, fontSize: 11 }}>↺</span>
                                )}
                              </div>
                              <div style={{ fontSize: 10, color: T.dim, marginBottom: 6, letterSpacing: "0.04em" }}>Slider max values</div>
                              {def.params.filter((pd) => pd.type === "slider" || pd.type === "number").map((pd) => (
                                <div key={pd.key} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
                                  <div style={{ fontSize: 10, color: T.dim, flex: 1 }}>{pd.label}</div>
                                  <span style={{ fontSize: 9, color: T.dim }}>max</span>
                                  <NumBox value={(node.pmax && node.pmax[pd.key] != null) ? node.pmax[pd.key] : pd.max}
                                    min={pd.min + (pd.step || 1)}
                                    onChange={(v) => setNodesL((ns) => ns.map((n) => n.id === node.id
                                      ? { ...n, pmax: { ...(n.pmax || {}), [pd.key]: v } } : n))} />
                                  {node.pmax && node.pmax[pd.key] != null && (
                                    <span title={"Reset to " + pd.max}
                                      onClick={() => setNodesL((ns) => ns.map((n) => {
                                        if (n.id !== node.id) return n;
                                        const pm = { ...(n.pmax || {}) }; delete pm[pd.key];
                                        return { ...n, pmax: pm };
                                      }))}
                                      style={{ cursor: "pointer", color: T.accent, fontSize: 11 }}>↺</span>
                                  )}
                                </div>
                              ))}
                              <div style={{ fontSize: 9, color: T.dim, lineHeight: 1.5, marginTop: 6 }}>
                                Nickname is yours (saved in this browser, shows in search and headers). Slider ranges are saved with the project. Close with ⚙.
                              </div>
                            </div>
                          ) : (
                            def.params.filter((pd) => stageParameter(node.studioStage,pd.key,node.params.mode) && parameterPresentation(pd, pvals[node.id] || node.params, wiredParams.has(pd.key) || (pd.type === "multi" && pd.options.some((_, i) => wiredParams.has(`${pd.key}[${i}]`)))) !== "hidden").map((pd) => {
                              const structural = pd.key === "count" && dynamicPorts;
                              const locked = structural && (lvl.edges.some(e => e.to === node.id || e.from === node.id) || lvl.bindings?.some(b => b.nodeId === node.id));
                              const isNum = structural ? wiredParams.has(pd.key) : pd.type === "slider" || pd.type === "number" || pd.type === "seed" || pd.type === "check";
                              const hardLimit = structural || (node.type === "needlepunch" && pd.key === "depth") || (node.type === "needletest" && pd.key === "maxDepth");
                              const pdE = pd.type === "patterngrid"
                                ? { ...pd, grid: (pvals[node.id] || node.params).grid }
                                : pd.type === "drawpath"
                                ? { ...pd, closed: !!(pvals[node.id] || node.params).closed, smoothness: (pvals[node.id] || node.params).smoothness,
                                  paperW: canvasW, paperH: canvasH, margin: (pvals[node.id] || node.params).margin }
                                : locked ? { ...pd, label:pd.label+" · disconnect to edit" } :
                                (!hardLimit && node.pmax && node.pmax[pd.key] != null) ? { ...pd, max: node.pmax[pd.key] } : pd;
                              const origins = evalResult.origins?.[node.id];
                              const info = pvals[node.id] && parameterSource(node,pd,pvals[node.id],origins,ctx);
                              return (
                                <React.Fragment key={pd.key}>
                                {info?.active && origins?.[pd.key] &&
                                  <div style={{fontSize:10,color:T.value,overflowWrap:"anywhere"}}>{info.text}</div>}
                                <ParamRow sourceInfo={info} def={pdE} value={node.params[pd.key] ?? pd.def}
                                  wired={!!locked || wiredParams.has(pd.key)}
                                  inactive={!isParameterActive(pd, pvals[node.id] || node.params)}
                                  liveVal={pvals[node.id] ? pvals[node.id][pd.key] : undefined}
                                  optionInputs={pd.type === "multi" ? pd.options.map((_, i) => {
                                    const key = `${pd.key}[${i}]`;
                                    return { wired: wiredParams.has(key), portRef: regPort(node.id + "|p:" + key), portProps: {
                                      onMouseDown: (e) => detachWire(e, node.id, "p:" + key),
                                      onMouseUp: (e) => finishWire(e, node.id, "p:" + key, "value"),
                                    } };
                                  }) : null}
                                  portRef={isNum ? regPort(node.id + "|p:" + pd.key) : null}
                                  portProps={isNum ? {
                                    onMouseDown: (e) => detachWire(e, node.id, "p:" + pd.key),
                                    onMouseUp: (e) => finishWire(e, node.id, "p:" + pd.key, "value"),
                                  } : null}
                                  fileMode={def.fileImage || def.fileBinary ? "dataurl" : "text"}
                                  fileLabel={def.fileButtonLabels?.[pd.key] || (def.fileImage ? "Choose image…" : (def.fileLabel || null))}
                                  fileAccept={def.fileAccept || null}
                                  onPromote={!structural && stack.length > 0 ? () => {
                                    const gid = stack[stack.length - 1];
                                    setRoot((r) => updateAt(r, stack.slice(0, -1), (lvl) => ({
                                      ...lvl,
                                      nodes: lvl.nodes.map((n) => n.id === gid
                                        ? { ...n, promoted: [...(n.promoted || []).filter((q) => !(q.nodeId === node.id && q.key === pd.key)), { nodeId: node.id, key: pd.key }] }
                                        : n),
                                    })));
                                  } : null}
                                  onFileText={pd.type === "file" && def.fileImage ? (dataUrl, name) => {
                                    const imageSlot = def.fileImageSlots?.[pd.key] || "img";
                                    if (def.faceAnalysis || def.bgImage) {
                                      intakeImage(dataUrl, name).then(({ img, src }) => {
                                        setNodesL((ns) => ns.map((n) => n.id === node.id
                                          ? { ...n, params: { ...n.params, [pd.key]: name }, data: { ...(n.data || {}), img, src, analysis: undefined } }
                                          : n));
                                      }).catch((err) => {
                                        setNodesL((ns) => ns.map((n) => n.id === node.id
                                          ? { ...n, params: { ...n.params, [pd.key]: "Error: " + err.message } }
                                          : n));
                                      });
                                      return;
                                    }
                                    const img = new Image();
                                    img.onload = () => {
                                      const MAX = Math.max(32, Math.min(1600, Math.round(def.imageMax || 160)));
                                      const sc = Math.min(1, MAX / Math.max(img.width, img.height));
                                      const w = Math.max(2, Math.round(img.width * sc));
                                      const h = Math.max(2, Math.round(img.height * sc));
                                      const cv = document.createElement("canvas");
                                      cv.width = w; cv.height = h;
                                      const cx2 = cv.getContext("2d");
                                      cx2.drawImage(img, 0, 0, w, h);
                                      const d = cx2.getImageData(0, 0, w, h).data;
                                      const g = new Array(w * h);
                                      const rgb = new Array(w * h * 3);
                                      for (let i = 0; i < w * h; i++) {
                                        /* tummuus 0..1 (1 = musta), alpha valkoiseksi */
                                        const a = d[i * 4 + 3] / 255;
                                        const lum = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
                                        g[i] = (1 - lum) * a;
                                        rgb[i * 3] = Math.round(d[i * 4] * a + 255 * (1 - a));
                                        rgb[i * 3 + 1] = Math.round(d[i * 4 + 1] * a + 255 * (1 - a));
                                        rgb[i * 3 + 2] = Math.round(d[i * 4 + 2] * a + 255 * (1 - a));
                                      }
                                      setNodesL((ns) => ns.map((n) => n.id === node.id
                                        ? { ...n, params: { ...n.params, [pd.key]: name }, data: { ...(n.data || {}), [imageSlot]: { w, h, g, rgb } } }
                                        : n));
                                    };
                                    img.onerror = () => {
                                      setNodesL((ns) => ns.map((n) => n.id === node.id
                                        ? { ...n, params: { ...n.params, [pd.key]: "Error: could not decode image" } }
                                        : n));
                                    };
                                    img.src = dataUrl;
                                  } : pd.type === "file" && def.onFile ? (text, name) => {
                                    const loadKey = node.id + ":" + pd.key, token = {};
                                    fileLoadRef.current.set(loadKey, token);
                                    setNodesL((ns) => ns.map((n) => n.id === node.id
                                      ? { ...n, params: { ...n.params, [pd.key]: `Loading ${name}…` }, data: { ...(n.data || {}), svg: undefined } } : n));
                                    Promise.resolve().then(() => def.onFile(text)).then((parsed) => {
                                      if (fileLoadRef.current.get(loadKey) !== token) return;
                                      fileLoadRef.current.delete(loadKey);
                                      const summary = def.fileAnimation && typeof parsed?.summary === "string" ? " · " + parsed.summary.slice(0, 180) : "";
                                      if (def.fileAnimation && Number.isInteger(parsed?.frameCount) && parsed.frameCount >= 1 && parsed.frameCount <= 999) {
                                        setAnimPlay(false); setFrameIdx(0); setFrameCount(parsed.frameCount);
                                      }
                                      setNodesL((ns) => ns.map((n) => n.id === node.id
                                        ? { ...n, params: { ...n.params, [pd.key]: name + summary,
                                          ...(def.key === "svgimport" ? { visibleLayers: {} } : {}),
                                          ...(def.key === "pdfimport" ? { page: 1 } : {}),
                                          ...(["gif_receipt", "gif_gcode"].includes(def.key) ? { source: "GIF file" } : {}) },
                                          data: { ...(n.data || {}), svg: parsed } } : n));
                                    }).catch((err) => {
                                      if (fileLoadRef.current.get(loadKey) !== token) return;
                                      fileLoadRef.current.delete(loadKey);
                                      setNodesL((ns) => ns.map((n) => n.id === node.id
                                        ? { ...n, params: { ...n.params, [pd.key]: "Error: " + err.message } } : n));
                                    });
                                  } : null}
                                  onChange={(v) => setParam(node.id, pd.key, v)} />
                                </React.Fragment>
                              );
                            })
                          )}
                          {setupFor !== node.id && node.type === "svgimport" && node.data?.svg?.layers?.length ? (() => {
                            const layers = node.data.svg.layers;
                            const current = node.params.visibleLayers || {};
                            const isOn = (l) => current[l.id] ?? l.visible;
                            const setAll = (on) => setParam(node.id, "visibleLayers", Object.fromEntries(layers.map(l => [l.id, on])));
                            return <div style={{ borderTop: `1px solid ${T.line}`, marginTop: 8, paddingTop: 7, fontSize: 10 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                                <strong style={{ flex: 1, color: T.text }}>SVG layers · {layers.filter(isOn).length}/{layers.length}</strong>
                                <button onClick={() => setAll(true)} style={{ background: "none", border: 0, color: T.accent, cursor: "pointer" }}>Show all</button>
                                <button onClick={() => setAll(false)} style={{ background: "none", border: 0, color: T.dim, cursor: "pointer" }}>Hide all</button>
                              </div>
                              <div style={{ maxHeight: 150, overflowY: "auto" }}>
                                {layers.map(l => <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 5, minHeight: 24 }}>
                                  <input type="checkbox" checked={!!isOn(l)} onChange={e => setParam(node.id, "visibleLayers", { ...current, [l.id]: e.target.checked })} style={{ accentColor: T.accent }} />
                                  <span title={l.name} style={{ flex: 1, color: isOn(l) ? T.text : T.dim, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.name}</span>
                                  <button title={`Show only ${l.name}`} onClick={() => setParam(node.id, "visibleLayers", Object.fromEntries(layers.map(q => [q.id, q.id === l.id])))}
                                    style={{ background: "none", border: `1px solid ${T.line}`, borderRadius: 3, color: T.dim, cursor: "pointer", fontSize: 9 }}>Solo</button>
                                </div>)}
                              </div>
                            </div>;
                          })() : null}
                          {setupFor !== node.id && node.type === "pdfimport" && node.data?.svg?.pages?.length ? (
                            <div style={{ color: T.dim, fontSize: 10, marginTop: 4 }}>{node.data.svg.pages.length} PDF page{node.data.svg.pages.length === 1 ? "" : "s"} · vector paths only</div>
                          ) : null}
                          {setupFor !== node.id && def.faceAnalysis && node.data && node.data.src ? (
                            <AnalyzeButton data={node.data} T={T}
                              onResult={(analysis) => setNodesL((ns) => ns.map((n) => n.id === node.id
                                ? { ...n, data: { ...(n.data || {}), analysis } } : n))} />
                          ) : null}
                        </div>
                      </>
                    )}
                    {collapsed && (
                      <div style={{ height: Math.max(10, (dataIns.length * PORT_DY + nParams.length * 13) - 20) }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ---------- Focus mode: iso WATCH-preview (F) ---------- */}
        {focusOn && (() => {
          const watchId = focusWatch != null && lvl.nodes.some((n) => n.id === focusWatch) ? focusWatch : primary;
          const locked = focusWatch != null;
          const wNode = lvl.nodes.find((n) => n.id === watchId);
          const wOut = watchId != null ? results[watchId] : null;
          const wPS = testSourcePS;
          const wStats = totalStats(wPS);
          const nameOf = (n) => n ? (n.type === "group" ? "Group " + n.id : (DEFS[n.type] ? DEFS[n.type].name : n.type)) : "\u2014";
          const guides = focusGuides && watchId === primary ? primaryGuides : null;
          const stripW = Math.round((NODE_W + 56) * zoom);
          const availW = Math.max(220, previewViewport.w - 168 - stripW - 64);
          const availH = Math.max(220, previewViewport.h - (testCrop.active ? 450 : 230) - (directionOutputs ? 190 : 0));
          const fw = Math.min(availW, availH * (canvasW / canvasH));
          const fh = Math.min(availH, availW * (canvasH / canvasW));
          return (
            <div style={{ flex: 1, minWidth: 0, borderLeft: "1px solid " + T.line, background: T.panel, display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 12px", borderBottom: "1px solid " + T.line, fontSize: 10, color: T.dim, letterSpacing: "0.08em" }}>
                <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  FOCUS {"\u2014"} edit <span style={{ color: T.accent }}>{nameOf(primaryNode)}</span>
                  {" \u00B7 watch "}<span style={{ color: locked ? T.group : T.accent }}>{nameOf(wNode)}{locked ? " \uD83D\uDD12" : ""}</span>
                </div>
                <div style={{ flex: 1 }} />
                <button style={toolBtn(locked)} onClick={() => setFocusWatch((w) => (w != null ? null : primary))}
                  title="L \u2014 lock the watched node: arrows then change only the edited node">
                  {locked ? "Unlock watch" : "Lock watch"}
                </button>
                <button style={toolBtn(focusGuides)} onClick={() => setFocusGuides((v) => !v)}
                  title="Overlay guides on/off in the preview (drawn when edit = watch)">
                  Guides
                </button>
                <button style={toolBtn(true)} onClick={() => { setFocusOn(false); setFocusWatch(null); }} title="Esc / F">Close</button>
              </div>
              <div style={{ padding: "0 12px 8px", maxWidth: 380, maxHeight: testCrop.active ? 460 : 250, overflowY: "auto" }}>{testCropControls}{directionPassControls}</div>
              <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: 8, overflow: "hidden" }}>
                {wOut && !wPS.paths.length && (isStyle(wOut[0]) || typeof wOut[0] === "number") ? (
                  <OutPreview out={wOut} W={megaW} H={megaH} width={Math.min(420, fw)} />
                ) : simOn ? (
                  <SimView machine={prof} ps={wPS.inkDecay ? wPS : testCrop.active && testRect.fits ? (routeOpt ? routeOptimize(cropTestPiece(wPS, testRect), preserveDir) : cropTestPiece(wPS, testRect)) : (routeOpt ? routeOptimize(wPS, preserveDir) : wPS)} W={testCrop.active && testRect.fits ? testRect.w : megaW} H={testCrop.active && testRect.fits ? testRect.h : megaH} width={fw} height={fh} />
                ) : (
                  <ZoomBox width={fw} height={fh}>
                    <PathsSVG ps={wPS} W={megaW} H={megaH} width={fw} height={fh} arrows={showArrows} pad={12} bg={previewBg} guides={guides} testCrop={testCrop.active ? testRect : null} onTestCrop={changeTestCrop} importEdit={watchId === primary ? importEdit : null} />
                  </ZoomBox>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "6px 12px", borderTop: "1px solid " + T.line, fontSize: 10, color: T.dim }}>
                <button style={toolBtn(simOn)} onClick={() => setSimOn((v) => !v)}>{simOn ? "\u25FC Simulate" : "\u25B6 Simulate"}</button>
                <label style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer" }}>
                  <input type="checkbox" checked={showArrows} onChange={(e) => setShowArrows(e.target.checked)} style={{ accentColor: T.accent }} />
                  Show direction
                </label>
                <div style={{ flex: 1 }} />
                <div style={{ fontVariantNumeric: "tabular-nums", fontFamily: mono, whiteSpace: "nowrap" }}>
                  {String(wStats.n).padStart(4, "\u2007") + " paths \u00B7 " + String(wStats.pts).padStart(6, "\u2007") + " pts \u00B7 " + (wStats.L / 1000).toFixed(2).padStart(6, "\u2007") + " m"}
                </div>
                <div style={{ whiteSpace: "nowrap" }}>{"\u2190\u2192 stream \u00B7 \u2191\u2193 siblings \u00B7 L lock \u00B7 Esc close"}</div>
              </div>
            </div>
          );
        })()}

        {/* ---------- Tarkastelupaneeli ---------- */}
        <div style={{ width: 340, borderLeft: `1px solid ${T.line}`, background: T.panel, display: focusOn ? "none" : "flex", flexDirection: "column", flexShrink: 0, overflowY: "auto" }}>
          <div style={{ padding: 12, borderBottom: `1px solid ${T.line}` }}>
            <div style={{ fontSize: 10, color: T.dim, letterSpacing: "0.08em", marginBottom: 6, display: "flex", alignItems: "center" }}>
              <div style={{ flex: 1 }}>
                PREVIEW {primaryNode ? `— ${primaryIsGroup ? "Group " + primaryNode.id : DEFS[primaryNode.type].name}` : ""}
                {selIds.length > 1 ? ` · ${selIds.length} selected` : ""}
              </div>
              <div onClick={openPopout}
                title="Pop preview out to its own window (second display)"
                style={{ cursor: "pointer", color: popout ? T.accent : T.dim, fontSize: 12, lineHeight: 1, padding: "0 4px" }}>
                ⧉
              </div>
              <div onClick={() => hasReceiptContent && setBigPreview(true)}
                title="Enlarge preview"
                style={{ cursor: hasReceiptContent ? "pointer" : "default", color: hasReceiptContent ? T.accent : T.dim, fontSize: 13, lineHeight: 1, padding: "0 2px" }}>
                ⛶
              </div>
            </div>
            {primaryOut && !primaryPS.paths.length && (isStyle(primaryOut[port]) || typeof primaryOut[port] === "number") ? (
              <>
                <OutPreview out={[primaryOut[port]]} W={megaW} H={megaH} width={316} />
                {primaryGuides?.length > 0 && <PathsSVG ps={EMPTY} W={megaW} H={megaH} width={316}
                  height={316 * (megaH / megaW)} guides={primaryGuides} pad={8} />}
              </>
            ) : (
              <ZoomBox width={316} height={316 * (megaH / megaW)}>
                <PathsSVG ps={primaryPS} W={megaW} H={megaH} width={316} bg={previewBg} guides={primaryGuides} height={316 * (megaH / megaW)} magnets={testCrop.active ? null : previewMagnets} onMagnets={!testCrop.active && jigMode === "Manual" ? setManualMags : null} placing={jigMode === "Manual" && jigPlace} measure={measureOn ? measurePts : null} onMeasure={measureOn ? setMeasurePts : null} measuring={measureOn} arrows={showArrows} pad={8} testCrop={testCrop.active ? testRect : null} onTestCrop={changeTestCrop} importEdit={importEdit} />
              </ZoomBox>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10, color: T.dim, cursor: "pointer" }}>
                <input type="checkbox" checked={showArrows} onChange={(e) => setShowArrows(e.target.checked)} style={{ accentColor: T.accent }} />
                Show direction
              </label>
              <button onClick={() => { const nv = !measureOn; setMeasureOn(nv); if (!nv) setMeasurePts([]); if (nv) changeTestCrop({ active: false }); }}
                title="Measure distance on the sheet: click two points in the preview, drag to adjust, double-click a point to remove it"
                style={{ background: measureOn ? T.accent : T.panel2, border: `1px solid ${measureOn ? T.accent : T.line}`, color: measureOn ? "#0D1117" : T.text, borderRadius: 4, fontSize: 10, padding: "2px 8px", cursor: "pointer", fontFamily: mono }}>
                Measure
              </button>
              {measureOn && measurePts.length === 2 && (
                <span style={{ fontSize: 10, color: T.accent, fontFamily: mono, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
                  {Math.hypot(measurePts[1][0] - measurePts[0][0], measurePts[1][1] - measurePts[0][1]).toFixed(1)} mm
                </span>
              )}
              <div style={{ flex: 1 }} />
              <div style={{ fontSize: 10, color: T.dim, fontVariantNumeric: "tabular-nums", fontFamily: mono, whiteSpace: "nowrap" }}>
                {nativeReceipt ? `${asciiLayers(nativeReceipt).length} ASCII layer(s) · ${asciiLayers(nativeReceipt).reduce((n, layer) => n + layer.lines.length, 0)} text rows` : <>{String(stats.n).padStart(4, "\u2007")} paths · {String(stats.pts).padStart(6, "\u2007")} pts · {(stats.L / 1000).toFixed(2).padStart(6, "\u2007")} m</>}
              </div>
            </div>
            {lessonHint && !stack.length && (!lessonHint.id || lvl.nodes.some(n=>n.id===lessonHint.id)) &&
              <aside style={{fontSize:11,lineHeight:1.55,padding:"6px 0",overflowWrap:"anywhere"}}>
                <button aria-label="Dismiss project hint" style={{float:"right"}} onClick={()=>setLessonHint(null)}>×</button>
                <strong>Start here</strong> · {lessonHint.text}
              </aside>}
            {evalResult.pending && <div role="status">Calculating preview… {evalResult.threadLines>0 && <span>{evalResult.threadLines} thread lines saved · </span>}<button onClick={evalResult.cancel}>Cancel</button></div>}
            {evalResult.timing && <div role="status" style={{fontSize:10,color:T.dim}}>
              Preview · {Math.round(evalResult.timing.compute)} ms compute · {Math.round(evalResult.timing.transfer)} ms startup + transfer
              <div>Reused {evalResult.timing.hits} · recalculated {evalResult.timing.misses} cacheable nodes</div>
            </div>}
            {evalResult.retry && <button onClick={evalResult.retry}>{evalResult.canResume?"Resume thread":"Recalculate"}</button>}
            {primaryNode && (defOuts(primaryNode).length > 1 || port>0) && <label className="node-port">Preview &amp; export
              <select aria-label="Preview and export port" value={port} onChange={e => {
                const exportPort = Number(e.target.value);
                setNodesL(ns=>ns.map(n=>n.id===primary ? {...n,exportPort} : n));
              }}>{defOuts(primaryNode).map((o,i)=><option key={i} value={i}>{i+1} · {o.label || o.type}</option>)}</select>
            </label>}
            {primaryNode?.type==="type_studio" && !primaryNode.studioStage && <button onClick={()=>{
              try {
                const copy=openStudioRecipe(primaryNode,lvl,()=>NEXT_ID++,pvals[primary]);
                setLevel(l=>({nodes:[...l.nodes,...copy.nodes],edges:[...l.edges,...copy.edges]}));
                setSelIds([copy.nodes.at(-1).id]);
              } catch(e) { alert(e.message); }
            }}>Open editable recipe</button>}
            {primaryNode?.type==="group" && groupPorts(primaryNode.data).map((o,i)=><label key={i}>Output {i+1}
              <input aria-label={"Group output "+(i+1)} value={o.name || ""} maxLength={40} onChange={e=>{
                const name=e.target.value;
                setNodesL(ns=>ns.map(n=>n.id===primary ? {...n,data:{...n.data,outputs:groupPorts(n.data).map((v,j)=>j===i?{...v,name}:v)}} : n));
              }}/>
            </label>)}
            {primaryNode && DEFS[primaryNode.type] && <AuditControls key={"controls-"+primary} node={primaryNode} params={pvals[primary]||primaryNode.params}
              setProf={setProf} machineCode={gcodeProf ? toGcode : null} onCorrect={addPaperCorrection}
              def={DEFS[primaryNode.type]} output={primaryOut} ps={primaryPS} sourcePS={sourcePS} ctx={ctx} prof={prof} routeOpt={routeOpt} preserve={preserveDir} order={routeOptimize}
              patch={changes=>setNodesL(ns=>ns.map(n=>n.id===primary?{...n,...changes}:n))}/>}
            {primaryNode && !evalResult.pending && !primaryError && <NodeInspector key={primary} node={primaryNode} params={pvals[primary]} ps={primaryPS}
              def={DEFS[primaryNode.type]} inputs={primaryInputs} ctx={ctx} prof={prof} setProf={setProf} Preview={PathsSVG}/>}
            {evalResult.issues[primary]?.map((s,i) => <div key={i}>{s}</div>)}
            {measureOn && measurePts.length > 0 && primaryNode?.type === "move_scale" &&
              <button onClick={()=>setParamsMulti(primary,{origin:"Custom point",ox:measurePts[0][0],oy:measurePts[0][1]})}>Use first measured point as origin</button>}
            {primaryNode?.type === "mask" && <button onClick={() => setNodesL(ns => ns.map(n => n.id === primary ? { ...n, type:"container", params:{ ...defaults("container"), rule:"Even-odd", keep:n.params.keep } } : n))}>Convert to Container · dashed preview (first 500)</button>}
            {exportProblem && <div role="alert" style={{color:T.accent}}>{exportProblem}</div>}
            {primaryError && <div role="alert" style={{color:T.accent}}>{primaryError}</div>}
            {prof.zMode==="servo" && !primaryPS.needleJob && primaryPS.paths.some(pa=>pa.pts.some(q=>q[2]!=null && q[2]!==0)) &&
              <div role="alert" style={{color:T.accent}}>Servo mode ignores brush pressure. Select Bed Z to reproduce point depths.</div>}
            {needleProblem && <div role="alert" style={{color:T.accent}}>{needleProblem}</div>}
            {primaryPS !== sourcePS && <div role="status" style={{color:T.accent}}>
              {primaryPS.paths.length ? "Clipped to canvas for preview and export. Connected nodes still receive the full drawing."
                : "No marks inside the canvas. Move the drawing or use Fit to Canvas."}
            </div>}
            {routeOpt && !primaryPS.routed && <div>{routeNotice(primaryPS)}</div>}
            {routeOpt && primaryPS.routed && <div>Already routed. Export keeps this order.</div>}

            {testCropControls}
            {directionPassControls}
          </div>
          {primaryPS.brushInkInvalid && <div role="alert" style={{padding:12,color:T.terra}}>Brush operation plan invalidated. Select Brush / Ink Decay last; place modifiers before it.</div>}
          {primaryNode?.type === "brushink" && primaryPS.brushInk && <BrushInkControls key={primaryNode.id} node={primaryNode} ps={primaryPS} machine={prof} ctx={ctx} T={T} mono={mono}
            onMachineChange={setProf} onExport={doExport}
            onDataChange={patch => setNodesL(ns => ns.map(n => n.id === primaryNode.id ? { ...n, data: { ...n.data, ...patch } } : n))}
            onParamsChange={patch => setNodesL(ns => ns.map(n => n.id === primaryNode.id ? { ...n, params: { ...n.params, ...patch } } : n))} />}
          {primaryNode?.type === "inkdecay" && primaryPS.inkDecay && <InkDecayControls key={primaryNode.id} node={primaryNode} job={primaryPS.inkDecay} ps={primaryPS} machine={prof} ctx={ctx} T={T} mono={mono}
            onDataChange={patch => setNodesL(ns => ns.map(n => n.id === primaryNode.id ? { ...n, data: { ...n.data, ...patch } } : n))}
            onParamsChange={patch => setNodesL(ns => ns.map(n => n.id === primaryNode.id ? { ...n, params: { ...n.params, ...patch } } : n))} />}

          <div style={{ padding: 12, borderBottom: `1px solid ${T.line}` }}>
              <div style={{ padding: "10px 14px 4px", borderTop: `1px solid ${T.line}` }}>
              <div style={{ fontFamily: disp, fontWeight: 700, fontSize: 11, letterSpacing: "0.12em", color: T.dim, marginBottom: 6 }}>
                ANIMATE {"\u2014"} frame {String(frameIdx + 1).padStart(String(frameCount).length, "\u2007")}/{frameCount}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                <span style={{ fontSize: 10, color: T.dim }}>Frames</span>
                <input type="number" min={1} max={999} value={frameCount}
                  onChange={(e) => {
                    const v = Math.max(1, Math.min(999, Math.round(Number(e.target.value) || 1)));
                    setFrameCount(v);
                    setFrameIdx((idx) => Math.min(idx, v - 1));
                  }}
                  style={{ width: 52, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 4, padding: "3px 6px", fontSize: 11, fontFamily: mono }} />
                <button style={toolBtn(true)} onClick={() => setFrameIdx((idx) => (idx - 1 + frameCount) % frameCount)} title="Previous frame">{"\u25C0"}</button>
                <button style={toolBtn(animPlay)} onClick={() => setAnimPlay((v) => !v)} title="Play preview">{animPlay ? "\u25A0" : "\u25B6"}</button>
                <button style={toolBtn(true)} onClick={() => setFrameIdx((idx) => (idx + 1) % frameCount)} title="Next frame">{"\u25B6\u25B6"}</button>
              </div>
              <input type="range" min={0} max={Math.max(0, frameCount - 1)} step={1} value={frameIdx}
                onChange={(e) => { setAnimPlay(false); setFrameIdx(Number(e.target.value)); }}
                style={{ width: "100%", accentColor: T.accent }} />
              <label style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6, fontSize: 10, color: T.dim }}>
                Export order
                <select aria-label="Animation export order" value={frameExportOrder} disabled={animBusy > 0}
                  onChange={e => setFrameExportOrder(e.target.value)}
                  style={{ background: T.panel2, color: T.text, border: `1px solid ${T.line}`, padding: 4, fontSize: 10 }}>
                  <option value="frames">One file per frame</option>
                  <option value="pens">All frames by pen</option>
                </select>
              </label>
              {frameExportOrder === "pens" && <div style={{ fontSize: 10, color: T.dim, lineHeight: 1.5, marginTop: 5 }}>
                ZIP: all sheets for one pen, then the next. Reuse the same numbered sheets with a fixed paper stop. Keep markers on the base pen. No fitting or centering between passes. Empty passes are listed and skipped.
              </div>}
              {primaryOut?.[port]?.paths && !primaryError && !nativeReceipt && !customSurfaceOutput &&
                <SeriesCheck request={seriesRequest} WorkerClass={customNodes.length ? null : previewWorker}
                  evaluate={evaluateAt} route={routeOptimize} stopPlaying={()=>setAnimPlay(false)}
                  onLock={primaryNode.type==="fit_canvas" ? fit=>setNodesL(ns=>ns.map(n=>n.id===primary ?
                    {...n,params:{...n.params,mode:"Series lock"},seriesFit:fit}:n)) : null}
                  outputs={primaryNode.type==="collect_frames" ? primaryOut : null} disabled={animBusy>0}/>}
              {!customSurfaceOutput && primaryOut?.[port]?.paths && !nativeReceipt && <div style={{fontSize:11,lineHeight:1.55,margin:"6px 0"}}>
                <label><input type="checkbox" checked={includeReplay} disabled={animBusy>0}
                  onChange={e=>setIncludeReplay(e.target.checked)}/> Include replay manifest</label>
                <div>SVG, DXF and G-code ZIP · open the same project and select the same output to verify a repeat.</div>
                <label style={{cursor:"pointer",color:T.value}}>Replay from manifest…
                  <input aria-label="Replay from manifest" type="file" accept=".json,application/json"
                    style={{display:"none"}} disabled={!!animBusy || !!primaryError || evalResult.pending}
                    onChange={e=>{
                      const file=e.target.files?.[0];
                      e.target.value="";
                      if(file) exportAllFrames(null,file);
                    }}/>
                </label>
              </div>}
              {animBusy > 0 && <button onClick={cancelFrames}>Cancel export</button>}
              {frameNotice && <div role="status">{frameNotice}</div>}
              {animExportError && <div role="alert" style={{ color: T.accent, fontSize: 10 }}>{animExportError}</div>}
              <div hidden={customSurfaceOutput || !!nativeReceipt}>
              <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                <button onClick={() => exportAllFrames("gcode")} disabled={!!nativeReceipt || animBusy > 0 || !primaryOut?.[port]?.paths || !gcodeProf} title={gcodeProf ? "" : "External SVG profile \u2014 use SVG"}
                  style={{ flex: 1, padding: "5px 0", borderRadius: 4, border: `1px solid ${T.line}`, background: "transparent", color: primaryOut?.[port]?.paths ? T.text : T.dim, fontSize: 10, fontFamily: mono, cursor: "pointer" }}>
                  G-code {"\u00D7"} {frameCount}{animBusy > 0 ? " " + Math.round(animBusy * 100) + "%" : ""}
                </button>
                <button onClick={() => exportAllFrames("svg")} disabled={!!nativeReceipt || animBusy > 0 || !primaryOut?.[port]?.paths}
                  style={{ flex: 1, padding: "5px 0", borderRadius: 4, border: `1px solid ${T.line}`, background: "transparent", color: primaryOut?.[port]?.paths ? T.text : T.dim, fontSize: 10, fontFamily: mono, cursor: "pointer" }}>
                  SVG {"\u00D7"} {frameCount}
                </button>
                <button onClick={() => exportAllFrames("dxf")} disabled={!!nativeReceipt || animBusy > 0 || !primaryOut?.[port]?.paths}
                  style={{ flex: 1, padding: "5px 0", borderRadius: 4, border: `1px solid ${T.line}`, background: "transparent", color: primaryOut?.[port]?.paths ? T.text : T.dim, fontSize: 10, fontFamily: mono, cursor: "pointer" }}>
                  DXF {"\u00D7"} {frameCount}
                </button>
              </div>
              <button onClick={() => exportReceiptFrames(false)} disabled={!!nativeReceipt || animBusy > 0 || !hasReceiptContent || megaOn}
                title={megaOn ? "Turn off Mega Canvas for receipt frames" : "One numbered receipt per frame, with large L marks and a machine-readable frame number; downloads a ZIP when there are multiple frames"}
                style={{ width: "100%", marginTop: 6, padding: "5px 0", borderRadius: 4, border: `1px solid ${T.line}`, background: "transparent", color: hasReceiptContent && !megaOn ? T.text : T.dim, fontSize: 10, fontFamily: mono, cursor: "pointer" }}>
                Receipt {"\u00D7"} {frameCount}{animBusy > 0 ? " " + Math.round(animBusy * 100) + "%" : ""}
              </button>
              <button onClick={() => exportReceiptFrames(true)} disabled={!!nativeReceipt || animBusy > 0 || !hasReceiptContent || megaOn}
                title="One continuous receipt file with every numbered frame in order. No cuts or feeds between frames; Cut applies only at the end. Maximum 50 m."
                style={{ width: "100%", marginTop: 6, padding: "5px 0", borderRadius: 4, border: `1px solid ${T.line}`, background: "transparent", color: hasReceiptContent && !megaOn ? T.text : T.dim, fontSize: 10, fontFamily: mono, cursor: "pointer" }}>
                Receipt strip {"\u00D7"} {frameCount}
              </button>
              <div style={{ fontSize: 9, color: T.dim, lineHeight: 1.4, marginTop: 5 }}>
                Noise, Venation, Moving Lines, Move / Scale motion, Mold, Murmuration, Concrete Poetry and 3D Spikes modulation follow Play with Timeline. For other parameters, wire a Frame node (math). Files download in a ZIP; All frames by pen separates the colour passes. Receipt exports separate files with L marks and frame numbers. Receipt strip joins all frames on one uncut paper strip, ready for colouring by hand; Cut applies at the end.
              </div>
              </div>
              {customSurfaceOutput && <div style={{ color: T.dim, fontSize: 10 }}>Export this paper layout in Surface Composer. Animation batches use the selected graph with a regular layout.</div>}
            </div>
            <div data-machine-setup="true" onClick={() => setMchOpen((v) => !v)}
              style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", marginBottom: 8 }}>
            <div style={{ fontSize: 10, color: T.text, letterSpacing: "0.08em", flex: 1 }}>
                MACHINE SETUP <span style={{ color: T.dim }}>— {prof.name || "unnamed"}</span>
              </div>
              <div style={{ color: T.dim, fontSize: 10 }}>{mchOpen ? "▾" : "▸"}</div>
            </div>
            {mchOpen && (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                  <select value={machineIdx} onChange={(e) => setMachineIdx(+e.target.value)}
                    style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "4px 6px", fontSize: 11, fontFamily: mono }}>
                    {machines.map((m, i) => <option key={i} value={i}>{m.name || `machine ${i + 1}`}</option>)}
                  </select>
                  <button onClick={addMachine} title="Add machine (copies current)"
                    style={{ background: T.panel2, border: `1px solid ${T.line}`, color: T.text, borderRadius: 3, fontSize: 12, padding: "3px 9px", cursor: "pointer", fontFamily: mono }}>+</button>
                  <button onClick={deleteMachine} disabled={machines.length < 2} title="Delete machine"
                    style={{ background: T.panel2, border: `1px solid ${T.line}`, color: machines.length < 2 ? T.dim : T.text, borderRadius: 3, fontSize: 12, padding: "3px 9px", cursor: machines.length < 2 ? "default" : "pointer", fontFamily: mono }}>−</button>
                  <label title="Import machine profile (.muusia-machine.json)"
                    style={{ background: T.panel2, border: `1px solid ${T.line}`, color: T.text, borderRadius: 3, fontSize: 12, padding: "3px 9px", cursor: "pointer", fontFamily: mono }}>
                    ⇣
                    <input type="file" accept=".json,application/json" style={{ display: "none" }}
                      onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) { const r = new FileReader(); r.onload = () => importMachine(String(r.result)); r.readAsText(f); } e.target.value = ""; }} />
                  </label>
                  <button onClick={exportMachine} title="Export machine profile"
                    style={{ background: T.panel2, border: `1px solid ${T.line}`, color: T.text, borderRadius: 3, fontSize: 12, padding: "3px 9px", cursor: "pointer", fontFamily: mono }}>⇡</button>
                </div>
                <MachineChecks prof={prof} setProf={setProf}/>
                <button style={toolBtn(true)} onClick={() => {
                  setMachines(ms => [...ms, { ...DEFAULT_NEEDLE_MACHINE, workW: prof.workW || DEFAULT_NEEDLE_MACHINE.workW, workH: prof.workH || DEFAULT_NEEDLE_MACHINE.workH, originX: prof.originX || 0, originY: prof.originY || 0, flipY: !!prof.flipY, id: nextId(ms) }]);
                  setMachineIdx(machines.length);
                }}>Add Needle Z profile · max 2 mm</button>
                <button style={{ ...toolBtn(true), marginTop: 5 }} onClick={() => {
                  setMachines(ms => [...ms, { ...DEFAULT_STAMP_MACHINE, workW: prof.workW || DEFAULT_STAMP_MACHINE.workW, workH: prof.workH || DEFAULT_STAMP_MACHINE.workH, originX: prof.originX || 0, originY: prof.originY || 0, flipY: !!prof.flipY, id: nextId(ms) }]);
                  setMachineIdx(machines.length);
                }}>Add Stamp Z profile</button>
                {prof.toolMode === "stamp" && <div style={{ fontSize: 11, color: T.text, lineHeight: 1.5, margin: "8px 0" }}>
                  Stamp: home and establish paper/pad Z before running. Stamp / Ink Decay controls contact depths, dwell, travel heights and speeds. Ink station and purge use absolute machine coordinates. G-code contains its own lift/move/contact sequence and leaves the tool lifted; ordinary profile start/end commands are not used.
                </div>}
                {prof.toolMode === "needle" && <>
                  <button style={toolBtn(true)} onClick={() => setProf(upgradeNeedleProfile)}>
                    Update this needle profile · max 3 mm / lift 5 mm
                  </button>
                  <div style={{ fontSize: 11, color: T.text, lineHeight: 1.5, margin: "8px 0" }}>
                    Needle: paper surface = Z0; maximum plunge {prof.needleMaxDepth ?? 2} mm; lift {prof.penUp} mm.
                    Keep Contact Z at 0; set the punch depth in Needle Test or Needle Punch.
                    Updating this profile preserves its work area, XY origin, Flip Y and speeds.
                    Recalibrate the paper surface after changing the needle or material. For the 3 mm / 5 mm profile,
                    update the Klipper needle calibration and lift macros too, including pause/cancel lifts.
                    Start a new material at a shallow depth. Keep route optimization off to preserve test row order.
                  </div>
                </>}
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                  <div style={{ fontSize: 10, color: T.dim, width: 110 }}>Machine name</div>
                  <input type="text" value={prof.name} onChange={(e) => setProf((pr) => ({ ...pr, name: e.target.value }))}
                    style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 11, fontFamily: mono }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                  <div style={{ fontSize: 10, color: T.dim, width: 110 }}>Workflow</div>
                  <select value={gcodeProf ? "gcode" : "svg-external"} onChange={(e) => setWorkflow(e.target.value)}
                    style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 11, fontFamily: mono }}>
                    <option value="gcode">G-code — Muusia generates the machine file</option>
                    <option value="svg-external">External SVG plotter — SVG goes to the plotter's own software</option>
                  </select>
                </div>
                {!gcodeProf && (
                  <>
                    <div style={{ fontSize: 9, color: T.dim, lineHeight: 1.5, margin: "2px 0 8px" }}>{SVG_WORKFLOW_HELP}</div>
                    {[["manufacturer", "Manufacturer"], ["model", "Model"]].map(([k, l]) => (
                      <div key={k} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                        <div style={{ fontSize: 10, color: T.dim, width: 110 }}>{l}</div>
                        <input type="text" value={prof[k] || ""} placeholder="optional" onChange={(e) => setProf((pr) => ({ ...pr, [k]: e.target.value }))}
                          style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 11, fontFamily: mono }} />
                      </div>
                    ))}
                    {profNum("workW", "Work area W mm")}
                    {profNum("workH", "Work area H mm")}
                    <div style={{ fontSize: 9, color: T.dim, marginBottom: 6 }}>
                      {prof.workW > 0 && prof.workH > 0
                        ? `Work area ${prof.workW}\u00D7${prof.workH} mm \u2014 canvas ${canvasW}\u00D7${canvasH} mm ${canvasW <= prof.workW && canvasH <= prof.workH ? "fits" : "\u26A0 is larger"} (comparison only; place the paper in your plotter software)`
                        : "Work area not set \u2014 enter the verified travel of your plotter (0 = unknown). No default is assumed."}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                      <div style={{ fontSize: 10, color: T.dim, width: 110 }}>Source URL</div>
                      <input type="text" value={prof.sourceUrl || ""} placeholder="where these values come from (optional)" onChange={(e) => setProf((pr) => ({ ...pr, sourceUrl: e.target.value }))}
                        style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 11, fontFamily: mono }} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                      <div style={{ fontSize: 10, color: T.dim, width: 110 }}>Verified on</div>
                      <input type="text" value={prof.verifiedOn || ""} placeholder="YYYY-MM-DD (optional)" onChange={(e) => setProf((pr) => ({ ...pr, verifiedOn: e.target.value }))}
                        style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 11, fontFamily: mono }} />
                    </div>
                    <div style={{ fontSize: 9, color: T.dim, lineHeight: 1.5, marginBottom: 4 }}>
                      {prof.sourceUrl ? "Values from the source above." : "Own definition \u2014 not manufacturer-verified."} Saved in this patch and in exported profiles (file format v{MACHINE_FILE_VERSION}); needs Muusia {MACHINE_MIN_APP} or newer \u2014 older versions would merge it into G-code defaults. Machine Setup edits live in this session until you save the patch, export the profile or Set default.
                    </div>
                  </>
                )}
                {gcodeProf && (
                  <>
                {profNum("workW", "Work area W mm")}
                {profNum("workH", "Work area H mm")}
                {profNum("originX", "Origin X mm (canvas on bed)")}
                {profNum("originY", "Origin Y mm (canvas on bed)")}
                {(() => {
                  /* canvas pedilla: tyoalue + canvasin sijainti origon mukaan */
                  const bw = Math.max(1, prof.workW), bh = Math.max(1, prof.workH);
                  const s = 180 / Math.max(bw, bh);
                  const cw2 = canvasW * s, ch2 = canvasH * s;
                  const ox2 = (prof.originX || 0) * s;
                  const oy2 = prof.flipY ? (bh - (prof.originY || 0) - canvasH) * s : (prof.originY || 0) * s;
                  const fits = (prof.originX || 0) >= 0 && (prof.originY || 0) >= 0
                    && (prof.originX || 0) + canvasW <= bw && (prof.originY || 0) + canvasH <= bh;
                  return (
                    <div style={{ margin: "6px 0 8px" }}>
                      <svg width={bw * s + 2} height={bh * s + 2} style={{ display: "block" }}>
                        <rect x={1} y={1} width={bw * s} height={bh * s} fill={T.panel2} stroke={T.line} strokeWidth="1" />
                        <rect x={1 + ox2} y={1 + oy2} width={cw2} height={ch2}
                          fill={fits ? T.accent + "22" : "#E2574A33"} stroke={fits ? T.accent : "#E2574A"} strokeWidth="1.2" />
                        <circle cx={1 + ox2} cy={1 + oy2 + (prof.flipY ? ch2 : 0)} r="2.5" fill={fits ? T.accent : "#E2574A"} />
                      </svg>
                      <div style={{ fontSize: 9, color: fits ? T.dim : "#E2574A", marginTop: 3 }}>
                        {fits ? `Canvas ${canvasW}\u00D7${canvasH} on ${bw}\u00D7${bh} bed \u00B7 dot = canvas origin` : "\u26A0 Canvas exceeds work area \u2014 adjust origin or size"}
                      </div>
                    </div>
                  );
                })()}
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                  <div style={{ fontSize: 10, color: T.dim, flex: 1 }}>Flip Y (machine Y up)</div>
                  <input type="checkbox" checked={prof.flipY} onChange={(e) => setProf((pr) => ({ ...pr, flipY: e.target.checked }))} style={{ accentColor: T.accent }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                  <div style={{ fontSize: 10, color: T.dim, width: 110 }}>Pause command</div>
                  <input type="text" aria-label="Pause command" value={prof.pauseCmd} onChange={(e) => setProf((pr) => ({ ...pr, pauseCmd: e.target.value }))}
                    style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 11, fontFamily: mono }} />
                </div>
                <div style={{ fontSize: 10, color: T.dim, lineHeight: 1.5, margin: "2px 0 8px" }}>
                  Pen changes use the pause command above. On Viivain, start with the dock and rack empty for automatic homing, attach pen 1 at the rear park, then select a file and Print. The Gentle profile calls PLOT_GO, which sets the measured paper zero and enters the page. M0 pauses in place until more racks are configured; it does not home with a pen attached. Other machines depend on their own pause command.
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                  <div style={{ fontSize: 10, color: T.dim, flex: 1 }}>Announce pen colour (Telegram tgalarm)</div>
                  <input type="checkbox" checked={!!prof.tgPen} onChange={(e) => setProf((pr) => ({ ...pr, tgPen: e.target.checked }))} style={{ accentColor: T.accent }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                  <div style={{ fontSize: 10, color: T.dim, width: 110 }}>Moonraker WS URL</div>
                  <input type="text" value={prof.moonrakerUrl || ""} onChange={(e) => setProf((pr) => ({ ...pr, moonrakerUrl: e.target.value }))}
                    placeholder="ws://192.168.0.57:7125/websocket"
                    style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 11, fontFamily: mono }} />
                </div>
                <div style={{ fontSize: 10, color: T.dim, letterSpacing: "0.05em", margin: "10px 0 4px" }}>Z MODE</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                  <select value={prof.zMode || "bed"} onChange={(e) => setProf((pr) => ({ ...pr, zMode: e.target.value }))}
                    style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 11 }}>
                    <option value="servo">A — Servo lifts the pen</option>
                    <option value="bed">B — Z axis lifts the tool</option>
                  </select>
                </div>
                <div style={{ fontSize: 10, color: T.dim, letterSpacing: "0.05em", margin: "10px 0 4px" }}>Z &amp; SPEEDS</div>
                {(prof.zMode || "bed") === "servo" ? (
                  <>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                      <div style={{ fontSize: 10, color: T.dim, width: 110 }}>Servo name</div>
                      <input type="text" value={prof.servoName || "pen"} onChange={(e) => setProf((pr) => ({ ...pr, servoName: e.target.value }))}
                        style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 11, fontFamily: mono }} />
                    </div>
                    {[["servoUp", "Up angle °"], ["servoDown", "Down angle °"], ["feedDraw", "Draw F"], ["feedTravel", "Travel F"], ["penDelayDown", "Settle down ms"], ["penDelayUp", "Settle up ms"]].map(([k, l]) => profNum(k, l))}
                    <div style={{ fontSize: 9, color: T.dim, marginBottom: 5 }}>Klipper: SET_SERVO SERVO={prof.servoName || "pen"} ANGLE=… — define [servo {prof.servoName || "pen"}] in printer.cfg. Dip uses the servo too.</div>
                  </>
                ) : (
                  <>
                    {[["penDown", "Contact Z mm"], ["penUp", "Lift Z mm"], ["zHop", "Z-hop travel mm"], ["feedDraw", "Draw F"], ["feedTravel", "Travel F"], ["zFeed", "Z feed F"], ["penDelayDown", "Settle down ms"], ["penDelayUp", "Settle up ms"]].map(([k, l]) => profNum(k, l))}
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                      <div style={{ fontSize: 10, color: T.dim, flex: 1 }}>Z-hop travel lift (bed plotters)</div>
                      <input type="checkbox" checked={prof.zHopOn} onChange={(e) => setProf((pr) => ({ ...pr, zHopOn: e.target.checked }))} style={{ accentColor: T.accent }} />
                    </div>
                  </>
                )}
                <div style={{ display: "flex", alignItems: "center", gap: 6, margin: "10px 0 6px" }}>
                  <input type="checkbox" checked={!!prof.laserOn} onChange={(e) => setProf((pr) => ({ ...pr, laserOn: e.target.checked }))} style={{ accentColor: T.accent }} />
                  <div style={{ fontSize: 10, color: T.text, letterSpacing: "0.05em" }}>LASER JIG (magnet placement)</div>
                </div>
                {prof.laserOn && (
                  <>
                    {profNum("laserOffX", "Laser offset X mm")}
                    {profNum("laserOffY", "Laser offset Y mm")}
                    {[["laserOnCmd", "Laser ON g-code"], ["laserOffCmd", "Laser OFF g-code"]].map(([k, l]) => (
                      <div key={k} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                        <div style={{ fontSize: 10, color: T.dim, width: 110 }}>{l}</div>
                        <input type="text" value={prof[k]} onChange={(e) => setProf((pr) => ({ ...pr, [k]: e.target.value }))}
                          style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 10, fontFamily: mono }} />
                      </div>
                    ))}
                    <div style={{ fontSize: 9, color: T.dim, lineHeight: 1.5, marginBottom: 4 }}>
                      Offset = laser dot position relative to the pen tip. The jig moves the pen so the laser lands on each magnet spot.
                    </div>
                  </>
                )}
                <div style={{ display: "flex", alignItems: "center", gap: 6, margin: "10px 0 6px" }}>
                  <input type="checkbox" checked={!!prof.canvasCheckOn} onChange={(e) => setProf((pr) => ({ ...pr, canvasCheckOn: e.target.checked }))} style={{ accentColor: T.accent }} />
                  <div style={{ fontSize: 10, color: T.text, letterSpacing: "0.05em" }}>CANVAS CHECK (laser frame before plot)</div>
                </div>
                {prof.canvasCheckOn && (
                  <div style={{ fontSize: 9, color: T.dim, lineHeight: 1.5, marginBottom: 4 }}>
                    G-code starts with CANVAS_CHECK: the laser traces the job bounds, then the job pauses for Continue/Abort on the touchscreen. Needs canvas-check.cfg on the machine. Uses the laser offset above.
                  </div>
                )}
                <div style={{ fontSize: 10, color: T.dim, letterSpacing: "0.05em", margin: "10px 0 4px" }}>START G-CODE</div>
                <textarea value={prof.startG} spellCheck={false}
                  onChange={(e) => setProf((pr) => ({ ...pr, startG: e.target.value }))}
                  style={{ width: "100%", height: 54, background: "#12151B", color: "#9FB3D1", border: `1px solid ${T.line}`, borderRadius: 4, fontFamily: mono, fontSize: 10, padding: 6, resize: "vertical", lineHeight: 1.5 }} />
                <div style={{ fontSize: 10, color: T.dim, letterSpacing: "0.05em", margin: "8px 0 4px" }}>END G-CODE</div>
                <textarea value={prof.endG} spellCheck={false}
                  onChange={(e) => setProf((pr) => ({ ...pr, endG: e.target.value }))}
                  style={{ width: "100%", height: 40, background: "#12151B", color: "#9FB3D1", border: `1px solid ${T.line}`, borderRadius: 4, fontFamily: mono, fontSize: 10, padding: 6, resize: "vertical", lineHeight: 1.5 }} />
                  </>
                )}
              </>
            )}
            {mchOpen && gcodeProf && (
              <>
            <div style={{ display: "flex", alignItems: "center", gap: 6, margin: "10px 0 6px" }}>
              <input type="checkbox" checked={prof.rotOn} onChange={(e) => setProf((p) => ({ ...p, rotOn: e.target.checked }))} style={{ accentColor: T.accent }} />
              <div style={{ fontSize: 10, color: T.text, letterSpacing: "0.05em" }}>BRUSH ROTATION</div>
            </div>
            {prof.rotOn && (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                  <div style={{ fontSize: 10, color: T.dim, width: 110 }}>Stepper name</div>
                  <input type="text" value={prof.rotStepper} onChange={(e) => setProf((p) => ({ ...p, rotStepper: e.target.value }))}
                    style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 11, fontFamily: mono }} />
                </div>
                {profNum("rotThresh", "Threshold °")}
                <div style={{ fontSize: 9, color: T.dim, lineHeight: 1.4, marginBottom: 4 }}>
                  Direction is read from the paths (direction lives in the data). Rotates before each stroke + whenever direction changes beyond the threshold.
                </div>
              </>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: 6, margin: "10px 0 6px" }}>
              <input type="checkbox" checked={prof.dipOn} onChange={(e) => setProf((p) => ({ ...p, dipOn: e.target.checked }))} style={{ accentColor: T.accent }} />
              <div style={{ fontSize: 10, color: T.text, letterSpacing: "0.05em" }}>DIP (service point)</div>
            </div>
            {prof.dipOn && (
              <>
                {profNum("dipX", "Dip X mm")}
                {profNum("dipY", "Dip Y mm")}
                {profNum("dipZ", "Dip Z mm")}
                {profNum("dipEvery", "Interval mm (drawn)")}
                {profNum("dipDwell", "Dwell ms")}
                <div style={{ fontSize: 9, color: T.dim, lineHeight: 1.4, marginBottom: 4 }}>
                  Machine coordinates — may be outside the canvas. Dips between paths (never mid-stroke), at start, and after each pen change.
                </div>
              </>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: 6, margin: "10px 0 6px" }}>
              <input type="checkbox" checked={prof.maintOn} onChange={(e) => setProf((p) => ({ ...p, maintOn: e.target.checked }))} style={{ accentColor: T.accent }} />
              <div style={{ fontSize: 10, color: T.text, letterSpacing: "0.05em" }}>MAINTENANCE PAUSE (wearing media)</div>
            </div>
            {prof.maintOn && (
              <>
                {profNum("maintEvery", "Interval mm (drawn)")}
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                  <div style={{ fontSize: 10, color: T.dim, width: 110 }}>Pause message</div>
                  <input type="text" value={prof.maintMsg} onChange={(e) => setProf((p) => ({ ...p, maintMsg: e.target.value }))}
                    style={{ flex: 1, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 6px", fontSize: 11, fontFamily: mono }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                  <div style={{ fontSize: 10, color: T.dim, flex: 1 }}>Park during pause (else stay in place)</div>
                  <input type="checkbox" checked={prof.maintPark} onChange={(e) => setProf((p) => ({ ...p, maintPark: e.target.checked }))} style={{ accentColor: T.accent }} />
                </div>
                {prof.maintPark && profNum("maintX", "Park X mm")}
                {prof.maintPark && profNum("maintY", "Park Y mm")}
                <div style={{ fontSize: 9, color: T.dim, lineHeight: 1.4, marginBottom: 4 }}>
                  For chalk, charcoal, soft graphite: lifts the pen and pauses ({prof.pauseCmd || "M0"}) so you can advance or sharpen the media, then resume. Staying in place preserves registration; parking uses SAVE/RESTORE_GCODE_STATE (Klipper) to return exactly.
                </div>
              </>
            )}
              </>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "10px 0 4px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10, color: T.text, cursor: "pointer" }}>
                <input type="checkbox" checked={routeOpt} onChange={(e) => setRouteOpt(e.target.checked)} style={{ accentColor: T.accent }} />
                Optimize route
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10, color: routeOpt ? T.text : T.dim, cursor: "pointer" }}>
                <input type="checkbox" checked={preserveDir} disabled={!routeOpt} onChange={(e) => setPreserveDir(e.target.checked)} style={{ accentColor: T.accent }} />
                Preserve direction
              </label>
            </div>
            {customSurfaceOutput ? <button onClick={openSurface} style={{ ...toolBtn(true), width: "100%", marginTop: 8 }}>Export layout in Surface Composer</button> : <>
            <button onClick={doExport} disabled={!primaryPS.paths.length || !gcodeProf || !!needleProblem}
              title={gcodeProf ? "" : "This machine profile uses the External SVG workflow \u2014 export SVG and open it in your plotter software"}
              style={{
                width: "100%", marginTop: 8, padding: "8px 0", borderRadius: 5, border: "none",
                background: primaryPS.paths.length && gcodeProf ? T.accent : T.line, color: primaryPS.paths.length && gcodeProf ? "#0D1117" : T.dim,
                fontFamily: disp, fontWeight: 700, fontSize: 12, cursor: primaryPS.paths.length && gcodeProf ? "pointer" : "default", letterSpacing: "0.03em",
              }}>
              {gcodeProf ? "GENERATE G-CODE (selected node)" : "G-CODE OFF \u2014 External SVG profile: export SVG below"}
            </button>
            <button onClick={doExportSVG} disabled={!primaryPS.paths.length}
              style={{
                width: "100%", marginTop: 6, padding: "7px 0", borderRadius: 5,
                border: `1px solid ${primaryPS.paths.length ? T.accent : T.line}`,
                background: "transparent", color: primaryPS.paths.length ? T.accent : T.dim,
                fontFamily: disp, fontWeight: 700, fontSize: 11, cursor: primaryPS.paths.length ? "pointer" : "default", letterSpacing: "0.03em",
              }}>
              EXPORT SVG (laser / vector)
            </button>
            <button onClick={doExportDXF} disabled={!primaryPS.paths.length}
              style={{
                width: "100%", marginTop: 6, padding: "7px 0", borderRadius: 5,
                border: `1px solid ${primaryPS.paths.length ? T.accent : T.line}`,
                background: "transparent", color: primaryPS.paths.length ? T.accent : T.dim,
                fontFamily: disp, fontWeight: 700, fontSize: 11, cursor: primaryPS.paths.length ? "pointer" : "default", letterSpacing: "0.03em",
              }}>
              EXPORT DXF (laser cut, R12)
            </button>
            </>}
            <div style={{ marginTop: 14, paddingTop: 10, borderTop: `1px solid ${T.line}` }}>
              <div style={{ fontFamily: disp, fontWeight: 700, fontSize: 11, letterSpacing: "0.08em", color: T.text }}>MUUSIA PRINT · TM-T88V</div>
              <div style={{ color: T.dim, fontSize: 10, lineHeight: 1.4, margin: "4px 0 7px" }}>
                {nativeReceipt ? `ASCII receipt · ${asciiLayers(nativeReceipt).length} layer(s), overlaid at their original sizes. Printed with the printer’s own characters; preview uses a substitute font.` : <>Selected node → black lines on 80 mm thermal paper. Thermal Text adds Epson font text before or after the image. Fits canvas width to 512 dots (72 mm print area); maximum {Math.round(RECEIPT_MAX_HEIGHT_DOTS / RECEIPT_DOTS_PER_MM)} mm of image.</>}
              </div>
              <input aria-label="Receipt server URL" value={printUrl} onChange={e => setPrintUrl(e.target.value)} placeholder="http://127.0.0.1:8633"
                style={{ boxSizing: "border-box", width: "100%", background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 4, padding: "5px 7px", fontSize: 10, fontFamily: mono }} />
              <input aria-label="Receipt server token" type="password" value={printToken} onChange={e => setPrintToken(e.target.value)} placeholder="Legacy server token (optional)"
                style={{ boxSizing: "border-box", width: "100%", marginTop: 5, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 4, padding: "5px 7px", fontSize: 10, fontFamily: mono }} />
              <label style={{ display: "flex", gap: 5, alignItems: "center", fontSize: 10, marginTop: 6, color: T.text }}>
                <input type="checkbox" checked={printCut} onChange={e => setPrintCut(e.target.checked)} /> Cut after print
              </label>
              <button onClick={downloadReceiptFile} disabled={!hasReceiptContent || megaOn}
                title={megaOn ? "Turn off Mega Canvas for receipt export" : nativeReceipt ? "Save native ESC/POS text commands" : "Save a receipt file for Print; LATU currently previews the image only"}
                style={{ width: "100%", marginTop: 6, padding: "7px 0", borderRadius: 5, border: `1px solid ${T.line}`, background: "transparent", color: hasReceiptContent && !megaOn ? T.text : T.dim, fontFamily: disp, fontWeight: 700, fontSize: 11, cursor: hasReceiptContent && !megaOn ? "pointer" : "default" }}>
                {nativeReceipt ? "DOWNLOAD ESCPOS" : "DOWNLOAD RECEIPT FILE"}
              </button>
              <button onClick={doReceiptPrint} disabled={!hasReceiptContent || megaOn || printBusy}
                title={megaOn ? "Turn off Mega Canvas for the first receipt print" : "Send the selected node to the local Raspberry Pi print server"}
                style={{ width: "100%", marginTop: 6, padding: "7px 0", borderRadius: 5, border: `1px solid ${T.value}`, background: "transparent", color: hasReceiptContent && !megaOn && !printBusy ? T.value : T.dim, fontFamily: disp, fontWeight: 700, fontSize: 11, cursor: hasReceiptContent && !megaOn && !printBusy ? "pointer" : "default" }}>
                {printBusy ? "PRINTING…" : nativeReceipt ? "PRINT ASCII RECEIPT" : "PRINT RECEIPT"}
              </button>
              {printStatus && <div role="status" style={{ color: T.dim, fontSize: 10, lineHeight: 1.4, marginTop: 5 }}>{printStatus}</div>}
              <div style={{ borderTop: `1px solid ${T.line}`, marginTop: 12, paddingTop: 10 }}>
                <div style={{ fontFamily: disp, fontWeight: 700, fontSize: 11, color: T.text, letterSpacing: "0.08em" }}>PRINTER LAB · NATIVE FONTS</div>
                <div style={{ color: T.dim, fontSize: 10, lineHeight: 1.4, marginTop: 4 }}>Font A/B, 1–8× scaling, typography and character pages. The Epson renders the actual glyphs.</div>
                {!nativeTests.length ? <button onClick={openNativeLab} disabled={nativeBusy}
                  style={{ width: "100%", marginTop: 7, padding: "7px 0", borderRadius: 5, border: `1px solid ${T.line}`, background: "transparent", color: T.text, fontFamily: disp, fontWeight: 700, fontSize: 11 }}>LOAD FONT TESTS</button> : <>
                  <select aria-label="Native font test" value={nativeTestId} onChange={e => chooseNativeTest(e.target.value).catch(err => setNativeStatus(err.message || String(err)))}
                    style={{ boxSizing: "border-box", width: "100%", marginTop: 7, padding: "5px 7px", background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 4, fontSize: 10 }}>
                    {nativeTests.map(test => <option key={test.id} value={test.id}>{test.name}</option>)}
                  </select>
                  {nativePreview && <><div style={{ color: T.dim, fontSize: 10, marginTop: 5 }}>{nativePreview.description}</div>
                    <pre aria-label="Approximate native font preview" style={{ maxHeight: 130, overflow: "auto", whiteSpace: "pre", background: T.panel2, border: `1px solid ${T.line}`, padding: 7, color: T.text, fontSize: nativeTestId === "character-pages" ? 16 : 9, lineHeight: 1.4 }}>{nativePreview.preview.join("\n")}</pre>
                    <div style={{ color: T.dim, fontSize: 9 }}>Preview is approximate; Epson uses its own bitmap fonts.</div></>}
                  <div style={{ display: "flex", gap: 5, marginTop: 7 }}>
                    <button onClick={downloadNativeTest} disabled={nativeBusy || !nativePreview} style={{ flex: 1, padding: "7px 0", borderRadius: 5, border: `1px solid ${T.line}`, background: "transparent", color: T.text, fontFamily: disp, fontWeight: 700, fontSize: 10 }}>DOWNLOAD .BIN</button>
                    <button onClick={printNativeTest} disabled={nativeBusy || !nativePreview} style={{ flex: 1, padding: "7px 0", borderRadius: 5, border: `1px solid ${T.value}`, background: "transparent", color: T.value, fontFamily: disp, fontWeight: 700, fontSize: 10 }}>PRINT TEST</button>
                  </div>
                </>}
                {nativeStatus && <div role="status" style={{ color: T.dim, fontSize: 10, lineHeight: 1.4, marginTop: 5 }}>{nativeStatus}</div>}
                {glyphCatalog && <details style={{ borderTop: `1px solid ${T.line}`, marginTop: 11, paddingTop: 9 }}>
                  <summary style={{ color: T.text, fontFamily: disp, fontWeight: 700, fontSize: 11, cursor: "pointer" }}>GLYPH EXPLORER · 42 PAGES</summary>
                  <div style={{ color: T.dim, fontSize: 10, lineHeight: 1.4, marginTop: 6 }}>Cyrillic, Icelandic and other Epson ROM pages. Choose a glyph byte for any page; Unicode typing is available where its mapping is known.</div>
                  <select aria-label="Native character page" value={glyphConfig.page} onChange={e => chooseGlyphPage(e.target.value).catch(err => setGlyphStatus(err.message || String(err)))}
                    style={{ boxSizing: "border-box", width: "100%", marginTop: 7, padding: 5, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 4, fontSize: 10 }}>
                    {glyphCatalog.pages.map(page => <option key={page.id} value={page.id}>{page.id} · {page.name}</option>)}
                  </select>
                  <select aria-label="Native international set" value={glyphConfig.country} onChange={e => updateGlyph("country", Number(e.target.value))}
                    style={{ boxSizing: "border-box", width: "100%", marginTop: 5, padding: 5, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 4, fontSize: 10 }}>
                    {glyphCatalog.countries.map(country => <option key={country.id} value={country.id}>{country.id} · {country.name}</option>)}
                  </select>
                  <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                    <select aria-label="Native font" value={glyphConfig.font} onChange={e => updateGlyph("font", e.target.value)} style={{ flex: 1, minWidth: 0, background: T.panel2, color: T.text, fontSize: 10 }}><option>A</option><option>B</option></select>
                    <select aria-label="Native glyph width" value={glyphConfig.width} onChange={e => updateGlyph("width", Number(e.target.value))} style={{ flex: 1, minWidth: 0, background: T.panel2, color: T.text, fontSize: 10 }}>{Array.from({ length: 8 }, (_, i) => <option key={i + 1} value={i + 1}>W{i + 1}×</option>)}</select>
                    <select aria-label="Native glyph height" value={glyphConfig.height} onChange={e => updateGlyph("height", Number(e.target.value))} style={{ flex: 1, minWidth: 0, background: T.panel2, color: T.text, fontSize: 10 }}>{Array.from({ length: 8 }, (_, i) => <option key={i + 1} value={i + 1}>H{i + 1}×</option>)}</select>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 6, fontSize: 9, color: T.text }}>
                    {[["bold", "Bold"], ["underline", "Underline"], ["reverse", "Reverse"], ["cut", "Cut"]].map(([key, label]) => <label key={key}><input type="checkbox" checked={glyphConfig[key]} onChange={e => updateGlyph(key, e.target.checked)} /> {label}</label>)}
                  </div>
                  <textarea aria-label="Native Unicode text" value={glyphConfig.text} onChange={e => updateGlyph("text", e.target.value)} disabled={!glyphDetail?.unicodeInput} rows={2} placeholder={glyphDetail?.unicodeInput ? "Type text in this page" : "Use byte codes for this page"}
                    style={{ boxSizing: "border-box", width: "100%", marginTop: 7, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, fontSize: 10 }} />
                  <div style={{ display: "flex", gap: 4, marginTop: 5 }}>
                    <select aria-label="Choose native glyph byte" value={glyphPick} onChange={e => setGlyphPick(e.target.value)} style={{ flex: 1, minWidth: 0, background: T.panel2, color: T.text, fontSize: 10 }}>
                      <option value="">Choose byte…</option>
                      {glyphDetail?.glyphs.map(glyph => <option key={glyph.hex} value={glyph.hex}>{glyph.hex} · {glyph.char || "ROM glyph"}</option>)}
                    </select>
                    <button onClick={addGlyphByte} disabled={!glyphPick} style={{ color: T.text, background: T.panel2, border: `1px solid ${T.line}`, fontSize: 10 }}>ADD</button>
                  </div>
                  <input aria-label="Native glyph bytes" value={glyphConfig.hex} onChange={e => updateGlyph("hex", e.target.value)} placeholder="Exact bytes, e.g. 8E 84 99"
                    style={{ boxSizing: "border-box", width: "100%", marginTop: 5, padding: 5, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, fontSize: 10, fontFamily: mono }} />
                  <div style={{ display: "flex", gap: 4, marginTop: 7 }}>
                    <button onClick={previewGlyphComposition} disabled={glyphBusy} style={{ flex: 1, color: T.text, background: T.panel2, border: `1px solid ${T.line}`, fontSize: 9 }}>PREVIEW</button>
                    <button onClick={downloadGlyphComposition} disabled={glyphBusy} style={{ flex: 1, color: T.text, background: T.panel2, border: `1px solid ${T.line}`, fontSize: 9 }}>.BIN</button>
                    <button onClick={printGlyphComposition} disabled={glyphBusy} style={{ flex: 1, color: T.value, background: T.panel2, border: `1px solid ${T.value}`, fontSize: 9 }}>PRINT</button>
                  </div>
                  {glyphPreview && <pre aria-label="Native glyph composition preview" style={{ maxHeight: 120, overflow: "auto", whiteSpace: "pre", color: T.text, fontSize: 10 }}>{glyphPreview.preview.join("\n")}</pre>}
                  {glyphStatus && <div role="status" style={{ color: T.dim, fontSize: 10, marginTop: 5 }}>{glyphStatus}</div>}
                </details>}
              </div>
            </div>
          </div>

          {/* ---------- Surface layout ---------- */}
          <div id="surface-legacy" style={{ padding: "12px", borderTop: `1px solid ${T.line}` }}>
            <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 11, color: T.text }}><input type="checkbox" checked={megaOn} onChange={e => setMegaOn(e.target.checked)} />Surface layout enabled</label>
            <button onClick={openSurface} style={{ ...toolBtn(true), width: "100%", marginTop: 8 }}>Open Surface Composer</button>
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}><button style={toolBtn(true)} onClick={() => switchSurfaceFamily("Sheets")}>Mega Canvas</button><button style={toolBtn(true)} onClick={() => switchSurfaceFamily("Roll")}>Roll Mode</button></div>
            {megaOn && <p style={{ fontSize: 10, color: T.dim, lineHeight: 1.6 }}>{composedSurface?.mode === "freeform" ? "Freeform" : "Regular"} {megaKind === "Roll" ? "roll" : "sheet"} layout · edit paper positions and export the layout in Surface Composer.</p>}
            {!customSurfaceOutput && megaOn && <button onClick={downloadMegaFull} style={toolBtn(true)}>Download full SVG (composed proof)</button>}
          </div>

          {/* ---------- Magnet jig (laser) ---------- */}
          <div hidden={customSurfaceOutput}>
          <div style={{ padding: "10px 12px", borderTop: `1px solid ${T.line}` }}>
            <div style={{ fontSize: 10, color: T.text, letterSpacing: "0.08em", fontFamily: disp, fontWeight: 700 }}>
              MAGNET JIG <span style={{ fontWeight: 500, color: T.dim, letterSpacing: 0 }}>laser-guided paper hold-down</span>
            </div>
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 7, fontSize: 11, color: T.text }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <span style={{ color: T.dim }}>Mode</span>
                <select value={jigMode} onChange={(e) => { setJigMode(e.target.value); setJigPlace(false); }}
                  style={{ background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, fontSize: 11, padding: "3px 5px" }}>
                  <option>Auto</option>
                  <option>Manual</option>
                </select>
                {jigMode === "Manual" && (
                  <>
                    <button onClick={() => { if (!jigPlace) changeTestCrop({ active: false }); setJigPlace((v) => !v); }}
                      style={{ background: jigPlace ? T.accent : T.panel2, border: `1px solid ${jigPlace ? T.accent : T.line}`, color: jigPlace ? "#0D1117" : T.text, borderRadius: 4, fontSize: 10, padding: "4px 10px", cursor: "pointer", fontFamily: mono, fontWeight: 700 }}>
                      {jigPlace ? "Placing… click preview" : "+ Place magnets"}
                    </button>
                    <span style={{ color: T.dim, fontVariantNumeric: "tabular-nums" }}>{manualMags.length} set</span>
                    {manualMags.length > 0 && (
                      <button onClick={() => setManualMags([])}
                        style={{ background: T.panel2, border: `1px solid ${T.line}`, color: T.text, borderRadius: 4, fontSize: 10, padding: "4px 8px", cursor: "pointer", fontFamily: mono }}>
                        Clear
                      </button>
                    )}
                  </>
                )}
              </div>
              {jigMode === "Manual" && (
                <div style={{ fontSize: 10, color: T.dim, lineHeight: 1.5 }}>
                  Click the preview to add a magnet, drag to move, double-click to remove. Coordinates are exact mm{megaOn ? " in mega coordinates - export splits them per sheet" : ""}.
                </div>
              )}
              {jigMode === "Auto" && <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <span style={{ color: T.dim }}>Magnets</span>
                <input type="number" value={jigN} min={1} max={12} onChange={(e) => setJigN(Math.max(1, Math.min(12, Math.round(+e.target.value || 1))))}
                  style={{ width: 44, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 5px", fontSize: 11, fontFamily: mono }} />
                <span style={{ color: T.dim }}>Grid</span>
                <input type="number" value={jigGrid} min={4} max={30} onChange={(e) => setJigGrid(Math.max(4, Math.min(30, +e.target.value || 10)))}
                  style={{ width: 44, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 5px", fontSize: 11, fontFamily: mono }} />
              </div>}
              {jigMode === "Auto" && <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <span style={{ color: T.dim }}>Clear</span>
                <input type="number" value={jigClear} min={0} max={120} onChange={(e) => setJigClear(Math.max(0, Math.min(120, +e.target.value || 0)))}
                  style={{ width: 44, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 5px", fontSize: 11, fontFamily: mono }} />
                <span style={{ color: T.dim }}>Edge</span>
                <input type="number" value={jigMargin} min={0} max={120} onChange={(e) => setJigMargin(Math.max(0, Math.min(120, +e.target.value || 0)))}
                  style={{ width: 44, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 5px", fontSize: 11, fontFamily: mono }} />
                <span style={{ color: T.dim }}>Spread</span>
                <input type="number" value={jigSpacing} min={0} max={120} onChange={(e) => setJigSpacing(Math.max(0, Math.min(120, +e.target.value || 0)))}
                  style={{ width: 44, background: T.panel2, color: T.text, border: `1px solid ${T.line}`, borderRadius: 3, padding: "3px 5px", fontSize: 11, fontFamily: mono }} />
                <span style={{ color: T.dim }}>mm</span>
              </div>}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <button onClick={downloadJig} disabled={!gcodeProf} title={gcodeProf ? "" : "Laser jig G-code needs a G-code profile"}
                  style={{ background: T.panel2, border: `1px solid ${T.line}`, color: gcodeProf ? T.text : T.dim, borderRadius: 4, fontSize: 10, padding: "5px 10px", cursor: gcodeProf ? "pointer" : "default", fontFamily: mono }}>
                  {megaOn ? `Download ${megaCols * megaRows} jigs (.zip)` : "Download jig .gcode"}
                </button>
                {jigMode === "Auto" && <label style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer", fontSize: 10, color: T.dim }}>
                  <input type="checkbox" checked={jigShow} onChange={(e) => setJigShow(e.target.checked)} style={{ accentColor: T.accent }} />
                  Show magnets in preview
                </label>}
              </div>
              <div style={{ fontSize: 10, color: T.dim, lineHeight: 1.5 }}>
                Proposes the safest magnet spots (farthest from pen lines, Clear mm minimum), then drives pen-up + laser to each — drop a magnet, press continue.
                {megaOn ? " One jig per sheet, in sheet-local coordinates; jig files sort next to their tiles when unzipped together." : ""}
                {!prof.laserOn ? " Tip: set the laser offset in machine settings (LASER JIG)." : ""}
              </div>
            </div>
          </div>


          </div>
          {customSurfaceOutput && <div style={{ padding: 12, fontSize: 10, color: T.dim }}>Magnet jig files use the selected graph with a regular layout.</div>}

          {gcode && !customSurfaceOutput && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: 12, minHeight: 200 }}>
              <div style={{ display: "flex", alignItems: "center", marginBottom: 6 }}>
                <div style={{ fontSize: 10, color: T.dim, letterSpacing: "0.08em", flex: 1 }}>
                  {exportKind === "svg" ? "SVG" : exportKind === "dxf" ? "DXF" : "G-CODE"} · {gcode.split("\n").length} lines
                </div>
                <button onClick={copyGcode}
                  style={{ background: copied ? T.value : T.panel2, border: `1px solid ${T.line}`, color: copied ? "#0D1117" : T.text, borderRadius: 4, fontSize: 10, padding: "3px 10px", cursor: "pointer", fontFamily: mono, marginRight: 6 }}>
                  {copied ? "Copied!" : "Copy"}
                </button>
                <button disabled={exportKind === "gcode" && /export blocked/i.test(gcode)} onClick={download}
                  style={{ background: T.panel2, border: `1px solid ${T.line}`, color: T.text, borderRadius: 4, fontSize: 10, padding: "3px 10px", cursor: "pointer", fontFamily: mono }}>
                  {megaOn ? `Download ${megaCols * megaRows} tiles (.zip)` : `Download ${exportKind === "svg" ? ".svg" : exportKind === "dxf" ? ".dxf" : ".gcode"}`}
                </button>
                <button onClick={() => setGcode(null)}
                  style={{ background: "none", border: "none", color: T.dim, fontSize: 12, cursor: "pointer", marginLeft: 6 }}>×</button>
              </div>
              <textarea readOnly value={gcode} ref={gcodeRef}
                style={{
                  flex: 1, minHeight: 160, background: "#12151B", color: "#9FB3D1", border: `1px solid ${T.line}`,
                  borderRadius: 5, fontFamily: mono, fontSize: 10, padding: 8, resize: "none", lineHeight: 1.5,
                }} />
            </div>
          )}
        </div>
      </div>

      {/* ---------- Help & Examples ---------- */}
      {guideOpen && <MuusiaGuide level={lvl} node={primaryNode} defs={{ ...DEFS }} catalog={CATALOG} results={results} pvals={pvals} origins={evalResult.origins}
        canvas={{ W: megaW, H: megaH }} ps={primaryPS} samplePS={testSourcePS}
        sampleNode={lvl.nodes.find(n => n.id === (focusOn && focusWatch != null ? focusWatch : primary))}
        crop={{ ...testRect, active: testCrop.active }} profile={prof} directionNode={directionNode} directionOutputs={directionOutputs}
        routeOpt={routeOpt} preserveDir={preserveDir} cropControls={testCropControls} passControls={directionPassControls} toolbarRef={toolbarRef}
        onClose={() => setGuideOpen(false)} onSelect={id => {
          if (!lvl.nodes.some(n => n.id === id)) return;
          setSelIds([id]);
          const target = lvl.nodes.find(n => n.id === id);
          requestAnimationFrame(() => {
            if (!areaRef.current) return;
            areaRef.current.scrollLeft = Math.max(0, target.x * zoom - 30);
            areaRef.current.scrollTop = Math.max(0, target.y * zoom - 30);
          });
        }} onAdd={addNode} onSample={paper => changeTestCrop({ active: true, paper })}
        onMachine={() => { setGuideOpen(false); setMchOpen(true); requestAnimationFrame(() => document.querySelector("[data-machine-setup]")?.scrollIntoView({ block: "start" })); }}
        onHelp={() => { setGuideOpen(false); setHelpOpen(true); }} T={T} mono={mono} disp={disp} />}
      {helpOpen && (
        <div onClick={() => setHelpOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(10,12,16,0.55)", zIndex: 96, display: "flex", justifyContent: "center", alignItems: "center" }}>
          <div onClick={(e) => e.stopPropagation()}
            style={{ width: 640, maxWidth: "92vw", maxHeight: "84vh", overflowY: "auto", background: T.panel, border: `1px solid ${T.line}`, borderRadius: 10, boxShadow: "0 20px 60px rgba(0,0,0,0.55)", padding: "18px 22px" }}>
            <div style={{ fontFamily: disp, fontWeight: 700, fontSize: 16, marginBottom: 2 }}>MUUSIA — Help</div>
            <div style={{ fontSize: 11, color: T.dim, marginBottom: 14 }}>Node-graph editor for generative pen-plotter art</div>
            {!import.meta.env.DEV && window.location.protocol !== "file:" && <a href="./learn/index.html" target="_blank" rel="noopener noreferrer"
              style={{ display: "block", padding: "10px 12px", marginBottom: 14, border: `1px solid ${T.accent}66`, borderRadius: 5, color: T.text, background: T.accent + "15", textDecoration: "none", fontSize: 12 }}>
              Muusia Learn ↗<span style={{ display: "block", color: T.dim, fontSize: 11, marginTop: 3 }}>Step-by-step tutorials and illustrated node guides.</span>
            </a>}

            <div style={{ fontFamily: disp, fontWeight: 700, fontSize: 11, letterSpacing: "0.1em", color: T.accent, margin: "10px 0 4px" }}>EXAMPLES — START HERE</div>
            {EXAMPLES.map((ex, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 8px", borderRadius: 5, background: T.panel2, marginBottom: 5 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontFamily: mono, color: T.text }}>{ex.name}</div>
                  <div style={{ fontSize: 10, color: T.dim }}>{ex.desc}</div>
                </div>
                <button onClick={() => loadExample(ex)}
                  style={{ padding: "4px 12px", borderRadius: 4, border: `1px solid ${T.accent}66`, background: T.accent + "22", color: T.text, fontSize: 10, fontFamily: mono, cursor: "pointer" }}>
                  Load
                </button>
              </div>
            ))}
            <div style={{ fontSize: 10, color: T.dim, marginBottom: 12 }}>Loading an example replaces the current patch — save yours first (Save button).</div>

            {[
              ["KEYBOARD SHORTCUTS", [
                "G / M / D / C / X \u2014 quick-add search: Generators / Modifiers / Decorators / Combiners / Math \u00B7 N or Cmd/Ctrl+K \u2014 all nodes. Search digs deeper than names: descriptions and tags too (try round, mesh, ribbon). Type to filter, \u2191\u2193 + Enter places the node.",
                "Space \u2014 toggle large preview (with route simulator).",
                "F \u2014 focus mode: the selected node docks left as a live card and a large preview fills the rest. \u2190/\u2192 walk the wire chain, \u2191/\u2193 hop between sibling inputs, L locks the watched node so you can edit one node while watching another (e.g. tune a Merge input while watching the Merge).",
                "T \u2014 tidy: arrange nodes left\u2192right by dataflow (2+ selected: only the selection).",
                "Shift+N \u2014 Latest nodes: all nodes ordered by their latest update, with dates. Search filters the list; arrow keys and Enter add a node.",
                "B \u2014 visual node catalog (live thumbnails, tag filters, Surprise me) \u00B7 A \u2014 favorites: starred nodes + Most used (\u2606/\u2605 on quick-add rows and catalog cards, Tab toggles the highlighted row) \u00B7 ? \u2014 keyboard shortcuts popover.",
                "Cmd/Ctrl+Z \u2014 undo \u00B7 Shift+Cmd/Ctrl+Z \u2014 redo.",
                "Cmd/Ctrl+D \u2014 duplicate selection \u00B7 Cmd/Ctrl+G \u2014 group selection into a subgraph.",
                "Delete / Backspace \u2014 remove selection \u00B7 Esc \u2014 close overlays / clear selection.",
                "Shift+click \u2014 add to selection \u00B7 drag on empty canvas \u2014 rubber-band select \u00B7 double-click a group \u2014 open it.",
              ]],
              ["BASICS", [
                "Drag nodes from the left palette to the canvas, or press G/M/D/C/X/N for quick-add search, A for your starred favorites. B (or the Catalog button) opens the visual node catalog: every node as a live thumbnail, with deep search, tag filters and a Surprise me button.",
                "Wire outputs (right side of a node) to inputs (left side). Blue = paths, green = numbers, purple = stroke style.",
                "Every numeric parameter has a green input port \u2014 wire Value, Random, Math or Frame into it to modulate.",
                "Click a node to select: the right panel shows its live preview and parameters. Space toggles a large preview.",
                "Cmd/Ctrl+Z undo \u00B7 Shift+Cmd+Z redo \u00B7 Delete removes selection \u00B7 Cmd+G groups selection.",
              ]],
              ["EXPORT & MACHINE", [
                "Machine Setup holds work area, origin, Z heights and speeds per machine \u2014 the active machine is used for G-code.",
                "Optimize route reorders paths to minimize pen travel; Preserve direction keeps stroke direction (for brushes).",
                "GENERATE G-CODE exports the selected node's output. EXPORT SVG gives layered vector output for laser/other tools.",
                "Test crop selects an A4 or A3 sample in the preview. Drag the paper frame or enter X/Y, set Margin mm (10 mm by default), then use SVG / DXF / G-code test 1:1. Only the inner drawing area is exported; the margin stays blank. Paper size and original millimetres are retained. Use 100% / actual size in your plotter software.",
                "Point order = pen direction. It is data: Reverse, routing and brush rotation all respect it.",
              ]],
              ["ANIMATION", [
                "Set frame count in ANIMATE, add a Frame node (Math category), wire its outputs into any parameter.",
                "t ramps 0\u21921 across frames; wave & ping-pong are seamless loops; frame # feeds Seeds for per-paper randomness.",
                "\u25B6 previews the animation live. G-code / SVG / DXF \u00D7 N downloads one file per frame \u2014 plot each on its own paper, scan, assemble.",
                "Timeline motion on Noise, Moving Lines, Move / Scale, Mold, Murmuration, Concrete Poetry and 3D Spikes modulation follows ANIMATE without a Frame wire. Other parameters need a frame-driven source to change. Add Reg Marks for scan alignment.",
              ]],
              ["CUSTOM NODES", [
                "Node \u2913 imports a node definition file (.js). See MUUSIA-NODE-API.md \u2014 you can hand that spec to an AI and import the result.",
                "Custom node sources are embedded in saved patches, so patches stay self-contained. Remove custom nodes with \u00D7 in the palette.",
                "Mod \u2913/\u2912 exports/imports a selection as a reusable module (subgraph).",
              ]],
            ].map(([title, items]) => (
              <div key={title}>
                <div style={{ fontFamily: disp, fontWeight: 700, fontSize: 11, letterSpacing: "0.1em", color: T.accent, margin: "12px 0 4px" }}>{title}</div>
                {items.map((s, i) => (
                  <div key={i} style={{ fontSize: 11, color: T.text, lineHeight: 1.5, marginBottom: 3 }}>{"\u2022"} {s}</div>
                ))}
              </div>
            ))}
            <div style={{ marginTop: 14, textAlign: "right" }}>
              <button onClick={() => setHelpOpen(false)}
                style={{ padding: "6px 16px", borderRadius: 5, border: `1px solid ${T.line}`, background: T.panel2, color: T.text, fontSize: 11, fontFamily: mono, cursor: "pointer" }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Node catalog (visual browser) ---------- */}
      {catalogOpen && (
        <CatalogBrowser DEFS={DEFS} CATS={CATS} CATALOG={CATALOG} PENS={PENS} T={T} mono={mono} disp={disp}
          defaults={defaults} nodeFavs={nodeFavs} toggleFav={toggleFav} onAdd={(t) => addNode(t)} onClose={() => setCatalogOpen(false)} />
      )}

      {/* ---------- Stack View (3D layer stack) ---------- */}
      {surfaceOpen && activeSurfaceSession && <SurfaceComposer key={surfaceFamily} session={activeSurfaceSession} onChange={changeActiveSurface} onClose={() => setSurfaceOpen(false)}
        family={surfaceFamily} onFamilyChange={switchSurfaceFamily}
        onSave={savePatch} evaluateGraph={surfaceEvaluate} pens={PENS} projectName={projName} currentSelection={surfaceCurrent}
        sourceNodes={(surfaceGraphLevel(root, activeSurfaceSession.source.graphPath)?.nodes || []).filter(n => defOuts(n)[0]?.type === "paths").map(n => ({ id: n.id, label: n.label || DEFS[n.type]?.name || n.type }))}
        vectorServices={{ sliceMega, sliceRoll, fontStrokes, buildZip, gcodeEnabled: gcodeProf, machineName: prof.name, workW: prof.workW, workH: prof.workH,
          preparePaths: ps => routeOpt ? routeOptimize(ps, preserveDir) : ps,
          exportText: (kind, ps, W, H) => kind === "svg" ? toSVG(ps, { W, H, frameIdx, frameCount }) : kind === "dxf" ? toDXF(ps, { W, H, frameIdx, frameCount }) : toGcodeGated(ps, { W, H, frameIdx, frameCount }) }} />}

      {stackOpen && (
        <StackView PENS={PENS} T={T} mono={mono} disp={disp} W={canvasW} H={canvasH}
          key={primary} frameCount={frameCount} primaryPS={primaryPS}
          exportText={(kind, ps, ctxE) => {
            // Stack's Pens mode splits primaryPS directly, bypassing evalFrame.
            checkedOutput(evalResult,primary,port,"stack");
            return kind === "svg" ? toSVG(ps, ctxE) : kind === "dxf" ? toDXF(ps, ctxE) : toGcodeGated(ps, ctxE);
          }} gcodeEnabled={gcodeProf && !primaryPS.needleJob && !primaryPS.inkDecay && !primaryPS.inkDecayInvalid}
          buildZip={buildZip} projName={projName} fontStrokes={fontStrokes}
          sheetsCount={(() => { let m = 0; const walk = (g) => { for (const nd of g.nodes) { if (nd.type === "sheets") { const c = new Set(g.edges.filter((ed) => ed.to === nd.id && typeof ed.toPort === "number").map((ed) => ed.toPort)).size; if (c > m) m = c; } if (nd.type === "morphlayers" && nd.params && nd.params.output === "Sheets") { const c2 = Math.round(nd.params.layers) || 0; if (c2 > m) m = c2; } if (nd.type === "group" && nd.data) walk(nd.data); } }; walk(root); return m; })()}
          evalFrame={(f, n) => {
            if (!primaryNode) return EMPTY;
            const ctxF = { W: canvasW, H: canvasH, frameIdx: f, frameCount: n, machine: machineCtx(prof) };
            const res = evaluateAt(root, stack, ctxF, primaryNode.id);
            return checkedOutput(res,primaryNode.id,port,"stack",ctxF);
          }}
          onClose={() => setStackOpen(false)} />
      )}

      {/* ---------- Pikahaku (G/M/D/C/X/N) ---------- */}
      {quickAdd && (() => {
        const qq = quickAdd.query.toLowerCase().trim();
        const terms = qq.split(/\s+/).filter(Boolean);
        /* word-start match per term: "rib" hits "ribbon", "round" does not hit "background" */
        const rescape = (w) => w.split("").map((c) => /[a-z0-9]/.test(c) ? c : "\\" + c).join("");
        const termRes = terms.map((w) => new RegExp("(^|[^a-z0-9])" + rescape(w)));
        /* deep search: name/nick 3, tags 2, desc + catalog paragraph 1; every word must hit (AND) */
        const scoreOf = (t, d) => {
          if (!terms.length) return [1, null];
          const name = d.name.toLowerCase(), nick = (nodeNicks[t] || "").toLowerCase();
          const ce = CATALOG[t] || {};
          const tagStr = (ce.tags || []).join(" ");
          const deepRaw = (d.desc || "") + " " + (ce.t || "");
          const deep = deepRaw.toLowerCase();
          let s = 0, firstDeep = -1;
          for (const re of termRes) {
            if (re.test(name) || re.test(nick)) s += 3;
            else if (re.test(tagStr)) s += 2;
            else {
              const m = re.exec(deep);
              if (!m) return [0, null];
              s += 1;
              if (firstDeep < 0) firstDeep = m.index + m[1].length;
            }
          }
          let snip = null;
          if (firstDeep >= 0) {
            const a = Math.max(0, firstDeep - 24);
            snip = (a > 0 ? "\u2026" : "") + deepRaw.slice(a, firstDeep + 46).trim() + "\u2026";
          }
          return [s, snip];
        };
        const favSet = new Set(nodeFavs);
        const baseList = Object.entries(DEFS)
          .map(([t, d]) => {
            if (d.hidden || (quickAdd.cat !== null && d.cat !== quickAdd.cat)) return null;
            const [s, snip] = scoreOf(t, d);
            return s > 0 ? [t, d, s, snip] : null;
          })
          .filter(Boolean)
          .sort((a, b) => quickAdd.recent ? compareNodeRecency(a, b) : b[2] - a[2] || a[1].name.localeCompare(b[1].name));
        let list = baseList;
        if (quickAdd.fav) {
          if (!terms.length) {
            const favRows = nodeFavs.filter((t) => DEFS[t] && !DEFS[t].hidden).map((t) => [t, DEFS[t], 1, null, null]);
            const used = Object.entries(nodeUse)
              .filter(([t, c]) => c >= 2 && !favSet.has(t) && DEFS[t] && !DEFS[t].hidden)
              .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
              .slice(0, 8)
              .map(([t]) => [t, DEFS[t], 1, null, "MOST USED"]);
            list = [...favRows, ...used];
          } else {
            list = [
              ...baseList.filter(([t]) => favSet.has(t)),
              ...baseList.filter(([t]) => !favSet.has(t)).map((r) => [r[0], r[1], r[2], r[3], "ALL NODES"]),
            ];
          }
        }
        const sel = Math.min(quickAdd.sel, Math.max(0, list.length - 1));
        const addSelected = (type) => {
          addNode(type); /* empty-space placement, same as palette click */
          setQuickAdd(null);
        };
        const catLabel = quickAdd.recent ? "Latest nodes" : quickAdd.fav ? "Favorites" : quickAdd.cat === null ? "All nodes" : (CATS[quickAdd.cat] ? CATS[quickAdd.cat].label : quickAdd.cat);
        return (
          <div onClick={() => setQuickAdd(null)}
            style={{ position: "fixed", inset: 0, background: "rgba(10,12,16,0.5)", zIndex: 95, display: "flex", justifyContent: "center", alignItems: "flex-start", paddingTop: "18vh" }}>
            <div onClick={(e) => e.stopPropagation()}
              style={{ width: quickAdd.recent ? 380 : 320, maxWidth: "94vw", background: T.panel, border: `1px solid ${T.line}`, borderRadius: 8, boxShadow: "0 16px 48px rgba(0,0,0,0.5)", overflow: "hidden" }}>
              <div style={{ padding: "8px 12px 4px", fontSize: 9, color: T.dim, letterSpacing: "0.1em" }}>{catLabel.toUpperCase()}</div>
              {quickAdd.recent && <div style={{ padding: "0 12px 8px", fontSize: 10, color: T.dim }}>All nodes · most recently updated first · {list.length} results</div>}
              <input autoFocus type="text" aria-label="Search nodes" value={quickAdd.query} placeholder="Search nodes…"
                onChange={(e) => setQuickAdd((q) => ({ ...q, query: e.target.value, sel: 0 }))}
                onKeyDown={(e) => {
                  if (e.key === "Escape") { setQuickAdd(null); }
                  else if (e.key === "ArrowDown") { e.preventDefault(); setQuickAdd((q) => ({ ...q, sel: Math.min(list.length - 1, q.sel + 1) })); }
                  else if (e.key === "ArrowUp") { e.preventDefault(); setQuickAdd((q) => ({ ...q, sel: Math.max(0, q.sel - 1) })); }
                  else if (e.key === "Enter" && list[sel]) { addSelected(list[sel][0]); }
                  else if (e.key === "Tab" && list[sel]) { e.preventDefault(); toggleFav(list[sel][0]); }
                }}
                style={{ width: "100%", background: T.panel2, color: T.text, border: "none", borderBottom: `1px solid ${T.line}`, padding: "8px 12px", fontSize: 13, fontFamily: mono, outline: "none", boxSizing: "border-box" }} />
              {!terms.length && !quickAdd.fav && !quickAdd.recent && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4, padding: "8px 10px", borderBottom: `1px solid ${T.line}` }}>
                  {CATALOG_TAGS.map(([tg, c]) => (
                    <span key={tg} onClick={() => setQuickAdd((q) => ({ ...q, query: tg, sel: 0 }))}
                      style={{ fontSize: 9, fontFamily: mono, color: T.dim, background: T.panel2, border: `1px solid ${T.line}`, borderRadius: 9, padding: "2px 7px", cursor: "pointer", userSelect: "none" }}>
                      {tg} <span style={{ opacity: 0.55 }}>{c}</span>
                    </span>
                  ))}
                </div>
              )}
              <div role="listbox" aria-label={catLabel} style={{ maxHeight: quickAdd.recent ? "55vh" : 300, overflowY: "auto", padding: 6 }}>
                {list.map(([type, d, _s, snip, sec], i) => (
                  <React.Fragment key={type}>
                    {sec && sec !== (list[i - 1] || [])[4] && (
                      <div style={{ padding: "6px 8px 1px", fontSize: 8, color: T.dim, letterSpacing: "0.12em" }}>{sec}</div>
                    )}
                    <div role="option" aria-selected={i === sel} ref={el => { if (el && i === sel && quickAdd.recent) el.scrollIntoView({ block: "nearest" }); }} onClick={() => addSelected(type)}
                    onMouseEnter={() => setQuickAdd((q) => ({ ...q, sel: i }))}
                    style={{
                      display: "flex", alignItems: "center", gap: 8, padding: "6px 8px", borderRadius: 4, cursor: "pointer",
                      background: i === sel ? T.accent + "22" : "transparent",
                      border: i === sel ? `1px solid ${T.accent}66` : "1px solid transparent",
                    }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: (CATS[d.cat] || {}).color || T.dim, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, color: T.text, fontFamily: mono }}>
                        {d.name}
                        {nodeNicks[type] && <span style={{ color: T.accent, marginLeft: 6, fontSize: 11 }}>· {nodeNicks[type]}</span>}
                      </div>
                      {quickAdd.recent && <div style={{ fontSize: 9, color: T.dim }}>{nodeRecencyLabel(type)}</div>}
                      {snip && <div style={{ fontSize: 9, color: T.dim, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{snip}</div>}
                    </div>
                    <div style={{ fontSize: 9, color: T.dim }}>{(CATS[d.cat] || {}).label || d.cat}</div>
                      <span onClick={(e) => { e.stopPropagation(); toggleFav(type); }}
                        title={favSet.has(type) ? "Remove from favorites (Tab)" : "Add to favorites (Tab)"}
                        style={{ fontSize: 14, lineHeight: 1, cursor: "pointer", color: favSet.has(type) ? T.accent : T.dim, padding: "0 2px", flexShrink: 0, userSelect: "none" }}>
                        {favSet.has(type) ? "\u2605" : "\u2606"}
                      </span>
                    </div>
                  </React.Fragment>
                ))}
                {!list.length && <div style={{ padding: 10, fontSize: 11, color: T.dim }}>{quickAdd.fav && !terms.length ? "No favorites yet \u2014 star nodes with \u2606 in any quick-add list or on catalog cards, or type to search all nodes." : "No matches"}</div>}
              </div>
              {quickAdd.recent && <div style={{ padding: "8px 12px", borderTop: `1px solid ${T.line}`, fontSize: 10, color: T.dim }}>↑↓ browse · Enter add · Esc close</div>}
            </div>
          </div>
        );
      })()}

      {/* ---------- Iso esikatselu (overlay) ---------- */}
      {bigPreview && (
        <div onClick={() => setBigPreview(false)}
          style={{
            position: "fixed", inset: 0, background: "rgba(10,12,16,0.88)", zIndex: 100,
            display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 12,
          }}>
          <div onClick={(e) => e.stopPropagation()} style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.6)", borderRadius: 6 }}>
            {simOn ? (
              <SimView machine={prof} ps={primaryPS.inkDecay ? primaryPS : testCrop.active && testRect.fits ? (routeOpt ? routeOptimize(cropTestPiece(primaryPS, testRect), preserveDir) : cropTestPiece(primaryPS, testRect)) : (routeOpt ? routeOptimize(primaryPS, preserveDir) : primaryPS)} W={testCrop.active && testRect.fits ? testRect.w : megaW} H={testCrop.active && testRect.fits ? testRect.h : megaH}
                width={Math.min(previewViewport.w - 100, Math.max(120, previewViewport.h - (testCrop.active ? 380 : 190) - (directionOutputs ? 190 : 0)) * (canvasW / canvasH))}
                height={Math.min(Math.max(120, previewViewport.h - (testCrop.active ? 380 : 190) - (directionOutputs ? 190 : 0)), (previewViewport.w - 100) * (canvasH / canvasW))} />
            ) : (
              (() => {
                const cropSpace = (testCrop.active ? 380 : 185) + (directionOutputs ? 190 : 0);
                const availH = Math.max(120, previewViewport.h - cropSpace);
                const bw2 = Math.min(previewViewport.w - 100, availH * (canvasW / canvasH));
                const bh2 = Math.min(availH, (previewViewport.w - 100) * (canvasH / canvasW));
                return (
                  <ZoomBox width={bw2} height={bh2}>
                    <PathsSVG ps={primaryPS} W={megaW} H={megaH} width={bw2} height={bh2}
                      arrows={showArrows} pad={16} bg={previewBg} guides={primaryGuides} magnets={testCrop.active ? null : previewMagnets} onMagnets={!testCrop.active && jigMode === "Manual" ? setManualMags : null} placing={jigMode === "Manual" && jigPlace} measure={measureOn ? measurePts : null} onMeasure={measureOn ? setMeasurePts : null} measuring={measureOn} testCrop={testCrop.active ? testRect : null} onTestCrop={changeTestCrop} importEdit={importEdit} />
                  </ZoomBox>
                );
              })()
            )}
          </div>
          <div onClick={e => e.stopPropagation()} style={{ width: 340, maxWidth: "90vw", maxHeight: testCrop.active && directionOutputs ? 440 : undefined, overflowY: "auto" }}>{testCropControls}{directionPassControls}</div>
          <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 11, color: T.dim }}>
            <button onClick={() => setSimOn((v) => !v)}
              style={{
                background: simOn ? T.accent : T.panel2, border: `1px solid ${simOn ? T.accent : T.line}`,
                color: simOn ? "#0D1117" : T.text, borderRadius: 4, fontSize: 10, padding: "4px 12px",
                cursor: "pointer", fontFamily: mono, fontWeight: 700,
              }}>
              {simOn ? "◼ Simulate" : "▶ Simulate"}
            </button>
            <label style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer" }}>
              <input type="checkbox" checked={showArrows} onChange={(e) => setShowArrows(e.target.checked)} style={{ accentColor: T.accent }} />
              Show direction
            </label>
            <div style={{ fontVariantNumeric: "tabular-nums", fontFamily: mono, whiteSpace: "nowrap" }}>{String(stats.n).padStart(4, "\u2007")} paths · {(stats.L / 1000).toFixed(2).padStart(6, "\u2007")} m</div>
            <button onClick={() => setBigPreview(false)}
              style={{ background: T.panel2, border: `1px solid ${T.line}`, color: T.text, borderRadius: 4, fontSize: 10, padding: "4px 12px", cursor: "pointer", fontFamily: mono }}>
              Close (Esc)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
